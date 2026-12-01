import importlib.util
import unittest
from pathlib import Path

path = Path(__file__).resolve().parents[1] / "packages/templates/auto-premium/render.py"
spec = importlib.util.spec_from_file_location("render", path)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class TemplateTest(unittest.TestCase):
    def test_escapes_input_and_marks_demo(self):
        result = module.render({"name": "<script>", "description": "Teste", "city": "Cidade", "services": [], "highlights": []})
        self.assertIn("&lt;script&gt;", result)
        self.assertIn("Demonstração independente", result)
        self.assertIn('content="noindex,nofollow"', result)

    def test_rejects_invalid_color(self):
        with self.assertRaises(ValueError):
            module.render({"primary": "red"})


if __name__ == "__main__":
    unittest.main()
