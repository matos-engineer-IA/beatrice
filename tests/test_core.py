import hashlib
import io
import json
import os
from pathlib import Path
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from types import SimpleNamespace
import unittest
from unittest.mock import patch
from zipfile import ZipFile

import httpx
from fastapi.testclient import TestClient
from pydantic import ValidationError

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "apps/api"))
from beatrice.artifacts import LocalStorageProvider
from beatrice.briefing import structure
from beatrice.classification import classify
from beatrice.core_contract import Generation, ProjectBriefing, WebsiteSpec
from beatrice.core_engine import Worker, render_project, renderer_version
from beatrice.core_store import CoreStore
from beatrice.creative_provider import CreativeUnavailable
from beatrice.gemini import DesignSuggestion, GeminiProvider, configured_llm
from beatrice.main import create_app
from beatrice.planner import normalize, plan
from beatrice.store import Store
from scripts.creative_examples import EXAMPLES

FIXTURE = Path(__file__).with_name("fixtures") / "nero-briefing.json"
BASE = "/api/v1/projects"
PROJECT_ID = "a" * 32
JOB_ID = "b" * 32


def render(briefing, seed=0, personalize=False):
    return render_project({
        "briefing": ProjectBriefing.model_validate(briefing).model_dump_json(),
        "project": PROJECT_ID, "id": JOB_ID, "seed": seed,
        "renderer": renderer_version(), "personalize": personalize,
    })


class CoreTest(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch.dict(os.environ, {"LLM_ENABLED": "false"}))
        self.inputs = json.loads(FIXTURE.read_text())
        directory = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.storage = LocalStorageProvider(directory / "artifacts")
        self.db = str(directory / "core.sqlite3")
        self.client = self.enterContext(TestClient(create_app(self.db, core_storage=self.storage)))
        self.store = Store(self.db)
        self.addCleanup(self.store.close)
        self.repo = CoreStore(self.store)
        self.worker = Worker(self.repo, self.storage)

    def create(self, briefing=None):
        response = self.client.post(BASE, json={"briefing": briefing or self.inputs, "retention_accepted": True})
        self.assertEqual(response.status_code, 201, response.text)
        record = response.json()
        return BASE + "/" + record["id"], {"Authorization": "Bearer " + record["token"]}

    def test_persist_preview_export_and_regenerate_without_llm(self):
        url, owner = self.create()
        _, intruder = self.create()
        job = self.client.post(url + "/generations", headers=owner, json={}).json()
        self.assertEqual(job["status"], "queued")
        self.assertEqual(self.client.post(url + "/generations", headers=owner, json={}).json()["id"], job["id"])
        self.assertEqual(self.client.get(url, headers=intruder).status_code, 404)
        with patch("beatrice.gemini.GeminiProvider.suggest", side_effect=AssertionError("network")) as external:
            self.assertTrue(self.worker.consume())
            external.assert_not_called()
        self.assertEqual(self.client.get(url + "/jobs/" + job["id"], headers=owner).json()["status"], "completed")
        version = url + "/versions/" + job["id"]
        preview_links = self.client.post(version + "/preview-link", headers=owner).json()
        path = preview_links["path"]
        embedded = self.client.get(preview_links["embedded_path"])
        self.assertEqual(embedded.status_code, 200)
        self.assertIn("sandbox;", embedded.headers["Content-Security-Policy"])
        self.assertIn("frame-ancestors", embedded.headers["Content-Security-Policy"])
        self.assertEqual(embedded.content, self.client.get(path).content)
        home = self.client.get(path)
        self.assertEqual(home.status_code, 200)
        self.assertIn('href="ofertas.html"', home.text)
        self.assertIn("sandbox", home.headers["content-security-policy"])
        self.assertIn("noindex", home.headers["x-robots-tag"])
        self.assertIn("Jogos físicos", self.client.get(path.replace("index.html", "ofertas.html")).text)
        self.assertEqual(self.client.get(path.replace("index.html", "site-spec.json")).status_code, 422)
        self.assertEqual(self.client.get(version + "/export", headers=intruder).status_code, 404)
        export = self.client.get(version + "/export", headers=owner)
        self.assertEqual(export.status_code, 200)
        with ZipFile(io.BytesIO(export.content)) as archive:
            website = WebsiteSpec.model_validate_json(archive.read("site-spec.json"))
            self.assertEqual(website.site.creative.mode, "deterministic")
            self.assertEqual(website.site.template_id, "commerce")
            self.assertNotIn(owner["Authorization"][7:].encode(), b"".join(archive.read(x) for x in archive.namelist()))
            checksums = json.loads(archive.read("manifest.json"))
            for name, checksum in checksums.items():
                self.assertEqual(hashlib.sha256(archive.read(name)).hexdigest(), checksum)

        edit = {"briefing": {**self.inputs, "business": "Nero Jogos"}, "revision": 1}
        self.assertEqual(self.client.patch(url + "/briefing", headers=owner, json=edit).status_code, 200)
        self.assertEqual(self.client.patch(url + "/briefing", headers=owner, json=edit).status_code, 409)
        new = self.client.post(url + "/generations", headers=owner, json={}).json()
        self.assertNotEqual(new["id"], job["id"])
        self.assertTrue(self.worker.consume())
        self.assertEqual(len(self.client.get(url + "/versions", headers=owner).json()), 2)
        restored = self.client.post(version + "/restore?revision=2", headers=owner)
        self.assertEqual(restored.json()["briefing"]["business"], "Nero")
        with TestClient(create_app(self.db, core_storage=self.storage)) as restarted:
            self.assertEqual(restarted.get(version + "/export", headers=owner).content, export.content)
        self.assertEqual(self.client.delete(url, headers=owner).status_code, 204)
        self.assertEqual(self.client.get(path).status_code, 404)
        artifact = self.storage.path(job["id"])
        os.utime(artifact, (0, 0))
        self.worker.cleanup()
        self.assertFalse(artifact.exists())

    def test_concurrent_claim_and_interrupted_job(self):
        url, owner = self.create()
        queued = self.client.post(url + "/generations", headers=owner, json={"request_key": "a"}).json()
        another = Store(self.db)
        self.addCleanup(another.close)
        second = CoreStore(another)
        with ThreadPoolExecutor(max_workers=2) as pool:
            claimed = list(pool.map(lambda repo: repo.claim(), [self.repo, second]))
        self.assertEqual(sum(job is not None for job in claimed), 1)
        with self.store.connection() as conn:
            conn.execute("UPDATE core_jobs_v1 SET updated=0")
        self.worker.cleanup()
        self.assertEqual(self.repo.job(queued["id"])["error"], "interrupted")
        self.assertEqual(self.client.post(url + "/generations", headers=owner, json={"seed": 2, "request_key": "a"}).status_code, 409)
        other = self.client.post(url + "/generations", headers=owner, json={"request_key": "retry"}).json()
        cancel = self.client.post(url + "/jobs/" + other["id"] + "/cancel", headers=owner)
        self.assertEqual(cancel.json()["status"], "cancelled")
        self.assertFalse(self.worker.consume())

    def test_offline_cases_and_reproducibility(self):
        self.assertEqual(render(self.inputs, 42), render(self.inputs, 42))
        with ZipFile(io.BytesIO(render(self.inputs, 0))) as normal, ZipFile(io.BytesIO(render(self.inputs, 1))) as alternate:
            self.assertNotEqual(normal.read("index.html"), alternate.read("index.html"))
            for revision in normal, alternate:
                site = WebsiteSpec.model_validate_json(revision.read("site-spec.json"))
                self.assertEqual(site.site.creative.direction.order[0], "about" if revision is alternate else "offerings")
        for theme in ("industrial", "brutalista", "editorial"):
            with ZipFile(io.BytesIO(render({**self.inputs, "visual": theme}))) as archive:
                self.assertIn(f"theme-{theme}".encode(), archive.read("index.html"))
        cases = [("energia-solar", "image-led"), ("arquitetura", "asymmetric")]
        cases += [("auto", "ESTÉTICA AUTOMOTIVA"), ("unknown", "Conheça nosso trabalho")]
        values = {**EXAMPLES, "auto": {**self.inputs, "segment": "Estética automotiva", "visual": "premium"},
                  "unknown": {**self.inputs, "segment": "Segmento singular"}}
        for case, marker in cases:
            with self.subTest(case=case), ZipFile(io.BytesIO(render(values[case]))) as archive:
                self.assertIn(marker, archive.read("index.html").decode())
                self.assertIn("Ver lista de ofertas", archive.read("ofertas.html").decode())
        for segment in ("Loja de jogos", "Loja gamer", "Comércio de videogames", "Games e consoles"):
            self.assertEqual(classify(normalize(segment)).niche, "gaming")
        self.assertTrue(plan(structure(values["unknown"])).metadata.generic_fallback)
        typo = classify(normalize("Loja gmer"))
        self.assertEqual((typo.niche, typo.rule), ("gaming", "approximate_alias"))
        feature_plan = plan(structure({**values["arquitetura"], "features": "galeria, checkout"}))
        self.assertEqual(feature_plan.unavailable_features, ("galeria", "checkout"))

    def test_portfolio_registry_presets_are_not_automatically_exported(self):
        from beatrice.interactive import catalog

        entries = catalog()
        self.assertEqual(len(entries), 10)
        configs = [entry["portfolio"] for entry in entries.values()]
        self.assertEqual(len({config["study"] for config in configs}), 10)
        self.assertTrue(all(config["trigger"] == "on-demand" and config["max_active_studies"] == 1
                            and not config["exportable"] for config in configs))
        portable = [effect for effect in entries.values() if "portable" in effect]
        self.assertEqual([effect["id"] for effect in portable], ["motion.clip-path-reveal.v1"])

    def test_portable_effect_contract_and_zip(self):
        with ZipFile(io.BytesIO(render(EXAMPLES["energia-solar"]))) as archive:
            data = json.loads(archive.read("site-spec.json"))
            site = WebsiteSpec.model_validate(data)
            effect, = site.site.interactive_effects
            self.assertEqual(effect.effect_id, "motion.clip-path-reveal.v1")
            html = archive.read("index.html")
            self.assertIn(b"data-ti-architectural", html)
            self.assertIn(b"prefers-reduced-motion: no-preference", html)
            self.assertNotIn(b"<script", html)
            self.assertEqual(hashlib.sha256(html).hexdigest(), json.loads(archive.read("manifest.json"))["index.html"])
            for key, value in (("effect_id", "motion.untrusted.v1"), ("effect_version", 2),
                               ("target_component", "body"), ("preset", "unknown"),
                               ("parameters", {"direction": "diagonal", "duration_ms": 2001})):
                with self.subTest(field=key):
                    candidate = {**effect.model_dump(), key: value}
                    with self.assertRaises(ValidationError):
                        type(effect).model_validate(candidate)
            data["site"].pop("interactive_effects")
            self.assertEqual(WebsiteSpec.model_validate(data).site.interactive_effects, ())
        with ZipFile(io.BytesIO(render(self.inputs))) as archive:
            self.assertNotIn(b"data-ti-architectural", archive.read("index.html"))

    def test_untrusted_inputs(self):
        invalid = self.client.post(BASE, json={"retention_accepted": False, "briefing": {"secret": "do-not-echo"}})
        self.assertEqual(invalid.status_code, 422)
        self.assertNotIn("do-not-echo", invalid.text)
        self.assertEqual(self.client.post(BASE, content=b"x" * 4097).status_code, 413)
        with self.assertRaises(ValueError):
            self.storage.path("../../etc/passwd")
        with ZipFile(io.BytesIO(render({**self.inputs, "business": "<script>alert(1)</script>"}))) as archive:
            for page in ("index.html", "ofertas.html"):
                self.assertNotIn(b"<script>", archive.read(page))
                self.assertIn(b"&lt;script&gt;", archive.read(page))
            malformed = json.loads(archive.read("site-spec.json"))
            malformed["pages"][1]["path"] = "../secret"
            with self.assertRaises(ValidationError):
                WebsiteSpec.model_validate(malformed)

    def test_gemini_projection_quota_and_fallback(self):
        class Fake:
            def __init__(self):
                self.requests = []

            def suggest(self, projection):
                self.requests.append(projection)
                return DesignSuggestion(typography="sans", density="airy")

        fake = Fake()
        worker = Worker(self.repo, self.storage, fake)
        worker.daily = 1
        url, owner = self.create({**self.inputs, "business": "Cliente confidencial", "objective": "contact@example.invalid"})
        for seed in (0, 1):
            job = self.client.post(url + "/generations", headers=owner, json={"personalize": True, "seed": seed}).json()
            self.assertTrue(worker.consume())
            with ZipFile(io.BytesIO(self.storage.read(job["id"]))) as archive:
                self.assertEqual(json.loads(archive.read("qa.json"))["mode"], "gemini")
        self.assertEqual(len(fake.requests), 1)
        self.assertEqual(set(json.loads(fake.requests[0])), {"niche", "category", "theme", "composition"})
        self.assertNotIn("confidencial", fake.requests[0])
        other, other_owner = self.create()
        job = self.client.post(other + "/generations", headers=other_owner, json={"personalize": True}).json()
        self.assertTrue(worker.consume())
        with ZipFile(io.BytesIO(self.storage.read(job["id"]))) as archive:
            self.assertEqual(json.loads(archive.read("qa.json"))["reason"], "quota_exceeded")
        unknown, unknown_owner = self.create({**self.inputs, "segment": "Texto privado sem alias"})
        job = self.client.post(unknown + "/generations", headers=unknown_owner, json={"personalize": True}).json()
        self.assertTrue(worker.consume())
        with ZipFile(io.BytesIO(self.storage.read(job["id"]))) as archive:
            self.assertEqual(json.loads(archive.read("qa.json"))["reason"], "projection_unavailable")

    def test_sdk_adapter_with_mocked_sdk(self):
        class SDKError(Exception):
            def __init__(self, code):
                self.code = code

        class Client:
            def __init__(self, **kwargs):
                self.models = self

            def __enter__(self):
                return self

            def __exit__(self, *exc):
                pass

            def generate_content(self, **kwargs):
                if isinstance(result, Exception):
                    raise result
                return SimpleNamespace(text=result, usage_metadata=None)

        types = SimpleNamespace(**{name: dict for name in
            ("HttpOptions", "HttpRetryOptions", "GenerateContentConfig", "ThinkingConfig")})
        sdk = SimpleNamespace(Client=Client, types=types)
        provider = GeminiProvider("test-key", "test-model")
        with patch.dict(sys.modules, {"google": SimpleNamespace(genai=sdk), "google.genai": sdk}):
            result = '{"typography":"mono","density":"balanced"}'
            self.assertEqual(provider.suggest("{}").typography, "mono")
            for result, reason in (('{"typography":"evil"}', "invalid_response"),
                                   (httpx.ReadTimeout("test"), "timeout"), (SDKError(429), "rate_limited"),
                                   (SDKError(500), "provider_failure")):
                with self.assertRaisesRegex(CreativeUnavailable, reason):
                    provider.suggest("{}")
        with patch.dict(os.environ, {"LLM_ENABLED": "true", "LLM_PROVIDER": "gemini", "GEMINI_API_KEY": ""}):
            self.assertEqual(configured_llm().reason, "missing_configuration")


@unittest.skipUnless(os.getenv("BEATRICE_TEST_POSTGRES_DSN"), "configure uma instância PostgreSQL de testes")
class PostgreSQLCoreTest(unittest.TestCase):
    def test_postgresql_claim_and_version(self):
        database = os.environ["BEATRICE_TEST_POSTGRES_DSN"]
        directory = Path(self.enterContext(tempfile.TemporaryDirectory()))
        storage = LocalStorageProvider(directory / "artifacts")
        store = Store(database)
        self.addCleanup(store.close)
        repo = CoreStore(store)
        other = Store(database)
        self.addCleanup(other.close)
        second = CoreStore(other)
        briefing = ProjectBriefing.model_validate_json(FIXTURE.read_bytes())
        owner = "test-" + os.urandom(12).hex()
        project = repo.create(owner, briefing)
        self.addCleanup(repo.delete, project["id"], owner)
        version = renderer_version()
        job = repo.enqueue(project["id"], owner, 1, briefing.model_dump_json(),
                           Generation(), "integration-test", version)
        self.assertTrue(Worker(second, storage).consume())
        self.assertEqual(repo.job(job["id"])["status"], "completed")
        self.assertEqual(len(repo.jobs(project["id"])), 1)
        self.assertIn(b"Demonstra", storage.read(job["id"], "index.html"))
        repo.delete(project["id"], owner)
        self.assertIsNone(repo.job(job["id"]))
