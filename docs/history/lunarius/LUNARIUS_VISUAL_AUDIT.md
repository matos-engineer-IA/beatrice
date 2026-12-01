> Registro histórico da marca descontinuada Lunarius Studio. A identidade vigente é Project Titanium.

# Auditoria de acabamento Lunarius

Sete achados na inspeção de TSX e CSS. As sete correções foram implementadas. O aceite visual está aberto enquanto faltarem navegador e capturas comparáveis. Não foi possível confirmar a presença ou ausência de P0 em execução.

| Prioridade e componente | Antes e causa no código | Depois | Como verificar |
| --- | --- | --- | --- |
| P1 · Hero, anéis | Ambas as elipses inteiras eram pintadas atrás da esfera. | SVG com arcos posteriores, esfera opaca e arcos frontais com os mesmos pontos de junção. Gradiente deslocado para iluminação direcional. | Conferir a ordem no HTML e a continuidade dos arcos na captura. |
| P1 · Hero, título e limites | O tamanho mínimo do display e o enquadramento da arte competiam em telas estreitas. | Escala reduzida nas menores larguras e recorte aplicado só ao quadro do hero. | Conferir limites do título e largura da página nas cinco resoluções. |
| P2 · Manifesto e serviços | A passagem entre capítulos dependia de espaço vazio e a última linha dos serviços repetia a divisória. | Linhas finas marcam a entrada dos capítulos. A última linha termina sem traço adicional. | Comparar as transições e alinhamento dos títulos. |
| P2 · Portfólio | O título e categoria eram distribuídos pelos extremos da capa. As legendas em colunas estreitas perdiam hierarquia. | Capa com composição centrada, metadados empilhados no mobile e indicação de estudo conceitual por projeto. | Conferir leitura das capas e das legendas sem hover. |
| P1 · Beatrice, foco e erros | A troca desmontava o campo sem indicar novo destino ao foco. O erro não alterava a borda. | Foco segue a pergunta ou o resumo, e a borda reforça o erro textual. | Percorrer com teclado, tentar avançar vazio e editar no resumo. |
| P2 · Beatrice, transições | O progresso animava largura e as ações podiam disputar espaço no painel. | Barra usa transform. Cabeçalho e ações podem quebrar linha. | Testar em 390 px e com movimento reduzido. |
| P2 · CTA final | A nota de contato ocupava linha sem medida de leitura definida. | Medida de até 40 caracteres, centralizada sob o CTA. | Conferir recorte e distribuição em 390 e 1440 px. |

O processo foi incluído na inspeção do ritmo de capítulos e já compartilha os tokens de espaçamento e leitura. Nenhum defeito específico foi confirmado nessa seção.

## Evidências e limitações

Lint e TypeScript passaram. O localhost foi bloqueado na abertura do socket. Playwright não está instalado no app e o Chrome em cache depende de bibliotecas ausentes: libnspr4, libnss3, libnssutil3, libsmime3 e libasound. Não há capturas antes/depois, URL confirmada ou resultados de console. As verificações geométricas estáticas não substituem o navegador.

O procedimento atual de captura está na seção [Execução no Ubuntu WSL](#execução-no-ubuntu-wsl).

O build de produção em cópia temporária passou, assim como os dois testes Python do gerador. A inspeção do HTML pré-renderizado confirmou a ordem arco posterior → esfera → arco frontal, os pontos de junção correspondentes e a descrição associada ao campo da Beatrice.

## Segunda passagem · 22/11/2026

Cinco achados adicionais receberam correções no código. A renderização isolada do SVG permitiu confirmar o primeiro visualmente. Os quatro restantes aguardam aceite no navegador.

| Prioridade e localização | Antes e causa | Correção | Verificação |
| --- | --- | --- | --- |
| P1 · Planeta do hero | O render anterior já mostrava o arco frontal. Os dois traços finos e próximos reduziam a percepção de profundidade. | Faixa única, frente mais clara, sombra deslocada recortada pela esfera e gradientes que convergem nas junções. | PNGs isolados em 720 × 600 e ordem das camadas no HTML. |
| P1 · Hero em telas estreitas | O plano decorativo se estendia até 25% além da borda direita e o hero recortava esse plano. | Plano limitado à caixa do hero. Título pode quebrar palavras como último recurso sob zoom. | Conferir o arco completo e os limites do título nas cinco larguras. |
| P2 · Portfólio em telas estreitas | A categoria ficava oculta na legenda e títulos longos não tinham quebra de emergência na capa. | Categoria volta a aparecer abaixo da descrição. Capas ganham altura mínima e permitem quebra. | Conferir capa e legenda em 390 e 768 px. |
| P2 · Processo em telas estreitas | A distância entre etapas misturava margem de parágrafo com espaçamento do grid. | Espaço entre etapas definido pelo grid. | Conferir o intervalo entre as três etapas na captura mobile. |
| P1 · Beatrice, edição e erro | A troca de foco impedia rolagem mesmo quando o destino ficava fora da tela. Campos vazios deixavam o foco no botão, e os botões Editar tinham nomes idênticos. | Foco pode trazer pergunta ou resumo para a tela. Campo vazio recebe foco e as ações de edição são nomeadas por resposta. | Navegação, erro, cinco etapas, edição e foco no roteiro Playwright. |

A inspeção dos PNGs do planeta isolou um corte de tonalidade nas duas junções da primeira versão da faixa. Os gradientes foram ajustados para compartilhar as cores nos extremos. Os PNGs do componente são `/tmp/lunarius-visual/planet-before.png` e `/tmp/lunarius-visual/planet-after.png`. Eles não representam o hero completo.

O build final em diretório temporário, lint, TypeScript e os dois testes Python passaram. A inspeção do SVG final confirmou arcos complementares, ordem das camadas, recorte da sombra e cores correspondentes nas junções.

## Execução no Ubuntu WSL

Use o terminal Ubuntu e mantenha o Next.js que já atende o Chrome. Com o Playwright registrado nas dependências de desenvolvimento e o Chromium disponível, rode:

```bash
cd /home/joao/beatrice/apps/marketing
curl --fail --silent --show-error --max-time 10 http://127.0.0.1:3000/ -o /dev/null
npm run audit:visual
```

O roteiro usa o servidor existente e salva os PNGs e o `resultado.json` em `apps/marketing/audit-results/`. A pasta fica fora do Git. Cada resolução tem capturas da página inteira, das seções e dos estados de erro e revisão da Beatrice. O JSON registra HTTP, console, layout e interações. As imagens documentam enquadramento, contraste e oclusão.

## Estado do aceite

- **Correções implementadas:** planeta, limites do hero, portfólio, processo e foco da Beatrice, conforme a tabela da segunda passagem. A preparação desta execução alterou apenas o roteiro e seus comandos.
- **Visualmente verificado:** planeta isolado, nos PNGs da segunda passagem.
- **Sem confirmação em contexto:** planeta no hero, cortes e overflow nas cinco resoluções, hierarquia do portfólio e processo, foco e interação do briefing, navegação e console. Nenhum novo defeito visual foi confirmado nesta etapa.
- **Testes desta preparação:** lint, TypeScript, sintaxe do roteiro, execução do comando até a falta do Playwright e gravação de `resultado.json` no caminho de falha.
- **Bloqueios:** esta sessão recebeu erro ao abrir o socket local. A instalação do Playwright no diretório temporário retornou `EAI_AGAIN`. A URL que funciona no Chrome do Windows ainda precisa ser exercitada pelo roteiro no Ubuntu.

## Primeira tentativa no Ubuntu WSL

A execução `2026-11-22T03-13-13.942Z` contém apenas `resultado.json`. O Playwright carregou, mas o Chromium Headless Shell esperado (`chromium_headless_shell-1208`) não estava instalado no cache. O relatório contém `viewports: []` e nenhum PNG foi gerado. Portanto, a tentativa não produziu dados de HTTP, console, layout, navegação ou briefing. Nenhuma correção visual foi realizada nesta passagem. Para retomar, use a CLI do Playwright já instalado para baixar apenas o Chromium e execute a auditoria novamente com o mesmo `NODE_PATH`.

## Segunda tentativa no Ubuntu WSL

A execução `2026-11-22T03-19-27.966Z` encontrou o Chromium Headless Shell 1228, mas o processo encerrou com código 127 antes de abrir qualquer página. O log aponta `libnspr4.so`. A inspeção via `ldd` também identificou `libnss3.so`, `libnssutil3.so` e `libasound.so.2` ausentes. O relatório permanece com `viewports: []` e sem capturas. Nesta passagem, somente este documento foi alterado. Nenhum defeito visual novo foi confirmado e não houve alteração de interface, build ou reinício do Next.js.

Para repetir, a CLI do Playwright 1.61.1 está em `/tmp/lunarius-playwright.1LTMhU/node_modules/.bin/playwright`. Reutilize esse pacote e instale somente as dependências de sistema do Chromium com `install-deps chromium` no Ubuntu, antes de rodar `audit:visual` com o `NODE_PATH` correspondente.

## Capturas reais no WSL · execução 03:20:52

A execução [2026-11-22T03-20-52.515Z](../../../apps/marketing/audit-results/2026-11-22T03-20-52.515Z/resultado.json) registrou cinco resoluções e 55 PNGs. Foram revisadas as 11 categorias de captura em cada resolução, incluindo página inteira, menu e os estados de erro e resumo da Beatrice. Todas as verificações Playwright passaram: zero overflow horizontal, nenhum corte nos elementos medidos, movimento reduzido respeitado, console sem registros e fluxos de navegação e briefing aprovados.

O planeta mostra a faixa frontal sobre o disco e a traseira ocultada corretamente nas capturas do hero. Manifesto, serviços e processo mantêm hierarquia e alinhamento nas larguras auditadas. No portfólio, no hero e nos estados de erro, a análise visual encontrou detalhes que o teste automático não sinalizou.

| Prioridade | Evidência nas capturas | Ajuste aplicado | Aceite |
| --- | --- | --- | --- |
| P1 | Hero em 768 px: faixa cruza a área do título. Em 390 px, passa sob a descrição. | Arte recuada à direita no tablet e colocada entre título e descrição em 390 px, sem mudar o SVG. | Recapturar hero em 768 e 390 px. |
| P2 | Menu em 390 px ocupa três linhas. O CTA do cabeçalho repete a ação disponível no hero. | Menu em duas linhas no celular, com a ação principal no hero. | Recapturar menu e verificar teclado. |
| P2 | Em 390 px, a seta fica sozinha na segunda linha dos CTAs. O texto do encerramento encosta no botão. | Ícone separado do texto no layout do botão, espaçamento interno ajustado e respiro no encerramento. | Recapturar hero e encerramento. |
| P2 | Segundo projeto em 1024 px: legenda e categoria quebram em colunas estreitas. | Metadados empilhados na faixa de 801 a 1100 px. | Recapturar portfólio em 1024 px. |
| P2 | Estado de erro da Beatrice: a mensagem começa junto ao contorno de foco. | Margem entre campo e mensagem, mantendo validação, foco e anúncio. | Recapturar estado de erro e repetir briefing. |

Interface alterada em `apps/marketing/app/page.tsx` e `apps/marketing/app/globals.css`. Lint e TypeScript passaram após os ajustes. O servidor ativo foi preservado e não houve build. A nova execução dentro do sandbox abortou ao iniciar o Chromium com `Operation not permitted` em `sandbox_host_linux.cc`. As capturas anteriores e suas medições estão validadas; a comparação visual dos cinco ajustes aguarda nova execução no WSL.

## Matriz de validação comparativa

As duas execuções completas mais recentes são [03:20:52](../../../apps/marketing/audit-results/2026-11-22T03-20-52.515Z/resultado.json) e [03:27:26](../../../apps/marketing/audit-results/2026-11-22T03-27-26.896Z/resultado.json). Cada uma tem 55 PNGs e cinco resoluções. A comparação confrontou os pares de imagens e os relatórios. Ambas registram zero overflow horizontal, nenhum elemento medido cortado, console sem registros e navegação e briefing aprovados. A execução posterior também confirma `titleAnimation: none` no modo reduzido em todas as larguras.

| Defeito original | Resolução | Captura em ambas as execuções | Correção aplicada | Estado | Evidência visual |
| --- | --- | --- | --- | --- | --- |
| Órbita compete com a leitura | 768 × 1024 e 390 × 844 | `768x1024/hero.png`, `390x844/hero.png` | Arte recuada no tablet e colocada entre título e descrição no celular | Parcialmente resolvido | O anel conserva a oclusão correta e já não passa atrás da descrição no celular. A esfera ainda toca visualmente a última palavra da terceira linha no tablet. No celular, a altura da arte deixa o link secundário no limite da primeira tela. |
| Cabeçalho ocupa três linhas | 390 × 844 | `390x844/menu.png` | Removida a duplicação do CTA no cabeçalho estreito | Resolvido | A captura do menu passou de 174 para 111 px de altura. Marca e navegação permanecem visíveis em duas linhas. |
| Seta isolada e texto junto ao CTA final | 390 × 844 | `390x844/hero.png`, `390x844/encerramento.png` | Ícone com espaço próprio e margem acima do CTA final | Resolvido | A seta aparece na mesma linha do rótulo e o parágrafo final ganhou separação do botão. |
| Legenda do segundo projeto comprimida | 1024 × 768 | `1024x768/portfolio.png` | Metadados empilhados na faixa intermediária | Resolvido | A indicação de estudo conceitual cabe numa linha e a descrição usa a largura da capa. |
| Mensagem de erro encostada no foco | 390 × 844 e 768 × 1024 | `390x844/beatrice-erro.png`, `768x1024/beatrice-erro.png` | Margem entre campo e mensagem | Resolvido | A mensagem aparece separada do contorno. Ela permanece legível e o fluxo até o resumo e reinício passou. |

O novo ajuste em `apps/marketing/app/globals.css` reduz a caixa da arte no celular de 18 para 15 rem e recua sua borda inicial no tablet de 46% para 58%. A geometria SVG foi preservada. Lint e TypeScript passaram. O aceite do ajuste de escala depende de novas capturas do hero nas duas resoluções.

### Auditoria com movimento

O roteiro agora registra a preferência de movimento. O modo padrão mantém `reduce` e verifica a desativação da entrada do título e do planeta. A revisão do CSS encontrou a entrada do título ainda declarada no modo reduzido. A execução de 03:27:26 confirmou a correção em navegador com movimento reduzido.

O modo `audit:motion` usa `no-preference`, registra as animações de entrada, espera fontes e animações finitas antes de capturar, verifica a chegada aos destinos durante a navegação e registra hover de CTA e capa. O JSON também inclui deslocamentos de layout sem entrada recente. Esse indicador e as imagens devem ser revistos junto com os resultados funcionais.

No Ubuntu WSL, com o Next.js já em execução:

```bash
cd /home/joao/beatrice/apps/marketing
npm run audit:visual
npm run audit:motion
```

Os resultados ficam em `audit-results/` e usam pastas distintas. Nenhum Chromium foi iniciado nesta sessão, que anteriormente bloqueou sua inicialização.

### Evidências por captura e consistência do Playwright

- Hero tablet. [Antes](../../../apps/marketing/audit-results/2026-11-22T03-20-52.515Z/768x1024/hero.png) · [Depois](../../../apps/marketing/audit-results/2026-11-22T03-27-26.896Z/768x1024/hero.png)
- Hero mobile. [Antes](../../../apps/marketing/audit-results/2026-11-22T03-20-52.515Z/390x844/hero.png) · [Depois](../../../apps/marketing/audit-results/2026-11-22T03-27-26.896Z/390x844/hero.png)
- Hero desktop. [Antes](../../../apps/marketing/audit-results/2026-11-22T03-20-52.515Z/1920x1080/hero.png) · [Depois](../../../apps/marketing/audit-results/2026-11-22T03-27-26.896Z/1920x1080/hero.png)
- Cabeçalho mobile. [Antes](../../../apps/marketing/audit-results/2026-11-22T03-20-52.515Z/390x844/menu.png) · [Depois](../../../apps/marketing/audit-results/2026-11-22T03-27-26.896Z/390x844/menu.png)
- CTA do encerramento. [Antes](../../../apps/marketing/audit-results/2026-11-22T03-20-52.515Z/390x844/encerramento.png) · [Depois](../../../apps/marketing/audit-results/2026-11-22T03-27-26.896Z/390x844/encerramento.png)
- Legendas do portfólio. [Antes](../../../apps/marketing/audit-results/2026-11-22T03-20-52.515Z/1024x768/portfolio.png) · [Depois](../../../apps/marketing/audit-results/2026-11-22T03-27-26.896Z/1024x768/portfolio.png)
- Erro da Beatrice. [Antes](../../../apps/marketing/audit-results/2026-11-22T03-20-52.515Z/390x844/beatrice-erro.png) · [Depois](../../../apps/marketing/audit-results/2026-11-22T03-27-26.896Z/390x844/beatrice-erro.png)

As duas execuções registraram HTTP 200 e 70 verificações aprovadas cada. O Playwright consta em `devDependencies` como `^1.61.1`. O manifesto e a raiz do lockfile coincidem. O lockfile e `npm ls` apontam `playwright` e `playwright-core` em 1.61.1. O ajuste mais recente do hero já está no CSS, mas é posterior às duas séries comparadas. Nenhuma nova alteração de interface foi necessária nesta revisão.

## Fechamento da versão visual 1.0

A execução completa mais recente disponível continua sendo 03:27:26. Os cinco pares do hero dessa execução e da referência 03:20:52 foram reabertos. Em 1920, 1440 e 1024 px, o título está integralmente visível, as duas ações são identificáveis e os anéis mantêm a oclusão. Em 768 px, a arte ainda toca visualmente a última palavra da terceira linha na captura disponível. Em 390 px, o título, o planeta, a descrição e as duas ações aparecem completos. O link de projetos fica próximo à primeira dobra, o que não constitui corte. Ainda faltam capturas do CSS mais recente, que usa recuo de 58% no tablet e caixa de 15 rem no celular.

Estado dos cinco itens: cabeçalho, CTAs, legendas do portfólio e espaçamento do erro da Beatrice estão resolvidos na comparação. O hero responsivo está parcialmente resolvido e aguarda a captura das duas larguras ajustadas. Nenhuma nova alteração de interface foi aplicada nesta rodada.

O checkpoint visual deve incluir a página e o layout em `apps/marketing/app/`, a folha `globals.css`, os componentes `Planet.tsx` e `Briefing.tsx`, os dados `lib/projects.ts`, o roteiro `scripts/visual-audit.cjs`, os manifestos npm e as configurações Next, TypeScript, Tailwind e PostCSS. Os PNGs e relatórios brutos em `audit-results/` ficam fora do Git. Preserve uma cópia das evidências fora da árvore versionada se precisar transportá-las. O Git está em `master` sem commits e a árvore de trabalho contém arquivos não rastreados. Após o aceite, revise a lista de arquivos e faça um commit inicial com caminhos explícitos, sem incluir artefatos gerados nem configurações locais. Nenhum commit foi criado nesta rodada.

## Aceite visual 1.0

A execução [03:34:00](../../../apps/marketing/audit-results/2026-11-22T03-34-00.927Z/resultado.json), comparada com 03:27:26, encerra os cinco itens da matriz. Cabeçalho mobile, CTAs, legendas do portfólio e mensagem de erro da Beatrice mantêm o aceite anterior. O hero responsivo passa de parcialmente resolvido a resolvido.

- [Hero em 768 × 1024](../../../apps/marketing/audit-results/2026-11-22T03-34-00.927Z/768x1024/hero.png): há espaço visível entre o último caractere da terceira linha e a esfera. O título, a descrição e as duas ações aparecem completos.
- [Hero em 390 × 844](../../../apps/marketing/audit-results/2026-11-22T03-34-00.927Z/390x844/hero.png): planeta proporcional e separado do texto, com as duas ações legíveis. A captura da seção passou de 823 para 783 px de altura e a descrição manteve seu espaçamento.
- As duas capturas preservam o arco frontal sobre a esfera e a oclusão do trecho traseiro. Os PNGs dessas larguras são idênticos pixel a pixel entre 03:31:13 e 03:34:00.
- As 70 verificações Playwright passaram nas cinco resoluções, em movimento reduzido, com zero overflow, nenhum corte medido, console limpo, navegação e briefing aprovados. Lint, TypeScript, dois testes Python e validação de configuração do Compose passaram. O teste Compose não inicia containers.

O aceite visual se refere à execução com movimento reduzido. A auditoria com animações habilitadas continua disponível como verificação complementar. Nesta rodada, a interface não precisou de alteração.
