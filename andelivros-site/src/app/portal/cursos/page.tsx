import type { Metadata } from "next";
import { CourseCard } from "@/components/cards";
import { getCourses } from "@/lib/content";
import { courseProgress, getStudentState } from "@/lib/portal";

export const metadata: Metadata = { title: "Cursos" };

export default async function PortalCursos() {
  const [courses, { done, enrollments }] = await Promise.all([getCourses(), getStudentState()]);
  const enrolled = new Set(enrollments.map((e) => e.course_id));
  return (
    <div className="px-[18px] pt-6 md:px-11 md:pt-10">
      <h1 className="serif text-[30px] font-semibold tracking-tight md:text-[46px]">Cursos</h1>
      <p className="mt-1 text-muted">Todos gratuitos, com certificado ao concluir.</p>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-[22px]">
        {courses.map((c) => (
          <CourseCard key={c.id} course={c} href={`/portal/cursos/${c.slug}`} progress={enrolled.has(c.id) ? courseProgress(c, done).percent : undefined} />
        ))}
      </div>
    </div>
  );
}
