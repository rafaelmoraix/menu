import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { getCourses, getEvents, getNews } from "@/lib/content";
import { categoryName, getDocuments } from "@/lib/institutional";
import { nav } from "@/lib/site";

export const metadata: Metadata = { title: "Pesquisar" };

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Hit = { href: string; title: string; kind: string; external?: boolean };

export default async function Busca({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  let hits: Hit[] = [];
  if (q.length >= 2) {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    const match = (...fields: string[]) => {
      const text = norm(fields.join(" "));
      return terms.every((t) => text.includes(t));
    };
    const [news, events, courses, inst, transp] = await Promise.all([getNews(), getEvents(), getCourses(), getDocuments("institucional"), getDocuments("transparencia")]);
    const pages: Hit[] = nav.flatMap((n) => [n, ...(n.children ?? [])]).filter((p) => match(p.label)).map((p) => ({ href: p.href, title: p.label, kind: "Página" }));
    hits = [
      ...pages,
      ...news.filter((n) => match(n.title, n.excerpt, n.body)).map((n) => ({ href: `/noticias/${n.slug}`, title: n.title, kind: "Notícia" })),
      ...events.filter((e) => match(e.title, e.description, e.location)).map((e) => ({ href: "/eventos", title: e.title, kind: "Evento" })),
      ...[...inst, ...transp].filter((d) => match(d.title, d.description, categoryName(d.section, d.category))).map((d) => ({ href: d.file_url, title: d.title, kind: `Documento · ${categoryName(d.section, d.category)}`, external: true })),
      ...courses.filter((c) => match(c.title, c.summary)).map((c) => ({ href: `/cursos/${c.slug}`, title: c.title, kind: "Curso" })),
    ];
    hits = hits.filter((h, i) => hits.findIndex((x) => x.href === h.href && x.title === h.title) === i);
  }

  return (
    <section className="min-h-[60vh] bg-cream py-10 md:py-16">
      <div className="wrap max-w-3xl">
        <h1 className="serif text-[34px] font-semibold tracking-tight md:text-[46px]">Pesquisar</h1>
        <form className="mt-5 flex gap-2.5" role="search">
          <div className="field flex-1">
            <Icon name="search" />
            <input name="q" defaultValue={q} placeholder="Notícias, eventos, documentos…" aria-label="O que você procura?" autoFocus />
          </div>
          <button className="btn btn-orange !min-h-14">Buscar</button>
        </form>
        {q.length >= 2 && (
          <div className="mt-8">
            <p className="mb-3 text-sm text-muted">{hits.length} {hits.length === 1 ? "resultado" : "resultados"} para “{q}”</p>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {hits.map((h) => (
                <li key={h.kind + h.href + h.title}>
                  <Link href={h.href} {...(h.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="flex items-center gap-3 px-5 py-4 hover:bg-cream">
                    <span className="flex-1"><small className="block text-xs font-bold tracking-[.1em] text-orange-d uppercase">{h.kind}</small><b className="leading-snug">{h.title}</b></span>
                    <Icon name="chev" className="size-5 text-muted" />
                  </Link>
                </li>
              ))}
              {hits.length === 0 && <li className="px-5 py-4 text-muted">Nada encontrado. Tente outra palavra.</li>}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
