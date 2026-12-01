> Registro histórico da marca descontinuada Lunarius Studio. A identidade vigente é Project Titanium.

# Lunarius Studio 2.0 · Direção de arte

## Diagnóstico

As capturas anteriores foram usadas como referência histórica. Elas mostram o descompasso de escala entre título e corpo, a repetição de títulos com itálico e as capas abstratas. O CSS acumulava regras sobrepostas para posicionar o hero e reservava alturas que não dependiam do conteúdo. A revisão do componente Beatrice mostrou que a sessão só começava após um painel inicial alto, com pouco contexto perto da ação. O encerramento repetia a mesma fórmula tipográfica da abertura. O aceite funcional da versão anterior não equivale a aceite estético.

| Problema | Causa | Decisão |
| --- | --- | --- |
| Oferta abstrata no hero | Slogan sem nomear entregáveis | Título orientado a sites e texto direto sobre design, automação e IA |
| Intervalos vazios | Alturas mínimas decorativas e padding cumulativo | Ritmo definido pelo conteúdo e escala fluida |
| Composições repetitivas | Mesmo título e grid em várias seções | Manifesto em mármore, lista interativa de serviços, galeria de páginas e fechamento lateral |
| Portfólio sem evidência | Capas tipográficas no lugar do trabalho | Exemplos gerados pelo renderer real, incorporados e disponíveis em página completa como estudos conceituais |
| Beatrice parece formulário | Painel inicial com pouco conteúdo e altura fixa | Introdução compacta, perguntas destacadas e progresso ligado à sessão |
| CTA final previsível | Título centralizado e texto de configuração | Próximo passo comercial ao lado de uma chamada direta para a Beatrice |

## Direção

Arquitetura digital. Pedra, eixos e proporção na composição. Obsidian, Carbon e Graphite fazem a base, Marble abre contraste e Crimson fica reservado aos vínculos e sinais. Serifas locais aparecem em títulos editoriais e sans de sistema oferece leitura e controles sem fonte remota. A fotografia arquitetônica criada para o hero é um estudo visual, não um projeto de cliente. Movimento acompanha a entrada e a leitura de evidências. Controles permanecem operáveis sem animações.

## O que foi implementado

- Header com marca e navegação em duas faixas no celular. A abertura liga a oferta à ação de iniciar briefing, com uma cena arquitetônica original e sem texto sobre a imagem.
- Manifesto de altura definida pelo conteúdo. Serviços em acordeão nativo. Processo em três etapas. Encerramento em Crimson com texto e ação em posições distintas.
- Portfólio com HTML real gerado pela Creative Engine. Horizonte Solar abre a galeria. Nero e Estúdio Pátio seguem como estudos menores. As prévias incorporadas são recortes sem interação. Os links abrem a página completa. Nenhum estudo é apresentado como trabalho contratado.
- Beatrice com estado inicial compacto, indicador de etapa e foco em uma pergunta por vez. Após gerar, a ação de página completa aparece na revisão. A prévia interna continua disponível, com enquadramento mobile, e as respostas podem ser editadas. Estados de espera correspondem à chamada real.
- Movimento limitado à entrada, ao progresso da Beatrice e à aproximação da prévia no hover. Movimentos CSS ficam sob `prefers-reduced-motion: no-preference`. Abertura de serviços usa controle HTML nativo.

### Evidências e limite da avaliação

A cena arquitetônica foi criada com ImageGen para esta página e exportada em WebP. Nenhuma imagem de cliente está sendo representada. Os três HTMLs de portfólio vieram de `apps/api/scripts/creative_examples.py`, com briefings fictícios. Estão em `apps/marketing/public/estudos/` e mantêm o aviso conceitual. A captura histórica do hero em 390 px mostra a oferta abstrata e o planeta antes da reconstrução. A versão nova ainda não tem capturas de navegador neste ambiente.

Pontuação interna de implementação, sujeita ao teste visual e à aprovação do proprietário:

| Dimensão | Nota de 0 a 10 | Evidência e limite |
| --- | ---: | --- |
| Identidade da marca | 8 | A composição orbital aparece como espaço arquitetônico fotografado. A fotografia foi inspecionada isoladamente. |
| Clareza da oferta | 9 | A abertura nomeia websites, experiências, automação e IA. |
| Legibilidade | 8 | Corpo e controles acima de 14 px por regra. Pares estáticos de texto auditados passaram 4,5:1. Falta confirmação em viewport e estados de foco renderizados. |
| Uso do espaço | 8 | Hero e manifesto usam altura calculada pelo conteúdo. Falta medir as dobras no browser. |
| Proporção dos componentes | 8 | Grades fluidas, áreas de toque mínimas e layout de uma coluna no celular. Falta inspeção dos estados longos do briefing. |
| Portfólio | 8 | Três demonstrações navegáveis geradas pelo mesmo renderer. As páginas ainda precisam de inspeção visual atualizada. |
| Beatrice como diferencial | 8 | Fluxo de perguntas, revisão e geração real preservado. Link completo aparece na revisão. Falta exercitar o novo estado no navegador. |
| Smartphone | 7 | CSS responsivo e seis larguras no roteiro. Evidência em aparelho ainda pendente. |
| Movimento | 7 | Entrada, hover e progresso isolados. Comparação com e sem redução pendente. |
| Distinção de template genérico | 8 | Composições variam entre imagem, manifesto, acordeão, galeria e encerramento. |
| Consistência e acabamento | 8 | Tokens e hierarquia compartilhados. A composição renderizada requer revisão. |
| Confiança comercial | 8 | Oferta explícita e exemplos rotulados. Não há testemunhos ou canais inventados. Falta retorno do proprietário. |

## Validação no Ubuntu

Use o servidor Next.js existente e a API ativa para percorrer sessão, edição e preview. Se a home está em container, execute `docker compose up -d --build --wait --no-deps marketing` a partir da raiz. Se ela está rodando com `npm run dev`, aguarde o reload do código. Não inicie outro servidor na mesma porta.

```bash
cd /home/joao/beatrice/apps/marketing
npm run audit:visual
# Aguarde a janela de criação de sessões da API antes da segunda rodada.
sleep 60
npm run audit:motion
```

O roteiro captura 1920, 1440, 1024, 768, 390 e 360 px. Confere tamanhos computados, cortes, overflow, foco, serviços, links dos estudos e executa o briefing em desktop, tablet e celular estreito. Em 360 px, também amplia o texto para 125%. Verifique zoom nativo separadamente. Compare as novas imagens com as capturas históricas, verificando contraste visual, primeira dobra e conforto de leitura. O bloqueio conhecido de Chromium e do socket local no sandbox não foi repetido nesta rodada.
