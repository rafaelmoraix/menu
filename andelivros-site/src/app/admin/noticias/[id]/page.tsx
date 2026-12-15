import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { adminNewsById } from "@/lib/admin";
import { deleteNews } from "../../actions";
import { PageTitle } from "../../fields";
import { DeleteButton } from "../../ui";
import { NewsForm } from "../form";

export default async function EditarNoticia({ params }: { params: Promise<{ id: string }> }) {
  const news = await adminNewsById((await params).id);
  if (!news) notFound();
  return (
    <div className="max-w-3xl">
      <PageTitle title="Editar notícia">
        <div className="flex items-center gap-2">
          {news.published && <Link href={`/noticias/${news.slug}`} target="_blank" className="link">Ver no site <Icon name="external" /></Link>}
          <form action={deleteNews}><input type="hidden" name="id" value={news.id} /><DeleteButton /></form>
        </div>
      </PageTitle>
      <NewsForm news={news} />
    </div>
  );
}
