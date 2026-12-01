import re
import unicodedata
from typing import Protocol

from .briefing import Briefing
from .classification import classify
from .registry import FEATURES, THEMES, TEMPLATES, layout_for
from .site_spec import Category, Contract, SiteContent, SiteMetadata, SiteSpec, ThemeName


class Interpretation(Contract):
    category: Category
    theme: ThemeName | None = None


class Interpreter(Protocol):
    def __call__(self, briefing: Briefing) -> Interpretation: ...


def normalize(text):
    text = unicodedata.normalize("NFKD", text.casefold())
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in text if not unicodedata.combining(c))).strip()


def matches(text, term):
    return f" {term} " in f" {text} "


def items(text):
    return tuple(dict.fromkeys(part.strip() for part in re.split(r"[,;\n]+", text) if part.strip()))[:12]


def plan(briefing: Briefing, interpret_unknown: Interpreter | None = None) -> SiteSpec:
    facts, preferences = briefing.confirmed, briefing.preferences
    segment = normalize(facts.get("segment", ""))
    if not segment:
        raise ValueError("Informe o segmento antes de gerar a demonstração.")

    classification = classify(segment)
    match = TEMPLATES[classification.template] if classification.score else None
    suggestion = Interpretation.model_validate(interpret_unknown(briefing)) if not match and interpret_unknown else None
    entry = match or TEMPLATES[suggestion.category if suggestion else "institutional"]
    visual = normalize(preferences.get("visual", ""))
    theme = next((name for name in THEMES if matches(visual, name)), None)
    theme = theme or (suggestion.theme if suggestion else None) or entry.theme
    if theme not in entry.variations:
        entry = TEMPLATES[entry.category]
    if not all(facts.get(field) for field in entry.required_content):
        raise ValueError("Informe nome, segmento e pelo menos uma oferta.")

    requested = items(preferences.get("features", ""))
    supported, unavailable = [], []
    for label in requested:
        value = normalize(label)
        # A phone number, a live chatbot or any URL is never wired by the renderer.
        found = [key for key, rule in FEATURES.items() if any(matches(value, alias) for alias in rule.aliases)]
        if any(FEATURES[key].availability == "unavailable" for key in found):
            unavailable.append(label)
            continue
        if "gallery" in found and FEATURES["gallery"].availability == "requires_media" and entry.id != "auto-premium":
            found.remove("gallery")
            unavailable.append(label)
        if "chat-demo" in found and any(matches(value, word) for word in ("real", "integrado", "funcional")):
            found.remove("chat-demo")
            unavailable.append(label)
        supported.extend(key for key in found if key in entry.features)
        if not found or any(key not in entry.features for key in found):
            unavailable.append(label)

    team = briefing.team if "team" in entry.optional_sections else ()
    sections = layout_for(entry, team=team, features=supported)
    return SiteSpec(
        business_name=facts["business"], business_category=entry.category,
        template_id=entry.id, visual_theme=theme, design_tokens=THEMES[theme], sections=sections,
        content=SiteContent(segment=facts["segment"], offerings=items(facts["services"]),
                            audience=preferences.get("audience"), objective=preferences.get("objective"),
                            contact_channel=preferences.get("contact"),
                            style_note=preferences.get("visual"), team=team),
        requested_features=requested, supported_features=tuple(dict.fromkeys(supported)),
        unavailable_features=tuple(dict.fromkeys(unavailable)),
        metadata=SiteMetadata(generic_fallback=match is None),
    )
