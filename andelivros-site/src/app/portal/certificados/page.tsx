import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { courseMinutes, formatHours, getCourses } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { courseProgress, getStudentState } from "@/lib/portal";

export const metadata: Metadata = { title: "Certificados" };

export default async function Certificados() {
  const [{ done, enrollments }, courses] = await Promise.all([getStudentState(), getCourses()]);
  const completed = enrollments.filter((e) => e.completed_at);
  const pending = enrollments.filter((e) => !e.completed_at);
  const byId = new Map(courses.map((c) => [c.id, c]));

  return (
    <div className="px-[18px] pt-6 md:px-11 md:pt-10">
      <h1 className="serif text-[30px] font-semibold tracking-tight md:text-[46px]">Certificados</h1>
      <p className="mt-1 text-muted">Conclua todas as aulas de um curso para liberar o certificado.</p>

      <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {completed.map((e) => {
          const c = byId.get(e.course_id);
          if (!c) return null;
          return (
            <div key={e.course_id} className="rounded-[22px] bg-ink p-6 text-white">
              <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-orange"><Icon name="award" className="size-6" /></span>
              <b className="serif block text-2xl leading-tight">{c.title}</b>
              <p className="mt-1 text-sm text-white/60">Concluído em {formatDate(e.completed_at!)} · {formatHours(courseMinutes(c))}</p>
              <Link href={`/certificado-impressao/${e.certificate_code}`} target="_blank" className="btn btn-orange mt-5 w-full sm:w-auto">
                <Icon name="download" /> Baixar certificado
              </Link>
            </div>
          );
        })}
        {pending.map((e) => {
          const c = byId.get(e.course_id);
          if (!c) return null;
          const p = courseProgress(c, done);
          return (
            <Link key={e.course_id} href={`/portal/cursos/${c.slug}`} className="rounded-[22px] border border-dashed border-[#d6cdbd] bg-white p-6">
              <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-cream text-muted"><Icon name="lock" className="size-6" /></span>
              <b className="serif block text-2xl leading-tight">{c.title}</b>
              <p className="mt-1 text-sm text-muted">{p.total - p.completed === 1 ? "Falta 1 aula" : `Faltam ${p.total - p.completed} aulas`} para liberar.</p>
              <span className="link mt-5">Continuar curso <Icon name="arrow" /></span>
            </Link>
          );
        })}
        {enrollments.length === 0 && (
          <div className="card p-6 md:col-span-2">
            <p className="text-muted">Você ainda não começou nenhum curso.</p>
            <Link href="/portal/cursos" className="btn btn-orange mt-4">Escolher um curso <Icon name="arrow" /></Link>
          </div>
        )}
      </div>
    </div>
  );
}
