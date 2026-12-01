from dataclasses import dataclass
from pathlib import Path
import base64


@dataclass(frozen=True)
class Asset:
    id: str
    source: str
    license: str
    alt: str
    data_url: str


def resolve_asset(direction, approved_client=None, approved_generated=None):
    # Both optional inputs are trusted records supplied by the server, never URLs from a briefing.
    if approved_client:
        return approved_client
    if direction.image_need == "solar":
        file = Path(__file__).with_name("assets") / "solar-array.webp"
        if file.is_file():
            payload = base64.b64encode(file.read_bytes()).decode("ascii")
            return Asset("solar-array", "Ilustração original Beatrice", "Uso autorizado no projeto Beatrice",
                         "Ilustração técnica de painéis fotovoltaicos orientados para o sol",
                         f"data:image/webp;base64,{payload}")
    return approved_generated
