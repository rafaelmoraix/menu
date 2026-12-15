-- Institucional + Transparência: dados da associação editáveis pelo painel
-- e documentos (estatuto, atas, prestação de contas, relatórios, contratos...).

-- ───────────── Dados institucionais (chave → valor) ─────────────
create table public.settings (
  key text primary key check (key ~ '^[a-z_]{2,40}$'),
  value text not null default '' check (char_length(value) <= 20000),
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;

create policy "settings: público lê" on public.settings
  for select using (true);
create policy "settings: admin gerencia" on public.settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ───────────── Documentos ─────────────
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('institucional', 'transparencia')),
  category text not null check (char_length(category) between 2 and 60),
  title text not null check (char_length(title) between 2 and 200),
  description text not null default '' check (char_length(description) <= 1000),
  file_url text not null check (file_url ~ '^https?://'),
  reference_date date,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.documents (section, category, reference_date desc);
alter table public.documents enable row level security;

create policy "documentos: público lê publicados" on public.documents
  for select using (published or public.is_admin());
create policy "documentos: admin gerencia" on public.documents
  for all using (public.is_admin()) with check (public.is_admin());

-- PDFs ficam num bucket público próprio; só admin envia ou apaga.
insert into storage.buckets (id, name, public)
values ('documentos', 'documentos', true)
on conflict (id) do nothing;

create policy "documentos: público baixa" on storage.objects
  for select using (bucket_id = 'documentos');
create policy "documentos: admin envia" on storage.objects
  for insert with check (bucket_id = 'documentos' and public.is_admin());
create policy "documentos: admin apaga" on storage.objects
  for delete using (bucket_id = 'documentos' and public.is_admin());

-- Pedidos de acesso à informação chegam pelo formulário de contato,
-- com o assunto "Acesso à informação" (já coberto pela tabela contact_messages).
