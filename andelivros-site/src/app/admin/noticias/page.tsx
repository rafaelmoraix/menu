import Link from "next/link";
import { Icon } from "@/components/icon";
import { adminNews } from "@/lib/admin";
import { formatDate } from "@/lib/format";
import { PageTitle } from "../fields";
import { RowLink, StatusPill } from "../list-table";

export default async function AdminNoticias({ searchParams }: { searchParams: Promise<{ salvo?: string }> }) {
  const [news, { salvo }] = await Promise.all([adminNews(), searchParams]);
  return (
    <>
      <PageTitle title="Notícias">
        <Link href="/admin/noticias/novo" className="btn btn-orange"><Icon name="plus" /> Nova notícia</Link>
      </PageTitle>
      {salvo && <p className="mb-4 rounded-xl bg-teal-l px-4 py-3 text-sm font-semibold text-teal-d">Notícia salva.</p>}
      <div className="card divide-y divide-line overflow-hidden">
        {news.map((n) => (
          <RowLink key={n.id} href={`/admin/noticias/${n.id}`} title={n.title} meta={`${n.category} · ${formatDate(n.published_at)}`} status={<StatusPill on={n.published} onText="Publicada" />} />
        ))}
        {news.length === 0 && <p className="p-5 text-muted">Nenhuma notícia ainda.</p>}
      </div>
    </>
  );
}
