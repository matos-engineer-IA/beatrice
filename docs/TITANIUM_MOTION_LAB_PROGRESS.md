# Titanium Motion Lab — progresso

## Overhaul de 01/12/2026

O hero comercial passou a renderizar um núcleo industrial procedural. O portfólio passou a navegar por três capturas geradas pelo Core. A Beatrice comercial mantém o questionário temporário e solicita consentimento antes de criar um projeto no Core. A geração acompanha os estados reais da fila, usa o worker com LLM desativado e abre prévia isolada. A versão mostra páginas, seções, paleta, tipografia e o efeito selecionado, quando disponível.

| Tecnologia | Implementação | Uso e limites |
|---|---|---|
| Liquid Cursor Reveal | `effects/liquid-reveal/flow.ts` e `image-stage.ts` | Hero e duas superfícies de laboratório. Campo analítico de oito impulsos com atenuação, distorção e separação de materiais ou cores. |
| 3D Page Flythrough | `effects/industrial-passage/passage.ts` | Galeria 3D por raymarching, câmera guiada por rolagem ou pontos de inspeção. Acesso pelo Motion Lab. |
| Object Click Momentum | `effects/object-momentum/hinge.ts` | Torque no hero e modo ajustável no laboratório. Mecânica de um eixo com batentes, mola e restituição. Colisões entre corpos e gravidade livre ficam pendentes. |
| Particle Disintegration | `effects/particle-disintegration/sculpture.ts` e `runtime/sculpture-stage.ts` | Hero e laboratório. Amostragem de áreas de superfície, dispersão por vértices e recomposição. 2.800 ou 7.500 partículas conforme perfil. |
| Genie Scroll | `effects/genie-scroll/genie.ts` | Acesso pelo estudo Estúdio Pátio. Deformação de imagem por 72 faixas com contração, curvatura, rolagem e controle manual. |
| 3D Product Flip | `runtime/sculpture-stage.ts` e `components/lab/ProductViews.tsx` | Objeto 3D procedural com ângulos, arraste e zoom. Três renderizações locais em modo de imagens. Interface de hotspots e seleção de produtos da Beatrice pendentes. |
| Hyperspace Tunnel | `effects/industrial-passage/passage.ts` | Laboratório, com movimento por opção explícita, pausa, velocidade e imagem estática da cena. |
| Clip-path Reveal | `effects/clip-path-reveal/` | Laboratório com captura solar e seis máscaras. O perfil arquitetural CSS compõe a mídia do hero solar em preview e ZIP. |
| Cylinder Carousel | `effects/cylinder-carousel/geometry.ts` e `components/ProjectCylinder.tsx` | Home e laboratório. Três estudos existentes, CSS 3D, arraste, snap, teclas e apresentação plana em telas pequenas. |
| Agentic Build | `components/Briefing.tsx`, `lib/beatrice.ts` e Core API | Home e laboratório. Reutiliza criação, edição, status, versão e ticket de preview. Reprodução de versão histórica no Lab e timeline granular ficam pendentes. |

O contrato Pydantic valida versão, alvo, preset, perfil, parâmetros e fallback. O manifesto do monorepo é lido pelo Core. A seleção atual só ativa Clip-path Reveal quando há mídia compatível. O CSS do perfil exportável fica embutido no HTML, sob a CSP existente. O novo endpoint `GET /api/v1/core-embed/{ticket}/{page}` reaproveita o ticket, aplica sandbox e limita ancestrais às origens configuradas. O modo completo conserva a proibição de incorporação.

Os cinco cenários fictícios foram regenerados por `apps/api/scripts/core_examples.py` com LLM desativado. O Chromium abriu por arquivo as páginas dos quatro estudos e verificou a animação solar e seu fallback com movimento reduzido. Os ZIPs desta execução mediram de 6.053 a 29.961 bytes. Os tempos medianos de geração local por cenário foram de 1,33 a 2,70 ms, sem fila, rede ou navegador. Evidências temporárias em `/tmp/titanium-overhaul-exports`, `/tmp/titanium-overhaul-graphics` e `/tmp/titanium-overhaul-visual`.

A primeira medição de partículas em renderização por software deu 100 ms de intervalo mediano e 116,7 ms no percentil 95. Com a redução das avaliações de distância por raio, a segunda amostra deu 50 ms e 66,8 ms. Hardware móvel real e GPU dedicada ainda não foram medidos. Os efeitos gráficos usam WebGL, Canvas 2D e CSS, sem novas dependências npm. As esculturas, cenas e capturas são derivadas de código e estudos locais do projeto.

Exportação de Carousel, Product Flip, Object Momentum e efeitos WebGL permanece pendente. A seleção dos efeitos por segmento e disponibilidade de ativos ainda cobre apenas a revelação arquitetural. Próxima ação de backend é preparar um fixture autorizado com múltiplas vistas e validar um adaptador estático para Product Flip sob a política de preview. A próxima ação de performance é fazer a qualidade gráfica reagir a medições no dispositivo e repetir QA com GPU dedicada e celular físico.

## Histórico de 30/11/2026

O catálogo compartilhável está em `packages/interactive-engine/manifest.json`. Clip-path Reveal está em implementação inicial com quatro direções e duração configurável. A folha CSS está em `packages/interactive-engine/effects/clip-path-reveal/reveal.css`. O laboratório está em `apps/marketing/app/lab`. A experiência requer validação visual, comportamento e exportação antes de ser considerada concluída.

Os demais nove efeitos permanecem planejados. Ainda faltam runtime comum, integração SiteSpec e Core, seleção, exportação, demonstrações geradas, testes de falha, benchmarks e auditoria visual. Não há dependências novas ou chamadas de IA neste incremento. O manifesto ainda precisa completar metadados das entradas planejadas quando forem implementadas.

## Verificações deste incremento

Lint e TypeScript passaram. Playwright em Chromium local abriu o experimento em 1440×900 e 390×844, alterou direção e duração, observou a máscara durante a transição e restaurou o padrão. Não houve erro JavaScript de página ou overflow horizontal medido. Capturas temporárias em `/tmp/titanium-lab-1440.png` e `/tmp/titanium-lab-390.png` foram inspecionadas. Não houve benchmark nem auditoria completa de movimento, teclado, reduced motion, falhas ou cinco resoluções. Após as capturas foi aplicado `min-width: 0` aos filhos do grid para melhorar o encaixe no celular, ainda sem nova captura.

A aplicação de marketing no container ativo ainda usa a imagem anterior. Para reconstruir preservando o Core: `docker compose -f compose.yaml -f compose.core.yaml up -d --build --wait`. A configuração de build do marketing foi ajustada para incluir o pacote compartilhado; o build em Docker ainda precisa ser executado e verificado. Durante desenvolvimento, `npm run dev -- --hostname 127.0.0.1 --port 3001` em `apps/marketing` serve as rotas `/lab` e `/lab/clip-path-reveal`.

## Container atualizado

O Dockerfile foi corrigido para o contexto na raiz. O build de produção e a inicialização do marketing passaram em 30/11/2026. O Compose reportou marketing e API saudáveis e worker em execução. `/lab` e `/lab/clip-path-reveal` retornaram HTTP 200 na porta 3000. O build reportou 96,2 kB e 97 kB de First Load JS, respectivamente.

## Verificação do overhaul

- Testes Python com LLM desativado: 22 aprovados e um PostgreSQL omitido por falta de DSN dedicado. Incluem configuração inválida, leitura de SiteSpec anterior, checksum, CSP e seleção da mídia solar.
- Acompanhamento no Chromium: geração real, prévia isolada, abertura da versão completa, edição, regeneração e exclusão, com dados fictícios. Resultados em `/tmp/titanium-overhaul-visual-final`.
- Playwright gráfico executado contra o container nas cinco dimensões pedidas para a home. As experiências individuais foram exercitadas em desktop. Houve controles reais, resposta visível entre frames, perda de contexto WebGL, fallback e movimento reduzido. As capturas do hero, líquido aplicado, passagens, produto, impulso, Genie e galeria foram inspecionadas durante o trabalho.
- Build Next.js reportou 102 kB de First Load JS na home e 101 a 106 kB nas rotas do laboratório. Os novos WebP usaram cerca de 180 KiB em disco. A medição gráfica no Chromium via SwiftShader, contra o container, deu 50 ms de mediana e 66,7 ms no percentil 95 em uma amostra curta. O resultado está abaixo da meta de 60 fps e não caracteriza desempenho com GPU de hardware.
- O Compose foi atualizado localmente preservando os volumes. Os serviços usam as portas 3000 e 8000. Não houve implantação externa. O índice Git preexistente foi preservado.

A auditoria comercial final aprovou 100 verificações em 6 resoluções, incluindo texto a 125% em 360 px e geração, prévia, edição, regeneração e exclusão em três resoluções. A auditoria do laboratório gráfico contra o container validou as nove cenas visuais com interações e o fluxo comercial validou Agentic Build.
