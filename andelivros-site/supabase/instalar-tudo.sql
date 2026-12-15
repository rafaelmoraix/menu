-- ARQUIVO ÚNICO: cole tudo no SQL Editor do Supabase e clique em Run (só uma vez).
-- É a junção de migrations/0001, migrations/0002 e seed.sql.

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

-- Conteúdo inicial (as mesmas notícias, eventos e cursos da demonstração).
-- Gerado por scripts/gerar-seed.ts. Pode rodar mais de uma vez: ignora o que já existe.

insert into public.news (slug, title, excerpt, body, category, cover_url, published, published_at) values ('carnaval-reverencia-literatura-brasileira', 'O que acontece quando o maior espetáculo do mundo reverencia a literatura brasileira?', 'Carnaval do Rio 2027 terá como tema a riqueza literária do nosso país', 'Carnaval do Rio 2027 terá como tema a riqueza literária do nosso país

As escolas de samba do Rio de Janeiro já escolheram os enredos para o Carnaval 2027, e a literatura estará presente em diferentes desfiles da Sapucaí. Obras, personagens e ideias de livros serão levados para a avenida em forma de sambas, fantasias e alegorias.

A Unidos da Tijuca vai contar a história de A cabeça do santo, da escritora cearense Socorro Acioli. Já a Unidos de Vila Isabel terá como inspiração Torto arado, romance de Itamar Vieira Jr. A Beija-Flor de Nilópolis vai homenagear a escritora e pajé marajoara Zeneida Lima, enquanto a União de Maricá, estreante no Grupo Especial, apresentará a trajetória e as ideias de Darcy Ribeiro.

Unidos da Tijuca leva A cabeça do santo para a Sapucaí

Depois de homenagear Carolina Maria de Jesus no Carnaval 2026, a Unidos da Tijuca volta a buscar inspiração na literatura. O enredo de 2027 será baseado em A cabeça do santo, romance de Socorro Acioli publicado em 2014.

A história acompanha Samuel, que chega à cidade de Candeia, no Ceará, para cumprir uma promessa feita pela mãe. Sem lugar para ficar, ele se abriga dentro da cabeça abandonada de uma grande estátua de Santo Antônio. No local, descobre que consegue ouvir as orações de mulheres que pedem ajuda ao santo para encontrar um amor.

A ideia do livro surgiu de uma situação real: uma enorme estátua de Santo Antônio, em Caridade, no sertão cearense, que permanece sem a cabeça ligada ao restante do monumento.

Vila Isabel transforma Torto arado em desfile

A Unidos de Vila Isabel vai levar para a avenida o universo de Torto arado, livro de Itamar Vieira Jr. lançado em 2019.

O romance conta a história das irmãs Bibiana e Belonísia, filhas de trabalhadores de uma fazenda no sertão da Bahia. A obra aborda temas como desigualdade, trabalho, terra, ancestralidade e a cultura do Jarê, religião de matriz africana tradicional da região.

O desfile terá como um dos principais temas a luta quilombola e a presença do Jarê, que será apresentado como elemento central do enredo.

Sucesso de vendas, Torto arado já ultrapassou 1 milhão de exemplares vendidos e recebeu importantes prêmios literários, como LeYa, Jabuti e Oceanos.

Beija-Flor retoma história de Zeneida Lima

A Beija-Flor de Nilópolis vai apresentar o enredo Zeneida: O sopro do pó de louro, dedicado à escritora, poeta, pajé e ambientalista marajoara Zeneida Lima, de 92 anos.

A homenagem marca o reencontro da escola com a autora quase 30 anos depois. Em 1998, a Beija-Flor foi campeã do Carnaval com um desfile inspirado no livro O mundo místico dos Caruanas da Ilha do Marajó, de Zeneida.

Desta vez, além dos saberes e tradições do Marajó, o desfile também vai contar a trajetória da escritora e seu trabalho na preservação da cultura e do meio ambiente da região.

União de Maricá homenageia Darcy Ribeiro

Estreante no Grupo Especial, a União de Maricá abrirá os desfiles de 2027 com Utopia Brasil: Darcy Ribeiro, homenagem ao antropólogo, educador, escritor e indigenista Darcy Ribeiro (1922-1997).

Darcy foi um dos responsáveis pela criação do Sambódromo do Rio, inaugurado em 1984 e que leva oficialmente seu nome. Agora, sua trajetória será transformada em enredo no mesmo espaço que ajudou a criar.

A relação com Maricá também faz parte da história. Foi no município que Darcy concluiu O povo brasileiro: a formação e o sentido do Brasil, obra publicada em 1995 e dedicada à formação histórica e cultural do país.

O desfile vai apresentar diferentes momentos da vida e do pensamento de Darcy Ribeiro, destacando sua defesa de um Brasil mais justo, democrático e consciente de sua identidade.

A União de Maricá será a primeira escola a desfilar no domingo, 7 de fevereiro, levando para a Sapucaí a história de um dos nomes mais importantes da cultura e do pensamento brasileiro.

Enquanto o desfile não chega, a gente aproveita para descobrir ou revisitar essas obras.', 'Cultura', '/img/noticia-carnaval.webp', true, '2026-08-20T12:00:00Z') on conflict (slug) do nothing;
insert into public.news (slug, title, excerpt, body, category, cover_url, published, published_at) values ('livro-vitrine-e-intimidade-japao', 'O livro como vitrine e o livro como intimidade: o que o Japão nos ensina sobre o ato de ler', 'No ecossistema cultural contemporâneo, o livro há muito tempo deixou de ser apenas um suporte para histórias: tornou-se um símbolo de identidade estética e social. Nas redes sociais e nas passarelas, o movimento conhecido…', 'No ecossistema cultural contemporâneo, o livro há muito tempo deixou de ser apenas um suporte para histórias: tornou-se um símbolo de identidade estética e social. Nas redes sociais e nas passarelas, o movimento conhecido como bookcore transformou a literatura em um acessório de moda. De capas icônicas estampando bolsas de grifes internacionais a prateleiras impecavelmente organizadas para servir de fundo em vídeos, a leitura ganhou um apelo performático, em que ver e ser visto lendo muitas vezes se sobrepõe ao próprio conteúdo da página.

No entanto, do outro lado do globo, existe uma tradição centenária que caminha na direção oposta: o Bukku Kabā (ブックカバー), o hábito japonês de esconder a capa dos livros.

Quem compra um livro ou mangá no Japão costuma ser questionado no caixa sobre o desejo de receber o Bukku Kabā. Sem custo adicional, o atendente dobra com precisão cirúrgica uma folha de papel, seja papel craft liso ou impresso com a identidade visual da livraria, ajustando ela perfeitamente às dimensões da obra.

Essa prática não é recente. Ela remonta à Era Taishō (1912–1926), momento em que as livrarias japonesas começaram a embrulhar os exemplares para destacar sua marca. Com o tempo, contudo, o propósito funcional e social da capa de papel superou o simples marketing comercial.

A principal razão para a longevidade do Bukku Kabā é a preservação da privacidade. No Japão, o transporte público é um dos espaços mais comuns para a leitura diária. Com a capa coberta, o leitor fica livre para ler o que desejar: de ensaios filosóficos densos a romances populares ou mangás, sem receio de olhares curiosos ou julgamentos alheios.

O Bukku Kabā nos convida a refletir sobre a essência da leitura em um mundo cada vez mais voltado para a exposição digital. Proteger a capa de um livro é, em última análise, proteger o espaço de silêncio e reflexão que a literatura proporciona. Em uma época em que quase tudo é exposto, resgatar a intimidade da leitura pode ser um dos atos mais revolucionários do leitor moderno.', 'Cultura', '/img/noticia-japao.webp', true, '2026-08-19T12:00:00Z') on conflict (slug) do nothing;
insert into public.news (slug, title, excerpt, body, category, cover_url, published, published_at) values ('habito-da-leitura-e-as-ias', 'Criar o hábito da leitura e adquirir novos exemplares pode ajudar a salvar os livros da destruição em massa pelas IA’s', 'Uma declaração que parece saída de uma distopia ganhou destaque em meio às discussões sobre inteligência artificial. Documentos relacionados ao chamado Projeto Panamá indicariam que a Anthropic, empresa responsável pelo…', 'Uma declaração que parece saída de uma distopia ganhou destaque em meio às discussões sobre inteligência artificial. Documentos relacionados ao chamado Projeto Panamá indicariam que a Anthropic, empresa responsável pelo Claude, teria trabalhado na digitalização de livros em larga escala para treinar seus sistemas de IA.

Foto: Filipe Caio/Cortesia

Segundo as informações divulgadas, a empresa comprou milhões de livros, incluindo exemplares raros e antigos. O volume das aquisições chamou a atenção de livreiros, e os exemplares teriam sido escaneados antes de serem destruídos. A Anthropic também já enfrentou um processo judicial nos Estados Unidos relacionado ao uso de milhões de livros obtidos de sites piratas para o treinamento do Claude.

O caso levanta um debate sobre quem controla e utiliza o conhecimento na era da inteligência artificial. A comparação com Fahrenheit 451, de Ray Bradbury, surge justamente pela ideia de uma sociedade que permite a destruição dos livros até perceber, tarde demais, o que está acontecendo.

A sua curiosidade pode salvar os livros de um futuro cruel.', 'Leitura', '/img/noticia-ia.webp', true, '2026-08-14T12:00:00Z') on conflict (slug) do nothing;
insert into public.news (slug, title, excerpt, body, category, cover_url, published, published_at) values ('seu-francisco-estuda-aos-80-anos', 'Conheça a história de Seu Francisco, que atravessa o Recife quase todos os dias para estudar aos 80 anos', 'Em um mundo acelerado, onde muitas vezes a rotina da aposentadoria é associada ao descanso passivo, histórias como a de Seu Francisco, um idoso de 80 anos morador do Recife, emergem como um lembrete poderoso sobre o…', 'Em um mundo acelerado, onde muitas vezes a rotina da aposentadoria é associada ao descanso passivo, histórias como a de Seu Francisco, um idoso de 80 anos morador do Recife, emergem como um lembrete poderoso sobre o verdadeiro sentido da vida humana: a busca contínua pelo saber.

Semanalmente, Seu Francisco atravessa a capital pernambucana rumo à Biblioteca Pública do Estado, localizada perto do Parque Treze de Maio. Com cadernos, livros sobre a mesa e um olhar atento, ele dedica horas do seu dia à leitura e ao estudo. Quando questionado sobre o motivo de tamanha dedicação, sua resposta é simples e profunda: ele vai em busca de “aprender mais”.

Foto: Divulgação/Biblioteca Pública do Estado de Pernambuco

“A vontade de adquirir conhecimento e transmitir para as pessoas é o que me motiva a estar aqui”, diz Seu Francisco.

O Conceito de Lifelong Learning na PráticaA atitude de Seu Francisco sintetiza perfeitamente o conceito contemporâneo de lifelong learning (aprendizado ao longo de toda a vida). A educação não deve ser encarada como uma etapa com prazo de validade, restrita à infância, juventude ou vida acadêmica, mas sim como um processo permanente de desenvolvimento pessoal. Atravesar a cidade aos 80 anos para estudar demonstra que a curiosidade intelectual não envelhece. A mente humana mantém sua capacidade de plasticidade e aprendizado em qualquer fase da vida, desde que estimulada com propósito e paixão.

O Valor dos Espaços Públicos de LeituraA história também lança luz sobre a relevância das bibliotecas públicas como territórios vivos de inclusão e cidadania. Mais do que depósitos de livros, esses locais são refúgios de acolhimento, convivência e transformação social, garantindo acesso democrático à informação para pessoas de todas as idades e origens.

Essa trajetória diária de Seu Francisco pelas ruas do Recife nos ensina que a idade é apenas um número diante da vontade de crescer. Sua “sede de conhecimento” é uma lição sobre disposição, humildade e amor pela vida, mostrando que enquanto houver curiosidade, haverá caminho a ser percorrido.

Texto feito em inspiração ao caso mostrado pela TV Globo Pernambuco, no programa Bom Dia PE.

Assessoria de Imprensa da Associação do Nordeste de Editoras e Distribuidoras de Livros – Andelivrosimprensa@andelivros.org.br', 'Notícias', '/img/noticia-francisco.webp', true, '2026-08-07T12:00:00Z') on conflict (slug) do nothing;
insert into public.news (slug, title, excerpt, body, category, cover_url, published, published_at) values ('figurinhas-e-livrarias', 'O fenômeno das figurinhas pode inspirar uma nova era para as livrarias?', 'Em um mundo cada vez mais conectado às telas, poucos fenômenos recentes conseguiram reunir tantas pessoas em torno de uma experiência presencial quanto os álbuns de figurinhas da Copa do Mundo. Crianças, adolescentes, pais,…', 'Em um mundo cada vez mais conectado às telas, poucos fenômenos recentes conseguiram reunir tantas pessoas em torno de uma experiência presencial quanto os álbuns de figurinhas da Copa do Mundo. Crianças, adolescentes, pais, avós e amigos voltaram a ocupar praças, shoppings, escolas e livrarias para abrir pacotes, trocar figurinhas e compartilhar histórias. Mais do que completar uma coleção, milhares de brasileiros redescobriram o prazer do encontro.

Especialistas apontam que esse movimento favorece habilidades importantes para o desenvolvimento humano, como negociação, paciência, convivência, escuta e resolução de conflitos. Em um período marcado pelo aumento do isolamento social e pelo uso intenso de dispositivos eletrônicos, as rodas de troca se transformaram em espaços espontâneos de interação entre diferentes gerações.

Diante desse cenário, surge uma pergunta inevitável: seria possível que as livrarias experimentassem um movimento semelhante?

A resposta talvez não esteja em reproduzir exatamente o sucesso das figurinhas, mas em compreender aquilo que tornou esse fenômeno tão poderoso. Afinal, o álbum é apenas um ponto de partida. O verdadeiro atrativo está na experiência compartilhada. As pessoas saem de casa porque desejam encontrar outras pessoas.

A literatura sempre foi capaz de provocar esse mesmo efeito.

Desde os antigos cafés literários europeus até as rodas de leitura em bibliotecas comunitárias brasileiras, os livros funcionam como pontes entre pessoas. O escritor argentino Jorge Luis Borges dizia que “sempre imaginei que o paraíso fosse uma espécie de biblioteca”. A frase traduz uma ideia que permanece atual: os livros não são apenas objetos de consumo, mas espaços de encontro entre diferentes visões de mundo.

Hoje, no entanto, muitas livrarias enfrentam o desafio de competir com a rapidez das plataformas digitais. A venda de livros continua sendo importante, mas talvez seja necessário fortalecer outro papel igualmente valioso: o de transformar esses espaços em ambientes de convivência.

Clubes de leitura, encontros com autores, oficinas para crianças, contação de histórias, saraus, lançamentos independentes e atividades para famílias têm potencial para criar vínculos que vão além da compra de um exemplar. Assim como acontece com as figurinhas, o que faz alguém retornar não é apenas o produto, mas a memória afetiva construída naquele ambiente.

O educador Paulo Freire lembrava que “a leitura do mundo precede a leitura da palavra”. Ler é, antes de tudo, estabelecer relações com o outro e com a realidade. Quando uma criança participa de uma roda de histórias ou quando um jovem descobre um autor que dialoga com suas experiências, cria-se um vínculo que dificilmente pode ser substituído por um algoritmo.

Essa perspectiva ganha ainda mais relevância em uma região como o Nordeste, cuja tradição oral, literária e cultural sempre valorizou a partilha do conhecimento. Da poesia popular ao cordel, das feiras livres às bibliotecas comunitárias, a leitura faz parte da identidade de milhares de pessoas que encontraram na palavra uma forma de preservar memórias, fortalecer comunidades e ampliar oportunidades.

É justamente nesse contexto que o trabalho desenvolvido pela Associação do Nordeste de Editoras e Distribuidoras de Livros (Andelivros) assume um papel social relevante. Muito além de representar o setor editorial, a entidade atua para aproximar livros e leitores, incentivando ações de formação de público, valorização das editoras nordestinas e fortalecimento do acesso à leitura em Pernambuco e nos demais estados da região.

Ao apoiar iniciativas voltadas à democratização do livro e incentivar o diálogo entre educadores, editoras, distribuidores, escritores e instituições culturais, a associação contribui para que o livro continue ocupando um lugar de destaque na construção da cidadania. Em um país onde o acesso à leitura ainda apresenta desigualdades significativas, fortalecer esse ecossistema significa ampliar oportunidades de educação, cultura e desenvolvimento humano.

Talvez a grande lição deixada pela febre das figurinhas seja justamente essa: as pessoas continuam desejando experiências presenciais. Continuam buscando pertencimento. Continuam querendo compartilhar interesses em comum.

As livrarias podem ser protagonistas desse movimento. Não apenas como estabelecimentos comerciais, mas como espaços vivos, onde histórias começam antes mesmo da primeira página ser aberta.

Afinal, ninguém troca figurinhas apenas para completar um álbum. Troca porque deseja conversar, negociar, rir, aprender e fazer parte de algo maior.

Com os livros acontece exatamente o mesmo.

Cada obra emprestada, indicada ou discutida em grupo amplia horizontes, cria conexões e desperta novas perspectivas. Talvez o próximo grande movimento capaz de reunir famílias, crianças, jovens e adultos não dependa de uma novidade tecnológica ou de uma tendência passageira. Talvez ele já esteja esperando silenciosamente nas estantes de uma livraria, pronto para transformar leitores em comunidades.

Porque, no fim das contas, colecionar figurinhas é guardar memórias. Ler livros é colecionar vidas.

Assessoria de Imprensa da Associação do Nordeste de Editoras e Distribuidoras de Livros – Andelivrosimprensa@andelivros.org.br', 'Mercado', '/img/noticia-figurinhas.webp', true, '2026-07-12T12:00:00Z') on conflict (slug) do nothing;

insert into public.events (slug, title, kind, description, location, starts_at, ends_at, cover_url, published) values ('fenelivro-2026', 'Fenelivro', 'Feira', 'A Feira Nordestina do Livro reúne editoras, distribuidoras, autores e leitores de toda a região.', 'Recife — PE', '2026-11-20T13:00:00Z', '2026-11-29T22:00:00Z', '/img/estande.webp', true) on conflict (slug) do nothing;
insert into public.events (slug, title, kind, description, location, starts_at, ends_at, cover_url, published) values ('fliagreste-2026', 'Fliagreste', 'Festival', 'Literatura, música e cultura popular no coração do Agreste pernambucano.', 'Agreste — PE', '2026-12-05T13:00:00Z', '2026-12-07T22:00:00Z', '/img/danca.webp', true) on conflict (slug) do nothing;
insert into public.events (slug, title, kind, description, location, starts_at, ends_at, cover_url, published) values ('clipe-2027', 'Clipe', 'Encontro', 'Encontro de leitores, professores e profissionais do livro.', 'Pernambuco', '2027-01-20T13:00:00Z', null, '/img/clipe.webp', true) on conflict (slug) do nothing;

do $$ begin if not exists (select 1 from public.videos) then
  insert into public.videos (title, label, youtube_id, published, published_at) values ('Os melhores momentos da maior feira de livros do Nordeste', 'Fenelivro', '', true, '2026-01-10T12:00:00Z');
  insert into public.videos (title, label, youtube_id, published, published_at) values ('Literatura no coração do Agreste', 'Fliagreste', '', true, '2025-12-10T12:00:00Z');
  insert into public.videos (title, label, youtube_id, published, published_at) values ('Autores nordestinos e o mercado do livro', 'Entrevista', '', true, '2025-11-10T12:00:00Z');
end if; end $$;

do $$ declare c uuid; m uuid; l uuid; begin
  if exists (select 1 from public.courses where slug = 'mediacao-de-leitura-na-escola') then return; end if;
  insert into public.courses (slug, title, category, summary, description, cover_url, instructor_name, instructor_bio, published, position) values ('mediacao-de-leitura-na-escola', 'Mediação de leitura na escola', 'Leitura', 'Como formar leitores em sala de aula: rodas de leitura, leitura em voz alta e projetos.', 'Um curso prático para professores e mediadores que querem transformar a relação dos alunos com os livros.', '/img/estudantes.webp', 'Prof. Ricardo Lima', 'Mediador de leitura há 15 anos em escolas públicas.', true, 1) returning id into c;
  insert into public.modules (course_id, title, position) values (c, 'O que é mediação de leitura', 1) returning id into m;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Boas-vindas ao curso', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 6, 1) returning id into l;
  insert into public.lesson_materials (lesson_id, title, url, size_label) values (l, 'Roteiro da aula (PDF)', '#', '1,2 MB');
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'O papel do mediador', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 14, 2) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Leitor, livro e contexto', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 12, 3) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Mitos sobre a leitura', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 10, 4) returning id into l;
  insert into public.modules (course_id, title, position) values (c, 'Práticas em sala de aula', 2) returning id into m;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Escolhendo o livro certo', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 14, 1) returning id into l;
  insert into public.lesson_materials (lesson_id, title, url, size_label) values (l, 'Roteiro da aula (PDF)', '#', '1,2 MB');
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Leitura em voz alta', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 18, 2) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'O cantinho da leitura', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 11, 3) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Rodas de leitura: como conduzir', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 20, 4) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Leitura e oralidade', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 16, 5) returning id into l;
  insert into public.modules (course_id, title, position) values (c, 'Projetos de leitura', 3) returning id into m;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Planejando um projeto', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 22, 1) returning id into l;
  insert into public.lesson_materials (lesson_id, title, url, size_label) values (l, 'Roteiro da aula (PDF)', '#', '1,2 MB');
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Envolvendo as famílias', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 15, 2) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Avaliando os resultados', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 13, 3) returning id into l;
end $$;

do $$ declare c uuid; m uuid; l uuid; begin
  if exists (select 1 from public.courses where slug = 'leitores-na-primeira-infancia') then return; end if;
  insert into public.courses (slug, title, category, summary, description, cover_url, instructor_name, instructor_bio, published, position) values ('leitores-na-primeira-infancia', 'Formação de leitores na primeira infância', 'Infância', 'Livros, histórias e brincadeiras para despertar o gosto pela leitura desde cedo.', 'Para educadores, pais e mães que querem ler mais e melhor com as crianças pequenas.', '/img/leitora.webp', 'Profa. Ana Beatriz', 'Pedagoga e contadora de histórias.', true, 2) returning id into c;
  insert into public.modules (course_id, title, position) values (c, 'Por que ler para bebês', 1) returning id into m;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'A leitura antes das letras', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 12, 1) returning id into l;
  insert into public.lesson_materials (lesson_id, title, url, size_label) values (l, 'Roteiro da aula (PDF)', '#', '1,2 MB');
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Livros para cada idade', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 15, 2) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Ler em família', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 10, 3) returning id into l;
  insert into public.modules (course_id, title, position) values (c, 'Na prática', 2) returning id into m;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Contação de histórias', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 18, 1) returning id into l;
  insert into public.lesson_materials (lesson_id, title, url, size_label) values (l, 'Roteiro da aula (PDF)', '#', '1,2 MB');
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Brincar com os livros', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 14, 2) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Montando um acervo', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 12, 3) returning id into l;
end $$;

do $$ declare c uuid; m uuid; l uuid; begin
  if exists (select 1 from public.courses where slug = 'literatura-de-cordel') then return; end if;
  insert into public.courses (slug, title, category, summary, description, cover_url, instructor_name, instructor_bio, published, position) values ('literatura-de-cordel', 'Literatura de cordel: história e prática', 'Cultura', 'Da feira para a sala de aula: a história, a métrica e a xilogravura do cordel.', 'Conheça a tradição do cordel nordestino e aprenda a usar o gênero com seus alunos.', '/img/maracatu.webp', 'Profa. Dalva Moura', 'Pesquisadora de cultura popular nordestina.', true, 3) returning id into c;
  insert into public.modules (course_id, title, position) values (c, 'Origens do cordel', 1) returning id into m;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Do romanceiro à feira', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 16, 1) returning id into l;
  insert into public.lesson_materials (lesson_id, title, url, size_label) values (l, 'Roteiro da aula (PDF)', '#', '1,2 MB');
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Grandes cordelistas', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 18, 2) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'A xilogravura', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 14, 3) returning id into l;
  insert into public.modules (course_id, title, position) values (c, 'Escrevendo cordel', 2) returning id into m;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Métrica e rima', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 20, 1) returning id into l;
  insert into public.lesson_materials (lesson_id, title, url, size_label) values (l, 'Roteiro da aula (PDF)', '#', '1,2 MB');
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Sextilhas e setilhas', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 18, 2) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Do papel à feira', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 12, 3) returning id into l;
end $$;

do $$ declare c uuid; m uuid; l uuid; begin
  if exists (select 1 from public.courses where slug = 'gestao-de-livrarias-e-editoras') then return; end if;
  insert into public.courses (slug, title, category, summary, description, cover_url, instructor_name, instructor_bio, published, position) values ('gestao-de-livrarias-e-editoras', 'Gestão de livrarias e pequenas editoras', 'Mercado', 'Estoque, vendas, eventos e redes sociais para quem vive do livro.', 'Ferramentas práticas para livreiros, editores e distribuidores da região.', '/img/estante.webp', 'Equipe Andelivros', 'Profissionais associados à Andelivros.', true, 4) returning id into c;
  insert into public.modules (course_id, title, position) values (c, 'O negócio do livro', 1) returning id into m;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'A cadeia do livro', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 15, 1) returning id into l;
  insert into public.lesson_materials (lesson_id, title, url, size_label) values (l, 'Roteiro da aula (PDF)', '#', '1,2 MB');
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Estoque e consignação', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 18, 2) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Precificação', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 16, 3) returning id into l;
  insert into public.modules (course_id, title, position) values (c, 'Vendas e comunidade', 2) returning id into m;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Eventos na livraria', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 14, 1) returning id into l;
  insert into public.lesson_materials (lesson_id, title, url, size_label) values (l, 'Roteiro da aula (PDF)', '#', '1,2 MB');
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Redes sociais', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 17, 2) returning id into l;
  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, 'Feiras e parcerias', 'Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.', null, 13, 3) returning id into l;
end $$;
