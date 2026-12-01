# Auditoria do ambiente

- Ubuntu 26.04 LTS em WSL2, diretório `/home/joao/beatrice`.
- Git 2.53.0 disponível; `git status` informa que o diretório não é um repositório Git funcional. A entrada `.git` existe e foi preservada.
- Python padrão 3.14.4; executável Python 3.12 encontrado em `/home/joao/.local/bin/python3.12`. Nenhum `.venv` encontrado.
- Node v22.22.1, npm 9.2.0; Docker 29.1.3 e Compose 2.40.3 instalados.
- `docker info` falhou por permissão no socket. Verifique Docker Desktop aberto e integração WSL em Settings > Resources > WSL Integration, além das permissões do socket; não foram executadas alterações administrativas.
- Consulta de portas com `ss` e tentativa de socket foram bloqueadas pelo ambiente; disponibilidade das portas 3000, 5432, 6379 e 8000 não foi verificada.
- Plano mestre encontrado na raiz e copiado para `docs/`, preservando o original.

## Diagnóstico adicional

Em 21/11/2026, contexto Docker `default` aponta para `/var/run/docker.sock`; `docker info` retorna permissão negada. O socket aparece como `nobody:nogroup` e o usuário aparece em `nogroup`, portanto a saída não estabelece a causa exata: restrição do ambiente ou permissões efetivas precisam ser verificadas fora deste sandbox. Não foi possível verificar o daemon. Docker Desktop e integração WSL devem ser conferidos pelo usuário.
