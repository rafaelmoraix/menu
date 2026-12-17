import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { DocList, SectionCard, UpdatedAt } from "@/components/transparency";
import { getInstitutional } from "@/lib/institutional";
import { formatUpdate, getPartnerships, getTransparencyDocs, lastUpdate } from "@/lib/transparencia";
import { transparencySections } from "@/lib/transparencia-sections";

export const metadata: Metadata = {
  title: "Transparência",
  description: "Dados da entidade, estrutura e dirigentes, estatuto, parcerias com o poder público, despesas, prestação de contas e acesso à informação da Andelivros.",
};

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default async function Transparencia({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const [docs, info, updated] = await Promise.all([getTransparencyDocs(), getInstitutional(), lastUpdate()]);
  const partnerships = getPartnerships();
  const names = Object.fromEntries(partnerships.map((p) => [p.slug, p.short]));
  const years = [...new Set(docs.map((d) => d.year).filter((y): y is number => Boolean(y)))].sort((a, b) => b - a);
  const q = sp.q?.trim() ?? "";
  const filtering = Boolean(q || sp.secao || sp.ano || sp.parceria);
  const results = filtering
    ? docs.filter(
        (d) =>
          (!q || norm(`${d.title} ${d.description}`).includes(norm(q))) &&
          (!sp.secao || d.section === sp.secao) &&
          (!sp.ano || String(d.year) === sp.ano) &&
          (!sp.parceria || d.partnership === sp.parceria),
      )
    : [];
  const docSections = transparencySections.filter((s) => s.kind === "docs" || s.kind === "partnerships");

  return (
    <>
      <PageHero image="/img/publico.webp" kicker="Transparência" title="Gestão aberta e" accent="transparente" text="Informações sobre a associação, as parcerias com o poder público, a aplicação dos recursos e a prestação de contas." />
      <div className="bg-cream">
        <div className="wrap py-10 md:py-14">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <UpdatedAt text={formatUpdate(updated)} />
            <p className="text-sm text-muted">{info.razao_social} · CNPJ {info.cnpj}</p>
          </div>

          <form role="search" aria-label="Buscar documentos" className="card mb-10 grid gap-3 p-5 md:grid-cols-[1.6fr_1fr_.6fr_1fr_auto] md:items-end">
            <label className="block"><span className="label">Buscar por título ou descrição</span><span className="field"><input name="q" defaultValue={q} placeholder="Ex.: termo de fomento" /></span></label>
            <label className="block"><span className="label">Seção</span>
              <span className="field"><select name="secao" defaultValue={sp.secao ?? ""}>
                <option value="">Todas</option>
                {docSections.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
              </select></span>
            </label>
            <label className="block"><span className="label">Ano</span>
              <span className="field"><select name="ano" defaultValue={sp.ano ?? ""}>
                <option value="">Todos</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select></span>
            </label>
            <label className="block"><span className="label">Parceria</span>
              <span className="field"><select name="parceria" defaultValue={sp.parceria ?? ""}>
                <option value="">Todas</option>
                {partnerships.map((p) => <option key={p.slug} value={p.slug}>{p.short}</option>)}
              </select></span>
            </label>
            <button className="btn btn-orange"><Icon name="search" className="size-4" />Buscar</button>
          </form>

          {filtering && (
            <section aria-live="polite" className="mb-14">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="serif text-[26px] font-semibold">{results.length === 1 ? "1 documento encontrado" : `${results.length} documentos encontrados`}</h2>
                <Link href="/transparencia" className="link text-sm">Limpar busca</Link>
              </div>
              {results.length ? <DocList docs={results} partnershipNames={names} /> : <p className="text-muted">Nenhum documento corresponde à busca.</p>}
            </section>
          )}

          <h2 className="serif mb-5 text-[28px] font-semibold tracking-tight md:text-[34px]">Seções</h2>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {transparencySections.map((s) => (
              <SectionCard
                key={s.slug}
                href={s.kind === "lai" ? "/acesso-a-informacao" : `/transparencia/${s.slug}`}
                title={s.title}
                description={s.description}
                count={s.kind === "docs" || s.kind === "partnerships" ? docs.filter((d) => d.section === s.slug).length : undefined}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
