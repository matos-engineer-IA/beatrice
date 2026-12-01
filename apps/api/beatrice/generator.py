import os
from dataclasses import dataclass
from html import escape
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from typing import Protocol

from .registry import THEMES, TEMPLATES, layout_for
from .site_spec import SiteSpec

CSP = "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"


@dataclass(frozen=True)
class GeneratedSite:
    spec: SiteSpec
    html: str


class SiteGenerator(Protocol):
    def generate(self, site_spec: SiteSpec, *, asset=None) -> GeneratedSite: ...


class StrategyUnavailable(ValueError):
    pass


def configured_generator() -> SiteGenerator:
    if os.getenv("BEATRICE_SITE_STRATEGY", "template") != "template":
        raise StrategyUnavailable("Estratégia de geração indisponível. Use template.")
    return TemplateSiteGenerator()


class TemplateSiteGenerator:
    def generate(self, site_spec: SiteSpec, *, asset=None) -> GeneratedSite:
        spec = SiteSpec.model_validate(site_spec.model_dump())
        entry = TEMPLATES.get(spec.template_id)
        if not entry or entry.category != spec.business_category or spec.visual_theme not in entry.variations:
            raise ValueError("Template ou tema incompatível com o plano.")
        expected = layout_for(entry, team=spec.content.team, features=spec.supported_features)
        if (spec.design_tokens != THEMES[spec.visual_theme] or spec.sections != expected
                or set(spec.supported_features) - set(entry.features)):
            raise ValueError("Seções, funcionalidades ou tokens incompatíveis com o template.")
        if spec.creative:
            from .editorial_renderer import render_editorial
            if spec.creative.category != spec.business_category or spec.asset_references != ((asset.id,) if asset else ()):
                raise ValueError("Plano criativo ou recursos incompatíveis com o SiteSpec.")
            return GeneratedSite(spec, render_editorial(spec, asset))
        render = RENDERERS.get(spec.template_id, render_sections)
        return GeneratedSite(spec, render(spec))


def render_automotive(spec):
    path = Path(__file__).resolve().parents[3] / "packages/templates/auto-premium/render.py"
    loader = spec_from_file_location("auto_premium_renderer", path)
    module = module_from_spec(loader)
    loader.loader.exec_module(module)
    style = (spec.content.style_note or "").casefold()
    return module.render({
        "name": spec.business_name,
        "description": "Apresentação conceitual dos serviços informados no briefing.",
        "services": spec.content.offerings,
        "highlights": ["Diferenciais a confirmar com a empresa"],
        "city": "Localização a confirmar",
        "primary": "#1b2633" if any(word in style for word in ("azul", "escuro")) else "#143e3d",
    })


def section(key, title, body):
    return f'<section id="{key}"><h2>{title}</h2>{body}</section>'


def hero(spec):
    return f'''<section class="hero"><div class="hero-copy">
    <p class="eyebrow">{escape(spec.content.segment)}</p><h1>{escape(spec.business_name)}</h1>
    <p>{escape(spec.content.objective or "Conheça esta demonstração de presença digital.")}</p>
    <a class="button" href="#{"catalog" if spec.business_category == "commerce" else "contact"}">
    {"Explorar catálogo" if spec.business_category == "commerce" else "Ver contato"}</a></div>
    <div class="hero-art" aria-hidden="true"><span>{"CATÁLOGO" if spec.business_category == "commerce" else "PRÉVIA"}</span></div></section>'''


def about(spec):
    audience = spec.content.audience
    line = f"<p>Público indicado no briefing: {escape(audience)}.</p>" if audience else ""
    return section("about", "Sobre" if spec.business_category == "institutional" else "Apresentação",
                   f"<p>Uma prévia conceitual para {escape(spec.business_name)}.</p>{line}")


def categories(spec):
    links = "".join(f'<li><a href="#oferta-{i}">{escape(item)}</a></li>'
                    for i, item in enumerate(spec.content.offerings, 1))
    return section("categories", "Categorias", f'<ul class="index">{links}</ul>')


def offerings(key, title, spec, label):
    tiles = "".join(f'<li id="oferta-{i}"><span>{i:02d} / {label}</span><h3>{escape(item)}</h3></li>'
                    for i, item in enumerate(spec.content.offerings, 1))
    return section(key, title, f'<ul class="tiles">{tiles}</ul>')


def catalog(spec):
    return offerings("catalog", "Catálogo demonstrativo", spec, "Categoria informada")


def featured(spec):
    # Showcase a supplied category without inventing a SKU, price or availability.
    return section("featured", "Em destaque",
                   f'<div class="panel"><h3>{escape(spec.content.offerings[0])}</h3>'
                   '<p class="muted">Destaque ilustrativo da categoria. Sem oferta comercial.</p></div>')


def contact(spec):
    channel = spec.content.contact_channel
    line = f"Canal preferido: {escape(channel)}. " if channel else ""
    return section("contact", "Contato",
                   f'<p class="panel">{line}Dados comerciais a confirmar. Esta prévia não recebe contatos.</p>')


SECTIONS = {
    "hero": hero,
    "about": about,
    "categories": categories,
    "catalog": catalog,
    "featured": featured,
    "services": lambda spec: offerings("services", "Serviços", spec, "Serviço informado"),
    "solutions": lambda spec: offerings("solutions", "Soluções", spec, "Solução informada"),
    "gallery": lambda spec: section("gallery", "Galeria", '<p class="panel">Espaço para mídia autorizada.</p>'),
    "highlights": lambda spec: section("highlights", "Diferenciais", '<p class="panel">Diferenciais comerciais a confirmar.</p>'),
    "team": lambda spec: section("team", "Equipe", '<ul class="tiles">' + "".join(
        f"<li>{escape(member)}</li>" for member in spec.content.team) + "</ul>"),
    "contact": contact,
    "chat-demo": lambda spec: section("chat-demo", "Conversa demonstrativa",
                                     '<div class="panel"><strong>Prévia de chatbot</strong>'
                                     '<p>Olá! Como podemos ajudar?</p>'
                                     '<p class="muted">Exemplo estático. Sem envio de mensagens.</p></div>'),
}
RENDERERS = {"auto-premium": render_automotive}
PREFIXES = ("palette", "type", "space", "border", "bg", "effect", "motion")


def render_sections(spec):
    css = Path(__file__).with_name("site.css").read_text(encoding="utf-8")
    tokens = " ".join(f"{prefix}-{value}" for prefix, value in
                      zip(PREFIXES, spec.design_tokens.model_dump().values(), strict=True))
    nav = '<a href="#catalog">Catálogo</a>' if "catalog" in spec.sections else ""
    body = "".join(SECTIONS[key](spec) for key in spec.sections)
    name = escape(spec.business_name)
    return f'''<!doctype html><html lang="pt-BR" class="theme-{spec.visual_theme} {tokens}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{name} — demonstração</title><style>{css}</style></head>
<body><div class="notice">Demonstração independente. Site conceitual, não oficial.</div>
<nav aria-label="Navegação"><strong>{name}</strong>{nav}<a href="#contact">Contato</a></nav>
<main>{body}</main><footer>{name} · Demonstração Beatrice</footer></body></html>'''
