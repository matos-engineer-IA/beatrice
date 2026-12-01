import asyncio
import hashlib
import hmac
import logging
import os
import secrets
import time
from collections import deque
from contextlib import asynccontextmanager, suppress
from threading import Lock
from uuid import uuid4

from fastapi import FastAPI, Header, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse
from starlette.datastructures import MutableHeaders
from pydantic import BaseModel, ConfigDict

from .briefing import Message, OPTIONAL, QUESTIONS, question_for, structure
from .generator import StrategyUnavailable, configured_generator
from .planner import plan
from .preview import issue_ticket, parse_ticket, preview_response, signature
from .core_api import router as core_router
from .core_engine import renderer_version, storage_from_env
from .core_store import CoreStore
from .pipeline import generate as run_pipeline
from .provider import Demonstration, OpenAI
from .store import Store

TTL = 3600
MAX_BODY = 4096
log = logging.getLogger(__name__)


class RequestPolicy:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        request_id = uuid4().hex

        async def send_private(event):
            if event["type"] == "http.response.start":
                headers = MutableHeaders(scope=event)
                headers["Cache-Control"] = "no-store"
                headers["Referrer-Policy"] = "no-referrer"
                headers["X-Request-ID"] = request_id
            await send(event)

        if scope["method"] not in {"POST", "PATCH"}:
            await self.app(scope, receive, send_private)
            return
        body = bytearray()
        while True:
            event = await receive()
            if event["type"] == "http.disconnect":
                return
            chunk = event.get("body", b"")
            if len(body) + len(chunk) > MAX_BODY:
                await JSONResponse({"detail": "Mensagem muito grande."}, status_code=413)(scope, receive, send_private)
                return
            body.extend(chunk)
            if not event.get("more_body"):
                break

        async def replay():
            nonlocal body
            if body is None:
                return await receive()
            payload, body = bytes(body), None
            return {"type": "http.request", "body": payload, "more_body": False}

        await self.app(scope, replay, send_private)


class GenerationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    creative_ai: bool = False


def create_app(database=None, provider=None, creative_director=None, core_storage=None):
    lock = Lock()
    limits = {}
    active = set()
    provider = provider or Demonstration()
    preview_key = secrets.token_bytes(32)

    director = creative_director

    @asynccontextmanager
    async def lifespan(app):
        app.state.store = Store(database or os.getenv("BEATRICE_DATABASE", ":memory:"))
        app.state.core_storage = core_storage or storage_from_env()
        app.state.core = CoreStore(app.state.store) if app.state.core_storage else None
        app.state.core_version = renderer_version() if app.state.core else None
        if isinstance(provider, OpenAI):
            def reserve(day, quota):
                with lock:
                    return app.state.store.reserve_ai(day, quota)
            provider.reserve = reserve

        def purge():
            with lock:
                app.state.store.purge(int(time.time()))

        async def cleanup():
            while True:
                await asyncio.sleep(60)
                try:
                    await asyncio.to_thread(purge)
                except Exception:
                    log.warning("session cleanup unavailable")

        clean = asyncio.create_task(cleanup())
        try:
            yield
        finally:
            clean.cancel()
            with suppress(asyncio.CancelledError):
                await clean
            with lock:
                app.state.store.close()

    origins = os.getenv("BEATRICE_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
    app = FastAPI(title="Beatrice AI", lifespan=lifespan)
    app.add_middleware(RequestPolicy)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )

    def rate(key, count):
        now = time.monotonic()
        for address, hits in list(limits.items()):
            if now - hits[-1] >= 60:
                del limits[address]
        if key not in limits and len(limits) >= 2048:
            raise HTTPException(429, "Serviço ocupado. Tente em instantes.")
        hits = limits.setdefault(key, deque())
        while hits and now - hits[0] >= 60:
            hits.popleft()
        if len(hits) >= count:
            raise HTTPException(429, "Limite temporário. Tente novamente em um minuto.",
                                headers={"Retry-After": "60"})
        hits.append(now)

    def core_rate(key, count):
        with lock:
            rate(key, count)

    app.include_router(core_router(core_rate, preview_key, origins))

    @app.exception_handler(RequestValidationError)
    async def validation_error(request, error):
        return JSONResponse({"detail": "Dados da solicitação inválidos.",
                             "fields": [item["loc"] for item in error.errors()]}, status_code=422)

    @app.get("/live")
    def live():
        return {"status": "ok"}

    @app.get("/ready")
    def ready():
        try:
            with app.state.store.connection() as conn:
                conn.execute("SELECT 1")
        except Exception as error:
            raise HTTPException(503, "Serviço indisponível.") from error
        return {"status": "ok"}

    def session(authorization):
        if not authorization or not authorization.startswith("Bearer ") or len(authorization) > 100:
            raise HTTPException(401, "Sessão necessária.")
        key = digest(authorization[7:])
        state = app.state.store.get(key, int(time.time()))
        if state is None:
            raise HTTPException(404, "Sessão expirada ou inexistente.")
        return key, state

    def save(key, state):
        app.state.store.save(key, state["expires"], state)

    def view(state):
        field = next((key for key in QUESTIONS if key not in state["answers"]), None)
        briefing = structure(state["answers"])
        selection = None
        if not field and not (set(briefing.unknown) - OPTIONAL):
            try:
                spec = plan(briefing)
                selection = {
                    "category": spec.business_category, "template_id": spec.template_id,
                    "theme": spec.visual_theme, "supported_features": spec.supported_features,
                    "unavailable_features": spec.unavailable_features,
                    "generic_fallback": spec.metadata.generic_fallback,
                }
            except ValueError:
                pass
        return {
            "mode": provider.mode, "answers": state["answers"], "field": field,
            "question": state.get("prompt") or question_for(field, state["answers"]),
            "briefing": briefing,
            "selection": selection,
            "site_spec": state.get("site_spec"),
            "creative_available": director is not None,
            "generation": state.get("generation"),
            "prototype": "ready" if state.get("html") else "none",
        }

    @app.get("/health")
    def health():
        return {"status": "ok", "mode": provider.mode}

    @app.post("/api/v1/beatrice/sessions", status_code=201)
    def create(request: Request):
        with lock:
            rate(("create", request.client.host), 5)
            now = int(time.time())
            app.state.store.purge(now)
            token = secrets.token_urlsafe(32)
            state = {"answers": {}, "messages": 0, "generations": 0, "expires": now + TTL}
            save(digest(token), state)
            return {"token": token, **view(state)}

    @app.get("/api/v1/beatrice/session")
    def read(authorization: str | None = Header(default=None)):
        with lock:
            _, state = session(authorization)
            return view(state)

    @app.delete("/api/v1/beatrice/session", status_code=204)
    def remove(authorization: str | None = Header(default=None)):
        with lock:
            key, _ = session(authorization)
            app.state.store.delete(key)
        return Response(status_code=204)

    @app.post("/api/v1/beatrice/messages")
    def message(payload: Message, authorization: str | None = Header(default=None)):
        with lock:
            key, state = session(authorization)
            rate(("message", key), 18)
            if key in active:
                raise HTTPException(409, "Aguarde a resposta anterior.")
            if state["messages"] >= 24:
                raise HTTPException(429, "Limite de mensagens desta sessão.")
            allowed = view(state)["field"]
            if payload.field != allowed and payload.field not in state["answers"]:
                raise HTTPException(409, "Responda à etapa atual ou edite uma resposta existente.")
            if payload.field == "contact" and payload.text.casefold() not in {
                "e-mail", "email", "whatsapp", "telefone", "a definir", "prefiro não informar",
            }:
                raise HTTPException(422, "Informe apenas e-mail, WhatsApp, telefone ou a definir.")
            state["answers"][payload.field] = payload.text
            state["messages"] += 1
            state.pop("html", None)
            state.pop("site_spec", None)
            state.pop("generation", None)
            state.pop("prompt", None)
            save(key, state)
            canonical = view(state)["question"]
            if not canonical:
                return view(state)
            active.add(key)
        try:
            prompt = provider.question(canonical)
            with lock:
                _, latest = session(authorization)
                latest["prompt"] = prompt
                save(key, latest)
                return view(latest)
        finally:
            with lock:
                active.discard(key)

    @app.post("/api/v1/beatrice/prototype")
    def generate(payload: GenerationRequest | None = None, authorization: str | None = Header(default=None)):
        use_ai = bool(payload and payload.creative_ai)
        with lock:
            key, state = session(authorization)
            rate(("generate", key), 4)
            if key in active or view(state)["field"]:
                raise HTTPException(409, "Conclua o briefing ou aguarde a operação atual.")
            if state.get("html") and (not use_ai or (state.get("generation") or {}).get("mode") == "openai"):
                return view(state)
            if state["generations"] >= 3:
                raise HTTPException(429, "Limite de geração desta sessão.")
            briefing = structure(state["answers"])
            if set(briefing.unknown) - OPTIONAL:
                raise HTTPException(422, "Preencha os campos obrigatórios antes de gerar.")
            try:
                generator = configured_generator()
            except StrategyUnavailable as error:
                raise HTTPException(501, str(error)) from error
            state["generations"] += 1
            save(key, state)
            active.add(key)
        try:
            generated, diagnostics = run_pipeline(briefing, generator, director, use_ai)
            with lock:
                _, state = session(authorization)
                state["html"] = generated.html
                state["site_spec"] = generated.spec.model_dump(mode="json")
                state["generation"] = diagnostics
                save(key, state)
                return view(state)
        except ValueError as error:
            raise HTTPException(422, str(error)) from error
        finally:
            with lock:
                active.discard(key)

    @app.post("/api/v1/beatrice/preview-link")
    def preview_link(authorization: str | None = Header(default=None)):
        with lock:
            key, state = session(authorization)
            rate(("preview-link", key), 20)
            if not state.get("html"):
                raise HTTPException(404, "Gere uma prévia primeiro.")
            expiry = min(state["expires"], int(time.time()) + 300)
            ticket = issue_ticket(preview_key, key, expiry, state["html"] + (state.get("site_spec") or {}).get("site_id", ""))
        return {"path": "/api/v1/beatrice/preview/full/" + ticket, "expires": expiry}

    @app.get("/api/v1/beatrice/preview/full/{ticket}", response_class=HTMLResponse)
    def full_preview(ticket: str, request: Request):
        with lock:
            rate(("full-preview", request.client.host), 30)
            parsed = parse_ticket(ticket)
            if parsed:
                key, expiry, proof = parsed
                now = int(time.time())
                state = app.state.store.get(key, now) if expiry > now else None
                html = state.get("html") if state else None
                revision = (state.get("site_spec") or {}).get("site_id", "") if state else ""
                if html and hmac.compare_digest(proof, signature(preview_key, key, expiry, html + revision)):
                    return preview_response(html, full_page=True)
        raise HTTPException(404, "Prévia expirada ou indisponível.")

    @app.get("/api/v1/beatrice/preview", response_class=HTMLResponse)
    def preview(authorization: str | None = Header(default=None)):
        with lock:
            key, state = session(authorization)
            rate(("preview", key), 20)
            if not state.get("html"):
                raise HTTPException(404, "Gere uma prévia primeiro.")
            return preview_response(state["html"])

    return app


def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


app = create_app()
