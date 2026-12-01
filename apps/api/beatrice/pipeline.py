import logging
from html.parser import HTMLParser

from .assets import resolve_asset
from .creative import baseline, check_editorial
from .creative_provider import CreativeUnavailable
from .interactive import select_effects
from .planner import plan
from .site_spec import SiteSpec

log = logging.getLogger(__name__)


class Quality(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []
        self.headings = 0

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if (tag == "meta" and attributes.get("http-equiv", "").lower() == "refresh") or tag in {"script", "iframe", "form", "object", "embed", "base"} or any(
            key.startswith("on") for key in attributes
        ):
            raise ValueError("Componente inseguro na prévia.")
        if "id" in attributes:
            if attributes["id"] in self.ids:
                raise ValueError("Identificador duplicado na prévia.")
            self.ids.add(attributes["id"])
        if tag == "a":
            link = attributes.get("href", "")
            if link in self.allowed_pages:
                return
            if not link.startswith("#"):
                raise ValueError("Link externo na prévia.")
            self.links.append(link[1:])
        if tag == "img" and (not attributes.get("alt") or not
                              attributes.get("src", "").startswith("data:image/webp;base64,")):
            raise ValueError("Imagem fora da política de ativos.")
        if tag == "h1":
            self.headings += 1


def validate_quality(html, allowed_pages=()):
    parser = Quality()
    parser.allowed_pages = allowed_pages
    parser.feed(html)
    if parser.headings != 1 or set(parser.links) - parser.ids or 'name="viewport"' not in html:
        raise ValueError("A prévia não passou na checagem de estrutura e links.")
    return {"heading": 1, "anchor_links": len(parser.links), "policy": "passed"}


def generate(briefing, generator, director=None, requested_ai=False, *, site_id=None, seed=0, on_render=None):
    selection = plan(briefing)
    if site_id:
        selection = selection.model_copy(update={"site_id": site_id})
    log.info("creative stage=selection template=%s", selection.template_id)
    if selection.template_id == "auto-premium":
        if on_render:
            on_render()
        generated = generator.generate(selection)
        return generated, {"mode": "deterministic", "quality": validate_quality(generated.html),
                           "reason": "legacy_template" if requested_ai else None}

    creative = baseline(selection, briefing.unknown)
    order = creative.direction.order
    if seed % 2 and "about" in order and order[0] != "about":
        direction = creative.direction.model_copy(update={"order": ("about", *(key for key in order if key != "about"))})
        creative = creative.model_copy(update={"direction": direction})
    reason = None
    if requested_ai:
        try:
            if director is None:
                raise CreativeUnavailable("not_configured")
            direction, copy = director.plan(creative, selection)
            check_editorial(copy, selection)
            if direction.composition != creative.direction.composition:
                raise CreativeUnavailable("incompatible_composition")
            if direction.conversion == "catalog" and creative.category != "commerce":
                raise CreativeUnavailable("incompatible_conversion")
            if direction.conversion == "quote" and creative.category == "commerce":
                raise CreativeUnavailable("incompatible_conversion")
            creative = creative.model_copy(update={"mode": getattr(director, "mode", "openai"), "direction": direction, "editorial": copy})
        except (CreativeUnavailable, ValueError) as error:
            reason = str(error) if isinstance(error, CreativeUnavailable) else "invalid_editorial"
            creative = creative.model_copy(update={"mode": "fallback"})
    log.info("creative stage=plan mode=%s reason=%s", creative.mode, reason)
    asset = resolve_asset(creative.direction)
    spec = SiteSpec.model_validate({
        **selection.model_dump(), "schema_version": "2.0", "creative": creative,
        "asset_references": () if not asset else (asset.id,),
        "interactive_effects": select_effects(selection, asset),
    })
    log.info("creative stage=assets count=%s", len(spec.asset_references))
    if on_render:
        on_render()
    generated = generator.generate(spec, asset=asset)
    quality = validate_quality(generated.html)
    log.info("creative stage=qa result=passed")
    return generated, {
        "mode": creative.mode, "reason": reason, "quality": quality,
        "asset": {"id": asset.id, "source": asset.source, "license": asset.license} if asset else None,
    }
