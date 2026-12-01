> Registro histórico da marca descontinuada Lunarius Studio. A identidade vigente é Project Titanium.

# Lunarius Studio no WSL

Execute em um terminal WSL com acesso ao registro npm e permissão para escutar em loopback. Use Node.js 22.

```bash
cd /home/joao/beatrice/apps/marketing
npm ping --fetch-retries=0
npm install --no-audit --no-fund
npm run lint
npm run build
npm run typecheck
npm run dev -- --hostname 127.0.0.1
```

Em outro terminal, confirme a resposta e o conteúdo antes de abrir http://localhost:3000 no navegador.

```bash
curl -I http://127.0.0.1:3000/
curl --fail --max-time 20 http://127.0.0.1:3000/
```

Se a porta estiver ocupada, identifique o processo com `ss -ltnp 'sport = :3000'`. Para usar 3001 sem alterar o processo existente, execute `npm exec -- next dev --hostname 127.0.0.1 --port 3001`.

Na sessão restrita de 21/11/2026, a instalação com cache gravável em /tmp retornou EAI_AGAIN. Um servidor Node mínimo retornou EPERM ao abrir a porta 3000, inclusive com bind restrito a loopback. O Next.js não estava instalado e o comando de início falhou. O teste em terminal WSL fora da sessão restrita ainda está pendente.

Após confirmar HTTP, valide o fluxo de briefing com dados fictícios e revise teclado, movimento reduzido e as larguras de 375, 390, 768, 1024 e 1440 px. A aplicação atual mantém o briefing em memória e não envia dados.

## Recuperação de chunks

O desenvolvimento usa `.next-dev`. Build e servidor de produção usam `.next`. A configuração anterior compartilhava `.next` entre dev e build, o que permitia substituir chunks em uso. O chunk 819 existia no snapshot inspecionado. A concorrência histórica permanece sem confirmação. O hook configurado do Impeccable chama a rotina de revisão `impeccable hook`; não foi encontrada chamada explícita a build nos arquivos de configuração consultados.

No Ubuntu, antes da primeira inicialização com o novo isolamento ou ao recuperar uma saída inconsistente, confira os processos:

```bash
pgrep -a -x 'node|next-server'
ss -ltnp 'sport = :3000'
# Substitua PID pelo número que está verificando.
readlink /proc/PID/cwd
tr '\0' ' ' < /proc/PID/cmdline
```

Se precisar interromper uma instância confirmada, use Ctrl+C no terminal que a iniciou. Com a saída confirmada como inativa, mova somente o diretório afetado para um backup local. Exemplo para o dev:

```bash
cd /home/joao/beatrice/apps/marketing
if test -d .next-dev; then
  backup_dir=$(mktemp -d /tmp/lunarius-output.XXXXXX)
  mv .next-dev "$backup_dir/"
fi
npm run dev -- --hostname 127.0.0.1
```

Para a antiga saída compartilhada `.next`, mova-a somente depois de confirmar que nenhum build ou servidor a utiliza. Recompile com `npm run build` quando precisar validar produção.

Em outro terminal, confira a página e todos os CSS/JS referenciados:

```bash
python3 - <<'PY'
from html.parser import HTMLParser
from urllib.request import urlopen

base = "http://127.0.0.1:3000"
class Assets(HTMLParser):
    urls = set()
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        url = attrs.get("src") if tag == "script" else attrs.get("href") if tag == "link" else None
        if url and url.startswith("/_next/static/"):
            self.urls.add(url)

parser = Assets()
with urlopen(base, timeout=15) as page:
    parser.feed(page.read().decode())
for suffix, media_type in ((".css", "text/css"), (".js", "javascript")):
    urls = [url for url in parser.urls if url.split("?")[0].endswith(suffix)]
    assert urls, f"Sem referências a {suffix}"
    for url in sorted(urls):
        with urlopen(base + url, timeout=15) as response:
            assert response.status == 200
            assert media_type in response.headers.get_content_type()
            assert response.read(1)
            print(response.status, url)
PY
```

Com o Chrome aberto, acrescente temporariamente `.hero { outline: 3px solid magenta; }` ao final de `app/globals.css`. Confirme que a borda aparece sem recarregar e que o console e a aba Network não exibem erros de chunk ou respostas 404 nos assets. Recarregue, repita a verificação HTTP, desfaça apenas essa linha e confirme que a borda desaparece.
