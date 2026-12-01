"""Gera e armazena somente pacotes locais compostos por arquivos conhecidos."""
import hashlib
import json
import os
import re
import tempfile
from html import escape
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from .editorial_renderer import CSP
from .pipeline import validate_quality

MAX_PACKAGE = 2 * 1024 * 1024
PAGES = ("index.html", "ofertas.html")
NOTICE = "Demonstração independente. Site conceitual, não oficial."


def render_offer_index(spec):
    site = spec.site
    business = escape(site.business_name)
    label = spec.pages[1].label
    css = Path(__file__).with_name("editorial.css").read_text(encoding="utf-8")
    direction = site.creative.direction if site.creative else None
    palette = direction.palette if direction else "stone"
    typography = direction.typography if direction else "sans"
    entries = "".join(f'<li><span class="number">{i:02d}</span><div><h3>{escape(item)}</h3></div></li>'
                      for i, item in enumerate(site.content.offerings, 1))
    return f'''<!doctype html><html lang="pt-BR" class="v2 layout-type-led palette-{palette} type-{typography} theme-{site.visual_theme}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{label} · {business}</title><style>{css}</style></head>
<body><div class="notice">{NOTICE}</div><header><nav aria-label="Navegação">
<strong>{business}</strong><div><a href="index.html">Início</a></div></nav></header>
<main><section class="hero"><div class="hero-copy"><h1>{label}</h1>
<p class="lede">Ofertas declaradas para {business}. Disponibilidade e condições a confirmar.</p>
<a class="button" href="#lista">Ver lista de ofertas</a></div></section>
<section id="lista"><h2>Ofertas informadas</h2><ol class="offerings">{entries}</ol></section>
</main><footer>{business} · Demonstração Beatrice</footer></body></html>'''


def package(website, home, diagnostics):
    # Inserção exclusivamente a partir de markup compilado e um URL fixo.
    home = home.replace("</main>", '<p><a class="button" href="ofertas.html">Explorar ofertas em outra página</a></p></main>', 1)
    pages = {"index.html": home, "ofertas.html": render_offer_index(website)}
    quality = {}
    for path, html in pages.items():
        if NOTICE not in html or 'name="robots"' not in html:
            raise ValueError("Identificação obrigatória da demonstração.")
        quality[path] = validate_quality(html, PAGES)
    files = {
        **pages,
        "site-spec.json": website.model_dump_json(indent=2),
        "qa.json": json.dumps({**diagnostics, "pages": quality}, ensure_ascii=False, sort_keys=True),
        "robots.txt": "User-agent: *\nDisallow: /\n",
        "README.txt": ("Abra index.html para navegar no site. As páginas funcionam offline.\n"
                       "Esta exportação é conceitual e não oficial. Contato, vendas e agenda não estão integrados.\n"),
    }
    encoded = {path: content.encode("utf-8") for path, content in files.items()}
    manifest = {path: hashlib.sha256(data).hexdigest() for path, data in encoded.items()}
    encoded["manifest.json"] = json.dumps(manifest, sort_keys=True, indent=2).encode()
    if sum(map(len, encoded.values())) > MAX_PACKAGE:
        raise ValueError("Limite de tamanho dos artefatos.")
    out = BytesIO()
    with ZipFile(out, "w") as archive:
        for path, content in sorted(encoded.items()):
            archive.writestr(ZipInfo(path), content, compress_type=ZIP_DEFLATED)
    return out.getvalue()


class LocalStorageProvider:
    def __init__(self, root):
        self.root = Path(root)
        self.root.mkdir(parents=True, exist_ok=True, mode=0o700)

    def path(self, key):
        if not re.fullmatch(r"[a-f0-9]{32}", key):
            raise ValueError("Identificador de artefato inválido.")
        return self.root / (key + ".zip")

    def write(self, key, payload):
        if len(payload) > MAX_PACKAGE:
            raise ValueError("Limite de tamanho do ZIP.")
        target = self.path(key)
        with tempfile.NamedTemporaryFile(dir=self.root, prefix=".artifact-", delete=False) as temp:
            try:
                temp.write(payload)
                temp.flush()
                os.fsync(temp.fileno())
                os.replace(temp.name, target)
            finally:
                Path(temp.name).unlink(missing_ok=True)

    def read(self, key, page=None):
        with self.path(key).open("rb") as artifact:
            if page is None:
                data = artifact.read(MAX_PACKAGE + 1)
                if len(data) > MAX_PACKAGE:
                    raise ValueError("Limite de tamanho do ZIP.")
                return data
            if page not in {*PAGES, "site-spec.json"}:
                raise ValueError("Arquivo fora do manifesto.")
            with ZipFile(artifact) as archive:
                with archive.open(page) as entry:
                    data = entry.read(MAX_PACKAGE + 1)
                    if len(data) > MAX_PACKAGE:
                        raise ValueError("Limite de tamanho da página.")
                    return data
