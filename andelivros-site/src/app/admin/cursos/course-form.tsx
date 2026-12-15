import type { Course } from "@/lib/types";
import { saveCourse } from "../actions";
import { Area, Check, CoverInput, Select, Text } from "../fields";
import { AdminForm, SubmitButton } from "../ui";

export function CourseForm({ course }: { course?: Course | null }) {
  return (
    <AdminForm action={saveCourse} className="card space-y-4 p-5 md:p-7">
      <input type="hidden" name="id" value={course?.id ?? ""} />
      <Text label="Nome do curso" name="title" defaultValue={course?.title} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Categoria" name="category" defaultValue={course?.category ?? "Leitura"} options={["Leitura", "Infância", "Cultura", "Escrita", "Mercado"]} />
        <Text label="Ordem no catálogo" name="position" type="number" defaultValue={course?.position ?? 0} />
      </div>
      <Area label="Resumo (uma frase)" name="summary" defaultValue={course?.summary} rows={2} />
      <Area label="Descrição completa" name="description" defaultValue={course?.description} rows={5} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Text label="Professor(a)" name="instructor_name" defaultValue={course?.instructor_name} hint="Aparece no certificado." />
        <Text label="Sobre o(a) professor(a)" name="instructor_bio" defaultValue={course?.instructor_bio} />
      </div>
      <CoverInput current={course?.cover_url} />
      <Text label="Endereço (slug)" name="slug" defaultValue={course?.slug} hint="Opcional. Gerado a partir do nome." />
      <Check label="Publicar (aparece no site e no portal)" name="published" defaultChecked={course?.published ?? false} />
      <SubmitButton>{course ? "Salvar curso" : "Criar curso e adicionar aulas"}</SubmitButton>
    </AdminForm>
  );
}
