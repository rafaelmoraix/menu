import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard, ProgressBar } from "@/components/cards";
import { Cover } from "@/components/cover";
import { Icon } from "@/components/icon";
import { allLessons, formatHours, getCourses } from "@/lib/content";
import { courseProgress, getStudentState, requireViewer } from "@/lib/portal";

export const metadata: Metadata = { title: "Meu painel" };

function greeting() {
  const h = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hourCycle: "h23", timeZone: "America/Recife" }).format(new Date()));
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export default async function Painel({ searchParams }: { searchParams: Promise<{ senha?: string }> }) {
  const [{ profile }, { done, enrollments }, courses, { senha }] = await Promise.all([
    requireViewer(),
    getStudentState(),
    getCourses(),
    searchParams,
  ]);
  const firstName = profile.full_name.split(" ")[0] || "aluno(a)";
  const enrolledIds = new Set(enrollments.map((e) => e.course_id));
  const mine = courses.filter((c) => enrolledIds.has(c.id));
  const inProgress = mine.filter((c) => !enrollments.find((e) => e.course_id === c.id)?.completed_at);
  const others = courses.filter((c) => !enrolledIds.has(c.id));
  const certificates = enrollments.filter((e) => e.completed_at).length;
  const minutes = courses.flatMap(allLessons).filter((l) => done.has(l.id)).reduce((s, l) => s + l.duration_min, 0);

  const resume = inProgress[0] ?? others[0] ?? courses[0];
  const rp = resume ? courseProgress(resume, done) : null;
  const resumeModule = resume?.modules.findIndex((m) => m.lessons.some((l) => l.id === rp?.next.id)) ?? 0;
  const resumeLesson = resume ? allLessons(resume).findIndex((l) => l.id === rp?.next.id) : 0;

  return (
    <div className="px-[18px] pt-5 md:px-11 md:pt-8">
      <header className="flex items-center justify-between gap-4 md:items-end">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-orange text-lg font-extrabold text-white md:hidden">
            {firstName[0]?.toUpperCase()}
          </span>
          <div>
            <small className="block text-[13px] text-muted md:hidden">{greeting()},</small>
            <h1 className="serif text-[22px] font-semibold tracking-tight md:text-[46px]">
              <span className="hidden md:inline">{greeting()}, </span>
              <em className="text-orange">{firstName}.</em>
            </h1>
          </div>
        </div>
        {rp && rp.completed > 0 && rp.completed < rp.total && (
          <p className="hidden text-[16.5px] text-muted lg:block">
            {rp.total - rp.completed === 1 ? "Falta só 1 aula" : `Faltam só ${rp.total - rp.completed} aulas`} para concluir <b className="text-ink">{resume.title}</b>.
          </p>
        )}
      </header>

      {senha === "ok" && <p className="mt-5 rounded-xl bg-teal-l px-4 py-3 text-sm font-semibold text-teal-d">Senha alterada com sucesso.</p>}

      <div className="mt-6 grid gap-4 md:mt-8 xl:grid-cols-[1fr_400px] xl:gap-[22px]">
        {resume && rp && (
          <div className="overflow-hidden rounded-[24px] border border-line bg-white md:grid md:grid-cols-[300px_1fr] md:gap-7 md:p-3.5">
            <Link href={`/portal/cursos/${resume.slug}/${rp.next.id}`} className="relative block h-44 overflow-hidden md:h-full md:min-h-[260px] md:rounded-[18px]">
              <Cover src={resume.cover_url} tone={resume.category} />
              <span className="absolute top-1/2 left-1/2 grid size-[68px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-orange text-white shadow-[0_0_0_10px_rgba(255,255,255,.25)]">
                <Icon name="play" className="ml-1 size-7" />
              </span>
            </Link>
            <div className="flex flex-col items-start p-5 md:py-5 md:pr-5 md:pl-0">
              <span className="text-[11.5px] font-extrabold tracking-[.18em] text-teal-d">
                {rp.completed ? "CONTINUE DE ONDE PAROU" : "COMECE POR AQUI"}
              </span>
              <h2 className="serif mt-2 text-[24px] leading-tight font-semibold tracking-tight md:text-[32px]">{resume.title}</h2>
              <p className="mt-2 mb-5 text-[14.5px] text-muted">
                Módulo {resumeModule + 1} · Aula {resumeLesson + 1} de {rp.total} — <b className="font-semibold text-ink">{rp.next.title}</b>
              </p>
              <ProgressBar value={rp.percent} className="h-2.5" />
              <div className="mt-2 flex w-full justify-between text-[13px] font-semibold text-muted">
                <span>{rp.completed} de {rp.total} aulas</span>
                <b className="text-ink">{rp.percent}%</b>
              </div>
              <Link href={`/portal/cursos/${resume.slug}/${rp.next.id}`} className="btn btn-orange mt-5 w-full md:w-auto">
                {rp.completed ? "Continuar aula" : "Começar curso"} <Icon name="arrow" />
              </Link>
            </div>
          </div>
        )}
        <div className="grid grid-cols-3 gap-2.5 xl:grid-cols-2 xl:gap-4">
          <Stat icon="book" tone="bg-orange-l text-orange-d" value={String(inProgress.length)} label="em andamento" />
          <Stat icon="clock" tone="bg-teal-l text-teal-d" value={formatHours(minutes)} label="estudadas" />
          <Stat icon="award" tone="bg-blue-l text-blue" value={String(certificates)} label="certificados" />
          <Link href="/portal/certificados" className="hidden rounded-[22px] bg-ink p-5 text-white xl:block">
            <span className="mb-4 grid size-[42px] place-items-center rounded-xl bg-white/10"><Icon name="download" /></span>
            <b className="serif block text-xl leading-tight">Meus certificados</b>
            <span className="text-[13px] text-white/60">Baixe e compartilhe</span>
          </Link>
        </div>
      </div>

      {mine.length > 0 && (
        <section>
          <SectionHead title="Meus cursos" href="/portal/cursos" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-[22px]">
            {mine.map((c) => (
              <CourseCard key={c.id} course={c} progress={courseProgress(c, done).percent} href={`/portal/cursos/${c.slug}`} />
            ))}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section>
          <SectionHead title="Descubra novos cursos" href="/portal/cursos" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((c) => <CourseCard key={c.id} course={c} href={`/portal/cursos/${c.slug}`} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ icon, tone, value, label }: { icon: "book" | "clock" | "award"; tone: string; value: string; label: string }) {
  return (
    <div className="rounded-[18px] border border-line bg-white p-3.5 md:rounded-[22px] md:p-5">
      <span className={`mb-3 hidden size-[42px] place-items-center rounded-xl md:grid ${tone}`}><Icon name={icon} /></span>
      <b className="serif block text-[26px] leading-none font-semibold md:text-[34px]">{value}</b>
      <span className="mt-1 block text-xs text-muted md:text-[13px]">{label}</span>
    </div>
  );
}

function SectionHead({ title, href }: { title: string; href: string }) {
  return (
    <div className="mt-10 mb-4 flex items-center justify-between">
      <h2 className="serif text-[22px] font-semibold tracking-tight md:text-[28px]">{title}</h2>
      <Link href={href} className="link">Ver todos <Icon name="arrow" /></Link>
    </div>
  );
}
