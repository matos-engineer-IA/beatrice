# Restauração e portfólio incorporado

## Recuperação

O repositório estava em `master` ainda sem commit, branch alternativa, stash ou entrada no reflog. A imagem Docker disponível antes da edição trazia a reformulação posterior. A captura de comparação foi gerada desse ambiente e salva em `/tmp/titanium-restoration-before.png`. A reconstrução seletiva usou o asset original `apps/marketing/public/titanium-monolith.webp`, os estilos `.hero` já presentes em `apps/marketing/app/globals.css`, a composição registrada no design system Titanium e o JSX anterior preservado no histórico da sessão. É uma recuperação de composição por evidências. Header, rodapé, serviços, manifesto, processo e briefing mantêm os componentes do workspace. O checkpoint seletivo anterior está em `/tmp/titanium-pre-restoration-index`. O índice Git original foi mantido.

## Mapa das experiências

| Estudo | Âncora | Motor reutilizado ou ampliado | Aplicação |
| --- | --- | --- | --- |
| Atlas Performance | `#projeto-atlas` | `effects/liquid-reveal/image-stage.ts` | Rastro de velocidade revela cor e distorce fotografia de treino. Há uma ação de teclado. |
| Forma Arquitetura | `#projeto-forma` | `effects/industrial-passage/passage.ts` | Perfil de pavilhão diurno WebGL com lajes, pilares, madeira e três posições. |
| Essenza | `#projeto-essenza` | `effects/object-momentum/display.ts` | Embalagens CSS com simulação horizontal, atrito, colisão, impulso e restituição. |
| Vitra | `#projeto-vitra` | `effects/particle-disintegration/sculpture.ts`, `runtime/sculpture-stage.ts` | Placas de vidro estilizado amostradas por área. Dispersão e recomposição, sem refração física volumétrica. |
| Noma | `#projeto-noma` | `effects/genie-scroll/genie.ts` | Fotografia de cozinha deformada por faixas com curvatura, rolagem natural e controle local. |
| Vortex Motors | `#projeto-vortex` | `runtime/sculpture-stage.ts` | Capacete procedural em WebGL, giro, zoom e três vistas capturadas para fallback. |
| Axiom Systems | `#projeto-axiom` | `effects/industrial-passage/passage.ts` | Passagem técnica em perspectiva com início e pausa explícitos. |
| Nero Cuisine | `#projeto-nero` | `effects/clip-path-reveal/menu.css` | Máscaras diagonal, split, editorial, em camadas e arquitetural aplicadas a pratos e ao menu. |
| Obscura | `#projeto-obscura` | `effects/cylinder-carousel/geometry.ts` | Coleção de três peças em CSS 3D com inércia, arraste, snap, setas e galeria plana. |
| Horizonte Solar | `#projeto-solar` | `apps/api/scripts/solar_replay.py` | Reprodução manual de eventos de uma execução do Core e apresentação de duas páginas em iframe isolado. |

A seção usa CSS Modules, expansão localizada e montagem por interação. Apenas um estudo fica expandido. Os componentes gráficos são importados sob demanda. Os programas, buffers, texturas e listeners são descartados ao trocar de estudo. A disponibilidade do viewport e visibilidade da aba controlam o scheduler existente. O monólito do hero é uma imagem e permanece independente do WebGL.

## Ativos

Fotos usadas como referências de conceito, distribuídas sob a [licença Unsplash](https://unsplash.com/license). Arquivos convertidos para WebP. Os estudos não representam clientes nem atribuem endosso às pessoas fotografadas.

| Arquivo | Fonte |
| --- | --- |
| `atlas.webp` | [Victor Freitas, treino com barra](https://unsplash.com/photos/person-lifting-barbell-in-gym-vqDAUejnwKw) |
| `noma.webp` | [Alex Tyson, cozinha com ilha](https://unsplash.com/photos/a-large-kitchen-with-a-center-island-and-bar-stools-8e1L4nMHjH0) |
| `nero.webp` | [Salmão servido](https://unsplash.com/photos/fried-salmon-on-a-plate-_XZqcXibdZQ) |
| `nero-garden.webp` | [Vegetais em prato](https://unsplash.com/photos/leafy-vegetable-dish-in-blue-ceramic-bowl-BHD2OxkYGSk) |
| `nero-dessert.webp` | [Mila, bolo de chocolate com frutas](https://unsplash.com/photos/a-slice-of-chocolate-cake-topped-with-berries-and-mint-XYwrGChWIxs) |
| `silhouette.webp` | [whereslugo, jaqueta escura](https://unsplash.com/photos/black-jacket-hanging-on-rope-during-daytime-qq-YDhd3bbg) |
| `line.webp` | [Camiseta escura em cabide](https://unsplash.com/photos/black-crew-neck-t-shirt-on-clothes-hanger-DjCo6_Rr4nE) |
| `core.webp` | [Camiseta branca](https://unsplash.com/photos/white-crew-neck-t-shirt-acn5ERAeSb4) |

As vistas de Forma, Vitra e Vortex foram renderizadas pelo próprio motor e capturadas no Chromium. Embalagens Essenza são HTML/CSS próprios. Axiom e Horizonte Solar usam ativos locais do motor.

## Beatrice, execução e limites

Os dez perfis de portfólio estão no manifesto do motor. A escolha portátil da Beatrice é determinística e mantém o perfil arquitetural CSS quando o SiteSpec tem mídia válida. Os perfis gráficos mais pesados permanecem disponíveis para a home e o laboratório. O replay solar é produzido pela CLI usando callbacks do próprio motor. A abertura da home e a reprodução não criam jobs. O ZIP inclui SiteSpec, manifesto de integridade e duas páginas. O briefing comercial continua exercitando fila, worker, edição, consentimento e prévia temporária.

```bash
PYTHONPATH=apps/api LLM_ENABLED=false python3 apps/api/scripts/solar_replay.py apps/marketing/public/portfolio/solar-preview
LLM_ENABLED=false docker compose -f compose.yaml -f compose.core.yaml up -d --build --wait api worker marketing
node apps/marketing/scripts/portfolio-audit.cjs
node apps/marketing/scripts/visual-audit.cjs /tmp/titanium-restoration-visual
```

## Evidências e resultados

O Playwright verificou os dez estudos e capturou a home em 1920×1080, 1440×900, 1024×768, 768×1024, 390×844 e 360×800. Nenhum viewport teve overflow horizontal. As verificações incluem teclado, toque em modo reduzido, imagens alternativas, suspensão de renderização do túnel fora da janela e ausência de WebGL. No carregamento inicial, o portfólio montou zero canvases. Os relatórios e as imagens estão em `/tmp/titanium-portfolio-audit`. A comparação do hero e a folha de estudos foram abertas para revisão visual.

O build reportou 103 kB de JavaScript inicial para a home. Uma execução local em Chromium registrou 56 ms até DOMContentLoaded e 81 ms até load. Essas medidas não caracterizam uma conexão real. Os shaders foram testados em SwiftShader e ainda precisam de medições em GPU e celular físicos. O vídeo de dispersão e recomposição está em `/tmp/titanium-portfolio-video/vitra.webm`.

O ZIP solar de 29.962 bytes teve o SHA-256 conferido. Em Chromium offline, a revelação arquitetural executou, respeitou movimento reduzido e permitiu navegar entre as duas páginas exportadas. A suíte Python fez 24 verificações, com 23 aprovadas e o teste real de PostgreSQL omitido por ausência de DSN. Não foram instaladas dependências.

Uma amostra de 34 intervalos no túnel Axiom ativo registrou 50 ms de mediana, 50,1 ms no p95 e aproximadamente 22 fps em SwiftShader a 1440×900. A folha de contato final está em `/tmp/titanium-portfolio-final.png`.

A auditoria comercial final aprovou 100 verificações em 6 resoluções, incluindo navegação, rodapé, texto a 125% e geração, edição, regeneração e exclusão pelo Core local. Relatório em `/tmp/titanium-restoration-visual/resultado.json`.
