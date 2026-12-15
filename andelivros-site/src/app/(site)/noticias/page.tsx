import type { Metadata } from "next";
import { NewsCard } from "@/components/cards";
import { PageHero } from "@/components/page-hero";
import { getNews } from "@/lib/content";

export const metadata: Metadata = { title: "Notícias" };

export default async function Noticias() {
  const news = await getNews();
  return (
    <>
      <PageHero image="/img/leitor.webp" kicker="Fique por dentro" title="Notícias" accent="do mundo do livro" />
      <section className="bg-cream py-12 md:py-20">
        <div className="wrap">
          {news.length === 0 ? (
            <p className="text-center text-muted">Nenhuma notícia publicada ainda.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-[22px]">
              {news.map((n) => <NewsCard key={n.id} news={n} />)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
