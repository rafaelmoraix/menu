import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { adminCourseById } from "@/lib/admin";
import { allLessons, courseMinutes, formatHours } from "@/lib/content";
import type { Lesson } from "@/lib/types";
import { deleteCourse, deleteLesson, deleteMaterial, deleteModule, saveLesson, saveModule } from "../../actions";
import { Area, PageTitle, Text } from "../../fields";
import { AdminForm, DeleteButton, SubmitButton } from "../../ui";
import { CourseForm } from "../course-form";

export default async function EditarCurso({ params }: { params: Promise<{ id: string }> }) {
  const course = await adminCourseById((await params).id);
  if (!course) notFound();
  return (
    <>
      <PageTitle title={course.title}>
        <div className="flex items-center gap-2">
          {course.published && <Link href={`/cursos/${course.slug}`} target="_blank" className="link">Ver no site <Icon name="external" /></Link>}
          <form action={deleteCourse}><input type="hidden" name="id" value={course.id} /><DeleteButton label="Excluir curso" confirmText="Excluir o curso, todas as aulas e o progresso dos alunos?" /></form>
        </div>
      </PageTitle>
      <div className="grid gap-8 xl:grid-cols-[1fr_1.15fr]">
        <section>
          <h2 className="serif mb-3 text-2xl font-semibold">Dados do curso</h2>
          <CourseForm course={course} />
        </section>
        <section>
          <h2 className="serif mb-1 text-2xl font-semibold">Módulos e aulas</h2>
          <p className="mb-4 text-sm text-muted">{course.modules.length} módulos · {allLessons(course).length} aulas · {formatHours(courseMinutes(course))}. As aulas usam vídeos do YouTube (podem ser “não listados”).</p>
          <div className="space-y-4">
            {course.modules.map((m, mi) => (
              <div key={m.id} className="card overflow-hidden">
                <details className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4">
                    <b className="flex-1">{mi + 1}. {m.title}</b>
                    <span className="text-xs font-bold text-orange-d group-open:hidden">editar módulo</span>
                  </summary>
                  <div className="flex flex-col gap-3 px-5 pb-5 sm:flex-row sm:items-end">
                    <AdminForm action={saveModule} className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
                      <input type="hidden" name="id" value={m.id} />
                      <div className="flex-1"><Text label="Nome do módulo" name="title" defaultValue={m.title} /></div>
                      <div className="sm:w-24"><Text label="Ordem" name="position" type="number" defaultValue={m.position} /></div>
                      <SubmitButton />
                    </AdminForm>
                    <form action={deleteModule}><input type="hidden" name="id" value={m.id} /><DeleteButton confirmText="Excluir o módulo e todas as aulas dele?" /></form>
                  </div>
                </details>
                <ul className="divide-y divide-line">
                  {m.lessons.map((l) => <LessonEditor key={l.id} lesson={l} />)}
                </ul>
                <details className="border-t border-line bg-cream/60">
                  <summary className="cursor-pointer list-none px-5 py-3.5 text-sm font-bold text-orange-d"><Icon name="plus" className="inline size-4" /> Adicionar aula</summary>
                  <LessonFields moduleId={m.id} position={m.lessons.length + 1} />
                </details>
              </div>
            ))}
            <AdminForm action={saveModule} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-end" resetOnOk okText="Módulo criado.">
              <input type="hidden" name="course_id" value={course.id} />
              <input type="hidden" name="position" value={course.modules.length + 1} />
              <div className="flex-1"><Text label="Novo módulo" name="title" placeholder="Ex.: Práticas em sala de aula" /></div>
              <SubmitButton><Icon name="plus" /> Adicionar módulo</SubmitButton>
            </AdminForm>
          </div>
        </section>
      </div>
    </>
  );
}

function LessonEditor({ lesson }: { lesson: Lesson }) {
  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3 text-sm">
          <Icon name={lesson.youtube_id ? "play" : "clock"} className={`size-4 ${lesson.youtube_id ? "text-teal-d" : "text-muted"}`} />
          <span className="flex-1">{lesson.position}. {lesson.title}</span>
          {!lesson.youtube_id && <span className="text-xs font-semibold text-orange-d">sem vídeo</span>}
          <span className="text-xs text-muted">{lesson.duration_min} min</span>
        </summary>
        <LessonFields lesson={lesson} />
        <div className="flex flex-wrap items-center gap-2 px-5 pb-4">
          {(lesson.lesson_materials ?? []).map((mat) => (
            <form key={mat.id} action={deleteMaterial} className="flex items-center gap-1 rounded-xl bg-paper pl-3 text-sm">
              <Icon name="file" className="size-4" /> {mat.title}
              <input type="hidden" name="id" value={mat.id} />
              <DeleteButton label="" confirmText="Remover este material?" />
            </form>
          ))}
          <form action={deleteLesson} className="ml-auto"><input type="hidden" name="id" value={lesson.id} /><DeleteButton label="Excluir aula" /></form>
        </div>
      </details>
    </li>
  );
}

function LessonFields({ lesson, moduleId, position }: { lesson?: Lesson; moduleId?: string; position?: number }) {
  return (
    <AdminForm action={saveLesson} className="space-y-3 px-5 pt-1 pb-4" resetOnOk={!lesson} okText={lesson ? "Aula salva." : "Aula adicionada."}>
      <input type="hidden" name="id" value={lesson?.id ?? ""} />
      <input type="hidden" name="module_id" value={moduleId ?? ""} />
      <Text label="Título da aula" name="title" defaultValue={lesson?.title} required />
      <Text label="Link do vídeo no YouTube" name="youtube" defaultValue={lesson?.youtube_id ? `https://youtu.be/${lesson.youtube_id}` : ""} placeholder="https://youtu.be/..." />
      <div className="grid grid-cols-2 gap-3">
        <Text label="Duração (min)" name="duration_min" type="number" defaultValue={lesson?.duration_min ?? 10} />
        <Text label="Ordem" name="position" type="number" defaultValue={lesson?.position ?? position} />
      </div>
      <Area label="Descrição" name="description" defaultValue={lesson?.description} rows={3} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Text label="Material: nome (opcional)" name="material_title" placeholder="Roteiro da aula (PDF)" />
        <Text label="Material: link" name="material_url" placeholder="https://drive.google.com/..." />
      </div>
      <SubmitButton>{lesson ? "Salvar aula" : "Adicionar aula"}</SubmitButton>
    </AdminForm>
  );
}
