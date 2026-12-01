from dataclasses import dataclass

from .site_spec import Category, DesignTokens, Feature, Section, ThemeName


def tokens(*values):
    return DesignTokens(**dict(zip(DesignTokens.model_fields, values, strict=True)))


THEMES = {
    "minimalista": tokens("paper", "sans", "airy", "hairline", "plain", "none", "none"),
    "premium": tokens("ink", "editorial", "luxury", "soft", "radial", "engraving", "fade"),
    "corporativo": tokens("navy", "system", "compact", "rounded", "split", "rule", "none"),
    "futurista": tokens("plasma", "technical", "modular", "framed", "grid", "orbit", "rise"),
    "cyberpunk": tokens("acid", "terminal", "dense", "cut", "terminal", "scanline", "signal"),
    "industrial": tokens("navy", "technical", "modular", "framed", "grid", "rule", "none"),
    "brutalista": tokens("paper", "system", "compact", "cut", "plain", "rule", "none"),
    "editorial": tokens("ink", "editorial", "airy", "hairline", "plain", "engraving", "none"),
}


@dataclass(frozen=True)
class Template:
    id: str
    category: Category
    sections: tuple[Section, ...]
    features: tuple[Feature, ...]
    theme: ThemeName
    variations: tuple[ThemeName, ...] = tuple(THEMES)
    required_content: tuple[str, ...] = ("business", "segment", "services")
    optional_sections: tuple[Section, ...] = ()


TEMPLATES = {
    template.id: template for template in (
        Template("commerce", "commerce",
                 ("hero", "about", "categories", "catalog", "featured", "contact"),
                 ("categories", "catalog", "featured", "contact", "chat-demo"), "minimalista"),
        Template("services", "services",
                 ("hero", "about", "services", "gallery", "highlights", "contact"),
                 ("contact", "gallery", "chat-demo"), "premium"),
        Template("institutional", "institutional",
                 ("hero", "about", "solutions", "highlights", "contact"),
                 ("contact", "chat-demo", "gallery"), "corporativo", optional_sections=("team",)),
        Template("auto-premium", "services",
                 ("hero", "about", "services", "gallery", "highlights", "contact"),
                 ("contact", "gallery"), "premium", ("premium",)),
    )
}


def layout_for(entry, *, team, features):
    optional = []
    if team and "team" in entry.optional_sections:
        optional.append("team")
    if "chat-demo" in features and "chat-demo" in entry.features:
        optional.append("chat-demo")
    return (*entry.sections[:-1], *optional, entry.sections[-1])


@dataclass(frozen=True)
class FeatureRule:
    aliases: tuple[str, ...]
    availability: str


FEATURES = {
    "catalog": FeatureRule(("catalogo", "produtos"), "static"),
    "categories": FeatureRule(("categorias",), "static"),
    "featured": FeatureRule(("destaque", "destaques"), "illustrative"),
    "contact": FeatureRule(("contato", "whatsapp"), "illustrative"),
    "gallery": FeatureRule(("galeria", "portfolio"), "requires_media"),
    "chat-demo": FeatureRule(("chatbot", "chat"), "illustrative"),
    "live": FeatureRule(("checkout", "pagamento", "agendamento", "estoque", "depoimentos", "equipe"), "unavailable"),
}
