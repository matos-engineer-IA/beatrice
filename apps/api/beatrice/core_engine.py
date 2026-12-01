"""Motor offline compartilhado por worker, CLI e testes."""
import hashlib
import logging
import os
from pathlib import Path
import time
from uuid import UUID, uuid5

from .artifacts import LocalStorageProvider, package
from .briefing import structure
from .core_contract import ProjectBriefing, WebsiteSpec, pages_for
from .gemini import GeminiDirector, SuggestionCache, configured_llm
from .generator import configured_generator
from .interactive import MANIFEST, REVEAL_CSS
from .pipeline import generate

log = logging.getLogger(__name__)
SITE_FILES = (
    "artifacts.py", "assets.py", "assets/solar-array.webp", "briefing.py", "classification.py",
    "core_contract.py", "core_engine.py", "creative.py", "creative_contract.py", "editorial.css",
    "editorial_renderer.py", "generator.py", "interactive.py", "pipeline.py", "planner.py", "registry.py", "site.css", "site_spec.py",
)


def renderer_version():
    package_dir = Path(__file__).parent
    files = [package_dir / name for name in SITE_FILES]
    files.append(package_dir.parents[2] / "packages/templates/auto-premium/render.py")
    files.extend((MANIFEST, REVEAL_CSS))
    digest = hashlib.sha256()
    for path in files:
        digest.update(hashlib.sha256(path.read_bytes()).digest())
    return digest.hexdigest()


def render_project(job, director=None, on_render=None, on_validate=None):
    briefing = ProjectBriefing.model_validate_json(job["briefing"])
    facts = structure(briefing.model_dump(exclude_none=True, exclude={"schema_version"}))
    identity = uuid5(UUID(job["project"]), f'{job["seed"]}:{job["renderer"]}:{briefing.model_dump_json()}')
    generated, diagnostics = generate(facts, configured_generator(), director, bool(job["personalize"]),
                                      site_id=identity, seed=job["seed"], on_render=on_render)
    website = WebsiteSpec(project_id=job["project"], revision_id=job["id"], seed=job["seed"],
                          renderer_version=job["renderer"], site=generated.spec, pages=pages_for(generated.spec))
    if on_validate:
        on_validate()
    return package(website, generated.html, diagnostics)


def storage_from_env():
    path = os.getenv("BEATRICE_CORE_STORAGE")
    return LocalStorageProvider(path) if path else None


class JobStopped(Exception):
    pass


class Worker:
    def __init__(self, repository, storage, provider=None):
        self.repository = repository
        self.storage = storage
        self.provider = provider if provider is not None else configured_llm()
        self.version = renderer_version()
        self.cache = SuggestionCache()
        self.daily = min(20, max(0, int(os.getenv("LLM_DAILY_CALLS", "0"))))

    def consume(self):
        job = self.repository.claim()
        if not job:
            return False
        state = "planning"
        started = time.perf_counter()
        last = started

        def move(target):
            nonlocal state, last
            if not self.repository.transition(job["id"], state, target):
                raise JobStopped
            now = time.perf_counter()
            log.info("core job=%s project=%s stage=%s duration_ms=%.2f",
                     job["id"], job["project"], state, (now - last) * 1000)
            state, last = target, now

        try:
            if job["renderer"] != self.version:
                self.repository.transition(job["id"], state, "failed", "renderer_changed")
                return True
            director = GeminiDirector(self.provider, lambda: self.daily > 0 and self.repository.reserve(
                job["project"], int(time.time()), self.daily), self.cache, job["project"])
            data = render_project(job, director, lambda: move("rendering"), lambda: move("validating"))
            self.storage.write(job["id"], data)
            move("completed")
            log.info("core job=%s result=completed bytes=%s duration_ms=%.2f",
                     job["id"], len(data), (time.perf_counter() - started) * 1000)
        except JobStopped:
            self.storage.path(job["id"]).unlink(missing_ok=True)
        except Exception:
            self.repository.transition(job["id"], state, "failed", "generation_failed")
            self.storage.path(job["id"]).unlink(missing_ok=True)
            log.warning("core job=%s stage=%s result=failed", job["id"], state)
        return True

    def cleanup(self):
        now = int(time.time())
        self.repository.cleanup(now)
        for path in self.storage.root.glob("*.zip"):
            if len(path.stem) != 32:
                continue
            try:
                if now - path.stat().st_mtime > 180 and not self.repository.job(path.stem):
                    path.unlink(missing_ok=True)
            except FileNotFoundError:
                continue
        for path in self.storage.root.glob(".artifact-*"):
            try:
                if now - path.stat().st_mtime > 180:
                    path.unlink(missing_ok=True)
            except FileNotFoundError:
                continue
