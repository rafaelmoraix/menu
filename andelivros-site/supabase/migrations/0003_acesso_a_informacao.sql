-- Acesso à Informação (e-SIC): registro dos pedidos, protocolo sequencial e anexos.
-- Rode no SQL Editor do Supabase (uma vez).

create table public.lai_counters (
  year int primary key,
  last int not null default 0
);
alter table public.lai_counters enable row level security; -- ninguém lê ou escreve direto

create table public.lai_requests (
  id uuid primary key default gen_random_uuid(),
  protocol text not null unique,
  requester_type text not null check (requester_type in ('pf', 'pj')),
  name text not null check (char_length(name) between 3 and 160),
  cpf text check (cpf ~ '^\d{11}$'),
  cnpj text check (cnpj ~ '^[0-9A-Z]{12}\d{2}$'),
  representative text check (char_length(representative) <= 160),
  email text not null check (char_length(email) between 5 and 200),
  phone text check (char_length(phone) <= 40),
  response_channel text not null check (response_channel in ('email', 'sede', 'correio')),
  postal_address text check (char_length(postal_address) <= 400),
  description text not null check (char_length(description) between 10 and 8000),
  attachment_path text check (char_length(attachment_path) <= 300),
  privacy_ack boolean not null check (privacy_ack),
  ip_hash text,
  received_on date not null,
  deadline date not null,
  status text not null default 'recebido'
    check (status in ('recebido', 'em_analise', 'prorrogado', 'respondido', 'em_recurso', 'encerrado')),
  created_at timestamptz not null default now(),
  check ((requester_type = 'pf' and cpf is not null) or (requester_type = 'pj' and cnpj is not null and representative is not null)),
  check (response_channel <> 'correio' or postal_address is not null)
);
create index on public.lai_requests (created_at desc);
create index on public.lai_requests (email, created_at desc);
create index on public.lai_requests (ip_hash, created_at desc);
alter table public.lai_requests enable row level security;

-- Pedidos ficam fora da área pública: só administradores leem e atualizam.
create policy "lai: admin lê" on public.lai_requests for select using (public.is_admin());
create policy "lai: admin atualiza" on public.lai_requests for update using (public.is_admin());
revoke insert, delete on public.lai_requests from anon, authenticated;

-- Registro do pedido: gera o protocolo (LAI-AAAA-0001), limita envios repetidos e devolve protocolo e prazo.
create function public.create_lai_request(
  p_requester_type text, p_name text, p_cpf text, p_cnpj text, p_representative text,
  p_email text, p_phone text, p_response_channel text, p_postal_address text,
  p_description text, p_attachment_path text, p_privacy_ack boolean, p_ip_hash text,
  p_received_on date, p_deadline date
)
returns table (protocol text, deadline date)
language plpgsql
security definer set search_path = ''
as $$
declare
  v_year int := extract(year from p_received_on);
  v_seq int;
  v_protocol text;
begin
  -- Datas coerentes com o dia de hoje (fuso do Recife) e com o prazo de 20 dias corridos (+ dias sem expediente).
  if p_received_on <> (now() at time zone 'America/Recife')::date then
    raise exception 'data inválida';
  end if;
  if p_deadline < p_received_on + 20 or p_deadline > p_received_on + 30 then
    raise exception 'prazo inválido';
  end if;
  -- Limites contra envios em massa.
  if (select count(*) from public.lai_requests r where r.email = lower(p_email) and r.created_at > now() - interval '1 hour') >= 3 then
    raise exception 'limite de pedidos por e-mail atingido';
  end if;
  if p_ip_hash is not null and (select count(*) from public.lai_requests r where r.ip_hash = p_ip_hash and r.created_at > now() - interval '1 day') >= 10 then
    raise exception 'limite de pedidos atingido';
  end if;

  insert into public.lai_counters as c (year, last) values (v_year, 1)
  on conflict (year) do update set last = c.last + 1
  returning c.last into v_seq;
  v_protocol := 'LAI-' || v_year || '-' || lpad(v_seq::text, 4, '0');

  insert into public.lai_requests (
    protocol, requester_type, name, cpf, cnpj, representative, email, phone, response_channel,
    postal_address, description, attachment_path, privacy_ack, ip_hash, received_on, deadline
  ) values (
    v_protocol, p_requester_type, p_name, nullif(p_cpf, ''), nullif(p_cnpj, ''), nullif(p_representative, ''),
    lower(p_email), nullif(p_phone, ''), p_response_channel, nullif(p_postal_address, ''),
    p_description, nullif(p_attachment_path, ''), p_privacy_ack, p_ip_hash, p_received_on, p_deadline
  );
  return query select v_protocol, p_deadline;
end;
$$;

revoke execute on function public.create_lai_request from public;
grant execute on function public.create_lai_request to anon, authenticated;

-- Anexos: bucket privado (até 10 MB; PDF, JPG ou PNG). Qualquer um envia; só administradores leem.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lai-anexos', 'lai-anexos', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "lai-anexos: qualquer um envia" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'lai-anexos');
create policy "lai-anexos: admin lê" on storage.objects
  for select using (bucket_id = 'lai-anexos' and public.is_admin());
create policy "lai-anexos: admin apaga" on storage.objects
  for delete using (bucket_id = 'lai-anexos' and public.is_admin());
