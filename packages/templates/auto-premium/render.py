"""Render a self-contained, fictional demonstration from structured JSON."""
import argparse
import html
import json
import re
from pathlib import Path


def render(data):
    escape = lambda value: html.escape(str(value), quote=True)
    color = data.get("primary", "#143e3d")
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
        raise ValueError("primary deve ser uma cor hexadecimal de seis dígitos")
    name = escape(data["name"])
    services = "".join(f"<li>{escape(s)}</li>" for s in data["services"])
    highlights = "".join(f"<li>{escape(s)}</li>" for s in data["highlights"])
    return f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>{name} — demonstração</title><style>
    :root{{--primary:{color}}} *{{box-sizing:border-box}} body{{margin:0;font:16px/1.6 system-ui,sans-serif;color:#172c2b;background:#f6f5f0}} .notice{{background:#e5c879;color:#222;text-align:center;padding:12px;font-weight:700}} header,section,footer{{padding:28px max(6vw,24px)}} header{{background:var(--primary);color:white}} nav{{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}} a{{color:inherit}} .hero{{padding:80px 0;max-width:760px}} h1{{font-size:clamp(2.5rem,7vw,5rem);line-height:1.05}} h2{{font-size:2rem}} .button{{display:inline-block;background:#e5c879;color:#152d2b;padding:14px 22px;text-decoration:none;border-radius:4px;font-weight:700}} ul{{display:flex;gap:16px;flex-wrap:wrap;list-style:none;padding:0}} li{{background:white;padding:24px;flex:1 1 200px;border:1px solid #d9e1dc}} .gallery{{background:#dbe3dd;padding:50px;text-align:center}} footer{{background:#152d2b;color:white}}
    </style></head><body><div class="notice">Demonstração independente. Site conceitual, não oficial.</div><header><nav><strong>{name}</strong><a href="#servicos">Serviços</a><a href="#contato">Contato</a></nav><div class="hero"><p>ESTÉTICA AUTOMOTIVA · EXEMPLO FICTÍCIO</p><h1>Cuidado que aparece em cada detalhe.</h1><p>{escape(data["description"])}</p><a class="button" href="#contato">Conheça a demonstração</a></div></header><main><section><h2>Apresentação</h2><p>{escape(data["description"])}</p></section><section id="servicos"><h2>Serviços</h2><ul>{services}</ul></section><section><h2>Galeria</h2><div class="gallery">Espaço reservado para imagens autorizadas</div></section><section><h2>Diferenciais</h2><ul>{highlights}</ul></section><section id="contato"><h2>Localização e contato</h2><p>{escape(data["city"])}</p><p>WhatsApp: contato a confirmar. Esta demonstração não recebe mensagens.</p></section></main><footer>{name} · Demonstração fictícia</footer></body></html>'''


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.write_text(render(json.loads(args.input.read_text(encoding="utf-8"))), encoding="utf-8")


if __name__ == "__main__":
    main()
