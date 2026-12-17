import type { MetadataRoute } from "next";
import { getCourses, getNews } from "@/lib/content";
import { getPartnerships } from "@/lib/transparencia";
import { transparencySections } from "@/lib/transparencia-sections";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();
  const fixed = [
    "", "/institucional", "/quem-somos", "/eventos", "/noticias", "/videos", "/cursos", "/transparencia", "/transparencia/dados",
    "/acesso-a-informacao", "/perguntas-frequentes", "/contato", "/certificado",
  ];
  const [news, courses] = await Promise.all([getNews().catch(() => []), getCourses().catch(() => [])]);
  return [
    ...fixed.map((p) => ({ url: `${base}${p}`, lastModified: now })),
    ...transparencySections.filter((s) => s.kind !== "lai").map((s) => ({ url: `${base}/transparencia/${s.slug}`, lastModified: now })),
    ...getPartnerships().map((p) => ({ url: `${base}/transparencia/parcerias/${p.slug}`, lastModified: now })),
    ...news.map((n) => ({ url: `${base}/noticias/${n.slug}`, lastModified: new Date(n.published_at ?? now) })),
    ...courses.map((c) => ({ url: `${base}/cursos/${c.slug}`, lastModified: now })),
  ];
}
