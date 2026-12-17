import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { Breadcrumb, DataTable, DocList, EmptyNote, UpdatedAt } from "@/components/transparency";
import {
  expenseDoc,
  field,
  findPartnership,
  formatDateBr,
  formatSize,
  formatUpdate,
  getPartnerships,
  getTransparencyDocs,
  lastUpdate,
} from "@/lib/transparencia";
import { findSection } from "@/lib/transparencia-sections";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPartnerships().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = findPartnership((await params).slug);
  return p ? { title: `${p.title} · Parcerias`, description: field(p, "Objeto") } : {};
}

export default async function Parceria({ params }: Props) {
  const p = findPartnership((await params).slug);
  if (!p) notFound();
  const [docs, updated, expense] = await Promise.all([getTransparencyDocs(), lastUpdate(), expenseDoc(p.slug)]);
  const mine = docs.filter((d) => d.partnership === p.slug);
  const until = formatDateBr(updated.slice(0, 10));
  const otherTables = mine.filter((d) => d.table && d !== expense && !/00_Dados_gerais/.test(d.files[0].url));
  const bySection = ["parcerias-com-o-poder-publico", "prestacao-de-contas-e-demonstrativos", "despesas-com-recursos-publicos"];

  const prestacao = field(p, "Situação da prestação de contas");
  const principais: [string, string][] = [
    ["Projeto / objeto", field(p, "Objeto")],
    ["Concedente", field(p, "Órgão concedente")],
    ["Tipo e número do instrumento", field(p, "Instrumento")],
    ["Fundamento", field(p, "Fundamento")],
    ["Data de assinatura", field(p, "Data de assinatura")],
    ["Vigência", field(p, "Vigência")],
    ["Valor total", field(p, "Valor total")],
    ["Valores liberados", field(p, "Valores liberados pelo Estado") || field(p, "Valores liberados pelo Município")],
  ];

  return (
    <div className="bg-cream">
      <div className="wrap py-10 md:py-14">
        <Breadcrumb items={[{ href: "/", label: "Início" }, { href: "/transparencia", label: "Transparência" }, { href: "/transparencia/parcerias-com-o-poder-publico", label: "Parcerias com o poder público" }, { label: p.short }]} />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="eyebrow">Parceria com o poder público</span>
            <h1 className="serif mt-3 text-[30px] leading-tight font-semibold tracking-tight md:text-[42px]">{p.title}</h1>
            <UpdatedAt text={formatUpdate(updated)} className="mt-3" />
          </div>
          <PrintButton />
        </div>

        <section className="mt-8" aria-labelledby="h-dados">
          <h2 id="h-dados" className="serif mb-4 text-[24px] font-semibold md:text-[28px]">Dados da parceria</h2>
          <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line text-[15px] md:grid-cols-2">
            {principais.map(([k, v]) => (
              <div key={k} className="bg-white p-5">
                <dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">{k}</dt>
                <dd className="mt-1 font-semibold">{v || "—"}</dd>
              </div>
            ))}
          </dl>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-semibold text-teal-d">Ver todos os campos e as fontes</summary>
            <div className="mt-3"><DataTable caption={`Dados gerais – ${p.title}`} rows={[["Campo", "Informação", "Fonte"], ...p.data.map((d) => [d.campo, d.info, d.fonte])]} /></div>
          </details>
        </section>

        <section className="mt-12" aria-labelledby="h-contas">
          <h2 id="h-contas" className="serif mb-4 text-[24px] font-semibold md:text-[28px]">Prestação de contas</h2>
          <div className="card p-5 text-[15px] leading-relaxed">
            <p><b>Situação:</b> {prestacao || "—"}</p>
            <p className="mt-2 text-muted">Data prevista, data de entrega, prazo para análise e resultado conclusivo constam dos documentos de prestação de contas abaixo.</p>
          </div>
        </section>

        <section className="mt-12" aria-labelledby="h-equipe">
          <h2 id="h-equipe" className="serif mb-4 text-[24px] font-semibold md:text-[28px]">Equipe paga com recursos da parceria</h2>
          <div className="card p-5 text-[15px]">
            {p.team ?? <>Não há informações sobre equipe remunerada publicadas para esta parceria até {until}.</>}
          </div>
        </section>

        <section className="mt-12" aria-labelledby="h-despesas">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="h-despesas" className="serif text-[24px] font-semibold md:text-[28px]">Quadro de despesas</h2>
            {expense && (
              <div className="flex flex-wrap gap-2 print:hidden">
                {expense.files.map((f) => (
                  <a key={f.url} href={f.url} download className="btn btn-ghost !px-4 !py-2 text-sm">{f.ext.toUpperCase()} · {formatSize(f.size)}</a>
                ))}
              </div>
            )}
          </div>
          {expense?.table ? (
            <>
              <p className="mb-3 text-[15px] text-muted">{expense.title}{expense.description && ` — ${expense.description}`}</p>
              <DataTable rows={expense.table} caption={expense.title} />
            </>
          ) : (
            <EmptyNote until={until} />
          )}
          {otherTables.map((t) => (
            <div key={t.id} className="mt-8">
              <h3 className="mb-1 text-lg font-bold">{t.title}</h3>
              {t.description && <p className="mb-3 text-[15px] text-muted">{t.description}</p>}
              <DataTable rows={t.table!} caption={t.title} />
            </div>
          ))}
        </section>

        <section className="mt-12" aria-labelledby="h-docs">
          <h2 id="h-docs" className="serif mb-4 text-[24px] font-semibold md:text-[28px]">Documentos</h2>
          <div className="space-y-8">
            {bySection.map((s) => {
              const list = mine.filter((d) => d.section === s);
              return (
                <div key={s}>
                  <h3 className="mb-3 text-lg font-bold">{findSection(s)?.title}</h3>
                  {list.length ? <DocList docs={list} /> : <EmptyNote until={until} />}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
