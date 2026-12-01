# Próximas etapas

## Core Engine

1. Exercitar Docker e PostgreSQL no WSL com o teste de integração dedicado. Ensaiar backup/restauração, retenção e recuperação do worker no ambiente alvo.
2. Rodar Playwright em desktop, tablet e mobile, revisar as duas páginas de cada caso e registrar evidências visuais.
3. Expandir o registro de componentes, contratos de páginas e edição controlada de SiteSpec conforme cenários reais. Adicionar mídia autorizada com processamento local e quotas de disco.
4. Preparar autenticação administrativa, controle distribuído de abuso, monitoramento e origem isolada antes de tráfego público. Redis e QA em worker próprio serão avaliados com carga medida. Habilitar Gemini real apenas após autorização e verificação de faturamento e elegibilidade.

## Histórico de planejamento

1. Resolver acesso ao Docker e verificar portas.
2. Validar o Compose existente com acesso ao daemon. Implementar API FastAPI, modelo Lead e migração. Testar PostgreSQL e Redis.
3. Criar painel Next.js e integrar template reutilizável com dados estruturados.
4. Implementar autenticação antes de qualquer uso com dados reais; testar responsividade, links e isolamento de prévias.
5. Seguir as fases de leads e preview do plano mestre antes de propostas, integrações ou contato.

## Beatrice AI — Conversação Inteligente e Geração de Protótipos

Planejamento para a próxima fase. O primeiro incremento deve ligar uma conversa de teste a uma prévia fictícia reproduzível.

1. **API e contrato.** Usar FastAPI e Pydantic. Separar sessão de conversa, briefing revisável, tarefa de geração e consulta de prévia. Definir campos obrigatórios, limites de entrada e respostas de erro. Manter um adaptador determinístico para desenvolvimento e testes.
2. **Conversação.** Implementar o adaptador OpenAI no servidor com modelo configurável e credencial injetada por variável de ambiente ou gerenciador de segredos. Validar a saída estruturada antes de alterar o briefing. Tratar o texto do visitante como dados. O backend decide quais ações são permitidas.
3. **Persistência e leads.** Versionar o esquema PostgreSQL com Alembic. Separar sessões, briefings, tarefas e contatos. Registrar a finalidade, versão do aviso e escolha do usuário quando houver captação consentida. Definir retenção, exclusão e permissões antes de aceitar dados reais. Evitar texto privado e credenciais nos logs.
4. **Geração e prévia.** Entregar somente briefing validado ao gerador existente. Armazenar o HTML em local dedicado, com acesso por identificador opaco e controles de isolamento. Exibir aviso de demonstração e impedir indexação. Registrar falhas e permitir nova tentativa com limite.
5. **Custos e abuso.** Limitar tamanho do histórico, tokens de entrada e saída, concorrência, requisições por sessão e IP e gasto por tarefa e por dia. Medir uso no servidor. Responder com limite atingido ou falha recuperável. Usar timeout, revisar logs e testar saídas inválidas antes de abrir a API ao público.
6. **Aceite.** Testar com dados fictícios a conversa, revisão do briefing, prévia fiel, expiração, limites e caminho sem chave paga. Integrar captação real e publicação em etapas separadas, após as aprovações aplicáveis.

## Continuação após a fase 1

- Rodar a jornada Playwright contra API e Project Titanium no WSL e conferir a aparência dos estados novos dentro do painel. Exercitar PostgreSQL, reinício, expiração e limpeza dos dados.
- Versionar a migração das tabelas. Antes de expor a API, adotar limites compartilhados entre instâncias, configurar confiança no proxy e testar abuso e recuperação de falhas.
- Medir custo e qualidade com dados fictícios antes de habilitar OpenAI para visitantes. Para evoluir de reformulação para coleta a partir de texto livre, definir consentimento e minimização, permitir confirmação de cada fato e exercitar respostas inválidas.
- Projetar registro de leads com aceite explícito, retenção e exclusão. Propostas, publicação e contato comercial continuam independentes.

## Após a Arquitetura A

- Executar a jornada Nero pelo Playwright no WSL e revisar a prévia nas cinco resoluções. Confirmar também PostgreSQL real, exclusão e regeneração.
- Definir entrada estruturada e autorização para equipe, mídia e depoimentos antes de expor esses dados no fluxo público. Manter contato e agendamento sem integração até existirem destinos reais aprovados.
- Avaliar interpretação opcional de segmentos desconhecidos com o contrato `Interpreter`. A Arquitetura B fica planejada e desativada.

## Creative Engine v2

- Rodar capturas da Nero, Horizonte Solar e Estúdio Pátio no WSL e revisar a primeira dobra desktop/mobile. Conferir preview autenticado em aba separada e regeneração.
- Com autorização e orçamento, validar os dois esquemas da Responses API com o modelo configurado e registrar consumo e qualidade editorial. Ampliar a checagem de alegações antes de qualquer uso comercial.
- Implementar entrada autorizada de fotos com metadados e política de retenção. Avaliar geração de imagens separadamente, com consentimento e orçamento. Versionar tabelas e validar PostgreSQL.

## Project Titanium

1. Execute as duas auditorias do [roteiro visual](TITANIUM_VISUAL_AUDIT.md) no Ubuntu. Compare desktop, tablet e mobile com o registro histórico e aprove a nova composição com o proprietário.
2. Registre o checkpoint depois de inspecionar os arquivos no índice. Revise o Git em um terminal com escrita em `.git`, incluindo arquivos já preparados por sessões anteriores. Compartilhe capturas somente após revisar seu conteúdo.
3. Confirme disponibilidade da marca e do domínio, contato comercial, política de privacidade e requisitos operacionais antes de configurar origem pública. Prepare autenticação do painel e controles de abuso para exposição da API.
