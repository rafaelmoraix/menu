import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryColor } from "@/components/cards";
import { Cover } from "@/components/cover";
import { Icon } from "@/components/icon";
import { allLessons, courseMinutes, formatHours, getCourseBySlug } from "@/lib/content";
import { getViewer } from "@/lib/portal";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourseBySlug((await params).slug);
  return course ? { title: course.title, description: course.summary } : {};
}

export default async function CursoPublico({ params }: Props) {
  const course = await getCourseBySlug((await params).slug);
  if (!course) notFound();
  const viewer = await getViewer();
  const start = `/portal/cursos/${course.slug}`;
  const lessons = allLessons(course);

  return (
    <>
      <section className="bg-navy text-white">
        <div className="wrap grid gap-8 py-10 md:grid-cols-[1.2fr_.8fr] md:items-center md:py-16">
          <div>
            <Link href="/cursos" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-white/70 hover:text-white">
              <Icon name="back" className="size-4" /> Todos os cursos
            </Link>
            <small className="block text-xs font-extrabold tracking-[.18em] text-teal-glow uppercase">Curso gratuito · {course.category}</small>
            <h1 className="serif mt-3 text-[34px] leading-[1.08] font-semibold tracking-tight md:text-[52px]">{course.title}</h1>
            <p className="mt-4 text-white/75 md:text-lg">{course.summary}</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
              <span className="flex items-center gap-2"><Icon name="play" className="size-4" />{lessons.length} aulas</span>
              <span className="flex items-center gap-2"><Icon name="clock" className="size-4" />{formatHours(courseMinutes(course))}</span>
              <span className="flex items-center gap-2"><Icon name="award" className="size-4" />Certificado</span>
            </div>
            <Link href={viewer ? start : `/cadastro?volta=${encodeURIComponent(start)}`} className="btn btn-orange mt-8 w-full !min-h-14 sm:w-auto">
              {viewer ? "Ir para o curso" : "Começar grátis"} <Icon name="arrow" />
            </Link>
          </div>
          <div className="h-56 overflow-hidden rounded-[24px] md:h-80">
            <Cover src={course.cover_url} tone={course.category} alt={course.title} iconSize="size-20" />
          </div>
        </div>
      </section>
      <section className="bg-cream py-12 md:py-20">
        <div className="wrap grid gap-10 md:grid-cols-[1.2fr_.8fr]">
          <div>
            <h2 className="serif mb-4 text-3xl font-semibold">Sobre o curso</h2>
            <p className="mb-10 text-[17px] leading-relaxed text-[#3b3934]">{course.description}</p>
            <h2 className="serif mb-4 text-3xl font-semibold">Conteúdo</h2>
            <div className="overflow-hidden rounded-[22px] border border-line bg-white">
              {course.modules.map((m, i) => (
                <div key={m.id} className="border-b border-line last:border-0">
                  <div className="flex justify-between px-5 py-4 font-bold">
                    <span>{i + 1}. {m.title}</span>
                    <small className="text-muted">{m.lessons.length} aulas</small>
                  </div>
                  <ul className="pb-3">
                    {m.lessons.map((l) => (
                      <li key={l.id} className="flex items-center gap-3 px-5 py-2 text-[15px] text-[#4a463f]">
                        <Icon name="play" className="size-3.5 text-muted" />
                        {l.title}
                        <span className="ml-auto text-xs text-muted">{l.duration_min} min</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <aside className="h-fit rounded-[22px] border border-line bg-white p-6">
            <small className={`text-xs font-extrabold tracking-[.12em] uppercase ${categoryColor[course.category] ?? ""}`}>Professor(a)</small>
            <b className="serif mt-2 block text-2xl">{course.instructor_name}</b>
            <p className="mt-2 text-muted">{course.instructor_bio}</p>
          </aside>
        </div>
      </section>
    </>
  );
}
