# Sistema de design Project Titanium

A fonte de configuração é `apps/marketing/lib/brand.ts`. O sistema visual está em `apps/marketing/app/globals.css`. A assinatura horizontal usa um T estrutural em dois planos, desenhado em SVG. `app/icon.svg` é a versão compacta. A viga e o pilar permanecem legíveis em uma cor. O fragmento lateral em Crimson acompanha a versão pública sobre fundos escuros. Em fundo claro, use os planos em Void Black e preserve o espaço negativo.

| Token CSS | Valor | Uso |
| --- | --- | --- |
| `--void` | `#060709` | Fundo, rodapé e áreas da cena |
| `--carbon` | `#101216` | Navegação e ferramenta Beatrice |
| `--iron` | `#23272E` | Galeria e seção de produto |
| `--slate` | `#354453` | Faixa de fechamento e trilho de progresso |
| `--steel` | `#89939F` | Elementos estruturais |
| `--silver` | `#AEB8C4` | Informações secundárias |
| `--ash` | `#E0E3E8` | Títulos, CTA e faixa de manifesto |
| `--crimson` | `#913C45` | Linhas estruturais e monograma |
| `--accent` | `#EDABB2` | Foco, hover e progresso visível |

Tipografia sans do sistema, sem arquivos de fonte distribuídos ou carregamentos de terceiros. Títulos de até 112 px no hero, 40–64 px em capítulos, corpo de 16–20 px e legendas de 14 px no CSS padrão. Acima de 760 px, a obra ocupa o plano atrás do título. Em telas menores, a imagem vem depois dos CTAs. A escala usa rem e clamp para acomodar ampliação.

A largura máxima é 105 rem. A margem lateral varia entre 18 e 80 px e os capítulos usam 56–104 px de espaçamento vertical. As legendas trabalham em duas escalas de galeria. O portfólio usa HTML de demonstração em iframes sandboxed, sem foco no quadro decorativo e com acesso por link. Na Beatrice, o painel mostra progresso e status reais. Os campos têm rótulo, estado de erro e foco visível.

Os controles principais têm alvo mínimo de 44 px. O menu compacto usa disclosure nativo com Escape. O movimento se limita a entrada de texto e imagem, hover e progresso, usando opacity e transform. `prefers-reduced-motion` mantém o estado final e desativa a rolagem suave. Não foram adicionadas dependências de UI, animação, fontes ou WebGL.
