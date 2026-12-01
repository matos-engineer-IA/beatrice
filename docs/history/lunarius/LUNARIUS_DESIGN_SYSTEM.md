> Registro histórico da marca descontinuada Lunarius Studio. A identidade vigente é Project Titanium.

# Lunarius Studio — sistema de design

Direção inicial para o site comercial, sujeita à confirmação dos ativos e do posicionamento da marca. A Beatrice mantém sua própria interface operacional e seus requisitos de segurança. Fonte de produto: [plano mestre](../../Beatrice_Plano_Mestre_Trilha_e_Documentacao.md); estado atual: [progresso](../../PROGRESS.md).

## Identidade e direção de arte

Minimalismo premium com linguagem editorial e atmosfera cinematográfica: contraste entre luz quente e sombra, composição precisa, áreas de respiro e ritmo deliberado. A marca e a mensagem têm prioridade sobre efeitos. Imagens futuras devem ser próprias ou licenciadas, com proveniência registrada; não simular trabalhos de clientes.

## Tipografia e paleta

Títulos em serifada de caráter editorial; texto e controles em sans-serif legível, com fontes locais de sistema como solução inicial. Escala fluida com `clamp`, entrelinha confortável e títulos equilibrados. Conforme a [especificação de marca](ORIGINAL_DESIGN_SPEC.md), a paleta usa Obsidian `#101217`, Slate `#252A34`, Lunar `#A4ADC2`, Champagne `#D5C4A1` e Ivory `#F0EEE8`. Texto comum deve atingir contraste de 4,5:1; texto grande, 3:1. Não depender de cor para transmitir estado.

## Movimento e transições

Movimento explica entrada e resposta, sem atrasar conteúdo. Entrada única e discreta, conteúdo visível por padrão, até 600 ms; interações entre 150 e 250 ms, com curva de desaceleração. Preferir `transform` e `opacity`; não animar layout nem iniciar loops decorativos. Respeitar `prefers-reduced-motion`, inclusive removendo deslocamentos. Revisar novas animações em contexto e em dispositivos reais.

## Componentes e interações

Cabeçalho simples, marca textual e navegação somente quando os destinos existirem. Links e botões descrevem a ação, têm alvo confortável, foco de teclado visível e estados de hover e ativo. Conteúdo sem suporte factual não vira prova, preço ou depoimento. Nenhum formulário ou canal comercial é ativado sem definição e autorização.

## Responsividade e acessibilidade

HTML semântico, um título principal, idioma declarado, ordem de leitura coerente, zoom e teclado funcionais. Layout fluido desde 320 px, sem rolagem horizontal; margens e tamanho do título se adaptam à largura. Imagens informativas futuras exigem texto alternativo apropriado. Validar contraste, foco e movimento reduzido nos estados reais.

## Performance

Primeira seção sem dependências, fontes remotas, rastreadores ou JavaScript. Priorizar HTML e CSS pequenos; otimizar e dimensionar imagens futuras, carregando antecipadamente apenas o que for essencial. Medir em dispositivos e redes reais antes de acrescentar bibliotecas ou efeitos.

## Consistência visual

Reutilizar tokens de cor, espaçamento, tipo e tempo; alinhar conteúdo às mesmas bordas e preservar hierarquia entre seções. A intenção cinematográfica não deve prejudicar leitura, acessibilidade ou desempenho. Conflitos entre regras de estilo cedem à veracidade, acessibilidade, desempenho e ao pedido explícito do usuário.

## Limites e próximos insumos

O público previsto são pequenos e médios negócios brasileiros. Confirmar escopo dos serviços, contatos, logotipo, fontes licenciadas e portfólio antes de preencher o restante do site. A primeira seção é uma prévia local não indexável, sem afiliação implícita com terceiros.

## Sistema ativo · 2.0

Obsidian `#08090B`, Carbon `#101216`, Graphite `#1C2026`, Slate `#303C4A`, Silver `#A7AFBA`, Marble `#ECEEF0` e Crimson `#84434D` orientam a home. A paleta anterior é referência histórica. O contraste do texto sobre Marble usa grafite. Ações em fundos escuros usam Marble, com foco destacado por um tom de Crimson mais claro.

A escala editorial usa serifas de sistema para display e sans de sistema para texto e componentes. Títulos secundários variam por função. A escala de apoio mantém navegação, formulários e legendas legíveis. O ritmo vertical é fluido por seção. Nenhum painel do briefing depende de uma altura mínima fixa.

A composição usa hero dividido, manifesto em tom claro, acordeão de serviços, galeria assimétrica com HTML de demonstração e CTA final lateral. Movimento CSS pontual respeita a preferência de redução. Consulte [auditoria e evidências](LUNARIUS_REDESIGN_V2.md).
