"""Published effect metadata and deterministic selection of portable enhancements."""
import json
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, ConfigDict, StrictInt, model_validator

ENGINE = Path(__file__).resolve().parents[3] / "packages" / "interactive-engine"
MANIFEST = ENGINE / "manifest.json"
REVEAL_CSS = ENGINE / "effects" / "clip-path-reveal" / "portable.css"


@lru_cache(maxsize=1)
def catalog():
    entries = json.loads(MANIFEST.read_text(encoding="utf-8"))["effects"]
    return {entry["id"]: entry for entry in entries}


class Parameters(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)
    duration_ms: StrictInt
    direction: Literal["diagonal"]


class InteractiveEffect(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)
    effect_id: Literal["motion.clip-path-reveal.v1"]
    effect_version: Literal[1]
    target_component: Literal["hero-media"]
    trigger: Literal["load"]
    preset: Literal["architectural"]
    quality_profile: Literal["low"]
    fallback: Literal["static"]
    parameters: Parameters

    @model_validator(mode="after")
    def validate_registry(self):
        entry = catalog()[self.effect_id]
        portable = entry["portable"]
        if self.effect_version != entry["version"] or any(getattr(self, key) != value
                                                          for key, value in portable.items()):
            raise ValueError("Configuração interativa indisponível.")
        duration = entry["parameters"]["duration_ms"]
        if not duration["min"] <= self.parameters.duration_ms <= duration["max"]:
            raise ValueError("Duração fora dos limites do efeito.")
        return self


def select_effects(site, asset):
    if not asset or "hero" not in site.sections:
        return ()
    entry = catalog()["motion.clip-path-reveal.v1"]
    if entry["implementation"] != "implemented" or not entry.get("portable"):
        return ()
    rule = entry["parameters"]["duration_ms"]
    return (InteractiveEffect(effect_id=entry["id"], effect_version=entry["version"],
                              **entry["portable"],
                              parameters=Parameters(duration_ms=rule["default"], direction="diagonal")),)
