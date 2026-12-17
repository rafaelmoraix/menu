import Link from "next/link";
import { EventCard, NewsCard, VideoCard } from "@/components/cards";
import { Cover } from "@/components/cover";
import { Icon, type IconName } from "@/components/icon";
import { SectionTitle } from "@/components/section-title";
import { getCourses, getEvents, getNews, getVideos } from "@/lib/content";
import { formatRange } from "@/lib/format";
import { site } from "@/lib/site";

export default async function Home() {
  const [news, events, courses, videos] = await Promise.all([
    getNews(3),
    getEvents({ upcomingOnly: true, limit: 3 }),
    getCourses(),
    getVideos(3),
  ]);
  const nextEvent = events[0];

  return (
    <>
      {/* ───── Campanha ───── */}
      <section className="relative overflow-hidden bg-navy text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/hero-feira.webp" alt="Público visitando estandes de uma feira de livros" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/55" />
        <div className="wrap relative grid items-center gap-10 pt-9 pb-14 md:min-h-[540px] md:grid-cols-[1.15fr_.85fr] md:pt-10 md:pb-16">
          <div>
            <p className="text-[47px] leading-[.95] font-extrabold tracking-[-0.05em] md:text-[104px]" aria-label={site.campaign}>
              <span className="text-orange">#</span>o<span className="text-teal-glow">nordeste</span><span className="text-orange">lê</span>
            </p>
            <h1 className="serif mt-5 mb-3 text-[26px] leading-tight font-medium tracking-tight md:mt-7 md:text-[34px]">
              Marque um encontro com o livro na <em className="text-orange">feira da sua cidade.</em>
            </h1>
            <p className="max-w-[500px] text-base leading-relaxed text-white/70 md:text-[17px]">
              Há 30 anos a Andelivros aproxima leitores, editoras e distribuidoras de todo o Nordeste.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/institucional" className="btn btn-orange !min-h-14 md:!min-h-12">
                Conheça a Andelivros <Icon name="arrow" />
              </Link>
              <Link href="/institucional" className="btn btn-ghost-light !min-h-14 md:!min-h-12">
                Institucional
              </Link>
            </div>
          </div>

          <div className="grid gap-4">
            {nextEvent && (
              <Link href="/eventos" className="group flex items-center gap-4 rounded-[24px] bg-white/[.07] p-3 pr-5 ring-1 ring-white/10 hover:bg-white/10">
                <div className="size-24 shrink-0 overflow-hidden rounded-2xl md:size-28">
                  <Cover src={nextEvent.cover_url} tone={nextEvent.kind} alt={`Imagem do evento ${nextEvent.title}`} iconSize="size-8" />
                </div>
                <div>
                  <small className="text-[11px] font-extrabold tracking-[.15em] text-teal-glow">PRÓXIMO EVENTO</small>
                  <b className="serif mt-1 block text-2xl font-semibold md:text-[28px]">{nextEvent.title}</b>
                  <span className="text-sm text-white/70">{formatRange(nextEvent.starts_at, nextEvent.ends_at)} · {nextEvent.location}</span>
                </div>
                <Icon name="arrow" className="ml-auto hidden size-5 text-white/50 group-hover:text-white sm:block" />
              </Link>
            )}
            <Link href="/transparencia" className="group flex items-center gap-4 rounded-[24px] bg-white p-3 pr-5 text-ink hover:ring-2 hover:ring-orange">
              <div className="grid size-24 shrink-0 place-items-center rounded-2xl bg-orange-l text-orange-d md:size-28">
                <Icon name="file" className="size-10" strokeWidth={1.5} />
              </div>
              <div>
                <small className="text-[11px] font-extrabold tracking-[.15em] text-orange-d">TRANSPARÊNCIA</small>
                <b className="serif mt-1 block text-xl leading-snug font-semibold md:text-2xl">Prestação de contas e documentos</b>
                <span className="text-sm text-muted">Relatórios, contratos e acesso à informação</span>
              </div>
              <Icon name="arrow" className="ml-auto hidden size-5 text-muted group-hover:text-orange-d sm:block" />
            </Link>
          </div>
        </div>
      </section>
      <div className="flex h-3">
        <span className="flex-1 bg-orange" />
        <span className="flex-1 bg-teal" />
        <span className="flex-1 bg-blue" />
      </div>

      {/* ───── Sobre ───── */}
      <section className="bg-cream pt-14 md:pt-24">
        <div className="wrap grid gap-7 md:grid-cols-[.9fr_1.1fr] md:gap-16">
          <div className="relative h-56 overflow-hidden rounded-[24px] md:h-[400px]">
            <Cover src="/img/sobre.webp" alt="Público na feira de livros da Andelivros" />
            <div className="absolute bottom-4 left-4 rounded-[20px] bg-white px-5 py-4 text-ink shadow-xl md:bottom-6 md:left-6">
              <small className="text-[11px] font-extrabold tracking-[.2em] text-muted">DESDE</small>
              <b className="serif block text-5xl leading-none font-semibold">1995</b>
              <span className="text-[13px] text-muted">incentivando a cultura</span>
            </div>
          </div>
          <div>
            <p className="text-[17px] leading-[1.7] text-[#3b3934] md:text-[19px]">
              A <b className="text-ink">ANDELIVROS — {site.fullName}</b> é uma entidade sem fins lucrativos que, desde 1995,
              promove o livro e a leitura com foco social, realizando eventos como a Fenelivro, o Fliagreste e o Clipe.
            </p>
            <div className="mt-7 grid gap-6 sm:grid-cols-2 md:mt-10 md:gap-8">
              <div>
                <h3 className="eyebrow">Objetivo</h3>
                <p className="my-3 text-[15.5px] leading-relaxed text-muted">
                  Unir e fortalecer distribuidoras e editoras da região, defendendo os interesses do setor e ampliando o acesso ao livro.
                </p>
                <Link href="/institucional" className="link">Saiba mais <Icon name="arrow" /></Link>
              </div>
              <div>
                <h3 className="eyebrow">Atuação</h3>
                <p className="my-3 text-[15.5px] leading-relaxed text-muted">
                  Feiras, festivais literários, projetos com escolas e, agora, cursos gratuitos para professores e leitores.
                </p>
                <Link href="/eventos" className="link">Saiba mais <Icon name="arrow" /></Link>
              </div>
            </div>
          </div>
        </div>
        <div className="wrap grid gap-4 pt-9 pb-14 md:grid-cols-3 md:gap-[22px] md:pt-14 md:pb-24">
          {(
            [
              ["Feiras e eventos", "/eventos", "bg-orange", "/img/danca.webp", "Apresentação de dança em feira de livros"],
              ["Incentivo à leitura", "/cursos", "bg-teal", "/img/leitora.webp", "Leitora com livro aberto"],
              ["Valorização regional", "/institucional", "bg-blue", "/img/livros-regionais.webp", "Livros de autores e editoras regionais"],
            ] as [string, string, string, string, string][]
          ).map(([label, href, bg, img, alt]) => (
            <Link key={label} href={href} className="group grid grid-cols-[110px_1fr] overflow-hidden rounded-[22px] bg-white shadow-[0_20px_40px_-26px_rgba(30,20,0,.4)] md:block">
              <div className="h-full min-h-24 md:h-52"><Cover src={img} alt={alt} /></div>
              <div className={`flex items-center justify-between px-[18px] py-6 text-white md:px-[22px] md:py-5 ${bg}`}>
                <b className="text-sm font-extrabold tracking-[.08em] uppercase md:text-[17px]">{label}</b>
                <Icon name="arrow" className="size-5 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ───── Notícias & Eventos ───── */}
      <section className="relative overflow-hidden bg-blue py-14 text-white md:py-[90px]">
        <div className="azulejo absolute inset-0 opacity-[.07]" />
        <div className="wrap relative">
          <SectionTitle kicker="Fique por dentro" title="Notícias" accent="& Eventos" light />
          <div className="-mr-[18px] flex snap-x snap-mandatory gap-3.5 overflow-x-auto pr-[18px] pb-2 md:mr-0 md:grid md:grid-cols-3 md:gap-[22px] md:overflow-visible md:pr-0">
            {news.map((n) => (
              <div key={n.id} className="w-[82%] shrink-0 snap-start md:w-auto">
                <NewsCard news={n} />
              </div>
            ))}
          </div>
          <div className="mt-7 text-center md:mt-10">
            <Link href="/noticias" className="btn btn-white w-full sm:w-auto">Ver todas as notícias <Icon name="arrow" /></Link>
          </div>
        </div>
      </section>

      {events.length > 0 && (
        <section className="bg-white py-14 md:py-24">
          <div className="wrap">
            <SectionTitle kicker="Agenda" title="Próximos" accent="eventos" />
            <div className="grid gap-4 md:grid-cols-3 md:gap-[22px]">
              {events.map((e) => <EventCard key={e.id} event={e} />)}
            </div>
          </div>
        </section>
      )}

      {/* ───── Institucional & Transparência ───── */}
      <section className="bg-cream py-14 md:py-24">
        <div className="wrap">
          <SectionTitle kicker="Institucional" title="Gestão aberta e" accent="transparente" />
          <div className="grid gap-4 md:grid-cols-3 md:gap-[22px]">
            {(
              [
                ["Institucional", "Estatuto, diretoria, comissões e a história da associação.", "/institucional", "users", "bg-navy text-white"],
                ["Transparência", "Prestação de contas, execução financeira, contratos e relatórios.", "/transparencia", "file", "bg-orange text-white"],
                ["Acesso à informação", "Peça informações sobre a Andelivros pelo formulário do e-SIC.", "/acesso-a-informacao", "search", "bg-teal text-white"],
              ] as [string, string, string, IconName, string][]
            ).map(([title, text, href, icon, tone]) => (
              <Link key={title} href={href} className="group card flex items-start gap-4 p-5 hover:border-orange md:flex-col md:p-7">
                <span className={`grid size-12 shrink-0 place-items-center rounded-2xl md:size-14 ${tone}`}><Icon name={icon} className="size-6 md:size-7" /></span>
                <span>
                  <b className="serif block text-[22px] leading-tight font-semibold md:text-[26px]">{title}</b>
                  <span className="mt-1.5 block text-[15px] leading-relaxed text-muted">{text}</span>
                  <span className="link mt-3">Acessar <Icon name="arrow" /></span>
                </span>
              </Link>
            ))}
          </div>
          {courses.length > 0 && (
            <Link href="/cursos" className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-white px-5 py-4 text-[15px] hover:border-teal md:mt-8">
              <Icon name="cap" className="size-5 shrink-0 text-teal-d" />
              <span className="flex-1"><b>Cursos de formação:</b> <span className="text-muted">gratuitos e com certificado, para professores e mediadores de leitura.</span></span>
              <Icon name="arrow" className="size-4 shrink-0 text-muted" />
            </Link>
          )}
        </div>
      </section>

      {/* ───── Conheça ───── */}
      <section className="bg-cream pb-14 md:pb-24">
        <div className="wrap grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-[22px]">
          <div className="col-span-2 pb-2 md:col-span-1 md:pt-2.5 md:pr-2.5">
            <div className="serif h-10 text-[90px] leading-[.6] text-orange">“</div>
            <h2 className="serif text-[28px] leading-tight font-semibold tracking-tight md:text-3xl">Conheça a Andelivros</h2>
            <p className="mt-3.5 mb-5 text-[15px] leading-relaxed text-muted">
              Atuamos na união das distribuidoras e editoras do Nordeste, na defesa de seus interesses e na promoção do livro junto a escolas, governos e entidades.
            </p>
            <Link href="/institucional" className="btn btn-dark !min-h-11 !text-sm">Saiba mais <Icon name="arrow" /></Link>
          </div>
          <KnowCard title="Dirigentes" text="Conheça a Diretoria Executiva e o Conselho Fiscal da Andelivros." href="/institucional#dirigentes" cta="Ver dirigentes" top={<div className="flex h-28 flex-col items-center justify-center bg-orange text-white md:h-[170px]"><Icon name="users" className="size-12 md:size-16" strokeWidth={1.4} /><span className="mt-2 text-xs font-bold tracking-[.15em]">DIRIGENTES</span></div>} />
          <KnowCard title="Seja parceiro" text="Escolas, empresas e instituições: some forças com a gente." href="/contato" cta="Quero ser parceiro" top={<div className="h-28 md:h-[170px]"><Cover src="/img/jovens.webp" alt="Jovens leitores em evento da Andelivros" /></div>} />
          <KnowCard className="hidden md:block" title="Transparência" text="Prestação de contas, relatórios e documentos com acesso aberto." href="/transparencia" cta="Acessar" top={<div className="h-[170px]"><Cover tone="Leitura" iconSize="size-9" /></div>} />
        </div>
      </section>

      {/* ───── Vídeos ───── */}
      {videos.length > 0 && (
        <section className="relative overflow-hidden bg-[#121212] py-14 text-white md:py-[90px]">
          <div className="wrap relative">
            <SectionTitle kicker="Andelivros no YouTube" title="Vídeos" light />
            <div className="grid gap-3.5 md:h-[440px] md:grid-cols-[1.4fr_1fr] md:gap-[22px]">
              <VideoCard video={videos[0]} big fallback="/img/danca.webp" />
              <div className="grid grid-cols-2 gap-3.5 md:grid-cols-1 md:grid-rows-2 md:gap-[22px]">
                {videos.slice(1, 3).map((v, i) => <VideoCard key={v.id} video={v} fallback={["/img/maracatu.webp", "/img/clipe-selfie.webp"][i]} />)}
              </div>
            </div>
            <div className="mt-7 text-center md:mt-10">
              <a href={site.social.youtube} target="_blank" rel="noopener noreferrer" className="btn btn-white w-full sm:w-auto">
                <Icon name="youtube" className="text-[#ff0033]" /> Ver canal no YouTube
              </a>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function KnowCard({ title, text, href, cta, top, className = "" }: { title: string; text: string; href: string; cta: string; top: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={`group overflow-hidden rounded-[22px] border border-line bg-white ${className}`}>
      {top}
      <div className="p-3.5 md:p-5">
        <h3 className="text-[12.5px] font-extrabold tracking-[.12em] uppercase md:text-[15px]">{title}</h3>
        <p className="my-1.5 text-[13px] leading-normal text-muted md:my-2 md:text-[14.5px]">{text}</p>
        <span className="link !text-[13px] md:!text-sm">{cta} <Icon name="arrow" /></span>
      </div>
    </Link>
  );
}
