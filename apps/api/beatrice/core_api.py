import hashlib
import hmac
import re
import secrets
import time
from uuid import UUID
from zipfile import BadZipFile

from fastapi import APIRouter, Header, HTTPException, Request, Response
from fastapi.responses import HTMLResponse

from .core_contract import BriefingEdit, Generation, Page, ProjectBriefing, ProjectCreate
from .core_store import Conflict, RUNNING
from .preview import issue_ticket, parse_ticket, preview_response, signature


def public_job(job):
    return {key: job[key] for key in ("id", "status", "seed", "renderer", "created", "updated", "error")}


def router(rate_request, key, origins=()):
    parents = " ".join(origin for origin in origins if re.fullmatch(
        r"https?://[a-zA-Z0-9.-]+(?::[0-9]{1,5})?", origin)) or "'none'"
    api = APIRouter(prefix="/api/v1", tags=["Core Engine"])

    def repository(request):
        if request.app.state.core is None:
            raise HTTPException(503, "Armazenamento do Core Engine não configurado.")
        return request.app.state.core

    def access(request, project, authorization):
        repo = repository(request)
        if not authorization or not re.fullmatch(r"Bearer [A-Za-z0-9_-]{43}", authorization):
            raise HTTPException(401, "Credencial de projeto necessária.")
        owner = hashlib.sha256(authorization[7:].encode()).hexdigest()
        record = repo.project(project.hex, owner)
        if not record:
            raise HTTPException(404, "Projeto indisponível.")
        return repo, owner, record

    def job_for(request, project, job, authorization, *, completed=False):
        repo, _, record = access(request, project, authorization)
        entry = repo.job(job.hex)
        if not entry or entry["project"] != record["id"] or (completed and entry["status"] != "completed"):
            raise HTTPException(404, "Versão indisponível.")
        return entry, record

    def artifact(request, job, page=None):
        try:
            return request.app.state.core_storage.read(job, page)
        except (OSError, BadZipFile, KeyError, ValueError) as error:
            raise HTTPException(503, "Artefato indisponível.") from error

    @api.post("/projects", status_code=201)
    def create(payload: ProjectCreate, request: Request):
        repo = repository(request)
        rate_request(("create-core", request.client.host), 5)
        token = secrets.token_urlsafe(32)
        owner = hashlib.sha256(token.encode()).hexdigest()
        return {"token": token, **repo.create(owner, payload.briefing)}

    @api.get("/projects/{project}")
    def read(request: Request, project: UUID, authorization: str | None = Header(default=None)):
        return access(request, project, authorization)[2]

    @api.patch("/projects/{project}/briefing")
    def edit(payload: BriefingEdit, request: Request, project: UUID, authorization: str | None = Header(default=None)):
        repo, owner, record = access(request, project, authorization)
        updated = repo.edit(project.hex, owner, payload.revision, payload.briefing)
        if not updated:
            raise HTTPException(409, "Revisão desatualizada.")
        return updated

    @api.delete("/projects/{project}", status_code=204)
    def delete(request: Request, project: UUID, authorization: str | None = Header(default=None)):
        repo, owner, _ = access(request, project, authorization)
        repo.delete(project.hex, owner)
        return Response(status_code=204)

    @api.post("/projects/{project}/generations", status_code=202)
    def generate(payload: Generation, request: Request, project: UUID, authorization: str | None = Header(default=None)):
        repo, owner, record = access(request, project, authorization)
        briefing = ProjectBriefing.model_validate(record["briefing"]).model_dump_json()
        renderer = request.app.state.core_version
        fingerprint = hashlib.sha256(f"{renderer}:{payload.seed}:{int(payload.personalize)}:{briefing}".encode()).hexdigest()
        try:
            job = repo.enqueue(project.hex, owner, record["revision"], briefing, payload, fingerprint, renderer)
        except Conflict as error:
            raise HTTPException(409, str(error)) from error
        return public_job(job)

    @api.get("/projects/{project}/jobs/{job}")
    def status(request: Request, project: UUID, job: UUID, authorization: str | None = Header(default=None)):
        return public_job(job_for(request, project, job, authorization)[0])

    @api.post("/projects/{project}/jobs/{job}/cancel")
    def cancel(request: Request, project: UUID, job: UUID, authorization: str | None = Header(default=None)):
        entry, _ = job_for(request, project, job, authorization)
        if entry["status"] == "cancelled":
            return public_job(entry)
        if entry["status"] not in ("queued", *RUNNING) or not repository(request).transition(
                job.hex, entry["status"], "cancelled"):
            raise HTTPException(409, "O job mudou de estado. Consulte novamente.")
        return public_job({**entry, "status": "cancelled", "updated": int(time.time())})

    @api.get("/projects/{project}/versions")
    def versions(request: Request, project: UUID, authorization: str | None = Header(default=None)):
        repo, _, record = access(request, project, authorization)
        return [public_job(job) for job in repo.jobs(record["id"]) if job["status"] == "completed"]

    @api.get("/projects/{project}/versions/{job}/site-spec")
    def spec(request: Request, project: UUID, job: UUID, authorization: str | None = Header(default=None)):
        job_for(request, project, job, authorization, completed=True)
        return Response(artifact(request, job.hex, "site-spec.json"), media_type="application/json")

    @api.post("/projects/{project}/versions/{job}/restore")
    def restore(request: Request, project: UUID, job: UUID, revision: int,
                authorization: str | None = Header(default=None)):
        entry, _ = job_for(request, project, job, authorization, completed=True)
        repo, owner, _ = access(request, project, authorization)
        updated = repo.edit(project.hex, owner, revision, ProjectBriefing.model_validate_json(entry["briefing"]))
        if not updated:
            raise HTTPException(409, "Revisão desatualizada.")
        return updated

    @api.post("/projects/{project}/versions/{job}/preview-link")
    def preview_link(request: Request, project: UUID, job: UUID, authorization: str | None = Header(default=None)):
        _, record = job_for(request, project, job, authorization, completed=True)
        expiry = min(record["expires"], int(time.time()) + 300)
        ticket = issue_ticket(key, project.hex + job.hex, expiry, "core-preview")
        return {"path": f"/api/v1/core-preview/{ticket}/index.html",
                "embedded_path": f"/api/v1/core-embed/{ticket}/index.html", "expires": expiry}

    def show_preview(request: Request, ticket: str, page: Page, *, embedded=False):
        rate_request(("core-preview", request.client.host), 60)
        parsed = parse_ticket(ticket)
        if parsed:
            identity, expiry, proof = parsed
            if expiry > int(time.time()) and hmac.compare_digest(proof, signature(key, identity, expiry, "core-preview")):
                repo = repository(request)
                entry = repo.job(identity[32:])
                if entry and entry["status"] == "completed" and entry["project"] == identity[:32] and repo.ticket_project(identity[:32]):
                    response = preview_response(artifact(request, entry["id"], page), full_page=not embedded)
                    if embedded:
                        response.headers["Content-Security-Policy"] += f"; frame-ancestors {parents}"
                    return response
        raise HTTPException(404, "Prévia expirada ou indisponível.")

    @api.get("/core-preview/{ticket}/{page}", response_class=HTMLResponse)
    def preview(request: Request, ticket: str, page: Page):
        return show_preview(request, ticket, page)

    @api.get("/core-embed/{ticket}/{page}", response_class=HTMLResponse)
    def embedded_preview(request: Request, ticket: str, page: Page):
        return show_preview(request, ticket, page, embedded=True)

    @api.get("/projects/{project}/versions/{job}/export")
    def export(request: Request, project: UUID, job: UUID, authorization: str | None = Header(default=None)):
        job_for(request, project, job, authorization, completed=True)
        return Response(artifact(request, job.hex), media_type="application/zip",
                        headers={"Content-Disposition": 'attachment; filename="beatrice-site.zip"',
                                 "X-Content-Type-Options": "nosniff"})

    return api
