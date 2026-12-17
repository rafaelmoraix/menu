import Link from "next/link";
import { Icon } from "@/components/icon";
import type { TDoc } from "@/lib/transparencia";
import { formatDateBr, formatSize } from "@/lib/transparencia";

const extLabel: Record<string, string> = { pdf: "PDF", csv: "CSV", xlsx: "XLSX", ods: "ODS", txt: "TXT", json: "JSON" };

export function UpdatedAt({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 text-sm text-muted ${className}`}>
      <Icon name="clock" className="size-4 text-orange-d" />
      Atualizado em {text}
    </p>
  );
}

export function EmptyNote({ until }: { until: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-line bg-white/60 px-5 py-6 text-[15px] text-muted">
      Não há documentos publicados nesta categoria até {until}.
    </p>
  );
}

export function DocList({ docs, partnershipNames }: { docs: TDoc[]; partnershipNames?: Record<string, string> }) {
  return (
    <ul className="space-y-3">
      {docs.map((d) => (
        <li key={d.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
            <div className="min-w-0 flex-1 basis-80">
              <h3 className="text-[17px] leading-snug font-bold">{d.title}</h3>
              {d.description && <p className="mt-1 text-[15px] text-muted">{d.description}</p>}
              <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
                {d.partnership && partnershipNames?.[d.partnership] && (
                  <div className="flex gap-1"><dt className="font-semibold text-ink">Parceria:</dt><dd>{partnershipNames[d.partnership]}</dd></div>
                )}
                <div className="flex gap-1"><dt className="font-semibold text-ink">Data do documento:</dt><dd>{formatDateBr(d.date)}</dd></div>
                <div className="flex gap-1"><dt className="font-semibold text-ink">Publicado em:</dt><dd>{formatDateBr(d.publishedAt)}</dd></div>
                <div className="flex gap-1"><dt className="font-semibold text-ink">Situação:</dt><dd>{d.status}</dd></div>
              </dl>
            </div>
            <div className="flex flex-wrap gap-2">
              {d.files.map((f) => (
                <a
                  key={f.url}
                  href={f.url}
                  download={f.ext === "pdf" ? undefined : ""}
                  target={f.ext === "pdf" ? "_blank" : undefined}
                  rel="noopener"
                  className="btn btn-ghost !px-4 !py-2 text-sm"
                  aria-label={`${d.title} – baixar ${extLabel[f.ext] ?? f.ext.toUpperCase()}${f.size ? `, ${formatSize(f.size)}` : ""}`}
                >
                  <Icon name="file" className="size-4" />
                  {extLabel[f.ext] ?? f.ext.toUpperCase()}
                  {f.size > 0 && <span className="font-normal text-muted">· {formatSize(f.size)}</span>}
                </a>
              ))}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Tabela cadastrada como dados (primeira linha = cabeçalho). */
export function DataTable({ rows, caption }: { rows: string[][]; caption: string }) {
  const [head, ...body] = rows;
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-paper">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-3 py-2.5 align-bottom font-bold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {body.map((r, i) => {
            const total = !r[0] && r.some((c) => /total/i.test(c));
            return (
              <tr key={i} className={`border-t border-line ${total ? "bg-orange-l font-bold" : ""}`}>
                {head.map((_, j) => <td key={j} className="px-3 py-2 align-top">{r[j]}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function SectionCard({ href, title, description, count }: { href: string; title: string; description: string; count?: number }) {
  return (
    <Link href={href} className="card group flex h-full flex-col p-5 hover:border-orange">
      <span className="flex items-start justify-between gap-3">
        <b className="text-[17px] leading-snug group-hover:text-orange-d">{title}</b>
        <Icon name="arrow" className="mt-1 size-4 shrink-0 text-orange-d" />
      </span>
      <span className="mt-1.5 text-[14px] text-muted">{description}</span>
      {count !== undefined && <span className="mt-auto pt-3 text-[13px] font-semibold text-teal-d">{count === 1 ? "1 documento" : `${count} documentos`}</span>}
    </Link>
  );
}

export function Breadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Você está em" className="mb-6 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>›</span>}
            {it.href ? <Link href={it.href} className="hover:text-orange-d">{it.label}</Link> : <span aria-current="page" className="font-semibold text-ink">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
