import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "apps/api"))
from pydantic import ValidationError

from beatrice.briefing import QUESTIONS, structure
from beatrice.generator import TemplateSiteGenerator
from beatrice.planner import plan
from beatrice.site_spec import SiteSpec
from beatrice.main import create_app
from beatrice.provider import Demonstration, OpenAI

BASE = "/api/v1/beatrice"
ANSWERS = ["Estúdio <script>alert(1)</script>", "Estética automotiva", "Lavagem, Polimento",
           "Motoristas", "Apresentar os serviços", "Azul escuro",
           "Galeria", "a definir", "WhatsApp"]


class BeatriceTest(unittest.TestCase):
    def setUp(self):
        self.client = self.enterContext(TestClient(create_app(":memory:", Demonstration())))

    def create(self, client=None):
        response = (client or self.client).post(BASE + "/sessions")
        self.assertEqual(response.status_code, 201)
        return {"Authorization": f"Bearer {response.json()['token']}"}

    def fill(self, headers, answers=ANSWERS):
        for field, text in zip(QUESTIONS, answers, strict=True):
            response = self.client.post(BASE + "/messages", headers=headers, json={"field": field, "text": text})
            self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def test_demo_flow_and_preview_isolation(self):
        owner = self.create()
        self.assertEqual(self.client.post(BASE + "/prototype", headers=owner).status_code, 409)
        result = self.fill(owner)
        self.assertEqual(result["mode"], "demo")
        self.assertIsNone(result["field"])
        self.assertEqual(result["briefing"]["unknown"], ["references"])
        result = self.client.post(BASE + "/prototype", headers=owner)
        self.assertEqual(result.json()["prototype"], "ready")
        self.assertEqual(result.json()["site_spec"]["template_id"], "auto-premium")
        other = self.create()
        self.assertEqual(self.client.get(BASE + "/preview", headers=other).status_code, 404)
        preview = self.client.get(BASE + "/preview", headers=owner)
        self.assertEqual(preview.status_code, 200)
        self.assertIn("sandbox;", preview.headers["content-security-policy"])
        self.assertEqual(preview.headers["cache-control"], "no-store")
        self.assertIn("Demonstração independente", preview.text)
        self.assertIn("Polimento", preview.text)
        self.assertIn("&lt;script&gt;", preview.text)
        self.assertNotIn("<script>", preview.text)
        self.assertNotIn("WhatsApp</li>", preview.text)
        edited = self.client.post(BASE + "/messages", headers=owner, json={"field": "visual", "text": "Verde"})
        self.assertEqual(edited.json()["prototype"], "none")
        self.assertEqual(self.client.get(BASE + "/preview", headers=owner).status_code, 404)
        self.assertEqual(self.client.delete(BASE + "/session", headers=owner).status_code, 204)
        self.assertEqual(self.client.get(BASE + "/session", headers=owner).status_code, 404)

    def test_validation_template_and_rate_limit(self):
        owner = self.create()
        for payload, expected in [
            ({"field": "business", "text": " "}, 422),
            ({"field": "business", "text": "x" * 501}, 422),
            ({"field": "services", "text": "Polimento"}, 409),
            ({"field": "business", "text": "x" * 4096}, 413),
        ]:
            self.assertEqual(self.client.post(BASE + "/messages", headers=owner, json=payload).status_code, expected)

        answers = ANSWERS.copy()
        answers[1] = "Padaria"
        self.fill(owner, answers)
        response = self.client.post(BASE + "/prototype", headers=owner)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["site_spec"]["template_id"], "commerce")
        for _ in range(4):
            self.create()
        self.assertEqual(self.client.post(BASE + "/sessions").status_code, 429)

    def test_nero_contract_preview_and_regeneration(self):
        owner = self.create()
        answers = ["Nero", "Loja de jogos", "Jogos físicos, videogames, lançamentos",
                   "Pessoas interessadas em videogames", "Facilitar atendimento e apresentar produtos",
                   "Cyberpunk", "Catálogo, categorias, destaques e contato, demonstração visual de chatbot, checkout",
                   "a definir", "WhatsApp"]
        selection = self.fill(owner, answers)["selection"]
        self.assertEqual(selection["category"], "commerce")
        self.assertEqual(selection["theme"], "cyberpunk")
        self.assertIn("chat-demo", selection["supported_features"])
        self.assertEqual(selection["unavailable_features"], ["checkout"])

        generated = self.client.post(BASE + "/prototype", headers=owner)
        self.assertEqual(generated.status_code, 200)
        spec = SiteSpec.model_validate(generated.json()["site_spec"])
        self.assertEqual(spec.schema_version, "2.0")
        self.assertEqual(spec.content.offerings, ("Jogos físicos", "videogames", "lançamentos"))
        response = self.client.get(BASE + "/preview", headers=owner)
        self.assertEqual(response.status_code, 200)
        self.assertIn("sandbox;", response.headers["content-security-policy"])
        self.assertIn('theme-cyberpunk', response.text)
        self.assertIn('name="viewport"', response.text)
        self.assertIn("@media (max-width:700px)", response.text)
        self.assertIn("prefers-reduced-motion", response.text)
        for fragment in ("Encontre seu próximo jogo", "Catálogo demonstrativo", "Categorias", "Em destaque",
                         "Sem envio de mensagens", "Dados comerciais a confirmar"):
            self.assertIn(fragment, response.text)
        for fragment in ("<script", "<form", "R$", "wa.me", "checkout"):
            self.assertNotIn(fragment, response.text)

        revision = self.client.post(BASE + "/messages", headers=owner,
                                    json={"field": "visual", "text": "Futurista"}).json()
        self.assertEqual(revision["selection"]["theme"], "futurista")
        self.assertIsNone(revision["site_spec"])
        self.assertEqual(self.client.get(BASE + "/preview", headers=owner).status_code, 404)
        regenerated = self.client.post(BASE + "/prototype", headers=owner).json()["site_spec"]
        self.assertNotEqual(regenerated["site_id"], str(spec.site_id))
        self.assertEqual(regenerated["visual_theme"], "futurista")

    def test_institutional_unknown_and_strategy(self):
        owner = self.create()
        answers = ["Instituto fictício", "Instituto cultural", "Formação, Pesquisa",
                   "Comunidade", "Apresentar atividades", "Corporativo",
                   "Agendamento, equipe, contato", "a definir", "a definir"]
        selection = self.fill(owner, answers)["selection"]
        self.assertEqual(selection["category"], "institutional")
        self.assertFalse(selection["generic_fallback"])
        self.assertEqual(selection["unavailable_features"], ["Agendamento", "equipe"])
        with patch.dict("os.environ", {"BEATRICE_SITE_STRATEGY": "ai"}):
            self.assertEqual(self.client.post(BASE + "/prototype", headers=owner).status_code, 501)
        self.assertEqual(self.client.post(BASE + "/prototype", headers=owner).status_code, 200)
        preview = self.client.get(BASE + "/preview", headers=owner).text
        self.assertIn("<h2>Sobre</h2>", preview)
        self.assertIn("<h2>Soluções</h2>", preview)

        fallback = plan(structure({"business": "Exemplo", "segment": "Outro", "services": "Solução"}))
        self.assertTrue(fallback.metadata.generic_fallback)
        staff = structure({"business": "Instituto", "segment": "Instituto cultural", "services": "Formação"})
        staff.team = ("Equipe de formação",)
        staff_spec = plan(staff)
        self.assertIn("team", staff_spec.sections)
        self.assertIn("<h2>Equipe</h2>", TemplateSiteGenerator().generate(staff_spec).html)
        with self.assertRaises(ValidationError):
            SiteSpec.model_validate({**fallback.model_dump(), "asset_references": ["https://example.com"]})
        with self.assertRaises(ValidationError):
            SiteSpec.model_validate({**fallback.model_dump(), "script": "<script></script>"})
        with self.assertRaises(ValueError):
            TemplateSiteGenerator().generate(fallback.model_copy(update={"sections": ("hero", "contact")}))

    def test_theme_matrix_and_text_escaping(self):
        generator = TemplateSiteGenerator()
        for theme in ("minimalista", "premium", "corporativo", "futurista", "cyberpunk"):
            spec = plan(structure({"business": "Empresa <img>", "segment": "Serviços",
                                   "services": "<script>alert(1)</script>", "visual": theme}))
            generated = generator.generate(spec)
            self.assertEqual(spec.visual_theme, theme)
            self.assertIn(f'theme-{theme}', generated.html)
            self.assertNotIn("<script>", generated.html)
            self.assertNotIn("<img>", generated.html)
            self.assertIn("&lt;script&gt;", generated.html)

    def test_persistence(self):
        with tempfile.TemporaryDirectory() as folder:
            path = str(Path(folder) / "beatrice.db")
            with TestClient(create_app(path, Demonstration())) as first:
                owner = self.create(first)
            with TestClient(create_app(path, Demonstration())) as second:
                response = second.get(BASE + "/session", headers=owner)
                self.assertEqual(response.json()["field"], "business")

    def test_expiry_and_persisted_budget(self):
        with patch("beatrice.main.time.time", return_value=100):
            owner = self.create()
        with patch("beatrice.main.time.time", return_value=3701):
            self.assertEqual(self.client.get(BASE + "/session", headers=owner).status_code, 404)
            self.create()
        with patch("beatrice.main.time.time", return_value=100):
            self.assertEqual(self.client.get(BASE + "/session", headers=owner).status_code, 404)

        with tempfile.TemporaryDirectory() as folder:
            path = str(Path(folder) / "beatrice.db")
            with TestClient(create_app(path, Demonstration())) as first:
                self.assertTrue(first.app.state.store.reserve_ai("2026-11-22", 1))
            with TestClient(create_app(path, Demonstration())) as second:
                self.assertFalse(second.app.state.store.reserve_ai("2026-11-22", 1))
                self.assertTrue(second.app.state.store.reserve_ai("2026-11-23", 1))

    def test_provider_validation_and_budget(self):
        calls = []

        def respond(request):
            calls.append(request)
            return httpx.Response(200, json={"choices": [{"message": {"content": '{"question":"Qual é o seu segmento?"}'}}]})

        provider = OpenAI("not-a-key", "test-model", 1, httpx.MockTransport(respond))
        self.assertEqual(provider.question("Pergunta canônica"), "Qual é o seu segmento?")
        self.assertEqual(provider.question("Pergunta canônica"), "Pergunta canônica")
        self.assertEqual(len(calls), 1)

        provider = OpenAI("not-a-key", "test-model", 1, httpx.MockTransport(
            lambda request: httpx.Response(200, json={"choices": [{"message": {"content": "inválido"}}]})
        ))
        self.assertEqual(provider.question("Pergunta canônica"), "Pergunta canônica")


if __name__ == "__main__":
    unittest.main()
