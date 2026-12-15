# Andelivros — site institucional + portal de cursos

Next.js 16 + Supabase. Sem as variáveis do Supabase o site roda em **modo demonstração**
(qualquer e-mail/senha entra como administradora e nada é salvo).

## Rodar no computador
```bash
npm install
npm run dev        # http://localhost:3000
```

## Ligar o banco de dados (Supabase)
1. Crie um projeto grátis em supabase.com.
2. SQL Editor → cole todo o `supabase/instalar-tudo.sql` → **Run** (uma vez só).
3. Storage: os buckets `imagens` e `documentos` já são criados pelo SQL.
4. Authentication → URL Configuration: em *Site URL* coloque o endereço do site e
   adicione `https://SEU-SITE/auth/callback` e `https://SEU-SITE/auth/confirmar` em *Redirect URLs*.
5. Copie `.env.example` para `.env.local` e preencha (Project Settings → API).
6. **A primeira pessoa que se cadastrar no site vira administradora.** As outras viram alunos;
   a admin pode promover alguém em *Painel → Alunos*.

## Onde fica cada coisa
- `src/app/(site)` — páginas públicas (início, institucional, transparência, notícias, eventos, cursos, contato…)
- `src/app/portal` — área do aluno (cursos, progresso, certificados, perfil)
- `src/app/admin` — painel para a equipe publicar notícias, eventos, cursos, vídeos, documentos e ler mensagens
- `src/lib/site.ts` — menu, contatos e redes sociais
- `supabase/` — estrutura do banco e regras de segurança

## Publicar na Cloudflare (Workers — plano grátis)
```bash
npx wrangler login          # ou defina CLOUDFLARE_API_TOKEN e CLOUDFLARE_ACCOUNT_ID
npm run deploy              # gera a versão Cloudflare e publica
```
- As variáveis do Supabase entram no painel da Cloudflare → Workers → andelivros → Settings → Variables
  (ou em `.dev.vars` para testar localmente com `npm run preview`).
- Domínio próprio: Workers → andelivros → Settings → Domains & Routes → adicionar `andelivros.org.br`.
  **Ao mudar o DNS, copie os registros MX (e-mail) da Locaweb para não derrubar o e-mail.**
