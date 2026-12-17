import { type DocumentItem, type Section } from "@/lib/institutional";
import { Icon } from "./icon";

const fmt = (d: string) =>
  new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

/** Lista de documentos para baixar (PDF), com aviso quando a categoria ainda está vazia. */
export function DocumentList({ docs, section, category, empty }: { docs: DocumentItem[]; section: Section; category: string; empty?: string }) {
  const items = docs.filter((d) => d.category === category);
  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[#d6cdbd] bg-white/60 px-5 py-4 text-[15px] text-muted">
        {empty ?? `Não há documentos publicados nesta categoria até ${new Date().toLocaleDateString("pt-BR", { timeZone: "America/Recife" })}.`}
      </p>
    );
  }
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {items.map((d) => (
        <li key={d.id}>
          <a href={d.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 px-4 py-4 hover:bg-cream md:px-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-l text-orange-d">
              <Icon name="file" />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-[15.5px] leading-snug">{d.title}</b>
              <span className="text-[13px] text-muted">
                {d.reference_date ? fmt(d.reference_date) : "Documento"}
                {d.description ? ` · ${d.description}` : ""}
              </span>
            </span>
            <span className="hidden items-center gap-1.5 text-sm font-bold text-orange-d sm:flex">
              <Icon name="download" className="size-4" /> Baixar
            </span>
            <Icon name="download" className="size-5 text-orange-d sm:hidden" />
          </a>
        </li>
      ))}
    </ul>
  );
}
