# Beatrice Core Engine

O Core Engine acrescenta projetos demonstrativos ao renderizador existente. A sessão temporária do site Project Titanium e seus endpoints continuam independentes. O fluxo de projetos usa um token retornado uma vez, guarda seu hash e exige aceite explícito de retenção. Use dados fictícios.

## Fluxo local

```sh
LLM_ENABLED=false docker compose -f compose.yaml -f compose.core.yaml up -d --build --wait api worker
curl --fail http://localhost:8000/ready
```

O complemento usa um volume próprio para SQLite e artefatos. Para PostgreSQL, suba primeiro o serviço do perfil `infra`, configure `BEATRICE_CORE_DATABASE` com DSN e host `postgres` em arquivo privado e execute o mesmo comando. Redis permanece no perfil `infra`. A fila atual é SQL.

Sem Docker, instale `apps/api/requirements.txt`, configure `BEATRICE_DATABASE` com caminho absoluto para arquivo SQLite e `BEATRICE_CORE_STORAGE` com um diretório privado dedicado. Exporte as mesmas variáveis nos dois terminais. Execute `PYTHONPATH=apps/api python -m uvicorn beatrice.main:app --host 127.0.0.1 --port 8000 --no-access-log` e `PYTHONPATH=apps/api python -m beatrice.worker`.

## API e navegador

Em `http://localhost:8000/docs`, use `POST /api/v1/projects` com `{"retention_accepted": true, "briefing": {...}}`. Use `tests/fixtures/nero-briefing.json` como briefing. Guarde o `id` e o `token` temporariamente, sem registrá-los em logs. Nos demais endpoints de projeto, envie `Authorization: Bearer <token>`.

| Método e sufixo em `/api/v1/projects/{project}` | Resultado |
| --- | --- |
| `GET /`, `DELETE /` | Consulta e revogação do projeto. As URLs desses dois recursos terminam no ID. |
| `PATCH /briefing` | Substitui briefing usando revisão esperada. |
| `POST /generations` | Enfileira com seed e chave de idempotência opcionais. Retorna 202 e job. |
| `GET /jobs/{job}`, `POST /jobs/{job}/cancel` | Estado real e cancelamento cooperativo. |
| `GET /versions` | Versões concluídas. |
| `GET /versions/{job}/site-spec` | Snapshot SiteSpec 3.0. |
| `POST /versions/{job}/restore?revision=N` | Restaura as respostas da versão no briefing atual e incrementa a revisão. |
| `POST /versions/{job}/preview-link` | Caminho opaco de acesso por até cinco minutos. Abra em nova aba, navegue entre início e ofertas. |
| `GET /versions/{job}/export` | Download do ZIP offline. |

Swagger apresenta os parâmetros. Use uma chamada HTTP com os mesmos parâmetros se o navegador local não carregar os recursos externos da interface Swagger. Após enviar `POST /generations` com `{"seed": 0}`, consulte o job até `completed`. Monte a URL da prévia com a origem local da API e o campo `path`. Abra a mesma página pelo ZIP extraído para testar sem API. Alterar o briefing e gerar cria uma nova revisão, preservando a versão anterior até a expiração. Um retry explícito usa outra `request_key`. Uma chave reutilizada com dados diferentes devolve 409.

## Pipeline e componentes

Briefing 1.0 → classificação com aliases normalizados, pontuação, aproximação conservadora e fallback institucional → templates inteligentes → CreativePlan → SiteSpec → ativos locais aprovados → renderização → QA de páginas e links → pacote → versão imutável no histórico.

Disponíveis quatro estruturas de home, Comércio, Serviços, Institucional e Auto Premium. Elas reutilizam hero, navegação, apresentação, catálogo, categorias, ofertas, processo, FAQ, contato ilustrativo e rodapé conforme o template. A página interna `offer-index` reutiliza a escala editorial e lista somente ofertas fornecidas. O registro atual de templates, funcionalidades e tokens fica em `registry.py`. O renderizador editorial vive em `editorial_renderer.py`; mantenha os IDs e as âncoras verificados em `pipeline.py`. O SiteSpec 3.0 envolve o SiteSpec de home 1.0 ou 2.0 com projeto, versão, checksum de código e ativos, seed e duas rotas enumeradas. A seed alterna a posição da apresentação quando a composição admite essa seção. Importar JSON é uma operação local da CLI e exige a versão original do renderizador. Versões arquivadas seguem disponíveis como HTML e ZIP sem reprocessamento.

Os temas são Minimalista, Premium, Corporativo, Futurista, Cyberpunk, Industrial, Brutalista e Editorial. Três composições editoriais e o template legado produzem diferenças estruturais. Checkout, agendamento, upload, estoque e envio não são integrados. A única mídia pública resolvida pelo Core neste incremento é a ilustração solar aprovada, embutida no HTML. Sem mídia, o renderer usa composição tipográfica.

## Armazenamento e limites

O SQLite ou PostgreSQL registra projetos, a revisão atual do briefing, jobs e snapshots de geração. Jobs concluídos são o histórico de versões. Um ZIP com SHA-256 por arquivo é gravado atomicamente fora do banco. O projeto expira em 24 horas. Exclusão ou expiração revoga acesso a jobs e previews; o worker recolhe arquivos órfãos depois do período de segurança, em ciclos de 30 segundos. Preserve a execução periódica do worker. O prazo também deve ser aplicado aos backups.

A fila SQL usa claim atômico com lock de linha em PostgreSQL e atualização condicional em SQLite. Transições registradas são queued, planning, rendering, validating e completed, com saídas failed e cancelled. Uma etapa interrompida há dois minutos é marcada failed. A retomada requer novo pedido explícito, preservando histórico. O core permite até oito pedidos de geração acumulados por projeto e um pacote descompactado de até 2 MiB. O corpo HTTP tem limite de 4 KiB. Use uma instância de API e um worker até validar concorrência e limites no banco de produção.

Os jobs registram IDs opacos, tamanho e duração de etapas nos logs. `/live` verifica o processo e `/ready` verifica o banco da API. Prontidão da API por si só não confirma que o worker está consumindo a fila. O endpoint `/health` existente continua disponível.

## Operação e lacunas

- Aceite local executado em SQLite de arquivo e ASGI sem socket. O Compose foi validado sintaticamente; inicialização em Docker, Chromium, PostgreSQL real e Redis aguardam ambiente acessível.
- A migração aditiva `schema/001_core.sql` é registrada na tabela de versões de esquema. Alembic e ensaio de backup/restauração em ambiente real estão pendentes.
- O classificador reconhece aliases por palavras completas. Para quatro nichos específicos, compara também termos próximos, com limiar e margem de confiança. Correções manuais são feitas editando o segmento. Editor de SiteSpec via REST, uploads, catálogo dinâmico, GCS e worker de QA visual independente aguardam implementação.
- A arquitetura B permanece uma extensão do contrato `SiteGenerator`. Nenhum código de visitante ou de modelo é executado.
