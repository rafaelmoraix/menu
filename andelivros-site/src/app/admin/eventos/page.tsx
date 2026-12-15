import Link from "next/link";
import { Icon } from "@/components/icon";
import { adminEvents } from "@/lib/admin";
import { formatRange } from "@/lib/format";
import { PageTitle } from "../fields";
import { RowLink, StatusPill } from "../list-table";

export default async function AdminEventos({ searchParams }: { searchParams: Promise<{ salvo?: string }> }) {
  const [events, { salvo }] = await Promise.all([adminEvents(), searchParams]);
  return (
    <>
      <PageTitle title="Eventos">
        <Link href="/admin/eventos/novo" className="btn btn-orange"><Icon name="plus" /> Novo evento</Link>
      </PageTitle>
      {salvo && <p className="mb-4 rounded-xl bg-teal-l px-4 py-3 text-sm font-semibold text-teal-d">Evento salvo.</p>}
      <div className="card divide-y divide-line overflow-hidden">
        {events.map((e) => (
          <RowLink key={e.id} href={`/admin/eventos/${e.id}`} title={e.title} meta={`${e.kind} · ${formatRange(e.starts_at, e.ends_at)}`} status={<StatusPill on={e.published} />} />
        ))}
        {events.length === 0 && <p className="p-5 text-muted">Nenhum evento ainda.</p>}
      </div>
    </>
  );
}
