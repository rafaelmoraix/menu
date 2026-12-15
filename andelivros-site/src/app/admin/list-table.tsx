import Link from "next/link";

export function StatusPill({ on, onText = "Publicado", offText = "Rascunho" }: { on: boolean; onText?: string; offText?: string }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${on ? "bg-teal-l text-teal-d" : "bg-paper text-muted"}`}>{on ? onText : offText}</span>
  );
}

export function RowLink({ href, title, meta, status }: { href: string; title: string; meta: string; status: React.ReactNode }) {
  return (
    <Link href={href} className="flex flex-col gap-1.5 px-5 py-4 hover:bg-cream sm:flex-row sm:items-center sm:gap-4">
      <span className="flex-1 font-semibold">{title}</span>
      <span className="text-sm text-muted">{meta}</span>
      {status}
    </Link>
  );
}
