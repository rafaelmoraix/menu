import { notFound, redirect } from "next/navigation";
import { getCourseBySlug } from "@/lib/content";
import { courseProgress, getStudentState } from "@/lib/portal";

// Abrir um curso leva direto para a próxima aula não assistida.
export default async function AbrirCurso({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();
  const { done } = await getStudentState();
  const { next } = courseProgress(course, done);
  if (!next) notFound();
  redirect(`/portal/cursos/${slug}/${next.id}`);
}
