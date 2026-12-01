import json
import os
import sys
import unittest
from decimal import Decimal
from pathlib import Path
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "apps/api"))
from beatrice.briefing import QUESTIONS, structure
from beatrice.creative import baseline
from beatrice.creative_provider import CreativeConfig, ResponsesCreativeDirector
from beatrice.generator import TemplateSiteGenerator
from beatrice.main import create_app
from beatrice.pipeline import generate, validate_quality
from beatrice.planner import plan
from beatrice.provider import Demonstration
from beatrice.store import Store
from scripts.creative_examples import EXAMPLES

BASE = "/api/v1/beatrice"
CONFIG = CreativeConfig("fake", "fake-model", Decimal("1"), Decimal("3"), 100000, 200000)


class CreativeTest(unittest.TestCase):
    def test_three_distinct_designs(self):
        for case, composition, layout in (
            ("nero", "storefront", "type-led"),
            ("energia-solar", "technical", "image-led"),
            ("arquitetura", "editorial", "asymmetric"),
        ):
            with self.subTest(case=case):
                site, qa = generate(structure(EXAMPLES[case]), TemplateSiteGenerator())
                self.assertEqual(site.spec.schema_version, "2.0")
                self.assertEqual(site.spec.creative.direction.composition, composition)
                self.assertIn(f"layout-{layout}", site.html)
                self.assertEqual(qa["mode"], "deterministic")
                self.assertEqual(qa["quality"]["policy"], "passed")
                if case == "energia-solar":
                    self.assertIn("data:image/webp;base64,", site.html)
                    self.assertIn("Solicitação de orçamento", site.html)
                    self.assertIn("Etapas de um projeto", site.html)
                    self.assertIn("<details>", site.html)
                    self.assertEqual(qa["asset"]["id"], "solar-array")

    def test_responses_planning_and_copy_then_validation(self):
        briefing = structure({**EXAMPLES["energia-solar"], "contact": "WhatsApp"})
        spec = plan(briefing)
        seed = baseline(spec)
        editorial = seed.editorial.model_copy(update={"headline": "Seu projeto solar em perspectiva"})
        requests = []

        def response(request):
            payload = json.loads(request.content)
            self.assertEqual(request.url.path, "/v1/responses")
            self.assertTrue(payload["text"]["format"]["strict"])
            self.assertFalse(payload["store"])
            self.assertNotIn("WhatsApp", payload["input"])
            requests.append(payload)
            model = seed.direction if len(requests) % 2 else editorial
            return httpx.Response(200, json={"status": "completed",
                "usage": {"input_tokens": 500, "output_tokens": 450},
                "output": [{"type": "message", "content": [{"type": "output_text", "text": model.model_dump_json()}]}]})

        director = ResponsesCreativeDirector(CONFIG, lambda *args: True, httpx.MockTransport(response))
        site, qa = generate(briefing, TemplateSiteGenerator(), director, requested_ai=True)
        self.assertEqual(qa["mode"], "openai")
        self.assertEqual([r["text"]["format"]["name"] for r in requests], ["Direction", "Editorial"])
        self.assertIn("Seu projeto solar em perspectiva", site.html)
        self.assertIn("Texto sugerido por IA", site.html)
        self.assertEqual(director.estimate(6000, 1600), 10800)

        editorial = editorial.model_copy(update={"headline": "Economize 80% garantido"})
        site, qa = generate(briefing, TemplateSiteGenerator(), director, requested_ai=True)
        self.assertEqual(qa["mode"], "fallback")
        self.assertNotIn("80%", site.html)
        self.assertEqual(qa["reason"], "invalid_editorial")

    def test_retry_and_budget_atomicity(self):
        used = []

        def fail(request):
            used.append(request)
            return httpx.Response(429)

        director = ResponsesCreativeDirector(CONFIG, lambda *args: True, httpx.MockTransport(fail))
        _, qa = generate(structure(EXAMPLES["nero"]), TemplateSiteGenerator(), director, requested_ai=True)
        self.assertEqual(qa["mode"], "fallback")
        self.assertEqual(len(used), 2)
        store = Store(":memory:")
        self.addCleanup(store.close)
        self.assertTrue(store.reserve_creative("2026-11-01", "2026-11", 5, 6, 12))
        self.assertFalse(store.reserve_creative("2026-11-01", "2026-11", 4, 6, 12))
        self.assertTrue(store.reserve_creative("2026-11-02", "2026-11", 6, 6, 12))
        self.assertFalse(store.reserve_creative("2026-11-03", "2026-11", 2, 6, 12))

    def test_preview_access_and_revocation(self):
        with patch.dict(os.environ, {"OPENAI_API_KEY": ""}):
            app = create_app(":memory:", Demonstration())
        with TestClient(app) as client:
            start = client.post(BASE + "/sessions").json()
            headers = {"Authorization": "Bearer " + start["token"]}
            example = {**EXAMPLES["nero"], "references": "a definir", "contact": "a definir"}
            for field in QUESTIONS:
                self.assertEqual(client.post(BASE + "/messages", json={"field": field, "text": example[field]},
                                             headers=headers).status_code, 200)
            generated = client.post(BASE + "/prototype", json={"creative_ai": True}, headers=headers).json()
            self.assertEqual(generated["generation"]["mode"], "fallback")
            self.assertEqual(generated["generation"]["reason"], "not_configured")
            self.assertEqual(client.post(BASE + "/preview-link").status_code, 401)
            ticket = client.post(BASE + "/preview-link", headers=headers).json()
            preview = client.get(ticket["path"])
            self.assertEqual(preview.status_code, 200)
            self.assertIn("frame-ancestors 'none'", preview.headers["content-security-policy"])
            self.assertEqual(preview.headers["cache-control"], "no-store")
            tampered = ticket["path"][:-1] + ("a" if ticket["path"][-1] != "a" else "b")
            self.assertEqual(client.get(tampered).status_code, 404)
            edited = client.post(BASE + "/messages", headers=headers, json={"field": "references", "text": "Outra"})
            self.assertEqual(edited.status_code, 200)
            self.assertEqual(client.get(ticket["path"]).status_code, 404)
            self.assertEqual(client.post(BASE + "/prototype", headers=headers).status_code, 200)
            self.assertEqual(client.get(ticket["path"]).status_code, 404)

    def test_quality_rejects_broken_anchors_and_scripts(self):
        for html in ('<h1>Título</h1><a href="#missing">Link</a>', '<h1>Título</h1><script></script>'):
            with self.assertRaises(ValueError):
                validate_quality(html)
