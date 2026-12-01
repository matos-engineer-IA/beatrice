# Beatrice

Plataforma local de projetos demonstrativos e geração determinística de websites. O plano mestre está em `docs/Beatrice_Plano_Mestre_Trilha_e_Documentacao.md`.

Para gerar uma demonstração fictícia, sem dependências externas:

```bash
python3.12 packages/templates/auto-premium/render.py packages/templates/auto-premium/example.json /tmp/beatrice-demo.html
```

Abra `/tmp/beatrice-demo.html` no navegador. Para verificar o gerador: `python3.12 -m unittest discover -s tests`. A API Beatrice AI e o Compose inicial estão descritos abaixo. O painel interno segue pendente; consulte `docs/PROGRESS.md` e `docs/NEXT_STEPS.md`.

## Project Titanium

O site comercial separado está em `apps/marketing`. Requer Node.js 22 e acesso ao registro npm na instalação:

```bash
cd apps/marketing
npm ci
npm run dev -- --hostname 127.0.0.1
```

Abra http://localhost:3000. O briefing usa uma sessão temporária no backend Beatrice AI. Os projetos são conceitos, não clientes. Para validação, execute `npm run lint`, `npm run typecheck` e `npm run build`. O painel administrativo interno segue pendente.

Para colaboração de design: revisar a direção editorial e os conceitos em desktop e mobile; substituir as composições gráficas somente por materiais próprios ou com direitos comprovados, mantendo o rótulo de conceito até haver projetos reais autorizados. Validar contraste, tipografia e estados de formulário antes de publicar.

O [Motion Lab](http://127.0.0.1:3000/lab) reúne as experiências. Para usar a geração comercial com fila e worker no Docker local:

```sh
LLM_ENABLED=false docker compose -f compose.yaml -f compose.core.yaml up -d --build --wait api worker marketing
```

A auditoria gráfica usa Chromium. A auditoria comercial inclui geração, preview, edição e exclusão com dados fictícios:

```sh
TITANIUM_ORIGIN=http://127.0.0.1:3000 node apps/marketing/scripts/sculpture-audit.cjs
node apps/marketing/scripts/visual-audit.cjs /tmp/titanium-audit
```

Veja [Project Titanium no WSL](docs/TITANIUM_LOCAL_SETUP.md) para diagnóstico, inicialização e verificação HTTP.

O servidor dev usa `.next-dev`. Para checagens durante edições, use `npm run lint` e `npm run typecheck`. Execute `npm run build` com a saída `.next` livre e use `npm run start -- --hostname 127.0.0.1` após concluir o build. Para usar a porta 3000, encerre antes o dev pelo terminal que o iniciou. Veja [recuperação do Next.js](docs/TITANIUM_LOCAL_SETUP.md#recuperação-de-chunks).

## Docker Compose

Na raiz do repositório, execute `docker compose up -d --build --wait` para abrir o Project Titanium em http://localhost:3000. Se a porta já estiver ocupada, ajuste `MARKETING_PORT` em `.env`. Consulte o estado com `docker compose ps` e os logs com `docker compose logs -f marketing`.

Para iniciar também PostgreSQL 16 e Redis, copie `.env.example` para `.env` se ela ainda não existir, preencha `POSTGRES_PASSWORD` e rode `docker compose --profile infra up -d --build --wait`. Os dois serviços usam volumes e ficam na rede interna. O Compose padrão mantém a API de sessões em SQLite em memória. Para projetos persistidos e worker, use o complemento descrito em Core Engine.

Gere o HTML fictício existente em container com `docker compose run --build --rm -T generator > /tmp/beatrice-demo.html`. Abra o arquivo no navegador.

## Beatrice AI local

Com o Next.js já aberto na porta 3000, suba somente a API. O modo padrão usa SQLite em memória e não chama OpenAI:

```bash
docker compose up -d --build api
curl --fail http://localhost:8000/health
```

Sem Docker, a partir da raiz no Ubuntu:

```bash
python3.12 -m venv .venv
.venv/bin/pip install -r apps/api/requirements.txt
.venv/bin/python -m uvicorn --app-dir apps/api beatrice.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

Abra `http://localhost:3000/#beatrice`, escolha **Começar briefing** e use um nome fictício, segmento **Estética automotiva** e serviços como **Lavagem, Polimento**. Complete as perguntas. Em referências e contato, pode informar **a definir**. Revise, gere a demonstração e abra a prévia. É possível voltar ao briefing, editar e gerar de novo ou excluir a sessão. O OpenAPI está em `http://localhost:8000/docs`.

Para persistência PostgreSQL, preencha `POSTGRES_PASSWORD` no arquivo privado `.env`, configure `BEATRICE_DATABASE` com DSN PostgreSQL usando o host `postgres` e suba primeiro `docker compose --profile infra up -d --wait postgres`. Em seguida suba a API. Se alterar a porta ou origem, alinhe `NEXT_PUBLIC_BEATRICE_API_URL` no Next e `BEATRICE_ORIGINS` na API.

A configuração atual da API monta o provedor determinístico para as sessões. Os adaptadores OpenAI antigos seguem cobertos por testes simulados; Gemini opcional é configurado somente no worker de projetos.

Execute `.venv/bin/python -m unittest discover -s tests` e, com ambos os serviços ativos, `npm run audit:visual` em `apps/marketing`.

### Protótipo Nero

Atualize somente a API com `docker compose up -d --build api`, mantendo o servidor Project Titanium em execução. No painel Beatrice, use **Nero** como nome, **Loja de jogos** como segmento e **Jogos físicos, videogames, lançamentos** como ofertas. Informe **Pessoas interessadas em videogames** como público, **Facilitar atendimento e apresentar produtos** como objetivo e **Cyberpunk** como estilo. Em funcionalidades, use **Catálogo, categorias, destaques e contato**. Se quiser ver o componente de demonstração, acrescente **demonstração visual de chatbot**. Referências e contato podem ser **a definir**.

Ao revisar, a Beatrice deve indicar **Comércio · Tema cyberpunk**. Gere, abra a prévia e volte ao briefing para mudar a direção visual e gerar outra versão. O catálogo lista as categorias informadas, sem itens de estoque ou preços. O Playwright percorre a jornada da Nero quando API e Project Titanium estão ativos.

### Creative Engine v2

Atualize a API com `docker compose up -d --build api`. Com o Next.js já aberto em `http://localhost:3000/#beatrice`, preencha o briefing, gere e use **Abrir demonstração → Abrir site completo**. O modo determinístico funciona sem credenciais. O painel indica a origem da geração. Edições pedem nova geração e invalidam o link anterior.

Para gerar exemplos e capturas sem outro servidor Next.js, execute no Ubuntu:

```bash
cd /home/joao/beatrice
PYTHONPATH=apps/api .venv/bin/python apps/api/scripts/creative_examples.py /tmp/beatrice-creative
cd apps/marketing
npm run audit:prototypes -- /tmp/beatrice-creative
```

O roteiro usa o Playwright instalado, captura a primeira dobra e a página inteira em 1440 e 390 px, verifica overflow e links e testa CTA e FAQ. Abra os PNGs em `apps/marketing/audit-results/`. Para testar também o painel e as sessões com a API ativa, execute `npm run audit:visual`.


## Beatrice Core Engine

```sh
LLM_ENABLED=false docker compose -f compose.yaml -f compose.core.yaml up -d --build --wait api worker
```

Crie um projeto em `http://localhost:8000/docs` usando dados de `tests/fixtures/nero-briefing.json`, solicite uma geração e acompanhe o job. Crie o link de prévia ou baixe o ZIP da versão concluída. O frontend comercial mantém o briefing temporário existente.

Para exportar sem API, banco, worker ou credenciais, com dependências Python já instaladas:

```sh
LLM_ENABLED=false PYTHONPATH=apps/api .venv/bin/python -m beatrice.cli tests/fixtures/nero-briefing.json /tmp/nero-core.zip
```

Abra o `index.html` do ZIP extraído. Veja [Core Engine](docs/BEATRICE_CORE_ENGINE.md), [testes e benchmarks](docs/BEATRICE_TESTING.md), [Gemini opcional](docs/BEATRICE_GEMINI_PROVIDER.md) e [preparação para GCP](docs/GCP_DEPLOYMENT.md).
