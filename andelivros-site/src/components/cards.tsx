import Link from "next/link";
import { courseMinutes, formatHours, allLessons } from "@/lib/content";
import { formatDate, formatDay, formatMonthShort, formatRange } from "@/lib/format";
import type { CourseWithModules, EventItem, News, Video } from "@/lib/types";
import { Cover } from "./cover";
import { Icon } from "./icon";

export const categoryColor: Record<string, string> = {
  Leitura: "text-orange-d",
  Infância: "text-teal-d",
  Cultura: "text-blue",
  Mercado: "text-[#7b4bd6]",
  Escrita: "text-[#b8325f]",
};

export function NewsCard({ news }: { news: News }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[20px] bg-white text-ink shadow-[0_20px_40px_-28px_rgba(0,0,0,.45)]">
      <Link href={`/noticias/${news.slug}`} className="relative block h-44 md:h-52" tabIndex={-1}>
        <Cover src={news.cover_url} tone={news.category} alt={`Imagem da notícia: ${news.title}`} />
        <span className="absolute top-3.5 left-3.5 rounded-full bg-orange px-3 py-1.5 text-[11px] font-extrabold tracking-[.1em] text-white uppercase">
          {news.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <span className="flex items-center gap-1.5 text-[13px] font-semibold text-muted">
          <Icon name="clock" className="size-[15px]" />
          {formatDate(news.published_at)}
        </span>
        <h3 className="serif mt-2.5 mb-4 text-xl leading-snug font-semibold md:text-[22px]">
          <Link href={`/noticias/${news.slug}`} className="hover:text-orange-d">{news.title}</Link>
        </h3>
        <Link href={`/noticias/${news.slug}`} className="link mt-auto">
          Leia mais <Icon name="arrow" />
        </Link>
      </div>
    </article>
  );
}

export function EventCard({ event }: { event: EventItem }) {
  return (
    <article className="relative h-[340px] overflow-hidden rounded-[24px] text-white md:h-[400px]">
      <Cover src={event.cover_url} tone={event.kind} alt={`Imagem do evento ${event.title}`} className="absolute inset-0" iconSize="size-16" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent from-30% to-black/85" />
      <div className="absolute top-5 left-5 rounded-2xl bg-white px-3.5 py-2.5 text-center leading-none text-ink">
        <b className="serif block text-[28px]">{formatDay(event.starts_at)}</b>
        <span className="text-[11px] font-extrabold tracking-[.12em] text-orange-d">{formatMonthShort(event.starts_at)}</span>
      </div>
      <div className="absolute inset-x-6 bottom-6">
        <span className="mb-3 inline-block rounded-full bg-orange px-3 py-1.5 text-[11px] font-extrabold tracking-[.12em] uppercase">{event.kind}</span>
        <h3 className="serif text-[32px] leading-none font-semibold">{event.title}</h3>
        <p className="mt-2 flex items-center gap-2 text-[15px] opacity-85">
          <Icon name="pin" className="size-4" />
          {event.location} · {formatRange(event.starts_at, event.ends_at)}
        </p>
      </div>
    </article>
  );
}

export function CourseRow({ course, href }: { course: CourseWithModules; href?: string }) {
  const lessons = allLessons(course).length;
  return (
    <Link href={href ?? `/cursos/${course.slug}`} className="group grid grid-cols-[80px_1fr] items-center gap-3.5 rounded-[18px] border border-line bg-white p-2.5 hover:border-orange md:grid-cols-[110px_1fr_auto] md:gap-[18px] md:p-3">
      <div className="h-[72px] overflow-hidden rounded-xl md:h-[84px]">
        <Cover src={course.cover_url} tone={course.category} alt={`Capa do curso ${course.title}`} iconSize="size-6" />
      </div>
      <div>
        <small className={`text-[11px] font-extrabold tracking-[.1em] uppercase ${categoryColor[course.category] ?? "text-muted"}`}>{course.category}</small>
        <h4 className="serif mt-0.5 mb-1 text-[17px] leading-snug font-semibold md:text-[19px]">{course.title}</h4>
        <span className="text-[13px] text-muted">{lessons} aulas · {formatHours(courseMinutes(course))}</span>
      </div>
      <span className="mr-2 hidden size-11 place-items-center rounded-full bg-orange-l text-orange-d transition group-hover:bg-orange group-hover:text-white md:grid">
        <Icon name="arrow" className="size-[18px]" />
      </span>
    </Link>
  );
}

export function CourseCard({ course, progress, href }: { course: CourseWithModules; progress?: number; href?: string }) {
  const lessons = allLessons(course).length;
  return (
    <Link href={href ?? `/cursos/${course.slug}`} className="group flex flex-col overflow-hidden rounded-[22px] border border-line bg-white hover:border-orange">
      <div className="relative h-36 md:h-40">
        <Cover src={course.cover_url} tone={course.category} alt={`Capa do curso ${course.title}`} />
        <span className="absolute top-3.5 left-3.5 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-extrabold tracking-[.1em] text-teal-d">GRATUITO</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <small className={`text-[11px] font-extrabold tracking-[.1em] uppercase ${categoryColor[course.category] ?? "text-muted"}`}>{course.category}</small>
        <h3 className="serif mt-1 text-xl leading-snug font-semibold group-hover:text-orange-d">{course.title}</h3>
        <p className="mt-2 mb-4 line-clamp-2 text-sm text-muted">{course.summary}</p>
        {progress !== undefined ? (
          <div className="mt-auto">
            <ProgressBar value={progress} />
            <div className="mt-2 flex justify-between text-[13px] font-semibold text-muted">
              <span>{lessons} aulas</span>
              <b className="text-ink">{progress}%</b>
            </div>
          </div>
        ) : (
          <div className="mt-auto flex gap-4 text-[13px] font-medium text-muted">
            <span className="flex items-center gap-1.5"><Icon name="play" className="size-3.5" />{lessons} aulas</span>
            <span className="flex items-center gap-1.5"><Icon name="clock" className="size-[15px]" />{formatHours(courseMinutes(course))}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export function ProgressBar({ value, color = "from-orange to-[#f6ae4e]", className = "h-2" }: { value: number; color?: string; className?: string }) {
  return (
    <div className={`w-full overflow-hidden rounded-full bg-[#f1eadf] ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full bg-gradient-to-r ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

export function VideoCard({ video, big = false, fallback }: { video: Video; big?: boolean; fallback?: string }) {
  const href = video.youtube_id ? `https://www.youtube.com/watch?v=${video.youtube_id}` : undefined;
  const thumb = video.youtube_id ? `https://i.ytimg.com/vi/${video.youtube_id}/hqdefault.jpg` : (fallback ?? null);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`relative block overflow-hidden rounded-[22px] text-white ${big ? "h-56 md:h-full md:min-h-[440px]" : "h-40 md:h-full"}`}
    >
      <Cover src={thumb} tone={video.label === "Fliagreste" ? "Festival" : "Feira"} alt={`Miniatura do vídeo ${video.title}`} className="absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent from-35% to-black/85" />
      <span className={`absolute top-[42%] left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-[#ff0033] ${big ? "h-[54px] w-[76px]" : "h-10 w-14"}`}>
        <Icon name="play" className={big ? "size-6" : "size-[18px]"} />
      </span>
      <div className={`absolute ${big ? "inset-x-6 bottom-5" : "inset-x-3.5 bottom-3"}`}>
        <small className="text-xs font-semibold opacity-75">{video.label}</small>
        <h3 className={`serif mt-1 leading-tight font-semibold ${big ? "text-[21px] md:text-[28px]" : "text-[15px] md:text-[19px]"}`}>{video.title}</h3>
      </div>
    </a>
  );
}
