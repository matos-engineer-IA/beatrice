# Titanium Interactive Engine

O manifesto `packages/interactive-engine/manifest.json` é a fonte de IDs versionados. Entradas planejadas não representam efeitos disponíveis. O primeiro experimento usa CSS nativo e controles React locais, sem dependência de LLM ou biblioteca gráfica. A folha de estilo é independente de React; exportação, contrato SiteSpec e seleção determinística ainda não estão integrados nem validados.

A escolha inicial privilegia conteúdo visível antes da interação e movimento reduzido. A Web Animations API e CSS oferecem controle local sem servidor gráfico. Canvas/WebGL e Three.js devem ser avaliados por demonstração, com medições de bundle, GPU, fallback e licença antes de adoção. Referências técnicas: https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API e https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion. Motion Primitives declara MIT em https://github.com/ibelick/motion-primitives. Nenhum código dessa biblioteca foi incorporado. As demais bibliotecas e suas licenças ainda precisam ser analisadas antes de uso.

Para hospedagem futura, os recursos deste incremento são locais. Os tamanhos de bundle, tráfego, desempenho real e estratégia de cache ainda não foram medidos. LCP 2,5 s, CLS 0,1 e INP 200 ms são metas, não resultados.

## Runtime gráfico e composição

O módulo `runtime/stage.ts` observa disponibilidade de viewport, tamanho e visibilidade da aba. Cada efeito agenda frames enquanto responde a interação. Shaders, texturas e buffers são descartados pelo adaptador ao deixar a rota. O WebGL usa qualidade limitada por tamanho e ponteiro, e o React monta a escultura por importação dinâmica. O poster do hero foi capturado do mesmo modelo. As passagens 3D têm capturas próprias como fallback.

As texturas de projetos vêm das páginas fictícias geradas pela CLI. O produto demonstrativo, as passagens e a escultura foram produzidos proceduralmente neste repositório. As vistas WebP do produto vieram do Chromium em três posições do mesmo modelo. Os arquivos são locais e não houve incorporação de código nem de mídia externa. O build não exige um runtime gráfico no servidor.

O renderer lê um subconjunto portátil do manifesto. Apenas a revelação arquitetural CSS está habilitada na geração. O worker incorpora a configuração no SiteSpec e o HTML final no ZIP versionado. A CSP e o sandbox aplicam-se também ao preview incorporado, que restringe ancestrais conforme `BEATRICE_ORIGINS`.

Referências de implementação: [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) e [NVIDIA GPU Gems, fast fluid dynamics](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu). O rastro líquido usa um campo analítico de impulsos e dissipação. O projeto ainda não usa um solucionador de Navier–Stokes.
