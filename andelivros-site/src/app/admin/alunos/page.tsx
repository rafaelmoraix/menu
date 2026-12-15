import { adminCourses, adminStudents } from "@/lib/admin";
import { formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/portal";
import { setRole } from "../actions";
import { PageTitle } from "../fields";

export default async function AdminAlunos() {
  const [students, courses, me] = await Promise.all([adminStudents(), adminCourses(), requireAdmin()]);
  const title = new Map(courses.map((c) => [c.id, c.title]));
  return (
    <>
      <PageTitle title={`Alunos (${students.length})`} />
      <div className="card divide-y divide-line overflow-hidden">
        {students.map((s) => (
          <div key={s.id} className="flex flex-col gap-2 p-5 md:flex-row md:items-center md:gap-6">
            <div className="md:w-64">
              <b className="block">{s.full_name || "(sem nome)"}</b>
              <span className="text-sm text-muted">{s.city ?? "—"} · desde {formatDate(s.created_at)}</span>
            </div>
            <div className="flex flex-1 flex-wrap gap-1.5">
              {s.enrollments.map((e) => (
                <span key={e.course_id} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${e.completed_at ? "bg-teal-l text-teal-d" : "bg-paper text-muted"}`}>
                  {e.completed_at ? "✓ " : ""}{title.get(e.course_id) ?? "Curso"}
                </span>
              ))}
              {s.enrollments.length === 0 && <span className="text-sm text-muted">Nenhum curso iniciado</span>}
            </div>
            {s.id !== me.profile.id && (
              <form action={setRole} className="flex items-center gap-2 text-sm">
                <input type="hidden" name="id" value={s.id} />
                <input type="hidden" name="role" value={s.role === "admin" ? "aluno" : "admin"} />
                {s.role === "admin" && <span className="rounded-full bg-orange-l px-2.5 py-1 text-xs font-bold text-orange-d">Admin</span>}
                <button className="rounded-xl px-3 py-2 font-semibold text-muted hover:bg-paper hover:text-ink">
                  {s.role === "admin" ? "Remover admin" : "Tornar admin"}
                </button>
              </form>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
