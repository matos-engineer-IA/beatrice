# Decisões

- O documento mestre estava na raiz; foi copiado para o caminho solicitado sem alterar o original.
- Primeiro incremento: renderização local determinística em Python com dados fictícios, sem dependências ou chamadas externas. O gerador é provisório e deve ser integrado ao template Next.js na próxima etapa.
- CTA de WhatsApp permanece desativado enquanto não houver contato autorizado, evitando enviar mensagens a um número fictício ou real.

- Na primeira versão, a marca descontinuada Lunarius ficava em `apps/marketing`, sem modificar o gerador ou os diretórios administrativos. Next.js e React (MIT), TypeScript (Apache-2.0), Tailwind e PostCSS (MIT) foram declarados; o bundle não pôde ser medido porque a instalação não concluiu. Controles HTML e animação CSS própria evitam bibliotecas adicionais e cópia de componentes com licenças não verificadas.
- O briefing é local e explicitamente demonstrativo; não há envio nem persistência. As composições do portfólio são arte CSS conceitual, sem alegar clientes ou resultados.
- Fontes de sistema Georgia e Arial evitam download externo. Seções em uma página são o primeiro incremento; rotas detalhadas, contato operacional e integração são pendentes.


## Project Titanium

- O serviço Docker `marketing`, origens locais permitidas, portas, volumes e URLs do Beatrice mantêm seus identificadores. A mudança de nome atinge apenas a superfície pública e o nome de pacote, sem mudanças nas dependências.
- Marca e SEO vêm de `apps/marketing/lib/brand.ts`. A origem pública requer HTTPS e configuração explícita. O endereço comercial é opcional e não há perfis sociais cadastrados.
- Titanium Monolith define a assinatura visual. Industrial Engineering orienta a grade, o índice de capacidades e a interface do briefing. Obsidian Future foi descartado como eixo por depender de abstrações que pouco explicam a oferta.
- Memória da marca anterior em `docs/history/lunarius/` e `sites/lunarius/`. Os estudos navegáveis preservam identidade própria e são apresentados como pesquisa conceitual.
- Inventário inicial por conteúdo com ripgrep encontrou 83 ocorrências em 20 arquivos, excluindo dependências, builds e saídas de auditoria. O único identificador de execução com grafia antiga é `LUNARIUS_URL`, fallback de compatibilidade do script de auditoria. O nome recomendado é `TITANIUM_AUDIT_URL`.


## Core Engine

- A primeira fila persistente é SQL, com worker separado. PostgreSQL é o alvo da produção e SQLite de arquivo é o ambiente local verificado. Redis fica disponível no perfil existente para necessidades futuras.
- O envelope SiteSpec 3.0 preserva o SiteSpec 1.0/2.0 da home. Versões guardam duas páginas estáticas, e o ZIP também é o artefato servido pela prévia. O esquema inicial recebe migração SQL transacional e aditiva.
- Projetos demonstrativos usam credenciais separadas das sessões e expiram em 24 horas. Renderização usa somente código local e arquivos aprovados. A opção de Gemini recebe apenas enums e mantém geração determinística no fallback. OpenAI continua em módulos legados e a Arquitetura B permanece planejada.
