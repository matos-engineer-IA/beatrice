# Project Titanium no Ubuntu WSL

Na raiz do repositório, suba a API e o site quando os serviços ainda não estiverem rodando.

```bash
docker compose up -d --build --wait api marketing
docker compose ps
```

Para atualizar só o site de uma instalação existente, use `docker compose up -d --build --wait --no-deps marketing`. Acesse [site na porta 3000](http://localhost:3000) e confirme a API com `curl --fail http://localhost:8000/health`. Se a porta de marketing mudar, ajuste também as origens locais configuradas para Beatrice. Preserve os volumes e as sessões existentes.

## Desenvolvimento local

Com a API na porta 8000 e a porta 3000 livre, use `npm ci --no-audit --no-fund` em `apps/marketing` apenas quando as dependências precisarem ser instaladas. Execute `npm run dev -- --hostname 127.0.0.1`. Para verificações, rode `npm run lint` e `npm run typecheck`. Consulte [a auditoria](TITANIUM_VISUAL_AUDIT.md) para Playwright.

## Recuperação de chunks

A saída dev é `.next-dev` e a de produção é `.next`. Confirme o PID, comando e diretório do processo antes de interromper uma instância. Investigue o processo ativo e a referência de chunk. Se a saída estiver inconsistente e comprovadamente inativa, mova a pasta gerada para um arquivo de recuperação temporário, inicie uma única instância e confira o HTTP, CSS e JavaScript. Edições rotineiras não exigem limpeza.

## Configuração pública

`TITANIUM_SITE_URL` aceita uma origem HTTPS sem caminho. `TITANIUM_CONTACT_EMAIL` habilita o link comercial quando o endereço é fornecido. Defina essas variáveis no ambiente do build ou no `.env` do Compose. As páginas são pré-renderizadas, então mudar as variáveis exige novo build. Sem origem configurada, o site é servido com noindex e robots bloqueando indexação. A configuração local usa os padrões vazios.
