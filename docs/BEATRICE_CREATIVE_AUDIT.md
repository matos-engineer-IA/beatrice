# Auditoria técnica antes da Creative Engine v2

A versão atual escolhe uma categoria por palavras-chave e então cola uma lista fixa de seções. O modelo de IA só reformula perguntas. A resposta de objetivo é renderizada como texto final, e os títulos, CTAs e textos auxiliares repetem a mesma fórmula. O herói usa a mesma forma geométrica decorativa mesmo quando ela não tem relação com o setor. A ausência de imagens não muda a composição. Catálogo, soluções e serviços compartilham a mesma grade de caixas. O usuário vê o resultado em um iframe de 30 rem. A resposta da API expõe o SiteSpec final, mas não registra decisões criativas intermediárias nem distingue geração determinística de geração assistida.

Prioridades: introduzir decisões validadas de estratégia e redação, usar composições específicas por objetivo, resolver ativos com procedência e oferecer uma página completa com acesso temporário. Preservar o template automotivo existente e os contratos de sessão. Esta inspeção é de código. A confirmação visual do novo resultado exige navegador.

## Implementação e evidências

- Nero usa uma vitrine tipográfica monoespaçada, com navegação por categorias e catálogo.
- Horizonte Solar usa uma composição dividida com ilustração original, serviços, benefícios sem promessas numéricas, processo ilustrativo e FAQ nativo.
- Estúdio Pátio usa composição editorial assimétrica, serifa, índice de soluções e indicação de que as imagens do portfólio precisam de autorização.

Os três pares HTML/JSON foram gerados no modo determinístico em `/tmp/beatrice-creative/`. A inspeção estrutural passou em título, links internos e política de conteúdo. O teste automatizado da Responses API usa transporte simulado. Nenhuma chamada paga foi realizada.

O roteiro Playwright foi executado, mas o Chromium abortou em `sandbox_host_linux.cc` com `Operation not permitted` antes de abrir a página. Não houve screenshots para inspecionar. A auditoria de primeira dobra, contraste, overflow, CTA e FAQ em browser permanece pendente. Rode o comando de capturas no README no WSL.
