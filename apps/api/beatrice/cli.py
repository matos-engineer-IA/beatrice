"""Constrói um ZIP determinístico sem servidor, serviço externo ou credencial."""
import argparse
from pathlib import Path
from uuid import NAMESPACE_URL, uuid5

from .artifacts import package
from .assets import resolve_asset
from .core_contract import ProjectBriefing, WebsiteSpec
from .core_engine import render_project, renderer_version
from .generator import configured_generator


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument("--site-spec", action="store_true", help="Valida e renderiza um SiteSpec 3.0 exportado.")
    args = parser.parse_args()
    if not 0 <= args.seed <= 2147483647:
        parser.error("Seed inválida.")
    with args.input.open("rb") as source:
        payload = source.read(65537)
    if len(payload) > 65536:
        parser.error("Entrada muito grande.")
    version = renderer_version()
    if args.site_spec:
        website = WebsiteSpec.model_validate_json(payload)
        if website.renderer_version != version:
            parser.error("Versão do renderizador diferente da exportação.")
        asset = resolve_asset(website.site.creative.direction) if website.site.creative else None
        generated = configured_generator().generate(website.site, asset=asset)
        data = package(website, generated.html, {"mode": "imported"})
    else:
        briefing = ProjectBriefing.model_validate_json(payload).model_dump_json()
        identity = uuid5(NAMESPACE_URL, briefing)
        revision = uuid5(identity, f"{args.seed}:{version}")
        data = render_project({"briefing": briefing, "project": identity.hex, "id": revision.hex,
                               "seed": args.seed, "renderer": version, "personalize": False})
    # Explicitly reject overwriting an existing export.
    with args.output.open("xb") as output:
        output.write(data)


if __name__ == "__main__":
    main()
