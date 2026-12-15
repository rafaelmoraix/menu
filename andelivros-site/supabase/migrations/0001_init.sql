-- Andelivros: site institucional + portal de cursos
-- Rode este arquivo no SQL Editor do Supabase (ou via `supabase db push`).

create extension if not exists pgcrypto;

-- ───────────────────────────── Perfis ─────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  city text,
  role text not null default 'aluno' check (role in ('aluno', 'admin')),
  created_at timestamptz not null default now()
);

-- Cria o perfil automaticamente quando alguém se cadastra.
-- A PRIMEIRA conta criada no site vira administradora; as demais são alunos.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, city, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.raw_user_meta_data ->> 'city',
    case when exists (select 1 from public.profiles) then 'aluno' else 'admin' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ──────────────────────── Conteúdo do site ────────────────────────
create table public.news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  category text not null default 'Notícias',
  cover_url text,
  published boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  kind text not null default 'Evento',
  description text not null default '',
  location text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  cover_url text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  label text not null default '',
  youtube_id text not null,
  published boolean not null default true,
  published_at timestamptz not null default now()
);

-- ─────────────────────────── Cursos ───────────────────────────
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'Leitura',
  summary text not null default '',
  description text not null default '',
  cover_url text,
  instructor_name text not null default '',
  instructor_bio text not null default '',
  published boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null,
  position int not null default 0
);
create index on public.modules (course_id, position);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  title text not null,
  description text not null default '',
  youtube_id text,
  duration_min int not null default 0,
  position int not null default 0
);
create index on public.lessons (module_id, position);

create table public.lesson_materials (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  title text not null,
  url text not null,
  size_label text
);

-- ─────────────────────── Alunos e progresso ───────────────────────
create table public.enrollments (
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  certificate_code uuid not null default gen_random_uuid() unique,
  primary key (user_id, course_id)
);

create table public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- ─────────────────────────── Segurança (RLS) ───────────────────────────
alter table public.profiles enable row level security;
alter table public.news enable row level security;
alter table public.events enable row level security;
alter table public.videos enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_materials enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;

-- Perfis: cada um vê e edita o seu; admin vê todos.
create policy "perfil: ler o próprio" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "perfil: editar o próprio" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
-- O aluno só pode mudar nome e cidade, nunca o próprio papel (role).
revoke update on public.profiles from authenticated;
grant update (full_name, city) on public.profiles to authenticated;

-- Conteúdo publicado é público; admin gerencia tudo.
create policy "news: público lê publicadas" on public.news
  for select using (published or public.is_admin());
create policy "news: admin gerencia" on public.news
  for all using (public.is_admin()) with check (public.is_admin());

create policy "events: público lê publicados" on public.events
  for select using (published or public.is_admin());
create policy "events: admin gerencia" on public.events
  for all using (public.is_admin()) with check (public.is_admin());

create policy "videos: público lê publicados" on public.videos
  for select using (published or public.is_admin());
create policy "videos: admin gerencia" on public.videos
  for all using (public.is_admin()) with check (public.is_admin());

create policy "courses: público lê publicados" on public.courses
  for select using (published or public.is_admin());
create policy "courses: admin gerencia" on public.courses
  for all using (public.is_admin()) with check (public.is_admin());

create policy "modules: lê se o curso está publicado" on public.modules
  for select using (
    public.is_admin() or exists (
      select 1 from public.courses c where c.id = course_id and c.published
    )
  );
create policy "modules: admin gerencia" on public.modules
  for all using (public.is_admin()) with check (public.is_admin());

create policy "lessons: lê se o curso está publicado" on public.lessons
  for select using (
    public.is_admin() or exists (
      select 1 from public.modules m join public.courses c on c.id = m.course_id
      where m.id = module_id and c.published
    )
  );
create policy "lessons: admin gerencia" on public.lessons
  for all using (public.is_admin()) with check (public.is_admin());

create policy "materiais: só alunos logados" on public.lesson_materials
  for select to authenticated using (true);
create policy "materiais: admin gerencia" on public.lesson_materials
  for all using (public.is_admin()) with check (public.is_admin());

-- Matrículas e progresso: cada aluno só enxerga o que é dele.
create policy "matrícula: ler a própria" on public.enrollments
  for select using (user_id = auth.uid() or public.is_admin());
create policy "progresso: ler o próprio" on public.lesson_progress
  for select using (user_id = auth.uid() or public.is_admin());

-- Ninguém grava matrícula/progresso direto: só pela função set_lesson_done (abaixo),
-- que decide sozinha quando o curso foi concluído. Assim ninguém "se dá" um certificado.
revoke insert, update, delete on public.enrollments from anon, authenticated;
revoke insert, update, delete on public.lesson_progress from anon, authenticated;

create function public.set_lesson_done(p_lesson uuid, p_done boolean)
returns boolean
language plpgsql
security definer set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_course uuid;
  v_total int;
  v_done int;
begin
  if v_user is null then
    raise exception 'login necessário';
  end if;

  select m.course_id into v_course
  from public.lessons l join public.modules m on m.id = l.module_id
  join public.courses c on c.id = m.course_id
  where l.id = p_lesson and c.published;
  if v_course is null then
    raise exception 'aula não encontrada';
  end if;

  insert into public.enrollments (user_id, course_id)
  values (v_user, v_course)
  on conflict do nothing;

  if p_done then
    insert into public.lesson_progress (user_id, lesson_id)
    values (v_user, p_lesson)
    on conflict do nothing;
  else
    delete from public.lesson_progress where user_id = v_user and lesson_id = p_lesson;
  end if;

  select count(*) into v_total
  from public.lessons l join public.modules m on m.id = l.module_id
  where m.course_id = v_course;

  select count(*) into v_done
  from public.lesson_progress p
  join public.lessons l on l.id = p.lesson_id
  join public.modules m on m.id = l.module_id
  where p.user_id = v_user and m.course_id = v_course;

  update public.enrollments
  set completed_at = case
    when v_done >= v_total and v_total > 0 then coalesce(completed_at, now())
    else null
  end
  where user_id = v_user and course_id = v_course;

  return v_done >= v_total and v_total > 0;
end;
$$;

revoke execute on function public.set_lesson_done(uuid, boolean) from public, anon;
grant execute on function public.set_lesson_done(uuid, boolean) to authenticated;

-- Certificado público: qualquer pessoa pode validar pelo código.
create function public.verify_certificate(p_code uuid)
returns table (student text, course text, completed_at timestamptz, hours numeric)
language sql
stable
security definer set search_path = ''
as $$
  select p.full_name, c.title, e.completed_at,
    round(coalesce((
      select sum(l.duration_min) from public.lessons l
      join public.modules m on m.id = l.module_id where m.course_id = c.id
    ), 0) / 60.0, 1)
  from public.enrollments e
  join public.profiles p on p.id = e.user_id
  join public.courses c on c.id = e.course_id
  where e.certificate_code = p_code and e.completed_at is not null;
$$;

grant execute on function public.verify_certificate(uuid) to anon, authenticated;

-- Só um admin pode promover/rebaixar alguém (o aluno não consegue mudar o próprio papel).
create function public.set_user_role(p_user uuid, p_role text)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'apenas administradores';
  end if;
  if p_role not in ('aluno', 'admin') then
    raise exception 'papel inválido';
  end if;
  update public.profiles set role = p_role where id = p_user;
end;
$$;

revoke execute on function public.set_user_role(uuid, text) from public, anon;
grant execute on function public.set_user_role(uuid, text) to authenticated;

-- ─────────────────────────── Imagens ───────────────────────────
insert into storage.buckets (id, name, public)
values ('imagens', 'imagens', true)
on conflict (id) do nothing;

create policy "imagens: público vê" on storage.objects
  for select using (bucket_id = 'imagens');
create policy "imagens: admin envia" on storage.objects
  for insert with check (bucket_id = 'imagens' and public.is_admin());
create policy "imagens: admin apaga" on storage.objects
  for delete using (bucket_id = 'imagens' and public.is_admin());

-- ─────────────────────────── Contato ───────────────────────────
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200),
  phone text check (char_length(phone) <= 40),
  subject text not null default 'Contato' check (char_length(subject) <= 80),
  message text not null check (char_length(message) between 5 and 4000),
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;

create policy "contato: qualquer um envia" on public.contact_messages
  for insert to anon, authenticated with check (read = false);
create policy "contato: admin lê" on public.contact_messages
  for select using (public.is_admin());
create policy "contato: admin marca como lida" on public.contact_messages
  for update using (public.is_admin());
create policy "contato: admin apaga" on public.contact_messages
  for delete using (public.is_admin());
