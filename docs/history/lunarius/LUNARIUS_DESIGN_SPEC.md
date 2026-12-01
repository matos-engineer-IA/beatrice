> Registro histórico da marca descontinuada Lunarius Studio. A identidade vigente é Project Titanium.

# Lunarius Studio — Especificação de Design e Experiência v1.0

**Produto:** website comercial da Lunarius Studio, com a Beatrice como assistente interativa.
**Idioma:** português brasileiro. **Público:** pequenos e médios negócios do Brasil.
**Direção:** minimalismo premium + expressão editorial + motion design cinematográfico.
**Estado:** documento de orientação; não presume implementação realizada.

## 1. Distinção das marcas

- **Lunarius Studio:** marca comercial, portfólio, apresentação de serviços, atendimento, propostas e agendamento.
- **Beatrice:** plataforma interna de prospecção, geração de demonstrações e propostas; também pode aparecer como assistente no site.
- O portal comercial não substitui o painel administrativo do Beatrice. Criar uma aplicação ou rota claramente isolada após inspeção do monorepositório existente.

## 2. Objetivo de produto

O visitante deve entender em menos de um minuto o que a Lunarius faz e poder: (1) navegar por trabalhos demonstrativos ou reais, distinguidos com clareza; (2) conversar com a Beatrice; (3) responder a um briefing de projeto; (4) solicitar protótipo; (5) receber proposta indicativa; e (6) agendar uma chamada opcional ou continuar assincronamente por e-mail.

**Conversão primária:** iniciar um briefing com a Beatrice. **Conversões secundárias:** solicitar orçamento, explorar portfólio, entrar em contato, agendar conversa.

## 3. Sistema visual

### Cores

| Token | Hex | Uso |
|---|---|---|
| Obsidian | `#101217` | Fundo principal |
| Slate | `#252A34` | Superfícies e camadas |
| Lunar | `#A4ADC2` | Detalhes frios, divisórias e foco |
| Champagne | `#D5C4A1` | Pequenos acentos e CTAs especiais |
| Ivory | `#F0EEE8` | Tipografia principal |

Verificar contraste real em estados de foco, texto, botões e pequenas legendas. A cor Champagne é de acento, não de decoração em massa.

### Tipografia

Contraste entre fonte editorial para títulos e sans legível para interface. Pesquisar e testar alternativas licenciadas e compatíveis com Next.js, em vez de usar automaticamente Inter com degradê roxo. Adotar uma escala consistente, títulos com boa quebra de linha e espaço negativo generoso.

### Composição

Grid assimétrico controlado, bordas discretas, fotografia ou mídia com direitos verificados, fundos sofisticados e superfícies legíveis. Evitar paredes de cards, botões excessivamente arredondados, excesso de glassmorphism, neon aleatório e animações em todo componente.

## 4. Momentos de assinatura visual

1. **Hero editorial:** headline com composição forte, uma peça visual original e entrada coreografada de poucos elementos. CTA principal: `Criar meu projeto com Beatrice`.
2. **Portfólio narrativo:** projetos reais ou conceitos **claramente rotulados**; transições de mídia, máscaras e rolagem progressiva, com fallback simples.
3. **Conversa com Beatrice:** painel visual premium com etapas do briefing e feedback de progresso. Se a API não estiver integrada, indicar `Prévia de interface / modo demonstração` em vez de simular IA real.
4. **Protótipo:** exibir visualização segura e isolada somente quando há protótipo real; enquanto indisponível, disponibilizar solicitação de briefing.
5. **Fechamento editorial:** mensagem curta, CTA decisivo e contato alternativo por e-mail.

A regra é **2–3 sequências visuais realmente marcantes por página**, não dezenas de animações desconexas.

## 5. Arquitetura de informação

- `/` — Hero, manifesto curto, serviços, projetos, como funciona, Beatrice, CTA, rodapé.
- `/projetos` — galeria de estudos de caso reais e conceitos identificados.
- `/projetos/[slug]` — página de projeto com contexto, objetivo, solução e visual.
- `/servicos` — sites, branding, automação e IA, descrevendo o que é entregue.
- `/beatrice` — briefing interativo (pode ser embutido na home com entrada própria).
- `/contato` — formulário simples, email e alternativa de agendamento, se configurada.
- `/privacidade` e `/termos` — textos sujeitos a revisão adequada antes da publicação.

### Fluxo Beatrice

1. Consentimento e apresentação transparente do assistente.
2. Categoria do negócio; nome comercial; objetivo; referências visuais; funcionalidades desejadas; contato.
3. Validação de campos e armazenamento com controle de privacidade.
4. Resumo editável do briefing.
5. Solicitação de protótipo real, quando backend estiver pronto; nunca afirmar que foi gerado sem executar.
6. Exibição de proposta preliminar (com preço apenas se houver configuração comercial válida).
7. Agendamento opcional por link real; caso contrário, pedir retorno assíncrono.

## 6. Stack inicial sugerida

- Next.js + TypeScript + Tailwind.
- shadcn/ui para controles e componentes acessíveis.
- Motion Primitives para microinterações e transições; Motion como base quando necessário.
- React Bits para um efeito de assinatura selecionado e compatível com performance.
- Magic UI somente em partes justificadas.
- Impeccable, Taste Skill, Emil Kowalski e UI/UX Pro Max como agentes de orientação e auditoria.
- Reutilizar API FastAPI existente mediante inspeção; implementar mock explícito em desenvolvimento quando não há backend.

Não instalar cinco bibliotecas completas. Copiar ou adicionar componentes individualmente, respeitando licenças e avisos de atribuição. **React Bits informa MIT + Commons Clause**, com condições específicas para redistribuição/comercialização da biblioteca.

## 7. Repositórios de origem

### Skills principais

1. https://github.com/pbakaus/impeccable
2. https://github.com/emilkowalski/skills
3. https://github.com/Leonxlnx/taste-skill

### Cinco recursos adicionais

1. https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
2. https://github.com/DavidHDev/react-bits
3. https://github.com/ibelick/motion-primitives
4. https://github.com/magicuidesign/magicui
5. https://github.com/shadcn-ui/ui

## 8. Requisitos não negociáveis

- Responsividade testada em 375, 768, 1024 e 1440 px.
- Suporte a `prefers-reduced-motion`, navegação por teclado e foco visível.
- Alt text pertinente e hierarquia semântica de headings.
- Evitar layout shift; carregar mídia sob demanda; otimizar imagens e fontes.
- Não inventar clientes, depoimentos, métricas ou projetos realizados.
- Separar amostras conceituais do portfólio de clientes reais.
- Não exibir links fictícios como ações funcionando.
- Não expor chaves de API no navegador; proteger endpoints, limitar uso do chat.
- Verificar licença de cada dependência ou componente antes de integrar.
- Sem automação de prospecção/mensagens nessa etapa.
- Sem contratação de APIs, domínios ou hospedagem sem autorização.

## 9. Critérios de aceite do primeiro incremento

- O site roda localmente e o painel Beatrice anterior continua íntegro.
- Home original, responsiva, com hero forte e pelo menos uma animação de assinatura.
- Navegação funcional para portfólio, serviços e Beatrice.
- Briefing utilizável com validação e estado local ou mock rotulado, sem fingir IA real.
- Conteúdo em português do Brasil e CTAs honestos.
- `npm run lint` / build / typecheck ou equivalentes executados e registrados.
- Teste visual real em desktop e mobile quando navegador estiver disponível.
- Auditoria de animações, acessibilidade e desempenho, com limitações documentadas.

## 10. Critérios para futuras fases

**Fase A:** site institucional e experiência Beatrice em modo demonstrativo. **Fase B:** conexão com backend do briefing e armazenamento consentido. **Fase C:** geração real de protótipos e propostas. **Fase D:** agendamento, CRM e funil comercial. **Fase E:** publicação em produção, métricas e conversão.

Não confundir uma demonstração convincente com funcionalidades já operacionais.
