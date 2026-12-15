import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover } from "@/components/cover";
import { Icon } from "@/components/icon";
import { getNewsBySlug } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const news = await getNewsBySlug((await params).slug);
  return news ? { title: news.title, description: news.excerpt } : {};
}

export default async function Noticia({ params }: Props) {
  const news = await getNewsBySlug((await params).slug);
  if (!news) notFound();
  return (
    <article className="bg-cream pb-16 md:pb-24">
      <div className="wrap max-w-[860px] pt-8 md:pt-14">
        <Link href="/noticias" className="link mb-6"><Icon name="back" /> Todas as notícias</Link>
        <div className="flex items-center gap-3 text-xs font-bold tracking-[.12em] text-muted uppercase">
          <span className="rounded-full bg-orange-l px-2.5 py-1 text-orange-d">{news.category}</span>
          {formatDate(news.published_at)}
        </div>
        <h1 className="serif mt-4 text-[32px] leading-[1.1] font-semibold tracking-tight md:text-[48px]">{news.title}</h1>
        {news.excerpt && <p className="mt-4 text-lg leading-relaxed text-muted">{news.excerpt}</p>}
        <div className="my-8 h-56 overflow-hidden rounded-[24px] md:h-[420px]">
          <Cover src={news.cover_url} tone={news.category} alt={news.title} iconSize="size-16" />
        </div>
        <div className="prose-andelivros">
          {news.body.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <a href={whatsappLink(`Vi esta notícia no site da Andelivros: ${news.title}`)} className="btn btn-ghost mt-6" target="_blank" rel="noopener noreferrer">
          <Icon name="whatsapp" /> Compartilhar no WhatsApp
        </a>
      </div>
    </article>
  );
}
