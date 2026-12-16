# Andelivros: colocar o site novo no domínio andelivros.org.br (instruções para o Claude no navegador)

## Contexto
- Cliente: **Andelivros** (Associação do Nordeste das Distribuidoras e Editoras de Livros).
- **Site novo** (Next.js) já publicado na **Cloudflare Workers**: projeto/worker `andelivros`,
  endereço atual **https://andelivros.andelivros.workers.dev**. Atualiza sozinho a cada push no GitHub
  (repo `rafaelmoraix/menu`, branch `claude/friendly-pascal-beskbu`, pasta `andelivros-site`).
- Banco de dados: Supabase, projeto `andelivros` (região São Paulo), já instalado e ligado ao site.
- O domínio **andelivros.org.br** hoje usa DNS da **Locaweb** (ns1/ns2/ns3.locaweb.com.br).
  O site antigo fica na hospedagem Locaweb (IP 191.252.83.230), plano "Hospedagem I Linux".
- O domínio **já foi adicionado à Cloudflare (plano Free)**. A Cloudflare importou 21 registros,
  **mas marcou todos como "Proxied" (nuvem laranja). Isso precisa ser corrigido antes de trocar os nameservers.**

## REGRA Nº 1: NÃO DERRUBAR O E-MAIL
O e-mail recebe pelo **Google Workspace** e também tem serviços de e-mail da Locaweb (webmail/pop/imap/smtp).
Todos os registros abaixo têm que existir na Cloudflare **exatamente assim**, e todos com **"DNS only" (nuvem cinza)**:

| Tipo | Nome | Conteúdo | Prioridade | Proxy |
|---|---|---|---|---|
| MX | @ | aspmx.l.google.com | 1 | — |
| MX | @ | smtp.google.com | 1 | — |
| MX | @ | alt1.aspmx.l.google.com | 5 | — |
| MX | @ | alt2.aspmx.l.google.com | 5 | — |
| MX | @ | alt3.aspmx.l.google.com | 10 | — |
| MX | @ | alt4.aspmx.l.google.com | 10 | — |
| TXT | @ | `v=spf1 include:_spf.google.com ~all` | | — |
| TXT | @ | `globalsign-domain-verification=1A229C2B2A7CD163FDCFA07915AF5A9F` | | — |
| TXT | _dmarc | `v=DMARC1; p=none;` | | — |
| CNAME | pop | mail.ita.locamail.com.br | | **DNS only** |
| CNAME | mail | pop.andelivros.org.br | | **DNS only** |
| CNAME | smtp | pop.andelivros.org.br | | **DNS only** |
| CNAME | imap | pop.andelivros.org.br | | **DNS only** |
| CNAME | pop3 | pop.andelivros.org.br | | **DNS only** |
| CNAME | mobile | pop.andelivros.org.br | | **DNS only** |
| CNAME | pda | pop.andelivros.org.br | | **DNS only** |
| CNAME | webmail | webmail.ita.locamail.com.br | | **DNS only** |
| CNAME | autodiscover | autodiscover.email.locaweb.com.br | | **DNS only** |
| CNAME | painel | painel.locaweb.com.br | | **DNS only** |
| CNAME | ftp | andelivros.org.br → **trocar para um registro A `ftp` → 191.252.83.230, DNS only** (o FTP continua indo para a hospedagem antiga) |

Se a lista importada tiver algum outro registro que não esteja aqui, **mantenha e deixe em DNS only**. Não apague nada que seja de e-mail.

## Passos
1. **Cloudflare → andelivros.org.br → DNS → Records**: conferir a tabela acima linha por linha, adicionar o que faltar,
   e colocar **DNS only** em todos os CNAME (Edit → desligar "Proxy status" → Save). Trocar o `ftp` conforme indicado.
2. **Ligar o site novo ao domínio**: Workers & Pages → `andelivros` → Settings → **Domains & Routes** → **+ Add** → **Custom domain**:
   - `andelivros.org.br`
   - `www.andelivros.org.br`
   Se a Cloudflare reclamar de registro existente, **apague só** o A `@` (191.252.83.230) e o CNAME `www`,
   que são os do site antigo. Os de e-mail não são tocados.
3. Na Cloudflare, anotar os **2 nameservers** que ela indica (Overview do domínio, algo como `xxx.ns.cloudflare.com`).
4. **Trocar os nameservers** do domínio, de preferência de noite ou no fim de semana.
   Domínio `.org.br`: a troca é feita no **registro.br**, com o login do responsável pelo domínio.
   Se o domínio for gerenciado pela Locaweb, a troca é feita no **painel da Locaweb → Domínios → andelivros.org.br → Alterar servidores DNS**.
   Trocar `ns1/ns2/ns3.locaweb.com.br` pelos 2 nameservers da Cloudflare.
5. Esperar a Cloudflare mostrar o domínio como **"Active"** (de minutos a algumas horas).
   Testar: https://andelivros.org.br, https://www.andelivros.org.br, e mandar/receber um e-mail de teste.
6. Depois de ativo:
   - **Supabase** → Authentication → URL Configuration: Site URL = `https://andelivros.org.br`,
     Redirect URLs: adicionar `https://andelivros.org.br/**` e `https://www.andelivros.org.br/**` (manter o workers.dev também).
   - No código, em `andelivros-site/.env.production`, trocar `NEXT_PUBLIC_SITE_URL` para `https://andelivros.org.br` e dar push
     (isso pode ser feito pela sessão do Claude Code).

## Plano de volta (se algo der errado)
Recolocar os nameservers antigos: `ns1.locaweb.com.br`, `ns2.locaweb.com.br`, `ns3.locaweb.com.br`.
Tudo volta ao que era (site antigo + e-mail), porque nada foi apagado na Locaweb.

## Pendências depois do domínio
- Envio de e-mails do site (cadastro, "esqueci a senha"): configurar SMTP próprio no Supabase
  (Authentication → Emails → SMTP Settings), usando o e-mail da Andelivros (Google Workspace ou Locaweb).
- O botão "Entrar com Google" ainda não está configurado: configurar no Supabase ou esconder.
- Criar a primeira conta no site (`/cadastro`). **A primeira conta vira administradora.**
