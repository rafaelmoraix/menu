import Link from "next/link";
import { Icon } from "@/components/icon";
import { adminCourses } from "@/lib/admin";
import { allLessons } from "@/lib/content";
import { PageTitle } from "../fields";
import { RowLink, StatusPill } from "../list-table";

export default async function AdminCursos() {
  const courses = await adminCourses();
  return (
    <>
      <PageTitle title="Cursos">
        <Link href="/admin/cursos/novo" className="btn btn-orange"><Icon name="plus" /> Novo curso</Link>
      </PageTitle>
      <div className="card divide-y divide-line overflow-hidden">
        {courses.map((c) => (
          <RowLink key={c.id} href={`/admin/cursos/${c.id}`} title={c.title} meta={`${c.category} · ${c.modules.length} módulos · ${allLessons(c).length} aulas`} status={<StatusPill on={c.published} />} />
        ))}
        {courses.length === 0 && <p className="p-5 text-muted">Nenhum curso ainda.</p>}
      </div>
    </>
  );
}
