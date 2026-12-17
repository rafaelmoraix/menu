import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Icon } from "@/components/icon";
import { EstruturaCompleta } from "@/components/structure";
import { Breadcrumb, DocList, EmptyNote, UpdatedAt } from "@/components/transparency";
import { PrintButton } from "@/components/print-button";
import { getInstitutional } from "@/lib/institutional";
import {
  formatDateBr,
  formatUpdate,
  getPartnerships,
  getTransparencyDocs,
  lastUpdate,
  partnershipSummary,
} from "@/lib/transparencia";
import { findSection, legislation, transparencySections } from "@/lib/transparencia-sections";

type Props = { params: Promise<{ secao: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = findSection((await params).secao);
  return s ? { title: `${s.title} · Transparência`, description: s.description } : {};
}

export default async function SecaoTransparencia({ params }: Props) {
  const { secao } = await params;
  const section = findSection(secao);
  if (!section) notFound();
  if (section.kind === "lai") redirect("/acesso-a-informacao");

  const [docs, info, updated] = await Promise.all([getTransparencyDocs(), getInstitutional(), lastUpdate()]);
  const partnerships = getPartnerships();
  const names = Object.fromEntries(partnerships.map((p) => [p.slug, p.title]));
  const inSection = docs.filter((d) => d.section === section.slug).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const untilDate = formatDateBr(updated.slice(0, 10));
  const idx = transparencySections.findIndex((s) => s.slug === section.slug);

  return (
    <div className="bg-cream">
      <div className="wrap py-10 md:py-14">
        <Breadcrumb items={[{ href: "/", label: "Início" }, { href: "/transparencia", label: "Transparência" }, { label: section.title }]} />
        <div className="grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-14">
          <aside className="print:hidden lg:sticky lg:top-32 lg:self-start">
            <nav aria-label="Seções da Transparência">
              <ul className="-mx-[18px] flex gap-2 overflow-x-auto px-[18px] pb-1 lg:mx-0 lg:flex-col lg:gap-0.5 lg:px-0">
                {transparencySections.map((s) => {
                  const href = s.kind === "lai" ? "/acesso-a-informacao" : `/transparencia/${s.slug}`;
                  const active = s.slug === section.slug;
                  return (
                    <li key={s.slug} className="shrink-0">
                      <Link href={href} aria-current={active ? "page" : undefined} className={`block rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap lg:rounded-xl lg:border-0 lg:px-3 lg:py-2 lg:text-[14.5px] lg:whitespace-normal ${active ? "border-orange bg-orange text-white" : "border-line bg-white hover:text-orange-d lg:bg-transparent lg:hover:bg-white"}`}>
                        {s.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          <main id="conteudo-secao" className="min-w-0">
            <span className="eyebrow">Transparência · {idx + 1}/{transparencySections.length}</span>
            <h1 className="serif mt-3 text-[32px] leading-tight font-semibold tracking-tight md:text-[44px]">{section.title}</h1>
            <p className="mt-2 max-w-3xl text-[16px] text-muted">{section.description}</p>
            <UpdatedAt text={formatUpdate(updated)} className="mt-3" />

            <div className="mt-8">
              {section.kind === "entity" && (
                <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line text-[15px] sm:grid-cols-2">
                  {[
                    ["Razão social", info.razao_social],
                    ["CNPJ", info.cnpj],
                    ["Inscrição estadual", info.inscricao_estadual],
                    ["Natureza jurídica", "Associação civil de direito privado, sem fins econômicos, fundada em 30/09/1995"],
                    ["Endereço", info.endereco.split("\n").join(", ")],
                    ["Telefone e WhatsApp", info.telefone],
                    ["E-mail geral", info.email],
                    ["E-mail de acesso à informação", info.email_transparencia],
                    ["Horário de atendimento", info.horario],
                    ["Atendimento presencial", info.atendimento_presencial],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-white p-5">
                      <dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">{k}</dt>
                      <dd className="mt-1 font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {section.kind === "structure" && <EstruturaCompleta info={info} />}

              {section.kind === "docs" && (inSection.length ? <DocList docs={inSection} partnershipNames={names} /> : <EmptyNote until={untilDate} />)}

              {section.kind === "partnerships" && <PartnershipSection focus={section.focus!} docs={inSection} names={names} untilDate={untilDate} />}

              {section.kind === "legislation" && (
                <div className="overflow-x-auto rounded-2xl border border-line bg-white">
                  <table className="w-full text-left text-[15px]">
                    <caption className="sr-only">Legislação aplicável</caption>
                    <thead className="bg-paper"><tr><th scope="col" className="px-5 py-3">Norma</th><th scope="col" className="px-5 py-3">Descrição</th><th scope="col" className="px-5 py-3">Texto oficial</th></tr></thead>
                    <tbody>
                      {legislation.map((l) => (
                        <tr key={l.norma} className="border-t border-line">
                          <td className="px-5 py-3 font-semibold">{l.norma}</td>
                          <td className="px-5 py-3 text-muted">{l.descricao}</td>
                          <td className="px-5 py-3"><a href={l.url} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">{l.url.includes("alepe") ? "Alepe" : "Planalto"}<Icon name="external" className="size-3.5" /><span className="sr-only">(abre em nova aba)</span></a></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.kind === "open-data" && <OpenData docs={docs.filter((d) => d.table)} names={names} />}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

async function PartnershipSection({ focus, docs, names, untilDate }: { focus: "dados" | "despesas" | "contas"; docs: Awaited<ReturnType<typeof getTransparencyDocs>>; names: Record<string, string>; untilDate: string }) {
  const summary = await partnershipSummary();
  const partnerships = getPartnerships();
  const cols: [keyof (typeof summary)[number], string][] =
    focus === "despesas"
      ? [["instrumento", "Instrumento"], ["concedente", "Concedente"], ["valor_total", "Valor total"], ["valores_liberados", "Valores liberados"], ["total_pago", "Total pago (quadro de despesas)"]]
      : focus === "contas"
        ? [["instrumento", "Instrumento"], ["vigencia", "Vigência"], ["valor_total", "Valor total"], ["situacao_prestacao_de_contas", "Situação da prestação de contas"]]
        : [["instrumento", "Instrumento"], ["concedente", "Concedente"], ["data_assinatura", "Assinatura"], ["vigencia", "Vigência"], ["valor_total", "Valor total"], ["valores_liberados", "Valores liberados"]];
  return (
    <div className="space-y-12">
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="serif text-[24px] font-semibold md:text-[28px]">Quadro-resumo geral</h2>
          <div className="flex flex-wrap gap-2 print:hidden">
            <a href="/transparencia/dados/parcerias.csv" className="btn btn-ghost !px-4 !py-2 text-sm"><Icon name="download" className="size-4" />CSV</a>
            <a href="/transparencia/dados/parcerias.json" className="btn btn-ghost !px-4 !py-2 text-sm"><Icon name="download" className="size-4" />JSON</a>
            <PrintButton />
          </div>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-[14px]">
            <caption className="sr-only">Quadro-resumo das parcerias com o poder público</caption>
            <thead className="bg-paper"><tr><th scope="col" className="px-4 py-3">Parceria</th>{cols.map(([, l]) => <th key={l} scope="col" className="px-4 py-3">{l}</th>)}</tr></thead>
            <tbody>
              {summary.map((r) => (
                <tr key={r.pagina} className="border-t border-line align-top">
                  <th scope="row" className="px-4 py-3"><Link href={r.pagina} className="link">{r.parceria}</Link></th>
                  {cols.map(([k]) => <td key={k} className="px-4 py-3">{r[k] || "—"}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">Clique no nome da parceria para ver a página completa, com dados, documentos, equipe e quadro de despesas.</p>
      </section>

      {partnerships.map((p) => {
        const list = docs.filter((d) => d.partnership === p.slug);
        return (
          <section key={p.slug} aria-labelledby={`p-${p.slug}`}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
              <h2 id={`p-${p.slug}`} className="serif text-[22px] font-semibold md:text-[26px]">{p.title}</h2>
              <Link href={`/transparencia/parcerias/${p.slug}`} className="link text-sm print:hidden">Página da parceria →</Link>
            </div>
            {list.length ? <DocList docs={list} /> : <EmptyNote until={untilDate} />}
          </section>
        );
      })}
      {docs.filter((d) => !d.partnership).length > 0 && (
        <section>
          <h2 className="serif mb-3 text-[22px] font-semibold">Outros documentos</h2>
          <DocList docs={docs.filter((d) => !d.partnership)} partnershipNames={names} />
        </section>
      )}
    </div>
  );
}

function OpenData({ docs, names }: { docs: Awaited<ReturnType<typeof getTransparencyDocs>>; names: Record<string, string> }) {
  return (
    <div className="space-y-10">
      <section>
        <h2 className="serif mb-3 text-[24px] font-semibold">Endereços fixos</h2>
        <p className="mb-4 max-w-3xl text-[15px] text-muted">Estes endereços não mudam e são atualizados automaticamente sempre que o quadro-resumo das parcerias é alterado.</p>
        <ul className="space-y-2 text-[15px]">
          {["/transparencia/dados/parcerias.csv", "/transparencia/dados/parcerias.json"].map((u) => (
            <li key={u} className="card flex flex-wrap items-center justify-between gap-3 px-5 py-3"><code className="text-[14px] break-all">{u}</code><a href={u} className="link text-sm">Abrir</a></li>
          ))}
        </ul>
        <p className="mt-4 text-sm"><Link href="/transparencia/dados" className="link">Nota explicativa dos campos</Link></p>
      </section>
      <section>
        <h2 className="serif mb-3 text-[24px] font-semibold">Quadros publicados</h2>
        <DocList docs={docs} partnershipNames={names} />
      </section>
    </div>
  );
}
