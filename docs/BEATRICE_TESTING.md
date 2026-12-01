# Validação e benchmarks do Core Engine

```sh
LLM_ENABLED=false .venv/bin/python -m unittest discover -s tests
python3.12 -m compileall -q apps/api/beatrice tests
docker compose -f compose.yaml -f compose.core.yaml --profile infra config --quiet
```

Os testes foram executados em Python 3.14 com polling do seletor restrito ao processo de teste para contornar o socket de controle do asyncio bloqueado pelo sandbox. A sintaxe também foi compilada em Python 3.12. A suíte local cobre sessão legada, projeto com isolamento por token, edição otimista, job idempotente, claim concorrente, recuperação de job interrompido, regeneração, restauração, preview assinado, expiração/revogação, exportação, checksums e política de artefatos. O teste fundamental usa SQLite em arquivo e ASGI em processo, entra no worker com LLM desabilitado, abre as duas páginas e baixa a mesma versão após reiniciar a API. O adaptador Gemini usa SDK simulado. Os casos verificam resposta válida, inválida, configuração ausente, quota, projeção indisponível, timeout, 429 e 500.

Para PostgreSQL, exporte `BEATRICE_TEST_POSTGRES_DSN` com a DSN de um **banco de teste dedicado**, sem outras filas ou dados comerciais. Com servidor já em execução e `psycopg` instalado, use `.venv/bin/python -m unittest discover -s tests -p test_core.py -k postgresql`. O teste cria, gera e apaga somente o projeto que criou. Sem DSN ele é omitido. O daemon Docker e o socket HTTP ficaram inacessíveis no sandbox; não houve aceite de containers, PostgreSQL ou Redis.

## Preview offline e QA visual

```sh
cd /home/joao/beatrice
output="$(mktemp -d)/examples"
LLM_ENABLED=false PYTHONPATH=apps/api .venv/bin/python apps/api/scripts/core_examples.py "$output"
cd apps/marketing
npm run audit:prototypes -- "$output"
```

O comando usa os mesmos cinco casos, verifica duas páginas e grava capturas em desktop, tablet e celular. Chromium retornou `Operation not permitted` antes da primeira renderização. A validação disponível foi estrutural. Lint e TypeScript passaram e o Next.js não foi recompilado. A CLI gerou dois ZIPs byte a byte iguais com a mesma seed e a importação do SiteSpec reproduziu o HTML das duas páginas.

## Medição local

WSL2 no Ryzen 7 5700X, Python 3.14.4, lote sequencial de dez gerações por cenário com LLM desligado. Tempos são medianas em ms no processo, com arquivos locais e cache aquecido. Planejamento inclui parsing, classificação interna e leitura de mídia autorizada. Renderização inclui o QA existente de home. QA/ZIP inclui validação final das páginas e compactação. Heap é pico de alocações Python via tracemalloc em geração adicional; não representa RSS ou memória de Chromium. Não inclui SQL, HTTP, tempo de fila ou fsync.

| Caso | Classificação | Planejamento | Renderização | QA e ZIP | Total | Heap KiB | ZIP B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nero | 0,01 | 0,16 | 0,47 | 1,16 | 1,81 | 384 | 8.523 |
| Horizonte Solar | 0,01 | 0,23 | 0,63 | 1,79 | 2,64 | 545 | 29.602 |
| Estúdio Pátio | 0,01 | 0,16 | 0,46 | 1,08 | 1,71 | 383 | 8.548 |
| Auto Premium | 0,01 | 0,09 | 0,40 | 0,89 | 1,42 | 351 | 6.039 |
| Desconhecido | 0,07 | 0,29 | 0,42 | 1,01 | 1,83 | 382 | 8.396 |

Teste de concorrência abriu duas conexões SQLite disputando o mesmo job. Apenas uma o reivindicou. A capacidade sustentada da fila e o pico de disco precisam ser medidos no ambiente de implantação. Não houve consumo de API externa. Custo de infraestrutura depende de VM, disco, tráfego e retenção escolhidos.
