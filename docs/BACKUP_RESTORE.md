# Backup e restauração do Core Engine

Use um ambiente privado para ensaiar este procedimento. API, worker, banco e arquivos precisam corresponder à mesma revisão lógica. Não restaure por cima de produção como primeiro teste.

- Em SQLite, drene os jobs e pare a API e o worker em janela autorizada. Faça cópia do banco e da pasta de artefatos do volume, incluindo arquivos WAL/SHM se existirem. Também é possível usar a API de backup do SQLite para o banco, desde que a criação e a exclusão de artefatos estejam suspensas.
- Em PostgreSQL, suspenda as escritas durante a captura de `pg_dump -Fc` e do conjunto de ZIPs correspondente. Um snapshot de disco por si só não garante consistência entre registros e arquivos. [Snapshots](https://cloud.google.com/compute/docs/disks/snapshots).
- Registre data, versão da imagem e hashes das cópias. Criptografe, restrinja acesso, monitore retenção e mantenha credenciais e arquivos de configuração privados em canal separado.
- Restaure primeiro em novo volume ou banco. Preserve UID/GID do serviço e permissões do diretório privado. Suba API e worker da mesma versão, confira `/ready`, consulte versão de teste e verifique manifesto SHA-256 do ZIP. Teste geração e cancelamento. Tickets antigos expiram e são invalidados no reinício.
- Aplique expiração e exclusões legítimas antes de usar dados restaurados. Se a restauração deixar arquivos sem registros, o mecanismo de coleta do worker os remove após a janela de segurança. Nunca reaproveite URLs expiradas.

Este runbook ainda precisa de ensaio no Docker com PostgreSQL real.
