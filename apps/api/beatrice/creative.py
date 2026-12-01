import re

from .classification import classify
from .creative_contract import CreativePlan, Direction, Editorial, FAQ
from .planner import normalize


def is_solar(spec):
    return classify(normalize(spec.content.segment)).niche == "solar"


def baseline(spec, unknown=()):
    if spec.business_category == "commerce":
        direction = Direction(composition="storefront", hero_layout="type-led", tone="Direto e entusiasta",
                              value_proposition="Explore as categorias da loja com clareza.",
                              conversion="catalog", art_direction="Tipografia ampla e navegação de catálogo",
                              style_reference="Editorial de varejo digital", palette="graphite", typography="mono",
                              density="compact", image_need="product",
                              order=("offerings", "showcase", "about"))
        copy = Editorial(headline="Encontre seu próximo jogo" if classify(normalize(spec.content.segment)).niche == "gaming"
                         else "Conheça a seleção da loja", subheadline="Explore as categorias e conheça as opções para consultar.",
                         introduction="Uma vitrine organizada para descobrir as categorias da loja.",
                         offering_descriptions=(), benefits=(), faq=(),
                         cta="Explorar categorias", microcopy="Catálogo ilustrativo, sem preços ou disponibilidade.")
    elif is_solar(spec):
        direction = Direction(composition="technical", hero_layout="image-led", tone="Técnico e acessível",
                              value_proposition="Entenda as etapas de um projeto fotovoltaico.",
                              conversion="quote", art_direction="Ilustração técnica com luz solar e painéis",
                              style_reference="Estúdio de engenharia e energia", palette="solar", typography="sans",
                              density="balanced", image_need="solar",
                              order=("offerings", "benefits", "process", "faq"))
        copy = Editorial(headline="Energia solar começa com um bom projeto.",
                         subheadline="Conheça os serviços fotovoltaicos e entenda o que considerar antes de pedir um orçamento.",
                         introduction="Um panorama dos serviços e das decisões que ajudam a planejar um sistema fotovoltaico.",
                         offering_descriptions=(), benefits=("Geração de energia no imóvel",
                                                             "Projeto orientado ao perfil de consumo",
                                                             "Planejamento com foco no local de instalação"),
                         faq=(FAQ(question="O que é preciso avaliar antes de instalar?",
                                  answer="Consumo, espaço disponível e incidência solar podem orientar a avaliação inicial."),
                              FAQ(question="Quanto custa um sistema?",
                                  answer="O valor depende da avaliação do imóvel e do escopo. Esta prévia não informa preços.")),
                         cta="Ver como pedir orçamento", microcopy="Canal de orçamento a confirmar.")
    elif spec.business_category == "institutional":
        architecture = classify(normalize(spec.content.segment)).niche == "architecture"
        direction = Direction(composition="editorial", hero_layout="asymmetric", tone="Calmo e preciso",
                              value_proposition="Apresentar o trabalho em uma leitura editorial.",
                              conversion="contact", art_direction="Serifas, escala generosa e um índice de soluções",
                              style_reference="Portfólio editorial", palette="stone", typography="serif",
                              density="airy", image_need="portfolio", order=("about", "offerings", "showcase"))
        copy = Editorial(headline="Espaços pensados a partir de quem os vive." if architecture else "Conheça nosso trabalho.",
                         subheadline="Explore a atuação e as propostas de trabalho apresentadas neste portfólio conceitual.",
                         introduction="Uma apresentação do trabalho e das áreas de atuação do estúdio." if architecture
                         else "Uma apresentação da atuação e das soluções declaradas pela organização.",
                         offering_descriptions=(), benefits=(), faq=(),
                         cta="Explorar a atuação", microcopy="Projetos e informações em revisão.")
    else:
        direction = Direction(composition="technical", hero_layout="split", tone="Claro e profissional",
                              value_proposition="Explicar os serviços e orientar o próximo contato.",
                              conversion="contact", art_direction="Composição tipográfica com índice de serviços",
                              style_reference="Página editorial de serviços", palette="solar", typography="sans",
                              density="balanced", image_need="none", order=("offerings", "about", "process"))
        copy = Editorial(headline="Conheça os serviços e planeje seu próximo passo.",
                         subheadline="Veja as áreas de atuação e as informações disponíveis para conversar sobre seu projeto.",
                         introduction="Uma apresentação dos serviços declarados no briefing.",
                         offering_descriptions=(), benefits=(), faq=(),
                         cta="Conhecer serviços", microcopy="Canal comercial a confirmar.")
    if spec.visual_theme == "minimalista" and spec.business_category == "commerce":
        direction = direction.model_copy(update={"palette": "stone", "typography": "sans", "density": "airy"})
    if spec.visual_theme == "futurista" and spec.business_category != "commerce":
        direction = direction.model_copy(update={"typography": "mono", "density": "balanced"})
    variants = {
        "industrial": {"typography": "mono", "density": "balanced"},
        "brutalista": {"typography": "sans", "density": "compact"},
        "editorial": {"typography": "serif", "density": "airy"},
    }
    if spec.visual_theme in variants:
        direction = direction.model_copy(update=variants[spec.visual_theme])
    return CreativePlan(mode="deterministic", category=spec.business_category, objective=spec.content.objective,
                        audience=spec.content.audience, direction=direction, editorial=copy,
                        supported=spec.supported_features, unavailable=spec.unavailable_features, unknown=tuple(unknown))


def check_editorial(copy, spec):
    if len(copy.offering_descriptions) not in {0, len(spec.content.offerings)}:
        raise ValueError("Descrições fora do catálogo fornecido.")
    values = [copy.headline, copy.subheadline, copy.introduction, copy.cta, copy.microcopy,
              *copy.offering_descriptions, *copy.benefits]
    values.extend(value for faq in copy.faq for value in (faq.question, faq.answer))
    for value in values:
        if re.search(r"[<>@]|://|\d", value) or re.search(
            r"\b(?:garantimos|certificad[oa]s?|estoque disponivel)\b", normalize(value)
        ):
            raise ValueError("Texto editorial contém alegação ou formato que exige revisão.")
