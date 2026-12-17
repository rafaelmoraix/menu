import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProgressBar } from "@/components/cards";
import { Icon } from "@/components/icon";
import { allLessons, getCourseBySlug } from "@/lib/content";
import { courseProgress, getLessonMaterials, getStudentState } from "@/lib/portal";
import { DoneToggle, NextBar } from "./lesson-actions";

type Props = { params: Promise<{ slug: string; lessonId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const course = await getCourseBySlug(slug);
  const lesson = course && allLessons(course).find((l) => l.id === lessonId);
  return { title: lesson ? `${lesson.title} · ${course.title}` : "Aula" };
}

export default async function Aula({ params }: Props) {
  const { slug, lessonId } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();
  const lessons = allLessons(course);
  const index = lessons.findIndex((l) => l.id === lessonId);
  if (index < 0) notFound();
  const lesson = lessons[index];
  const nextLesson = lessons[index + 1] ?? null;
  const moduleIndex = course.modules.findIndex((m) => m.id === lesson.module_id);

  const [{ done, enrollments }, materials] = await Promise.all([getStudentState(), getLessonMaterials(lesson.id)]);
  const progress = courseProgress(course, done);
  const isDone = done.has(lesson.id);
  const completed = enrollments.find((e) => e.course_id === course.id)?.completed_at;

  return (
    <div className="pb-24 md:pb-0">
      {/* barra superior */}
      <div className="flex items-center gap-3 bg-navy px-3.5 py-3 text-white md:gap-5 md:px-9 md:py-4">
        <Link href="/portal/cursos" className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10" aria-label="Voltar aos cursos">
          <Icon name="back" />
        </Link>
        <div className="min-w-0 flex-1">
          <small className="text-[11.5px] text-white/60">Módulo {moduleIndex + 1} · Aula {index + 1} de {lessons.length}</small>
          <b className="block truncate text-[14.5px] md:text-[15px]">{course.title}</b>
        </div>
        <div className="hidden items-center gap-3.5 text-[13px] text-white/70 md:flex">
          Seu progresso
          <div className="w-48"><ProgressBar value={progress.percent} className="h-2 !bg-white/15" /></div>
          <b className="text-white">{progress.percent}%</b>
        </div>
      </div>

      <div className="md:grid md:grid-cols-[1fr_380px] md:gap-7 md:px-9 md:py-7">
        <div>
          <div className="relative aspect-video w-full overflow-hidden bg-black md:rounded-[24px]">
            {lesson.youtube_id ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${lesson.youtube_id}?rel=0&modestbranding=1`}
                title={lesson.title}
                className="absolute inset-0 size-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-navy to-blue text-center text-white">
                <div>
                  <span className="mx-auto mb-3 grid size-16 place-items-center rounded-full bg-orange shadow-[0_0_0_10px_rgba(255,255,255,.15)]">
                    <Icon name="play" className="ml-1 size-7" />
                  </span>
                  <p className="text-sm text-white/70">Esta aula não tem vídeo. Leia o conteúdo e os materiais abaixo.</p>
                </div>
              </div>
            )}
          </div>

          <div className="px-[18px] pt-5 md:px-0 md:pt-6">
            <small className="text-[11.5px] font-extrabold tracking-[.18em] text-teal-d">AULA {index + 1}</small>
            <h1 className="serif mt-1.5 text-[26px] leading-tight font-semibold tracking-tight md:text-[34px]">{lesson.title}</h1>
            <p className="mt-2 text-[13.5px] text-muted">{course.instructor_name} · {lesson.duration_min} min</p>
            <div className="mt-5 hidden gap-3 md:flex">
              <DoneToggle lessonId={lesson.id} done={isDone} />
              {nextLesson && (
                <Link href={`/portal/cursos/${slug}/${nextLesson.id}`} className="btn btn-orange">Próxima aula <Icon name="arrow" /></Link>
              )}
            </div>

            {completed && (
              <Link href="/portal/certificados" className="mt-5 flex items-center gap-3 rounded-[18px] bg-ink p-4 text-white">
                <span className="grid size-11 place-items-center rounded-xl bg-orange"><Icon name="award" /></span>
                <span><b className="block">Parabéns, você concluiu o curso!</b><span className="text-sm text-white/65">Seu certificado está disponível.</span></span>
              </Link>
            )}

            <p className="mt-5 max-w-3xl text-[15.5px] leading-relaxed text-[#4a463f]">{lesson.description}</p>

            {materials.length > 0 && (
              <div className="mt-6 max-w-xl rounded-[18px] border border-line bg-white p-4">
                <h2 className="mb-1 text-[13px] font-extrabold tracking-[.12em] text-muted">MATERIAIS DA AULA</h2>
                {materials.map((m) => (
                  <a key={m.id} href={m.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 border-t border-line py-3 text-sm font-semibold first-of-type:border-0">
                    <span className="grid size-9 place-items-center rounded-[10px] bg-orange-l text-orange-d"><Icon name="file" className="size-[18px]" /></span>
                    <span>{m.title}{m.size_label && <small className="block text-xs font-medium text-muted">{m.size_label}</small>}</span>
                    <Icon name="download" className="ml-auto size-[18px] text-muted" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* lista de aulas */}
        <aside className="mt-8 border-t border-line bg-white md:mt-0 md:self-start md:overflow-hidden md:rounded-[24px] md:border">
          <div className="border-b border-line px-[18px] py-5 md:px-[22px]">
            <b className="serif text-[21px] font-semibold">Conteúdo do curso</b>
            <div className="mt-3 flex items-center gap-3 text-[13px] font-semibold text-muted">
              <ProgressBar value={progress.percent} className="h-2 flex-1" />
              <b className="text-ink">{progress.completed}/{progress.total}</b>
            </div>
          </div>
          {course.modules.map((m, mi) => {
            const count = m.lessons.filter((l) => done.has(l.id)).length;
            return (
              <div key={m.id} className="border-b border-line last:border-0">
                <div className="flex justify-between px-[18px] pt-4 pb-2 text-[13px] font-extrabold tracking-[.06em] text-muted uppercase md:px-[22px]">
                  <span>{mi + 1}. {m.title}</span>
                  <span>{count}/{m.lessons.length}</span>
                </div>
                {m.lessons.map((l) => {
                  const current = l.id === lesson.id;
                  const ok = done.has(l.id);
                  return (
                    <Link
                      key={l.id}
                      href={`/portal/cursos/${slug}/${l.id}`}
                      aria-current={current ? "page" : undefined}
                      className={`flex items-center gap-3 px-[18px] py-3 text-[15px] md:px-[22px] md:text-[14px] ${current ? "border-l-4 border-orange bg-orange-l pl-[14px] font-bold text-ink md:pl-[18px]" : ok ? "text-muted" : "text-[#3b3934] hover:bg-cream"}`}
                    >
                      <span className={`grid size-7 shrink-0 place-items-center rounded-full border-[1.5px] md:size-6 ${current ? "border-orange bg-orange text-white" : ok ? "border-teal bg-teal text-white" : "border-[#d6cdbd]"}`}>
                        {current ? <Icon name="play" className="ml-0.5 size-3" /> : ok ? <Icon name="check" className="size-3.5" strokeWidth={3.2} /> : null}
                      </span>
                      <span className="flex-1">{l.title}</span>
                      <span className="text-xs font-medium text-muted">{l.duration_min} min</span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </aside>
      </div>

      <NextBar lessonId={lesson.id} done={isDone} nextHref={nextLesson ? `/portal/cursos/${slug}/${nextLesson.id}` : null} />
    </div>
  );
}
