# Arquitetura implementada

O site público Project Titanium fica em `apps/marketing`, com configuração em `lib/brand.ts` e UI separada do Beatrice Admin. O painel Beatrice conversa com FastAPI por HTTP. O browser guarda o token de sessão apenas em memória e o envia no cabeçalho Authorization. O backend armazena o hash e só permite ler, editar, gerar ou excluir a sessão correspondente ao token. CORS aceita por padrão as duas origens locais do site comercial na porta 3000.

A API em `apps/api/beatrice` mantém respostas e HTML da prévia por sessão. SQLite em memória é o padrão. Um caminho de arquivo SQLite ou DSN PostgreSQL habilita persistência. O registro vence após uma hora, com limpeza a cada minuto e na criação de sessões. A coleta de contato aceita somente tipos de canal, sem endereço de e-mail ou número. O painel orienta o uso de dados fictícios. A fase atual não cria leads comerciais nem envia mensagens externas.

O catálogo determina a próxima pergunta e o estado do briefing. O objeto Pydantic distingue dados declarados pelo visitante, preferências e campos desconhecidos. A geração é síncrona e só começa após revisão e clique explícito. A interface mostra processamento enquanto aguarda. O Site Planner classifica o segmento e entrega ao renderizador um SiteSpec validado. Alterar uma resposta invalida a prévia anterior. O HTML usa escapes e CSP. O browser carrega a prévia autenticada em iframe sem permissões de script, origem ou formulário.

O provedor determinístico dispensa serviços externos. O antigo adaptador OpenAI, preservado em código e testes, reformulava perguntas fixas. As sessões atuais usam o provedor determinístico. Ele não recebe dados do visitante e não escolhe ações ou fatos. A saída passa por Pydantic, com fallback no caso de falha, timeout ou orçamento esgotado. O servidor limita o tamanho do corpo e das respostas, as criações por IP, mensagens e gerações por sessão. O limite de saída do modelo é 128 tokens por chamada, com entrada limitada à instrução fixa e à pergunta do catálogo. O teto diário de chamadas é o menor entre o limite configurado e orçamento diário dividido pela reserva estimada por chamada. A reserva deve cobrir a tarifa vigente do modelo, e não é valor confirmado de faturamento. O banco registra a reserva de chamadas por data UTC. Use armazenamento persistente para que o orçamento sobreviva ao reinício. Logs de uso contêm modelo e contagens de tokens.

Execute uma única instância da API nesta fase. Limites de frequência em memória e controle de concorrência da sessão dependem disso. PostgreSQL está preparado, mas aguarda verificação com o daemon. A criação inicial de tabelas é feita na inicialização; migrações versionadas e limites distribuídos ainda estão pendentes.

## Arquitetura A — Templates Inteligentes

A é a estratégia disponível. A arquitetura B, geração livre de sites por IA, fica planejada. `BEATRICE_SITE_STRATEGY=template` seleciona `TemplateSiteGenerator`. Qualquer outro valor devolve HTTP 501 ao solicitar geração. Nenhum código produzido por IA ou recebido do visitante é executado.

| Módulo | Responsabilidade |
| --- | --- |
| `briefing.py` | Normaliza respostas da sessão em fatos declarados, preferências e desconhecidos. |
| `planner.py` | Classifica por termos do segmento, resolve tema e funcionalidades e gera o contrato. Para segmento sem correspondência, usa institucional genérico e sinaliza a escolha. |
| `registry.py` | Define templates, segmentos, componentes, opções de tema, requisitos e funcionalidades permitidas. |
| `site_spec.py` | Contrato Pydantic 1.0 com identidade, estrutura, conteúdo, tokens, funcionalidades solicitadas, suportadas e indisponíveis, recursos e metadados de demonstração. |
| `generator.py` e `site.css` | Implementam `SiteGenerator.generate(site_spec) -> GeneratedSite`. Validam o plano contra o registro. Renderizam HTML e CSS locais ou delegam ao Auto Premium. |
| `store.py` e `preview.py` | Persistem o SiteSpec e HTML junto à sessão e entregam o HTML autorizado com CSP e noindex. A interface mantém iframe sandbox. |

O corpo dos endpoints existentes permanece compatível com as sessões anteriores. A resposta acrescenta `selection` após completar o briefing e `site_spec` após gerar. Alterar respostas invalida ambos os artefatos persistidos (HTML e SiteSpec). Para uma prévia legada, `site_spec` pode ser nulo até a próxima geração.

Comércio reúne apresentação, categorias, catálogo declarativo, destaque ilustrativo e contato. Serviços agrega ofertas, galeria reservada e diferenciais a confirmar. Institucional mostra apresentação, soluções e equipe quando recebida pelo contrato estruturado. O fluxo público atual não solicita integrantes. Auto Premium preserva o renderizador original e sua seleção de cores. Quando um briefing automotivo escolhe outro tema, usa a estrutura Serviços com esse tema.

Minimalista, Premium, Corporativo, Futurista e Cyberpunk têm tokens enumerados de paleta, tipografia, espaço, moldura, fundo, efeitos e movimento. Os temas aplicam proporções e tratamentos distintos. O CSS adapta a composição à largura da própria prévia e respeita a preferência de movimento.

Para adicionar um template, registre seu ID, categoria, aliases, seções, tema padrão, variações e recursos em `TEMPLATES`. Reaproveite os componentes de `SECTIONS` ou acrescente um componente local com escape para os textos. Use renderizador específico somente quando houver necessidade, como no Auto Premium. Teste o planejamento, a validação, o HTML e a apresentação em viewport estreito.

O ponto de extensão da Arquitetura B é o protocolo `SiteGenerator`. Uma futura interpretação de briefing pode usar o protocolo `Interpreter` do Planner. A integração opcional deve devolver apenas categoria e tema validados, mantendo o Planner como responsável por aplicar regras e selecionar componentes. Esta fase usa classificação determinística e dispensa chave de IA para montar SiteSpec ou gerar HTML.

`asset_references` só admite uma lista vazia no contrato atual. Galeria usa espaço reservado. A lista de funcionalidades indisponíveis cobre integração de agenda, checkout, pagamento, estoque, equipe sem dados e depoimentos sem conteúdo autorizado. O contato aponta para a própria seção. Quando solicitado, o chatbot é apenas uma conversa ilustrativa estática. Preços, estoque e avaliações nunca são sintetizados.

## Creative Engine v2

A Arquitetura A permanece ativa. `pipeline.py` normaliza o briefing, determina possibilidades pelo registro, cria o CreativePlan, valida as decisões comerciais, materializa o SiteSpec 2.0, resolve ativos aprovados, renderiza e aplica QA estrutural. Auto Premium segue no SiteSpec 1.0 e usa o renderizador legado. Os endpoints e o campo legado `creative_ai` permanecem. A configuração padrão e o fluxo de sessões não instanciam a integração OpenAI.

`site_spec.creative` registra objetivo, público, proposta de valor, tom, conversão, referências, composição, ordem, texto sugerido, itens desconhecidos e funcionalidades. `generation` registra modo, motivo de fallback, QA e origem/licença do ativo. Todos ficam restritos à sessão. O identificador do template e os fatos declarados continuam sob controle do backend. O modelo não recebe ferramentas e não fornece código, URLs de assets nem tokens CSS livres.

`creative_provider.py` mantém o adaptador legado da Responses API em duas etapas com esquemas JSON estritos e validação Pydantic: direção e redação. A redação também passa por checagens de alinhamento com a lista de ofertas e de formatos ou alegações que exigem revisão. Essas regras não verificam a veracidade semântica de todo texto. Os textos sugeridos precisam de revisão e os protótipos carregam aviso de demonstração. Somente segmento, ofertas, objetivo, público e estilo são enviados no fluxo opt-in. O adaptador remove padrões de contatos e URLs, mas a interface solicita dados fictícios, pois texto livre ainda pode conter dados pessoais.

O limite por etapa é 1.600 tokens de saída. O corpo é limitado antes de enviar para manter uma margem abaixo da reserva conservadora de 6.000 tokens de entrada. Uma retry é permitida em 429, 5xx ou erro de transporte, com nova reserva antes da chamada. O teto diário e mensal em microdólares é reservado numa transação e as contagens retornadas pelo provedor são registradas sem prompts. Uma geração normal reserva até duas chamadas e, com retries, até quatro. A fórmula de reserva por chamada em USD é `(6000 × tarifa_entrada + 1600 × tarifa_saída) / 1.000.000`. A tarifa pode variar por modelo e deve ser preenchida pelo operador. A estimativa de consumo usa os tokens reportados; ela não substitui o faturamento. A reserva permanece consumida mesmo em erro para evitar exceder limites. Configure armazenamento persistente antes de habilitar custos.

A resolução de ativos aceita registros aprovados pelo servidor por prioridade: cliente, biblioteca interna, ativo gerado aprovado. Nesta fase, a biblioteca tem uma ilustração WebP original de energia solar e a resolução padrão usa somente esse ativo. Não há upload público, busca remota ou chamada de geração de imagens. Uma integração de imagens posterior deve produzir um registro Asset aprovado e passar por autorização e orçamento próprios. Sem mídia adequada, a composição pode ser tipográfica, sem grafismos de preenchimento.

O painel oferece prévia interna e página completa. `POST /api/v1/beatrice/preview-link` exige a sessão e emite um link assinado de até cinco minutos. `GET /api/v1/beatrice/preview/full/{ticket}` verifica assinatura, expiração, sessão e revisão antes de servir HTML. A edição, exclusão ou troca da revisão revoga o link. Links são capacidades temporárias e podem ser usados por quem os receber até a expiração. O segredo de assinatura é efêmero e reiniciar a API revoga links. O HTML usa CSP sandbox, noindex, sem cache e sem formulários ou scripts de visitante.


## Core Engine

A API de projetos é adicional às sessões do frontend. Ela captura briefing estruturado e aceite de retenção, cria snapshots de geração e persiste jobs em SQLite ou PostgreSQL. O worker reivindica a fila pelo banco e usa o renderizador existente. Cada versão registra SiteSpec 3.0, duas páginas navegáveis, QA e ZIP armazenado fora do banco. A identificação de renderizador é um hash do código, das folhas de estilo e dos ativos. O link de preview é uma capacidade curta associada ao projeto e à versão.

O worker pode consultar Gemini com uma projeção de enums e quota persistida. Planejamento, conteúdo base, assets, renderização, validação e exportação funcionam offline. Consulte [Core Engine](BEATRICE_CORE_ENGINE.md), [Gemini](BEATRICE_GEMINI_PROVIDER.md) e [validação](BEATRICE_TESTING.md).
