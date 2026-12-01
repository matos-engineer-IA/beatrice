import argparse
import json
from pathlib import Path

from beatrice.briefing import structure
from beatrice.generator import TemplateSiteGenerator
from beatrice.pipeline import generate

EXAMPLES = {
    "nero": dict(business="Nero", segment="Loja de jogos", services="Jogos físicos, videogames, lançamentos",
                 audience="Pessoas interessadas em videogames", objective="Apresentar categorias e facilitar atendimento",
                 visual="Cyberpunk", features="Catálogo, categorias, destaques e contato"),
    "energia-solar": dict(business="Horizonte Solar", segment="Energia solar fotovoltaica",
                         services="Projetos fotovoltaicos, instalação, avaliação técnica", audience="Proprietários de imóveis",
                         objective="Orientar pedidos de orçamento", visual="Tecnológico", features="Contato, orçamento"),
    "arquitetura": dict(business="Estúdio Pátio", segment="Estúdio de arquitetura",
                        services="Projetos residenciais, interiores, consultoria", audience="Pessoas planejando reformar",
                        objective="Apresentar o trabalho e as áreas de atuação", visual="Editorial premium",
                        features="Portfólio e contato"),
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for name, example in EXAMPLES.items():
        site, diagnostics = generate(structure(example), TemplateSiteGenerator())
        (args.output / f"{name}.html").write_text(site.html, encoding="utf-8")
        data = {"site_spec": site.spec.model_dump(mode="json"), "generation": diagnostics}
        (args.output / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
