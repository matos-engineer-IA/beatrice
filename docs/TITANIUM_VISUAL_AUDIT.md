# Auditoria do Project Titanium

## Referências e verificação

- Referência histórica da marca descontinuada em `apps/marketing/audit-results/2026-11-22T03-34-00.927Z/`. As imagens `1440x900/hero.png` e `390x844/hero.png` foram abertas na inspeção. Elas registram a versão antiga com tipografia serifada e planeta, anterior à versão arquitetônica intermediária.
- A composição intermediária foi inventariada no código. Usava imagem dentro de coluna, títulos serifados, navegação sempre expandida no mobile e galerias com enquadramento uniforme.
- A imagem original do monólito foi inspecionada isoladamente e convertida a WebP. Isso verifica o asset, sem validar a composição no navegador.
- O novo build estático passou. Primeira carga de JavaScript da home em 97,6 kB, com imagem WebP de 94 kB. Lint, TypeScript, verificação de dependências, sintaxe do roteiro Playwright e configuração do Compose passaram. Os 15 testes Python passaram com polling local para compensar a restrição a sockets.
- O HTML pré-renderizado liga seis destinos internos, três estudos isolados e os arquivos CSS/JS presentes no build. Manifest, favicon e noindex padrão foram conferidos nos artefatos. Cinco pares de cores sólidas atingiram 7,46:1 a 15,66:1. A leitura sobre a imagem permanece para revisão visual.
- Playwright falhou ao iniciar o Chromium em `sandbox_host_linux.cc` com `Operation not permitted`. A tentativa gravou apenas o relatório de falha em `apps/marketing/audit-results/2026-11-24T03-10-03.128Z/resultado.json`. O acesso ao socket do Docker e a `localhost:3000` também foi bloqueado.

| Região | Mudança | Validação visual |
| --- | --- | --- |
| Header e hero | Monograma, menu compacto, tipografia de peso alto e monólito integrado ao fundo | Comparação posterior pendente |
| Manifesto, capacidades e processo | Faixa de contraste, índice expansível e etapas sobre grade | Pendente em seis resoluções |
| Portfólio | Galeria com projeto principal em largura total e HTML conceitual em escala abaixo | Pendente para enquadramento, viewport mobile e hover |
| Beatrice | Ordem de leitura revisada, crédito de produto e painel com status e progresso da sessão | Testes Python passaram. Jornada final de navegador pendente |
| CTA e rodapé | Encerramento em plano Slate, contato opcional e assinatura industrial | Pendente com teclado, zoom e captura |

## Executar no Ubuntu WSL

Com o site atualizado em `http://localhost:3000` e API ativa, rode as auditorias com pelo menos um minuto entre elas para respeitar o limite de criação de sessões.

```bash
cd /home/joao/beatrice/apps/marketing
npm run audit:visual
sleep 60
npm run audit:motion
```

Abra os relatórios e as capturas na pasta `audit-results/`. Compare 1920×1080, 1440×900, 1024×768, 768×1024, 390×844 e 360×800. O roteiro cobre tipografia computada, cortes, foco do link de salto e do menu, navegação, estudos, texto a 125%, briefing, edição, prévia e regeneração. Confira também zoom do navegador, contraste sobre a imagem, o hero em 768 px, fechamento do menu com teclado e a versão completa do preview. A aprovação visual e o teste de regeneração pelo navegador permanecem pendentes.
