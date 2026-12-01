**BEATRICE**

**Plataforma autônoma de prospecção, demonstrações e sites por assinatura**

**PLANO MESTRE • TRILHA DE CONSTRUÇÃO • DOCUMENTAÇÃO TÉCNICA E COMERCIAL**

Versão 1.0 \| 20 de novembro de 2026

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Propósito</strong></p>
<p>Encontrar negócios com oportunidade real de melhoria digital, produzir demonstrações de sites profissionais, apresentar propostas de forma responsável e converter contratos em receitas de implantação e manutenção recorrente.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Público do documento: desenvolvedor responsável pelo sistema e designer parceiro. Mercado inicial: Brasil. Infraestrutura: desenvolvimento local em Windows 11/WSL2/Docker e produção em nuvem.

Premissa: a Beatrice automatiza trabalho operacional. Não garante clientes, não deve enviar mensagens indiscriminadas, nem publicar conteúdo atribuído a terceiros sem autorização.

**DO PRIMEIRO PROTÓTIPO À PRIMEIRA CARTEIRA DE CLIENTES**

# Guia de leitura

Este documento é um manual de execução. Leia as seções 1–4 antes de instalar qualquer ferramenta. Execute a trilha da seção 5 em ordem. Use as seções 6–12 como documentação de implementação e as seções 13–18 como operação comercial e controles.

| **Nível**   | **O que você encontra**                        | **Quando usar**           |
|-------------|------------------------------------------------|---------------------------|
| Estratégico | Modelo de negócio, nicho, preços, economia     | Antes de desenvolver      |
| Técnico     | Arquitetura, ambiente, APIs, dados, agentes    | Durante o desenvolvimento |
| Operacional | Prospecção, proposta, venda, entrega e suporte | No piloto e na produção   |
| Gestão      | KPIs, critérios de aceite, riscos e checklists | Toda semana               |

## Sumário executivo

> **›** 01. Visão, escopo e regras de negócio
>
> **›** 02. Oferta comercial, preços e unit economics
>
> **›** 03. Papéis e rotina da parceria
>
> **›** 04. Arquitetura e decisões técnicas
>
> **›** 05. Trilha detalhada: 12 semanas e primeiros 7 dias
>
> **›** 06. Preparar o ambiente local e o repositório
>
> **›** 07. Configurar banco, API, filas, n8n e deploy
>
> **›** 08. Modelagem de dados, endpoints e segurança
>
> **›** 09. Descoberta, qualificação e fontes de leads
>
> **›** 10. Pesquisa de marca e geração de demonstrações
>
> **›** 11. QA visual, proposta e contato comercial
>
> **›** 12. Contrato, pagamento, onboarding, deploy e manutenção
>
> **›** 13. Design system e templates por nicho
>
> **›** 14. Financeiro, precificação e metas
>
> **›** 15. LGPD, políticas de plataformas e limitações
>
> **›** 16. Métricas, supervisão e observabilidade
>
> **›** 17. Riscos, troubleshooting e critérios de aprovação
>
> **›** 18. Operação semanal, próximos passos e anexos
>
> **›** Apêndices: modelos, prompts, exemplos de configuração, fontes oficiais

# 01 \| Visão e escopo

## O que a Beatrice faz

Beatrice é uma plataforma interna de vendas de presença digital. O produto entregue ao cliente é um site hospedado e mantido por assinatura; a Beatrice automatiza a preparação desse produto e as etapas comerciais que forem adequadas. A primeira versão é uma ferramenta de operação da dupla (desenvolvimento + design), não uma plataforma pública para terceiros.

| **Entrada**                            | **Processamento**              | **Saída**                             |
|----------------------------------------|--------------------------------|---------------------------------------|
| Empresa pesquisada em fonte permitida  | Qualificação e pesquisa        | Lead verificável com score            |
| Informações públicas e verificadas     | Roteiro de conteúdo + template | Prévia demonstrativa com aviso        |
| Prévia aprovada internamente           | Proposta e cálculo do plano    | PDF/link comercial individualizado    |
| Interesse legítimo ou contato recebido | Negociação assíncrona          | Aceite e pagamento                    |
| Dados confirmados pelo cliente         | Publicação e monitoramento     | Site em produção + receita recorrente |

## O que não entra no MVP

> **•** Robô de raspagem massiva do Google Maps e armazenamento de dados protegidos por seus termos.
>
> **•** Disparos em massa por WhatsApp ou e-mail sem governança de privacidade e comunicação.
>
> **•** Sites 100% únicos em design e código para cada prospect; usar templates de alta qualidade.
>
> **•** Chatbot com IA ilimitada no plano básico.
>
> **•** Agentes com acesso irrestrito a credenciais, pagamentos, gastos e deploy.
>
> **•** Prospecção em todas as cidades e todos os nichos simultaneamente.

## Hipótese comercial que vamos testar

Pequenos negócios de serviços visuais, como estética automotiva, podem aceitar uma oferta clara de criação + hospedagem + manutenção se a proposta mostrar valor prático: portfólio, contatos, prova de serviço, localização, agendamento ou orçamento. Essa hipótese será validada com conversas e pagamentos reais; não deve ser tratada como demanda comprovada.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Marco de sucesso do piloto</strong></p>
<p>Uma empresa prospectada de modo permitido recebe uma demonstração correta, contrata sem reunião obrigatória, fornece materiais autorizados e tem o site publicado, com cobrança recorrente registrada e monitoramento funcionando.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# 02 \| Oferta comercial e precificação

## Planos de lançamento — hipóteses a validar

| **Plano**    | **Implantação** | **Mensalidade** | **Inclui / limites**                                                            |
|--------------|-----------------|-----------------|---------------------------------------------------------------------------------|
| Essencial    | R\$ 299         | R\$ 99          | Landing page, 1 formulário, WhatsApp, hosting, SSL; 1 alteração pequena/mês.    |
| Profissional | R\$ 399         | R\$ 149         | Até 5 seções, galeria, SEO básico, analytics; 2 alterações pequenas/mês.        |
| Premium      | R\$ 799         | R\$ 249         | Até 8 seções + integração simples, manutenção ampliada; IA por créditos extras. |

Defina contratualmente o que é “alteração pequena” (por exemplo, trocar texto/foto fornecida, sem refazer layout) e o prazo de resposta. Domínio, fotos profissionais, produção editorial, mídia paga, logo novo e integrações complexas devem constar como itens separados ou aditivos.

## Proposta de valor, sem exageros

> **•** “Seu negócio com apresentação profissional e orçamento via WhatsApp” é mais defensável que “seu site vai triplicar as vendas”.
>
> **•** Prometer prazo de produção somente depois de aprovar escopo e receber materiais.
>
> **•** O preview não é um site oficial: incluir aviso visível “Demonstração independente, não afiliada à empresa”.
>
> **•** Não utilizar logo, fotografias de pessoas/estabelecimento ou avaliações sem licença/consentimento apropriado.

## Métrica central

A Beatrice não precisa de centenas de contratos na primeira semana. Precisa comprovar a economia da oferta: quantas oportunidades viram respostas, quantas respostas viram contratos e quantas horas humanas cada cliente consome. O lucro vem da margem recorrente, não apenas da taxa de implantação.

# 03 \| Papéis, acordo entre parceiros e rotina

| **Responsável**      | **Entrega**                                                                                        | **Validação**                     |
|----------------------|----------------------------------------------------------------------------------------------------|-----------------------------------|
| Desenvolvimento / IA | Backend, templates implementados, pesquisa, integrações, infraestrutura, billing e suporte técnico | Testes, deploy, dados e custos    |
| Designer             | Design system, referências visuais, templates, identidade dos materiais e revisão premium          | Aprovação estética e consistência |
| Ambos                | Preços, nicho, propostas, critérios de aceite e análise de resultados                              | Revisão semanal de números        |

## Formalizar a parceria antes de vender

> **01.** Definir se a atuação inicial será como prestação de serviços entre duas pessoas ou sociedade formalizada; consultar contador/advogado antes de faturar em nome da operação.
>
> **02.** Especificar quem é dono do código, do design system, dos templates e do domínio Beatrice.
>
> **03.** Combinar divisão de receita de implantação e de mensalidade, incluindo quem absorve reembolsos e despesas.
>
> **04.** Acordar SLA interno: tempo máximo para revisar um layout premium e responder um caso excepcional.
>
> **05.** Registrar decisão em documento simples assinado; revisar após os primeiros três clientes.

# 04 \| Arquitetura proposta

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Decisão de arquitetura</strong></p>
<p>Monorepositório modular, aplicativo administrativo central, agentes que operam sobre ferramentas controladas, site renderizado com templates reutilizáveis, preview estático e deploy separado por cliente.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

| **Camada**              | **Escolha inicial**                             | **Motivo**                                   |
|-------------------------|-------------------------------------------------|----------------------------------------------|
| Frontend administrativo | Next.js + TypeScript                            | Painel, preview, propostas, portal futuro    |
| Site do cliente         | Templates Next.js exportáveis/estáticos         | Desempenho, baixo custo e manutenção central |
| API                     | Python 3.12 + FastAPI                           | Dados, regras, integrações e agente          |
| Agentes                 | LangGraph (adicionar por necessidade)           | Fluxos com estado e auditoria                |
| Workflows               | n8n (após MVP central)                          | Envios, notificações e integrações           |
| Banco                   | PostgreSQL 16                                   | Fonte de verdade dos dados                   |
| Fila                    | Redis + worker                                  | Tarefas pesadas sem travar a API             |
| Storage                 | S3 compatível ou object storage OCI             | Assets aprovados, documentos, prévias        |
| Hospedagem              | VPS/OCI + Cloudflare Pages para sites estáticos | Separar plano de controle da entrega         |
| Payments                | Asaas em sandbox, depois produção               | Assinaturas e webhooks                       |
| Observabilidade         | Logs estruturados + uptime + alertas            | Saber quebrou, por quê e para quem           |

## Fluxo operacional

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>FONTE AUTORIZADA DE DADOS -&gt; LEADS -&gt; SCORE -&gt; PESQUISA</p>
<p>-&gt; PREVIEW -&gt; QA -&gt; PROPOSTA</p>
<p>-&gt; COMUNICACAO ELEGIVEL -&gt; INTERESSE</p>
<p>-&gt; CONTRATO / CHECKOUT -&gt; ONBOARDING</p>
<p>-&gt; DEPLOY -&gt; MONITORAMENTO -&gt; RECORRENCIA</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## Quem decide o quê

Autônomo: classificação, preenchimento de templates, geração de conteúdo preliminar, deploy para ambiente de demonstração, alerta de disponibilidade e faturamento automatizado. Com revisão: primeira abordagem comercial, afirmações sobre o negócio, uso de imagens reais, contratos excepcionais, alterações de preço, reembolso e promoção de preview para site oficial.

## Princípio de escalabilidade

Uma instância de API, banco e fila atende todos os clientes da Beatrice. Os sites publicados são builds estáticos isolados logicamente; subdomínios de preview são efêmeros e identificados por ID opaco. Credenciais de clientes nunca ficam no código do template.

# 05 \| Trilha: 12 semanas

| **Fase**             | **Semana** | **Construir**                                                  | **Critério de pronto**                         |
|----------------------|------------|----------------------------------------------------------------|------------------------------------------------|
| 0\. Descoberta       | 1          | Nichos, proposta, pacotes, política de contato, templates base | Oferta clara + 1 template aprovado             |
| 1\. Fundação         | 2          | Repo, Docker, banco, API, logs e auth                          | API e migrations funcionando localmente        |
| 2\. Leads            | 3          | Importação permitida, deduplicação, score e painel             | 20 oportunidades registradas e auditáveis      |
| 3\. Preview          | 4          | Motor de templates + Brand Agent + QA                          | 5 previews de demonstração corretos            |
| 4\. Propostas        | 5          | PDF, página de proposta, processo de revisão                   | 5 propostas completas prontas para revisão     |
| 5\. Comercial        | 6          | Contato elegível, respostas, pipeline, opt-out                 | Primeiras mensagens registradas + respostas    |
| 6\. Venda            | 7          | Asaas sandbox, contrato, formulário onboarding                 | Compra de teste passa de ponta a ponta         |
| 7\. Entrega          | 8          | Deploy, domínio, SSL, monitoramento                            | Site piloto publicado com aceite               |
| 8\. Operação         | 9          | Alterações, tickets, cobrança, cancelamento                    | Suporte assíncrono e SLA definido              |
| 9\. Supervisor       | 10         | Custos, score de performance, alertas, relatórios              | Painel com indicadores confiáveis              |
| 10\. Piloto          | 11         | 20-50 leads elegíveis e primeiros clientes reais               | Funil medido e custo por contrato conhecido    |
| 11\. Escala seletiva | 12         | Segundo nicho/template, otimização, documentação               | Repetibilidade demonstrada sem retrabalho alto |

Esses períodos são janelas planejadas, não prazo de lucro garantido. Se uma etapa reprovar seu critério, não avance para a próxima. Validação comercial e infraestrutura podem ocorrer em paralelo sem antecipar funcionalidades desnecessárias.

## Primeiros sete dias: plano detalhado

> **01.** Dia 1: conferir disponibilidade do nome Beatrice no INPI e do domínio, decidir nicho (estética automotiva), oferta, escopo, limites de manutenção e jornada sem calls. Criar pasta de projeto e quadro de tarefas.
>
> **02.** Dia 2: o designer produz template em Figma; você implementa versão responsiva estática, com dados fictícios claramente identificados.
>
> **03.** Dia 3: criar estrutura de dados JSON de um estabelecimento e renderizar o template a partir desses dados. Testar três exemplos fictícios.
>
> **04.** Dia 4: montar fonte de oportunidades permitida (amostra OSM/fornecedor licenciado) e cadastrar manualmente 20 empresas com indicação da origem; sem importar Maps.
>
> **05.** Dia 5: qualificar 20 empresas, verificar informações em fontes autorizadas, selecionar até cinco e gerar previews sem logos/fotos não autorizados.
>
> **06.** Dia 6: montar propostas com valor, escopo, prazo e validade; revisar os possíveis contatos e liberar apenas os elegíveis.
>
> **07.** Dia 7: enviar/receber interesse por canal adequado, monitorar visitas/respostas e registrar objeções; aperfeiçoar o template e documentação.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Meta da primeira semana</strong></p>
<p>Entrega objetiva: 1 template premium, 20 leads com origem registrada, 5 demos verificadas, 5 propostas e um fluxo de contato/checkout em teste. Uma venda pode acontecer, mas não é garantida.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# 06 \| Ambiente local e repositório

## Pré-requisitos

> **•** Windows 11 atualizado, WSL2 com Ubuntu, Docker Desktop com integração WSL, Git, VS Code, Python 3.12, Node.js LTS e conta GitHub.
>
> **•** Git instalado dentro do WSL. Recomenda-se trabalhar em ~/projects/beatrice, e não em /mnt/c, para melhor performance no Linux.
>
> **•** Conta de e-mail comercial e domínio somente quando a marca estiver decidida. Não guardar chaves em repositório.

## Passo a passo no Ubuntu/WSL

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>sudo apt update &amp;&amp; sudo apt upgrade -y</p>
<p>sudo apt install -y git curl build-essential python3-venv</p>
<p>mkdir -p ~/projects/beatrice &amp;&amp; cd ~/projects/beatrice</p>
<p>git init</p>
<p>printf '# Beatrice\n' &gt; README.md</p>
<p>printf '.env\n.env.*\n!.env.example\nnode_modules/\n.venv/\n__pycache__/\n' &gt; .gitignore</p>
<p>mkdir -p apps/api apps/admin apps/worker packages/agents packages/templates infra docs tests</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Com o Docker Desktop aberto e integrado ao WSL, execute:

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>docker --version</p>
<p>docker compose version</p>
<p>git status</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Se Docker não for encontrado dentro do Ubuntu, habilite em Docker Desktop \> Settings \> Resources \> WSL Integration. Se o Codex estiver instalado apenas no diretório home, não precisa reinstalá-lo: abra o terminal em ~/projects/beatrice e execute codex nesse diretório.

## Estrutura recomendada

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>beatrice/</p>
<p>apps/</p>
<p>api/ # FastAPI, schemas, rotas, persistencia</p>
<p>admin/ # Next.js dashboard e gerador visual</p>
<p>worker/ # tarefas assincronas</p>
<p>packages/</p>
<p>agents/ # discovery, qualify, research, brand, qa, proposal</p>
<p>templates/ # templates de sites e tokens de design</p>
<p>infra/</p>
<p>docker/ # containers, config, deploy</p>
<p>docs/ # arquitetura, comerciais, ADRs, manuais</p>
<p>tests/ # unitarios, integracao e E2E</p>
<p>.env.example</p>
<p>compose.yaml</p>
<p>README.md</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## A primeira decisão de implementação

Não comece instalando LangGraph, n8n e vários modelos no primeiro dia. Primeiro coloque PostgreSQL + Redis + API para rodar, crie a entidade Lead e entregue um JSON renderizado como site. Só então adicione automação de pesquisa e agentes.

# 07 \| Infraestrutura passo a passo

## 1. Criar arquivo compose.yaml

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>services:</p>
<p>postgres:</p>
<p>image: postgres:16-alpine</p>
<p>environment:</p>
<p>POSTGRES_DB: beatrice</p>
<p>POSTGRES_USER: beatrice</p>
<p>POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}</p>
<p>volumes:</p>
<p>- pgdata:/var/lib/postgresql/data</p>
<p>ports:</p>
<p>- '127.0.0.1:5432:5432'</p>
<p>healthcheck:</p>
<p>test: ['CMD-SHELL', 'pg_isready -U beatrice -d beatrice']</p>
<p>interval: 5s</p>
<p>retries: 10</p>
<p>redis:</p>
<p>image: redis:7-alpine</p>
<p>ports:</p>
<p>- '127.0.0.1:6379:6379'</p>
<p>volumes:</p>
<p>- redisdata:/data</p>
<p>volumes:</p>
<p>pgdata:</p>
<p>redisdata:</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## 2. Criar .env.example e .env

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>POSTGRES_PASSWORD=substituir_por_senha_forte</p>
<p>DATABASE_URL=postgresql+psycopg://beatrice:SUBSTITUIR@localhost:5432/beatrice</p>
<p>REDIS_URL=redis://localhost:6379/0</p>
<p>APP_ENV=development</p>
<p>OPENAI_API_KEY=</p>
<p>ASAAS_API_KEY=</p>
<p>ASAAS_WEBHOOK_TOKEN=</p>
<p>PUBLIC_BASE_URL=http://localhost:3000</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Copie .env.example para .env e troque os placeholders. No ambiente real, injete segredos via secret manager/variáveis de execução; não suba .env para GitHub. Em Windows/WSL, proteja também backups e arquivos temporários.

## 3. Subir banco e fila

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>docker compose --env-file .env up -d</p>
<p>docker compose ps</p>
<p>docker compose logs postgres --tail=25</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## 4. Criar backend mínimo

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>cd ~/projects/beatrice/apps/api</p>
<p>python3 -m venv .venv</p>
<p>source .venv/bin/activate</p>
<p>pip install fastapi 'uvicorn[standard]' sqlalchemy 'psycopg[binary]' alembic pydantic-settings redis</p>
<p>mkdir -p app</p>
<p>printf 'from fastapi import FastAPI\napp = FastAPI(title="Beatrice API")\n@app.get("/health")\ndef health():\n return {"status": "ok"}\n' &gt; app/main.py</p>
<p>uvicorn app.main:app --reload --port 8000</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Abra http://localhost:8000/health e http://localhost:8000/docs. O primeiro endereço deve retornar {"status":"ok"}. O segundo abre a documentação interativa do FastAPI. Este é um esqueleto de desenvolvimento, não um backend de produção pronto.

## 5. Inicializar o frontend

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>cd ~/projects/beatrice/apps</p>
<p>npx create-next-app@latest admin --typescript --eslint --app --src-dir</p>
<p>cd admin</p>
<p>npm run dev</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Visite http://localhost:3000. A primeira tela deve conter “Leads”, “Previews”, “Propostas” e “Clientes”; é aceitável começar com dados estáticos.

## 6. Adicionar testes e migrações

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p># no ambiente virtual do backend</p>
<p>pip install pytest httpx</p>
<p>alembic init migrations</p>
<p># configurar alembic.ini e env.py para DATABASE_URL</p>
<p>pytest -q</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

O comando alembic init prepara a estrutura; não cria automaticamente as tabelas. Configure os modelos SQLAlchemy e gere a primeira migration, revisando o SQL gerado antes de aplicar. O passo seguinte será criar endpoints e testes de integração.

## 7. Nuvem: quando publicar

> **01.** Criar VPS/VM com Ubuntu LTS suportado, usuário sem root, SSH com chave, firewall e updates automáticos.
>
> **02.** Configurar Caddy/Nginx como proxy reverso com HTTPS; não expor PostgreSQL nem Redis à internet.
>
> **03.** Publicar imagens Docker versionadas, migrar o banco com backup, criar segredos no ambiente e testar restore.
>
> **04.** Separar subdomínios: admin.beatrice.\[dominio\], api.beatrice.\[dominio\] e previews temporários; aponte DNS apenas após testes.
>
> **05.** Configurar uptime externo e alertas de falha; iniciar com tráfego de teste antes de clientes reais.

A hospedagem de sites estáticos pode usar Cloudflare Pages ou provedor equivalente; confirme limites de projeto, builds, domínios personalizados e termos de serviço no momento da implantação.

# 08 \| Dados, endpoints e segurança

## Modelo de dados mínimo

| **Tabela**    | **Campos essenciais**                                                                | **Para quê**                  |
|---------------|--------------------------------------------------------------------------------------|-------------------------------|
| leads         | id, company_name, sector, city, source, source_url, lawful_basis_note, score, status | Cadastro e trilha de origem   |
| contacts      | id, lead_id, channel, address, provenance, opted_out, validated_at                   | Contato com rastreabilidade   |
| research      | lead_id, facts_json, source_links, confidence, checked_at                            | Evitar dados inventados       |
| previews      | id, lead_id, template_id, revision, url, expires_at, qa_status                       | Site demonstrativo versionado |
| proposals     | id, lead_id, plan, setup_fee, monthly_fee, status, validity                          | Propostas e aceite            |
| customers     | id, lead_id, legal_name, tax_id_ref, billing_status                                  | Cliente contratante           |
| subscriptions | id, customer_id, external_id, status, next_due_at                                    | Cobrança recorrente           |
| sites         | id, customer_id, domain, deployment_id, status, last_check                           | Operação do site              |
| tasks         | id, type, status, retries, payload_ref, cost_brl                                     | Fila e custos                 |
| audit_logs    | actor, action, object_type, object_id, happened_at                                   | Auditoria e incidentes        |

## Estados do funil

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>DISCOVERED -&gt; QUALIFIED -&gt; RESEARCHED -&gt; PREVIEW_READY</p>
<p>-&gt; QA_APPROVED -&gt; CONTACT_ELIGIBLE -&gt; CONTACTED</p>
<p>-&gt; REPLIED -&gt; PROPOSAL_ACCEPTED -&gt; PAID -&gt; ONBOARDING</p>
<p>-&gt; LIVE -&gt; ACTIVE_SUBSCRIPTION</p>
<p>Saidas: REJECTED / OPTED_OUT / EXPIRED / LOST / CANCELLED</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## API REST — contratos iniciais

| **Método** | **Rota**                   | **Função**                                   |
|------------|----------------------------|----------------------------------------------|
| POST       | /v1/leads/import           | Importar lote com fonte e licença registrada |
| GET        | /v1/leads?status=qualified | Listar oportunidades                         |
| POST       | /v1/leads/{id}/qualify     | Executar score                               |
| POST       | /v1/leads/{id}/research    | Criar relatório factual                      |
| POST       | /v1/leads/{id}/preview     | Gerar preview isolado                        |
| POST       | /v1/previews/{id}/qa       | Validar preview e acessibilidade             |
| POST       | /v1/leads/{id}/proposals   | Criar proposta                               |
| POST       | /v1/outreach/{id}/approve  | Registrar revisão da mensagem                |
| POST       | /v1/webhooks/asaas         | Receber evento autenticado do gateway        |
| POST       | /v1/sites/{id}/publish     | Publicar após aceite e pagamento             |

## Segurança que deve existir antes do primeiro cliente

> **•** Autenticação administrativa com MFA e perfis de acesso; não usar credenciais compartilhadas.
>
> **•** Chaves API no servidor, com escopo mínimo, rotação e mascaramento em logs.
>
> **•** Webhooks autenticados e idempotentes: mesmo evento duas vezes não gera dois pagamentos ou dois deploys.
>
> **•** Proteção de formulário contra spam: honeypot, rate limit e validação de entrada.
>
> **•** Backups automáticos do banco e teste de restauração periódico.
>
> **•** Separação de dados de cada cliente; nunca expor dados de outro cliente em prévias ou relatórios.
>
> **•** Prévia com expiração, bloqueio de indexação e aviso de não afiliação.
>
> **•** Logs estruturados com identificação de execução e custo por agente; não registrar segredos ou dados pessoais desnecessários.

# 09 \| Descoberta e qualificação de oportunidades

## Fontes: o que pode e o que não pode

Google Maps é referência visual útil, mas não é uma licença para construir uma base de prospecção com scraping de nomes, endereços, contatos e avaliações. As políticas oficiais restringem extração, armazenamento e redistribuição de conteúdo do Maps. Se utilizar Places API em outra função, respeite integralmente licenças, atribuições, exibição, retenção e campo autorizado.

Para busca inicial, considere OpenStreetMap (dados ODbL com atribuição e obrigações de licença), catálogos empresariais com licença compatível, fontes públicas com condições claras e cadastros inbound. O serviço público Nominatim não é adequado a varredura de alto volume; respeite limites específicos e migre para instância própria/provedor compatível quando necessário.

## Passo a passo da descoberta

> **01.** Escolher um único nicho (estética automotiva) e uma única região de teste.
>
> **02.** Selecionar fonte de dados com direito de reutilização comercial. Registrar fornecedor, licença, URL e data do acesso.
>
> **03.** Extrair somente campos necessários: nome comercial, categoria, região, referência da fonte e, quando permitido, endereço comercial.
>
> **04.** Deduplicar por combinação de nome + região + referência; não misturar automaticamente pessoas e negócios diferentes.
>
> **05.** Verificar se existe site próprio por meios permitidos. Ausência de campo website na fonte significa “desconhecido”, não “não tem site”.
>
> **06.** Identificar canal comercial apropriado, com origem registrada; não adivinhar e-mails pessoais, não coletar números particulares.
>
> **07.** Aplicar score e selecionar manualmente cinco negócios para o piloto.

## Exemplo de consulta exploratória Overpass (executar com moderação)

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>[out:json][timeout:25];</p>
<p>area["name"="Sao Paulo"]["boundary"="administrative"]["admin_level"="8"]-&gt;.a;</p>
<p>(</p>
<p>nwr["shop"="car_repair"](area.a);</p>
<p>nwr["craft"="car_repair"](area.a);</p>
<p>);</p>
<p>out center 40;</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Exemplo conceitual de Overpass QL. Os nomes, tags e limites variam conforme o cadastro OSM; execute em pequena escala e verifique a política da instância. Não use como prova de que empresas não possuem site.

## Score inicial

| **Condição**                    | **Peso** | **Como comprovar**                                      |
|---------------------------------|----------|---------------------------------------------------------|
| Website ausente ou insuficiente | 25       | Verificação independente, sem inferência de campo vazio |
| Serviço visual com portfólio    | 20       | Categoria e exemplos de serviços                        |
| Canal comercial elegível        | 15       | Fonte e política de contato registradas                 |
| Informações suficientes         | 15       | Serviços, local e dados verificáveis                    |
| Possível adequação ao plano     | 15       | Características comerciais, sem inferir renda           |
| Presença digital desatualizada  | 10       | Evidência registrada e datada                           |

Recomenda-se pré-qualificar acima de 75/100, mas a decisão final de contato deve usar também elegibilidade jurídica, qualidade das informações e capacidade de demonstrar valor. Um score alto não autoriza contato por qualquer canal.

# 10 \| Pesquisa e geração de demonstrações

## Pipeline de agentes

> **01.** Research Agent reúne fatos com fontes e datas; tudo que não for confirmado vira placeholder “a confirmar”.
>
> **02.** Brand Agent escolhe entre templates aprovados pelo designer e sugere paleta, hierarquia e tom; não cria identidade “oficial” do cliente.
>
> **03.** Content Agent produz texto de demonstração sem números, depoimentos ou promessas inventadas.
>
> **04.** Site Builder preenche componentes por schema JSON e produz preview com build reprodutível.
>
> **05.** QA Agent roda testes automatizados (links, responsividade, acessibilidade e dados).
>
> **06.** Revisor humano libera somente as melhores prévias para proposta.

## Contrato de dados para geração do site

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>{</p>
<p>"business_name": "EMPRESA DEMONSTRATIVA",</p>
<p>"sector": "estetica_automotiva",</p>
<p>"city": "Sao Paulo",</p>
<p>"services": ["Lavagem detalhada", "Polimento"],</p>
<p>"verified_facts": [],</p>
<p>"brand": {"template": "auto-premium", "primary": "#113A40"},</p>
<p>"media": {"mode": "licensed_or_placeholder", "items": []},</p>
<p>"cta": {"text": "Solicite um orcamento", "destination": "#contato"},</p>
<p>"demo": {"independent": true, "noindex": true}</p>
<p>}</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Os campos de exemplo são fictícios e servem como fixture de teste. O motor não pode preencher telefone, fotos, endereço ou avaliações reais sem procedência e autorização adequadas.

## Demonstração versus site oficial

| **Preview**                                         | **Site publicado**                          |
|-----------------------------------------------------|---------------------------------------------|
| Marca d’água ou aviso de demonstração               | Marca conforme materiais aprovados          |
| Sem indexação e com prazo de expiração              | SEO/canonical e sitemap configurados        |
| Dados verificados ou placeholders                   | Dados confirmados pelo contratante          |
| Sem formulário que finja receber pedidos do negócio | Formulário e destino realmente aprovados    |
| URL temporária da Beatrice                          | Domínio e propriedade acertados em contrato |

## Checklist técnico de qualidade da prévia

> **•** Layout de celular 360 px, tablet 768 px e desktop 1440 px; sem scroll horizontal.
>
> **•** Core Web Vitals e imagens otimizadas; contraste e navegação por teclado.
>
> **•** CTA funciona e deixa claro que é uma demonstração.
>
> **•** Nenhuma informação inventada, foto sem licença ou logo reproduzido indevidamente.
>
> **•** Metadados corretos, robots noindex, sem dados pessoais desnecessários.
>
> **•** Link temporário expira e pode ser removido sem afetar projetos de clientes.

# 11 \| Proposta e comunicação comercial

## Estrutura de uma proposta formal

> **01.** Capa com “Proposta de presença digital para \[Empresa\]”, data e versão.
>
> **02.** Diagnóstico breve baseado em fatos verificáveis e sem promessas de resultados.
>
> **03.** Link/QR da demonstração com indicação explícita de preview independente.
>
> **04.** Escopo incluído, páginas/seções e funcionalidades.
>
> **05.** Valores de implantação, mensalidade, encargos adicionais e reajuste.
>
> **06.** Prazos condicionados a pagamento, aceite e recebimento dos materiais.
>
> **07.** Responsabilidades do cliente, propriedade do domínio, cancelamento e suporte.
>
> **08.** Botão “Tenho interesse” levando a formulário seguro; nada de contratação automática sem aceite.

## E-mail inicial (individualizado e sujeito à revisão)

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Assunto sugerido</strong></p>
<p>Ideia de apresentação digital para [Empresa]</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Olá, equipe da \[Empresa\]. Encontrei o canal comercial de vocês em \[fonte\] e preparei uma demonstração independente de como um site poderia apresentar seus serviços, portfólio e contato para orçamento. A prévia está em \[link\] e não é um site oficial da empresa. Nossa proposta inicial prevê implantação e mensalidade de manutenção, com valores e escopo descritos no link. Se fizer sentido, podem responder por e-mail ou usar o formulário; não é necessário agendar uma reunião. Caso não desejem novos contatos comerciais, basta responder “não receber”. — Equipe Beatrice

## Critérios antes de qualquer envio

> **•** Canal destinado à comunicação comercial e origem documentada; avaliar base legal e expectativas razoáveis.
>
> **•** Mensagem individualizada, curta, honesta e identificada; sem simular parceria ou site oficial.
>
> **•** Registrar status e opção de oposição/opt-out; bloquear novo contato após recusa.
>
> **•** Não usar WhatsApp como canal de mensagens frias em escala. Política do WhatsApp Business prevê requisitos de permissão e condições para mensagens iniciadas por empresa.
>
> **•** Iniciar com revisão manual das primeiras mensagens. Automação de envio só após validar conformidade, entregabilidade e taxa de reclamações.

## CRM simples

| **Status**       | **Próxima ação**              | **Regra**                                |
|------------------|-------------------------------|------------------------------------------|
| PREVIEW_READY    | Revisar QA e proposta         | Não contatar antes da aprovação          |
| CONTACT_ELIGIBLE | Revisar endereço/canal        | Sem dados pessoais não necessários       |
| CONTACTED        | Aguardar resposta             | Sem sequência agressiva                  |
| REPLIED          | Responder por e-mail          | Proposta em até 1 dia útil, meta interna |
| ACCEPTED         | Contrato, checkout, materiais | Não publicar antes de confirmar          |
| OPTED_OUT        | Bloquear contato              | Retenção mínima para cumprir oposição    |

# 12 \| Venda, onboarding, publicação e mensalidade

## Jornada sem reuniões

> **01.** Cliente acessa proposta e escolhe plano.
>
> **02.** Portal apresenta contrato, escopo, condições e política de privacidade; registra aceite e versão dos documentos.
>
> **03.** Checkout Asaas gera cobrança de implantação e, se contratado, a assinatura recorrente; usar sandbox antes da produção.
>
> **04.** Webhook autenticado confirma pagamento e atualiza o pedido.
>
> **05.** Formulário coleta nome comercial, domínio, telefone oficial, serviços, horário, contatos e arquivos autorizados.
>
> **06.** Beatrice gera versão final para aprovação explícita do cliente.
>
> **07.** Após aprovação, deploy para domínio contratado, verificação de SSL, analytics e monitoramento.
>
> **08.** E-mail de entrega informa canais de suporte, documentação e limites de alteração mensal.

## Asaas: visão de integração

O Asaas oferece API de assinaturas e webhooks de cobrança/assinatura. Use webhooks como fonte principal da sincronização de pagamentos e uma rotina de reconciliação para eventuais atrasos. Nunca liberar o site apenas porque o front-end retornou “pagamento aprovado”.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>WEBHOOK RECEBIDO</p>
<p>-&gt; conferir autenticidade / token configurado</p>
<p>-&gt; checar event_id (idempotencia)</p>
<p>-&gt; salvar payload de forma minimizada</p>
<p>-&gt; obter payment_id / subscription_id</p>
<p>-&gt; atualizar estado da cobranca</p>
<p>-&gt; liberar proxima etapa do pedido</p>
<p>-&gt; registrar audit_log</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## Formulário de onboarding: perguntas obrigatórias

> **•** Qual o nome comercial exato que deverá aparecer?
>
> **•** Quais serviços podem ser anunciados? Existe tabela de preços autorizada?
>
> **•** Qual contato oficial receberá os formulários/WhatsApp?
>
> **•** Quais fotos, logos e textos podem ser utilizados? Há autorização/licença?
>
> **•** Já possui domínio? Quem é o titular e quem gerencia DNS?
>
> **•** Qual a política de privacidade necessária ao formulário e quem receberá dados dos clientes finais?
>
> **•** Quem aprova a versão final? Qual o e-mail para aceite?

## Sustentação recorrente

| **Rotina**                     | **Frequência**                | **Automação**                |
|--------------------------------|-------------------------------|------------------------------|
| Verificar uptime / HTTPS       | A cada 5–15 minutos           | Monitor + alerta             |
| Backup de configuração e dados | Diário / conforme criticidade | Job e validação              |
| Atualizar dependências         | Mensal e em falhas críticas   | PR + testes                  |
| Verificar cobrança             | Por webhook + reconciliação   | Gateway e fila               |
| Relatório para cliente         | Mensal                        | Geração automática           |
| Atender pequenas alterações    | Dentro de SLA contratado      | Ticket por e-mail/formulário |

## Cancelamento e portabilidade

Defina previamente quem é o titular do domínio, quais arquivos são entregues no encerramento, prazo de exportação, remoção de dados e condições de desativação após inadimplência. Nunca retenha indevidamente domínio ou dados do cliente como forma de pressão comercial.

# 13 \| Design system e biblioteca de templates

## O que o designer deve entregar primeiro

> **01.** Um conjunto de tokens: cores, tipografia, espaçamento, raios, sombras, ícones e padrões de CTA.
>
> **02.** Template Auto Premium no Figma com versões mobile e desktop.
>
> **03.** Componentes: hero, prova social (apenas com permissão), serviços, galeria, sobre, FAQ, CTA, mapa e formulário.
>
> **04.** Estados: loading, empty, error e sucesso de formulário.
>
> **05.** Guia de aplicação: o que é customizável por IA e o que é bloqueado para preservar qualidade.

## Regras para a IA personalizar sem destruir a identidade visual

> **•** Só escolher cores de paletas aprovadas e fontes de uma lista segura.
>
> **•** Não alterar grid, tamanhos mínimos de botão, contraste e padrões de acessibilidade.
>
> **•** Não inserir mais de seis serviços na seção principal sem card alternativo.
>
> **•** Não gerar “depoimentos ilustrativos” com aparência de avaliações reais.
>
> **•** Revisão do designer em novas categorias; sites derivados de template aprovado podem ter revisão simplificada.

## Roadmap da biblioteca

| **Template**  | **Nicho**                | **Foco da venda**                               |
|---------------|--------------------------|-------------------------------------------------|
| Auto Premium  | Estética automotiva      | Antes/depois autorizado, portfólio e orçamentos |
| Barber Studio | Barbearias e salões      | Serviços e agendamento                          |
| Pet Care      | Pet shops e banho e tosa | Serviços, cuidados e contato                    |

# 14 \| Finanças, métricas e lucro

## Fórmula de resultado

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>Lucro operacional mensal =</p>
<p>mensalidades recebidas</p>
<p>+ implantacoes recebidas</p>
<p>- impostos e taxas de pagamento</p>
<p>- infraestrutura / API / domínios</p>
<p>- custos de aquisicao / e-mail</p>
<p>- servicos terceirizados / remuneracao pactuada</p>
<p>- reembolsos, inadimplencia e suporte</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## Orçamento de partida (valores de planejamento)

| **Item**             | **Piloto/mês** | **Após clientes ativos**             | **Observação**                                    |
|----------------------|----------------|--------------------------------------|---------------------------------------------------|
| Infra de controle    | R\$0–100       | R\$100–300                           | Local no piloto; nuvem exige backup e monitoração |
| APIs de IA           | R\$0–100       | R\$50–250                            | Por consumo, com limite por prévia                |
| E-mail transacional  | R\$0–30        | R\$20–100                            | Domínio remetente, SPF, DKIM e DMARC              |
| Armazenamento        | R\$0–20        | R\$20–80                             | Imagens autorizadas, backups e documentos         |
| Domínio comercial    | R\$40–100/ano  | R\$40–100/ano + domínios de clientes | Preço depende do TLD e do registrador             |
| Gateway de pagamento | Por transação  | Por transação                        | Ver taxas efetivas por método e contrato          |
| Design e trabalho    | A combinar     | A combinar                           | Remuneração da parceria não é custo zero          |

Estimativas indicativas, não preços confirmados de fornecedores. Para a primeira semana, evite contratar infraestrutura cara ou API sem teto. Para produção, reserve caixa para ao menos dois meses de operação sem novas vendas. Despesas fixas precisam entrar no ponto de equilíbrio.

## Simulação de uma carteira recorrente

| **Clientes a R\$149** | **Receita bruta** | **Custos diretos (R\$15/cliente)** | **Taxas ilustrativas (6%)** | **Contribuição antes de impostos e trabalho** |
|-----------------------|-------------------|------------------------------------|-----------------------------|-----------------------------------------------|
| 5                     | R\$745            | R\$75                              | R\$44,70                    | R\$625,30                                     |
| 10                    | R\$1.490          | R\$150                             | R\$89,40                    | R\$1.250,60                                   |
| 20                    | R\$2.980          | R\$300                             | R\$178,80                   | R\$2.501,20                                   |
| 40                    | R\$5.960          | R\$600                             | R\$357,60                   | R\$5.002,40                                   |

Simulações hipotéticas, não cotações. Não incluem o custo compartilhado da plataforma, tributos, inadimplência, remuneração, incidentes, refações, aquisição nem eventuais impostos sobre a implantação. A divisão com o designer deve constar na DRE.

## Qual carteira seria necessária para chegar a R\$ 6 mil?

A R\$149/mês, 40 clientes geram R\$5.960 de faturamento bruto — portanto não podem produzir R\$6.000 líquidos. Em um cenário ilustrativo de 70 clientes, são R\$10.430 brutos; descontando 10% de tributos, 6% de pagamentos, R\$15 por cliente de custo direto, R\$350 de custos compartilhados e R\$1.000 de remuneração do designer, restariam aproximadamente R\$6.361 de resultado antes de ajustes adicionais e da tributação pessoal. Isso não é previsão: churn, inadimplência, demanda de suporte e acordo societário mudam o cálculo.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>A meta do projeto</strong></p>
<p>Antes de escalar, validar a contribuição mensal real por cliente e o número de clientes sustentáveis com pouco trabalho. A meta de R$6 mil só deve ser anunciada como atingida quando o caixa e a DRE confirmarem o resultado após despesas efetivas.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## Indicadores para validar viabilidade

| **Indicador**        | **Cálculo**                           | **Sinal de alerta**              |
|----------------------|---------------------------------------|----------------------------------|
| Taxa de resposta     | respostas / contatos entregues        | Muitas mensagens sem retorno     |
| Conversão em cliente | contratos / leads abordados           | Oferta ou canal não funciona     |
| CAC                  | gastos de aquisição / novos clientes  | CAC maior que margem previsível  |
| MRR                  | soma de mensalidades ativas           | Não confundir com implantação    |
| Churn                | cancelamentos / base no início do mês | Clientes saindo rápido           |
| Margem bruta         | receita - custos diretos              | Templates custando demais        |
| Horas por cliente    | trabalho humano / clientes            | Negócio vira agência tradicional |
| Prazo de payback     | CAC / margem mensal por cliente       | Longo demais para o caixa atual  |

## Exemplo de decisão com dados

Se 30 empresas elegíveis receberem propostas e nenhuma responder, não gere mais 500 sites automaticamente. Revise primeiro seleção do nicho, qualidade do contato, mensagem, demonstração e adequação do preço. Se 5 pessoas responderem mas ninguém contratar, revise objeções e oferta. Se vender, mas cada cliente exigir 12 horas extras, ajuste escopo e preço antes de escalar.

# 15 \| Privacidade, regras e limites

## LGPD e prospecção no Brasil

Contato comercial pode envolver dados pessoais quando identifica uma pessoa física. O tratamento exige hipótese legal, finalidade determinada, transparência, necessidade, segurança e direitos de oposição. O legítimo interesse demanda avaliação documentada, não libera listas indiscriminadas. Para dados puramente empresariais, ainda é essencial cumprir as políticas do canal e dos fornecedores.

## Regras mínimas

> **•** Registrar a origem e a finalidade de cada contato; preferir canais comerciais publicados para essa finalidade.
>
> **•** Coletar o mínimo necessário; não enriquecer leads com números e e-mails pessoais de origem incerta.
>
> **•** Manter lista de bloqueio de quem se opôs, sem continuar disparos.
>
> **•** Não simular vínculo com a empresa no preview ou no e-mail.
>
> **•** Respeitar direitos autorais sobre fotos, vídeos, logos, fontes, avaliações e textos.
>
> **•** Disponibilizar política de privacidade na Beatrice e tratar adequadamente dados recebidos pelos formulários dos clientes.
>
> **•** Validar o regime tributário e o CNAE com contador; não presumir enquadramento MEI para desenvolvimento/hospedagem.
>
> **•** Conferir termos atuais de Google Maps, OSM, serviços de e-mail e gateway antes de integrar.

## E-mail e WhatsApp: política interna de outreach

| **Canal**                      | **Política no MVP**                                                                                                                      |
|--------------------------------|------------------------------------------------------------------------------------------------------------------------------------------|
| E-mail comercial               | Somente endereços pertinentes, com origem, justificativa e revisão da abordagem. Cancelamento/oposição simples.                          |
| WhatsApp                       | Não usar para prospecção fria automatizada. Atuar prioritariamente após o destinatário iniciar contato/consentir e conforme regras Meta. |
| Formulário do site de terceiro | Somente se destinado a propostas e se regras do site permitirem; não automatizar spam.                                                   |
| Telefone/Teams                 | Opcional e somente se cliente solicitar; nenhuma call obrigatória no funil.                                                              |

# 16 \| Observabilidade e Supervisor

## O que o painel precisa mostrar

| **Painel** | **Dados**                                                      |
|------------|----------------------------------------------------------------|
| Prospects  | Leads por origem, região, nicho, score e status                |
| Preview    | Gerados, aprovados, expirados, falhas, custo por prévia        |
| Comercial  | Entregues, respostas, propostas abertas, aceites e recusas     |
| Receita    | Implantações, MRR, pagamentos em aberto, churn                 |
| Operação   | Sites ativos, uptime, incidentes, tickets e custos por site    |
| Autonomia  | Tarefas automáticas, tarefas revisadas, retrabalho e correções |

## Regras do Supervisor

> **•** Pode priorizar leads, pausar tarefas caras, sugerir testes de conteúdo e abrir tarefas para revisão.
>
> **•** Não pode enviar livremente a novos contatos sem elegibilidade e política documentadas.
>
> **•** Não pode alterar valores, contrato, permissões ou credenciais sem aprovação.
>
> **•** Não pode publicar site definitivo sem aceite registrado do contratante.
>
> **•** Não pode alterar o próprio log de auditoria, apagar dados ou desligar alertas de segurança.

## Limites de orçamento propostos

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>limits:</p>
<p>monthly_ai_budget_brl: 100</p>
<p>preview_cost_ceiling_brl: 3.00</p>
<p>max_new_previews_per_day: 5</p>
<p>max_new_outreach_without_review: 0</p>
<p>max_failed_deploy_retries: 2</p>
<p>require_human_approval_for:</p>
<p>- first_outreach</p>
<p>- production_publish</p>
<p>- pricing_change</p>
<p>- refund_exception</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Esses são limites sugeridos de arranque, e não uma estimativa comprovada de custo. Ajustar após medir consumos reais de API, hospedagem e revisão.

# 17 \| Riscos e solução de problemas

| **Problema**                    | **Causa provável**                 | **O que fazer**                                    |
|---------------------------------|------------------------------------|----------------------------------------------------|
| Nenhum lead encontrado          | Fonte fraca ou consulta restrita   | Trocar fonte/segmento, validar licença e cobertura |
| Preview inventa dados           | Prompt livre e ausência de fontes  | Exigir facts_json + placeholders + QA              |
| Cliente não responde            | Contato inadequado ou oferta fraca | Revisar canal, nicho e demonstração                |
| Muitas correções visuais        | Template inconsistente             | Fixar design tokens e revisão do designer          |
| Webhook duplicado               | Sem idempotência                   | Índice único por evento e transação                |
| Site saiu do ar                 | Deploy/certificado/serviço         | Monitor, rollback, cache e SLA                     |
| Custos sobem                    | IA usada sem limites               | Orçamento por tarefa e modelo econômico            |
| Pedido de exclusão LGPD         | Dados pessoais sem política        | Fluxo de direitos + retenção necessária            |
| Cliente quer algo fora do plano | Escopo indefinido                  | Aditivo remunerado e aceite formal                 |

## Critérios de prontidão antes de vender

> **•** Página de proposta identifica escopo e preço sem ambiguidade.
>
> **•** Checkout e webhook testados com eventos duplicados e falhas.
>
> **•** Termos/privacidade e canal de suporte visíveis.
>
> **•** Onboarding funciona sem reunião.
>
> **•** Template estável em mobile/desktop e não usa ativos sem licença.
>
> **•** Publicação e rollback demonstrados em ambiente de teste.
>
> **•** Backup restaurado em teste e domínio/SSL validados.
>
> **•** Métrica de gastos por cliente disponível.

# 18 \| Rotina semanal e plano de ação

## Rotina de manutenção após validação

| **Quando**    | **Ação**                                                      | **Tempo-alvo** |
|---------------|---------------------------------------------------------------|----------------|
| Todos os dias | Ler alertas, respostas comerciais e status de pagamento       | 15–20 min      |
| 2x por semana | Revisar 5–10 demos e decidir contatos elegíveis               | 30–60 min      |
| Semanal       | Revisar conversão, CAC, custo de API, incidentes e qualidade  | 60 min         |
| Mensal        | Faturamento, tributos, churn, custos, prioridades e templates | 2–3 horas      |

Os tempos são metas de operação quando o sistema estiver estável; no lançamento e em incidentes, a carga será maior. Clientes recorrentes, por definição, geram obrigações de suporte e continuidade.

## Seu próximo movimento — ordem exata

> **01.** Criar o repositório Git privado beatrice e estrutura da seção 06.
>
> **02.** Definir em conjunto o template Auto Premium e produzir a primeira versão estática com dados fictícios.
>
> **03.** Criar schema JSON e motor de composição do template: trocar dados sem mexer em componentes.
>
> **04.** Subir Postgres/Redis local, criar tabela leads e endpoints de cadastro.
>
> **05.** Montar painel com lista, status e score dos 20 primeiros leads oriundos de fonte adequada.
>
> **06.** Gerar cinco previews, passar no QA e criar uma proposta com link.
>
> **07.** Escolher e registrar um canal elegível para contato; enviar primeiro pequeno piloto revisado.
>
> **08.** Iniciar integração Asaas sandbox e teste de ponta a ponta.
>
> **09.** Publicar o primeiro cliente só após pagamento, informações confirmadas e aceite.
>
> **10.** Medir margem, tempo humano e objeções; decidir expansão do nicho.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Decisão sobre ferramentas</strong></p>
<p>Você já tem ChatGPT Plus. Use-o com Codex para desenvolver; não assine Claude Pro por obrigação. ChatGPT Plus não inclui, por padrão, cota geral de API para os agentes. Mantenha API com teto de gasto e só considere Claude Code após comparar produtividade real.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# Anexo A \| Prompts para os agentes

## Prompt do Research Agent

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>Papel: pesquisador factual de negócios locais.</p>
<p>Entrada: lead_id, categoria, links autorizados e registros de origem.</p>
<p>Saida: facts_json com valor, fonte, data e grau de confianca.</p>
<p>Regras: nao invente horarios, precos, telefone, endereco, avaliacoes,</p>
<p>logo, fotos ou resultados comerciais. Se ausente, escreva A_CONFIRMAR.</p>
<p>Nao use Google Maps extraido ou outra fonte sem permissao.</p>
<p>Nao trate campo website vazio como prova de inexistencia de site.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## Prompt do Website Agent

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>Papel: montar demonstracao visual com componentes aprovados.</p>
<p>Use somente facts_json verificados + templates permitidos.</p>
<p>Nao invente depoimentos, estatisticas, premios ou historia da empresa.</p>
<p>Todas as fotos devem ser placeholders ou ativos licenciados.</p>
<p>Exiba banner: "Demonstracao independente, nao afiliada".</p>
<p>A preview deve ter noindex e CTA para conhecer a proposta.</p>
<p>Devolva um JSON valido, sem codigo arbitrario executavel.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## Prompt do Qualification Agent

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>Calcule score 0-100 com pesos publicados na documentacao.</p>
<p>Devolva {score, evidence, gaps, contact_eligibility, recommendation}.</p>
<p>A ausencia de site exige verificacao independente.</p>
<p>Uma pontuacao alta nao autoriza envio comercial.</p>
<p>Marque "needs_review" em toda incerteza relevante.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## Prompt do QA Agent

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>Compare preview e facts_json. Reprove se houver:</p>
<p>- informacao nao documentada ou identidade enganosa;</p>
<p>- URL/CTA quebrado;</p>
<p>- imagem sem proveniencia;</p>
<p>- erro mobile, contraste ou acessibilidade grave;</p>
<p>- ausencia de aviso de demonstracao / noindex.</p>
<p>Saida: issues[{severity, location, fix}], approved:boolean.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# Anexo B \| Modelos operacionais copiáveis

## Checklist de lead

> **•** \[ \] Origem/licença registrada.
>
> **•** \[ \] Empresa não é duplicada.
>
> **•** \[ \] Nicho e região confirmados.
>
> **•** \[ \] Site próprio: sim/não/incerto, com evidência.
>
> **•** \[ \] Dados do negócio com fonte e data.
>
> **•** \[ \] Contato apropriado para comunicação comercial.
>
> **•** \[ \] Avaliação de base legal/opt-out.
>
> **•** \[ \] Score justificado.
>
> **•** \[ \] Preview aprovado e claramente não oficial.

## Resumo de proposta (modelo)

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>BEATRICE | Proposta nº [ID] | Validade [DATA]</p>
<p>Empresa: [NOME CONFIRMADO]</p>
<p>Objetivo: site responsivo para apresentar servicos e facilitar orcamentos.</p>
<p>Escopo: [SECOES] | Integracoes: [INCLUIDAS]</p>
<p>Implantacao: R$ [VALOR] | Mensalidade: R$ [VALOR]</p>
<p>Prazo: [PRAZO] apos pagamento, entrega de materiais e aceite.</p>
<p>Fora do escopo: [ITENS]</p>
<p>Dominio e dados: [CONDICOES]</p>
<p>Suporte e alteracoes: [SLA / LIMITE]</p>
<p>Preview (nao oficial): [LINK]</p>
<p>Aceite, contrato e checkout: [LINK]</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## Checklist para publicar

> **•** \[ \] Contrato e pagamento registrados.
>
> **•** \[ \] Conteúdo, marca, mídia e contatos confirmados pelo cliente.
>
> **•** \[ \] Formulários testados com envio real de teste.
>
> **•** \[ \] HTTPS e domínio apontados.
>
> **•** \[ \] Mobile, performance, acessibilidade e metadados revisados.
>
> **•** \[ \] Analytics e política de privacidade configurados.
>
> **•** \[ \] Backup, deploy anterior e rollback disponíveis.
>
> **•** \[ \] Cliente aprovou a versão final e recebeu instruções de suporte.

# Anexo C \| Referências oficiais verificadas

Fontes consultadas em 20/11/2026. Regras, preços e documentação podem mudar: confirmar antes de implantar.

**Google Maps Platform FAQ e restrições de dados:** https://developers.google.com/maps/faq

**Places API - políticas, armazenamento e scraping:** https://developers.google.com/maps/documentation/places/web-service/policies

**OpenStreetMap - direitos autorais e atribuição:** https://www.openstreetmap.org/copyright

**Nominatim - política de uso do serviço público:** https://operations.osmfoundation.org/policies/nominatim/

**Overpass API - referência e instâncias:** https://wiki.openstreetmap.org/wiki/Overpass_API

**ANPD - Guia de legítimo interesse:** https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-lanca-guia-orientativo-sobre-legitimo-interesse

**ANPD - Guia de segurança para agentes de pequeno porte:** https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-sobre-seguranca-da-informacao-para-agentes-de-tratamento-de-pequeno-porte

**WhatsApp Business - política de mensagens:** https://whatsappbusiness.com/policy/

**Asaas API - assinaturas:** https://docs.asaas.com/docs/assinaturas

**Asaas - sobre webhooks:** https://docs.asaas.com/docs/sobre-os-webhooks

**Cloudflare Pages - limites:** https://developers.cloudflare.com/pages/platform/limits/

**Cloudflare Pages - domínios personalizados:** https://developers.cloudflare.com/pages/configuration/custom-domains/

**OpenAI API - preços e billing:** https://developers.openai.com/api/docs/pricing

**OpenAI - créditos de API elegíveis (Plus não incluído):** https://help.openai.com/en/articles/20001626-api-credits-benefit-for-eligible-chatgpt-subscriptions

# Registro de decisões (ADR inicial)

| **Decisão**                        | **Justificativa**                      | **Revisar quando**                         |
|------------------------------------|----------------------------------------|--------------------------------------------|
| Nicho inicial: estética automotiva | Serviço visual e template demonstrável | Após 20 contatos qualificados              |
| Sites com templates estáticos      | Baixo custo e alto reaproveitamento    | Quando houver casos dinâmicos pagos        |
| Pesquisa sem scraping Maps         | Conformidade de fonte e retenção       | Se houver licença contratual apropriada    |
| Contato em piloto revisado         | Qualidade e LGPD                       | Após política validada e dados de resposta |
| Asaas em sandbox primeiro          | Recorrência e eventos auditáveis       | Após transação fim a fim validada          |
| Claude opcional                    | Plus/Codex já disponíveis              | Após gargalo medido de desenvolvimento     |

Fim da versão 1.0. Este documento descreve o plano e exemplos de implementação; não representa software já criado, clientes já contatados ou faturamento realizado. Atualize a cada marco técnico/comercial.
