# Progresso

## Titanium — restauração e portfólio incorporado

Monólito e composição de marca recuperados seletivamente. A home incorpora dez estudos interativos com um estudo expandido por vez. Horizonte Solar reproduz uma execução real sem LLM e abre o HTML dentro da página. Veja [fontes e validação](TITANIUM_PORTFOLIO_RESTORATION.md).

## Titanium Creative Engineering Overhaul

Hero WebGL, portfólio em perspectiva, demonstrações gráficas e geração comercial pelo Core Engine com retenção consentida. SiteSpec e exportação suportam a revelação CSS da mídia solar. Ver [implementações, verificações e limites](TITANIUM_MOTION_LAB_PROGRESS.md).

## Titanium Motion Lab — primeiro incremento

Criados o manifesto inicial, a rota do laboratório e um experimento de clip-path com controles. Os outros nove efeitos e a integração com Beatrice permanecem pendentes. Ver [checkpoint e testes](TITANIUM_MOTION_LAB_PROGRESS.md).

## Beatrice Core Engine

Implementado o fluxo de projetos demonstrativos com briefing versionado, fila SQL, worker, duas páginas, preview temporário, histórico, restauração e exportação offline. Gemini opcional funciona com uma projeção de catálogo; testes simulam sucesso, quota e falhas. CLI determinística exporta os cinco cenários. API de sessão do Project Titanium preservada. Na execução final, 21 testes passaram e um teste PostgreSQL ficou omitido por falta de DSN. Veja [execução](BEATRICE_CORE_ENGINE.md), [controles de segurança](BEATRICE_SECURITY.md) e [evidências](BEATRICE_TESTING.md).

## Project Titanium — rebranding

A identidade pública passa a ser Project Titanium. A home comercial agora usa Titanium Monolith, monograma estrutural, tipografia sans e uma galeria de três estudos navegáveis. Beatrice, os volumes, as rotas e os contratos de geração e prévia foram preservados. Passaram lint, TypeScript, build isolado e 15 testes Python. Playwright e atualização do Docker aguardam ambiente com acesso a Chromium e ao socket. Ver [auditoria](TITANIUM_VISUAL_AUDIT.md).

---

> Entradas abaixo são registros históricos por data. Lunarius é a marca descontinuada.

Auditoria inicial e gerador determinístico de demonstração fictícia implementados. Docker inacessível pelo socket e rede bloqueada neste ambiente; serviços e integração não foram testados. Não há API, frontend administrativo, Compose ou migrações ainda. O gerador não oferece formulário, WhatsApp ativo, imagens ou expiração de prévia.

Criados o contexto de produto e o sistema de design inicial da Lunarius, além de uma primeira página estática local, independente e não indexável em `sites/lunarius/`. Serviços, marca, portfólio e contato ainda precisam de confirmação; não há integração comercial ou publicação. Preferência registrada: começar futuras superfícies comerciais pelo código.

Validação: dois testes existentes do gerador passaram; HTML analisado e folha de estilo presente. Captura visual indisponível: não há Chrome/Chromium instalado. Ainda faltam validação visual responsiva, briefing demonstrativo, navegação completa e animação de assinatura descritos na especificação Lunarius.

## Lunarius Studio — incremento inicial

Criado código do site comercial em `apps/marketing`, com seções de serviços, projetos conceituais, processo e briefing local de cinco etapas com revisão e edição. Instalação npm não terminou com acesso à rede e falhou offline por pacote ausente no cache. Build, lint, typecheck, inicialização e revisão visual em navegador não foram executados; a experiência ainda não foi validada em dispositivos. Não há formulário de contato operacional, agendamento, backend de briefing ou adaptador implementado. Os critérios de aceite não estão todos satisfeitos.

## Diagnóstico de execução de 21/11/2026

O registry padrão do npm falhou em DNS (EAI_AGAIN), inclusive com cache gravável em /tmp. A abertura de um servidor Node mínimo em 127.0.0.1:3000 falhou com EPERM. Next.js segue indisponível e nenhum servidor foi confirmado. Os dois testes Python passaram. O primeiro marco precisa ser validado antes da expansão visual. O arquivo docs/PROMPT_CODEX_LUNARIUS.md não foi encontrado. Veja [guia local](history/lunarius/LUNARIUS_LOCAL_SETUP.md).

## Lunarius — refinamento visual

O site comercial recebeu uma paleta fria, hero com arte orbital no fundo, serviços com divisórias leves e galeria com escalas alternadas. A revisão usa CSS e respeita a preferência por movimento reduzido. Lint, build de produção, TypeScript e os dois testes Python passaram. O build pré-renderizou a home e reportou 88,8 kB de JavaScript inicial. A sessão devolveu EPERM no bind de localhost. A tentativa de captura da página pré-renderizada também parou porque o Chrome local depende de libnspr4.so, ausente neste ambiente. A revisão visual em navegador permanece pendente.

## Lunarius — legibilidade e proporção clássica

A home ganhou capítulos com numeração romana, escala serifada mais aberta, margens fluidas e descrições maiores. A Beatrice usa instruções associadas ao campo, erros anunciados e progresso em linguagem direta. Lint, build, TypeScript e dois testes Python passaram. O HTML pré-renderizado inclui os novos rótulos de capítulo e etapa. O bind local retornou EPERM e o Chrome requer libnspr4.so. A revisão visual no navegador segue pendente.

## Lunarius — isolamento do Next.js

O Next.js agora separa `.next-dev` de `.next` por fase. O compartilhamento anterior tornava possível invalidar artefatos de um servidor dev durante outro build, mas o histórico da falha não foi reproduzido. O chunk 819 estava presente e nenhum processo Next apareceu na sessão. Lint e TypeScript passaram. Um build limpo em cópia temporária gerou a home com sete referências a CSS/JS existentes em disco. O bind retornou EPERM, impedindo HTTP, hot reload e revisão no Chrome. As regras estão em AGENTS.md e o procedimento de recuperação e teste está em LUNARIUS_LOCAL_SETUP.md.

## Lunarius — auditoria de acabamento

Sete achados no código receberam correções. O planeta usa três planos SVG com arcos complementares. O relatório inclui prioridades e verificações restantes. Build isolado, lint, TypeScript, inspeção do HTML e testes Python passaram. A validação no navegador permanece aberta devido às restrições de socket e bibliotecas do Chrome.

## Docker Compose

Adicionados containers para Lunarius e gerador, com PostgreSQL e Redis no perfil infra. A configuração de todos os perfis passou no Compose. O daemon recusou acesso ao socket nesta sessão, portanto o build em container e os health checks permanecem sem verificação.

Segunda passagem de acabamento: cinco ajustes adicionais em planeta, limites do hero, portfólio, processo e foco do briefing. O SVG foi comparado com renderizações isoladas. O relatório inclui um roteiro Playwright para as cinco resoluções. A auditoria de página continua aberta por bloqueios de navegador e socket.

Lunarius: matriz de comparação registrada com uma execução completa de referência. As cinco correções visuais ainda aguardam capturas posteriores. Adicionado modo Playwright com animações e corrigida a regra de movimento reduzido do título. O roteiro usa o Next.js existente.

A comparação de 03:20:52 com 03:27:26 confirmou quatro dos cinco ajustes Lunarius. O hero ficou parcialmente resolvido. Uma redução localizada da arte em tablet e celular aguarda nova captura. A execução de 03:27:26 passou em movimento reduzido, navegação, briefing, cortes medidos e overflow.

## Lunarius 1.0 — última verificação do hero

A execução 03:27:26 permanece a última série de capturas disponível. Quatro correções estão visualmente confirmadas e o hero está parcialmente resolvido. O último recuo e a redução da arte em 768 e 390 px ainda precisam de captura. As evidências e o escopo do checkpoint estão no relatório de auditoria. A próxima fase da Beatrice está documentada como planejamento.

Lunarius 1.0: os cinco itens visuais foram aceitos com a execução 03:34:00. O hero em tablet e celular foi conferido lado a lado com a referência. Playwright aprovou 70 verificações em cinco resoluções. Lint, TypeScript, dois testes Python e validação da configuração Compose passaram. Beatrice AI permanece em planejamento.

O primeiro commit foi autorizado, mas o Git não conseguiu criar `.git/index.lock` porque o diretório está em um sistema de arquivos somente leitura nesta sessão. A lista revisada inclui fonte do Lunarius, gerador Beatrice, testes, Compose e documentação. O checkpoint aguarda execução no WSL.

## Beatrice AI — primeiro fluxo vertical

Implementados sessão revogável, perguntas progressivas, revisão, template Auto Premium e prévia autenticada no painel Lunarius. Usar o serviço API em modo gratuito por padrão. O adaptador OpenAI opciona a reformulação de perguntas fixas com validação, timeout, contagem e orçamento diário. A base aceita SQLite isolado ou PostgreSQL via DSN. Segurança inclui limites, armazenamento temporário, CSP e iframe isolado. O Playwright foi atualizado para o novo fluxo. Consulte o README para executar sem reiniciar o Next.js existente.

Validação da fase 1: sete testes passaram com FastAPI em memória, SQLite e transporte simulado para o provedor, no Python 3.14 com dependências locais. O sandbox bloqueia a escrita no socket interno do asyncio. Os testes foram executados com uma adaptação de polling do seletor apenas no processo de teste. A sintaxe dos módulos também foi compilada no Python 3.12. Lint, TypeScript, sintaxe do roteiro Playwright e configuração do Compose passaram. O daemon Docker e o socket HTTP local continuam inacessíveis nesta sessão. PostgreSQL real, navegador e chamadas reais à OpenAI não foram exercitados.

## Beatrice — Arquitetura A e geração multissegmento

Templates Inteligentes implementados. A API produz SiteSpec 1.0 e renderiza Comércio, Serviços, Institucional e Auto Premium. A Beatrice mostra categoria, tema e disponibilidade de funções antes de gerar. Nome, ofertas e objetivo da Nero alimentam a demonstração Cyberpunk, sem dados comerciais inventados. A geração é determinística e a Arquitetura B continua desativada.

Validação da Arquitetura A: dez testes Python passaram, incluindo Nero, Auto Premium, institucional, os cinco temas, contrato inválido, escape, isolamento, estratégia indisponível e regeneração. Os testes ASGI usaram a adaptação de polling restrita ao processo de teste já registrada na fase 1. Lint, TypeScript, sintaxe do Playwright, compilação de sintaxe Python 3.12 e validação do Compose passaram. Foi gerado o HTML real da Nero. A auditoria visual da prévia no navegador permanece pendente porque o socket localhost está bloqueado nesta sessão.

## Creative Engine v2

CreativePlan validado, SiteSpec 2.0, Responses API em duas etapas, renderização editorial com três composições, resolução de ilustração solar e prévias completas por link temporário. Preservados o fluxo determinístico, Auto Premium e a home da Lunarius. Artefatos de três briefings gerados. Quinze testes Python passaram em memória com provedor simulado e polling restrito ao processo de teste para a limitação de socket. Lint, TypeScript, sintaxe dos scripts, compilação de sintaxe Python 3.12 e configuração Compose passaram. O Playwright tentou abrir Chromium e encontrou `Operation not permitted`. QA visual real e chamada autorizada à OpenAI permanecem pendentes.

Lunarius: o planeta do hero passou a usar um WebP transparente original, renderizado por projeção esférica com faixas atmosféricas e bandas nos anéis. É uma ilustração procedural, sem material de terceiros. A camada ampliada fica atrás do conteúdo em desktop e mobile, com atenuação localizada, aproximação de 4,8 s e deslocamento suave ao rolar em navegadores compatíveis. O modo de movimento reduzido mantém a imagem estática. Lint, TypeScript, decodificação do WebP e configuração Compose passaram. A imagem isolada foi inspecionada. A nova composição no navegador ainda precisa de captura no WSL, pois esta sessão bloqueia o socket local.

Lunarius 2.0: direção de arte reconstruída em apps/marketing. Nova cena arquitetônica, manifesto compacto, acordeão, portfólio com três páginas geradas, processo, encerramento e estados compactos de Beatrice. Lint, TypeScript, testes Python e build isolado exercitados. Comparação visual, auditoria de movimento e jornada integral no browser pendentes no WSL.
