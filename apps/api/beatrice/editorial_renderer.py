from .interactive import REVEAL_CSS
from html import escape as e
from pathlib import Path

CSP = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"


def block(key, title, body):
    return f'<section id="{key}"><h2>{title}</h2>{body}</section>'


def render_editorial(spec, asset):
    plan = spec.creative
    direction, copy = plan.direction, plan.editorial
    offers = spec.content.offerings
    name = e(spec.business_name)
    quote = direction.conversion == "quote"
    commerce = direction.composition == "storefront"
    solar = direction.image_need == "solar" and spec.business_category == "services"
    destination = "#catalog" if commerce else "#contact" if quote else "#offerings"
    layout = direction.hero_layout if asset or direction.hero_layout != "image-led" else "type-led"
    image = ""
    effect_css = ""
    effect_markup = ""
    if spec.interactive_effects and asset:
        effect = spec.interactive_effects[0]
        effect_css = REVEAL_CSS.read_text(encoding="utf-8")
        effect_markup = f' data-ti-architectural style="--ti-reveal-duration:{effect.parameters.duration_ms}ms"'
    if asset:
        image = f'<figure><img{effect_markup} src="{e(asset.data_url, quote=True)}" alt="{e(asset.alt, quote=True)}" width="1100" height="780"><figcaption>Ilustração conceitual · {e(asset.source)}</figcaption></figure>'
    elif layout != "type-led":
        image = '<aside class="hero-index"><p class="label">Áreas de atuação</p><ol>' + "".join(
            f'<li>{e(offer)}</li>' for offer in offers[:3]) + "</ol></aside>"
    catalog_index = ""
    if commerce:
        catalog_index = '<ul class="categories" aria-label="Categorias">' + "".join(
            f'<li><a href="#offer-{i}">{e(offer)}</a></li>' for i, offer in enumerate(offers)) + "</ul>"
    descriptions = copy.offering_descriptions
    entries = "".join(
        f'<li id="offer-{i}"><span class="number">{i + 1:02}</span><div><h3>{e(offer)}</h3>'
        f'{f"<p>{e(descriptions[i])}</p>" if descriptions else ""}</div></li>'
        for i, offer in enumerate(offers)
    )
    benefit_items = "".join(f"<li>{e(text)}</li>" for text in copy.benefits)
    faq_items = "".join(f'<details><summary>{e(item.question)}</summary><p>{e(item.answer)}</p></details>'
                        for item in copy.faq)
    workflow = (
        ("Avaliação inicial", "Consumo, características do imóvel e incidência solar."),
        ("Projeto e proposta", "Dimensionamento preliminar e escopo para revisão."),
        ("Instalação planejada", "Execução e conexão conforme o projeto e as condições aplicáveis."),
    ) if solar else (
        ("Entender o escopo", "Reunir informações sobre a necessidade."),
        ("Revisar uma proposta", "Confirmar entregas, condições e próximos passos."),
    )
    id_offers = "catalog" if commerce else "offerings"
    offers_title = "Catálogo demonstrativo" if commerce else "Serviços" if spec.business_category == "services" else "Soluções"
    showcase_title = "Em destaque" if commerce else "Portfólio"
    showcase_note = ("Categoria em destaque nesta demonstração. Estoque e condições comerciais a confirmar."
                     if commerce else "Projetos e fotografias de autoria confirmada serão adicionados após autorização.")
    sections = {
        "about": block("about", "Apresentação" if commerce else "Sobre", f"<p class='lede'>{e(copy.introduction)}</p><p>{name} · {e(spec.content.segment)}</p>"),
        "offerings": block(id_offers, offers_title, f'{catalog_index}<ol class="offerings">{entries}</ol>'),
        "showcase": block("showcase", showcase_title, f'<div class="feature"><h3>{e(offers[0])}</h3><p>{showcase_note}</p></div>'),
        "benefits": block("benefits", "Benefícios em perspectiva", f'<ul class="benefits">{benefit_items}</ul>') if benefit_items else "",
        "process": block("process", "Etapas de um projeto" if solar else "Como iniciar",
                         '<ol class="workflow">' + "".join(f"<li><h3>{title}</h3><p>{text}</p></li>"
                                                          for title, text in workflow) + "</ol>"),
        "faq": block("faq", "Perguntas frequentes", f'<div class="faq">{faq_items}</div>') if faq_items else "",
    }
    order = list(dict.fromkeys(direction.order))
    if "offerings" not in order:
        order.insert(0, "offerings")
    rendered = "".join(sections[key] for key in order)
    if spec.content.team:
        rendered += block("team", "Equipe", "<ul>" + "".join(f"<li>{e(member)}</li>" for member in spec.content.team) + "</ul>")
    if "chat-demo" in spec.supported_features:
        rendered += block("chat-demo", "Conversa demonstrativa", '<p>Olá! Como podemos ajudar?</p><p>Exemplo estático. Sem envio de mensagens.</p>')
    channel = spec.content.contact_channel
    close = block("contact", "Solicitação de orçamento" if quote else "Contato",
                  f'<p>{e(copy.microcopy)}</p>'
                  f'{f"<p>Canal previsto: {e(channel)}.</p>" if channel else ""}'
                  '<p>Dados comerciais a confirmar. Esta prévia não recebe contatos.</p>')
    origin = "Texto sugerido por IA · sujeito a revisão" if plan.mode in {"openai", "gemini"} else "Conteúdo demonstrativo · sujeito a revisão"
    css = Path(__file__).with_name("editorial.css").read_text(encoding="utf-8")
    return f'''<!doctype html><html lang="pt-BR" class="v2 {direction.composition} palette-{direction.palette}
type-{direction.typography} density-{direction.density} layout-{layout} theme-{spec.visual_theme}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{name} — demonstração</title><style>{css}{effect_css}</style></head>
<body><div class="notice">Demonstração independente. Site conceitual, não oficial.</div>
<header><nav aria-label="Navegação"><strong>{name}</strong><div>
<a href="#{id_offers}">{"Catálogo" if commerce else offers_title}</a><a href="#contact">{"Orçamento" if quote else "Contato"}</a>
</div></nav></header>
<main><section class="hero"><div class="hero-copy">
<h1>{e(copy.headline)}</h1><p class="lede">{e(copy.subheadline)}</p>
<a class="button" href="{destination}">{e(copy.cta)} <span aria-hidden="true">↗</span></a></div>{image}</section>
{rendered}{close}</main><footer><strong>{name}</strong><p>{origin}</p></footer></body></html>'''
