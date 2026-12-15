import type { Metadata } from "next";
import { EventCard } from "@/components/cards";
import { PageHero } from "@/components/page-hero";
import { getEvents } from "@/lib/content";
import { formatRange } from "@/lib/format";

export const metadata: Metadata = { title: "Eventos" };

export default async function Eventos() {
  const events = await getEvents();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcoming = events.filter((e) => new Date(e.ends_at ?? e.starts_at) >= today);
  const past = events.filter((e) => new Date(e.ends_at ?? e.starts_at) < today).reverse();
  return (
    <>
      <PageHero image="/img/clipe.webp" kicker="Agenda" title="Feiras, festivais e" accent="encontros" text="Fenelivro, Fliagreste, Clipe e muito mais: a agenda do livro no Nordeste." />
      <section className="bg-cream py-12 md:py-20">
        <div className="wrap">
          <h2 className="serif mb-6 text-3xl font-semibold">Próximos eventos</h2>
          {upcoming.length === 0 ? (
            <p className="card p-6 text-muted">Nenhum evento agendado no momento. Acompanhe nossas redes para novidades.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-3 md:gap-[22px]">
              {upcoming.map((e) => (
                <div key={e.id}>
                  <EventCard event={e} />
                  <p className="mt-3 px-1 text-[15px] leading-relaxed text-muted">{e.description}</p>
                </div>
              ))}
            </div>
          )}
          {past.length > 0 && (
            <>
              <h2 className="serif mt-14 mb-6 text-3xl font-semibold">Eventos anteriores</h2>
              <ul className="divide-y divide-line rounded-[22px] border border-line bg-white">
                {past.map((e) => (
                  <li key={e.id} className="flex flex-col gap-1 p-5 md:flex-row md:items-center md:justify-between">
                    <b className="serif text-xl">{e.title}</b>
                    <span className="text-sm text-muted">{formatRange(e.starts_at, e.ends_at)} · {e.location}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
