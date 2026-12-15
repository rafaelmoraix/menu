import type { Metadata } from "next";
import { VideoCard } from "@/components/cards";
import { Icon } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { getVideos } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Vídeos" };

const fallbacks = ["/img/danca.webp", "/img/maracatu.webp", "/img/clipe-selfie.webp", "/img/estande.webp"];

export default async function Videos() {
  const videos = await getVideos(60);
  return (
    <>
      <PageHero image="/img/danca.webp" kicker="Comunicação" title="Vídeos" text="Feiras, festivais, entrevistas e bastidores do mundo do livro no Nordeste." />
      <section className="bg-cream py-12 md:py-16">
        <div className="wrap">
          {videos.length === 0 ? (
            <p className="card p-6 text-muted">Nenhum vídeo publicado ainda.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((v, i) => (
                <div key={v.id} className="h-56">
                  <VideoCard video={v} fallback={fallbacks[i % fallbacks.length]} />
                </div>
              ))}
            </div>
          )}
          <a href={site.social.youtube} target="_blank" rel="noopener noreferrer" className="btn btn-dark mt-8">
            <Icon name="youtube" /> Ver canal no YouTube
          </a>
        </div>
      </section>
    </>
  );
}
