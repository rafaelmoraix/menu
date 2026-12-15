import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { adminCourses, adminEvents, adminMessages, adminNews, adminStudents } from "@/lib/admin";
import { PageTitle } from "./fields";

export default async function AdminHome() {
  const [news, events, courses, messages, students] = await Promise.all([adminNews(), adminEvents(), adminCourses(), adminMessages(), adminStudents()]);
  const enrollments = students.flatMap((s) => s.enrollments);
  const cards: [string, string, IconName, string, string][] = [
    ["Alunos cadastrados", String(students.length), "users", "/admin/alunos", "bg-orange-l text-orange-d"],
    ["Matrículas em cursos", String(enrollments.length), "book", "/admin/alunos", "bg-teal-l text-teal-d"],
    ["Certificados emitidos", String(enrollments.filter((e) => e.completed_at).length), "award", "/admin/alunos", "bg-blue-l text-blue"],
    ["Mensagens não lidas", String(messages.filter((m) => !m.read).length), "mail", "/admin/mensagens", "bg-orange text-white"],
  ];
  const shortcuts: [string, string, IconName][] = [
    ["Nova notícia", "/admin/noticias/novo", "news"],
    ["Novo evento", "/admin/eventos/novo", "calendar"],
    ["Publicar documento", "/admin/documentos", "file"],
    ["Novo curso", "/admin/cursos/novo", "cap"],
  ];
  return (
    <>
      <PageTitle title="Visão geral" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        {cards.map(([label, value, icon, href, tone]) => (
          <Link key={label} href={href} className="card p-4 hover:border-orange md:p-6">
            <span className={`mb-4 grid size-11 place-items-center rounded-xl ${tone}`}><Icon name={icon} /></span>
            <b className="serif block text-4xl leading-none font-semibold">{value}</b>
            <span className="mt-1.5 block text-sm text-muted">{label}</span>
          </Link>
        ))}
      </div>
      <h2 className="serif mt-10 mb-4 text-2xl font-semibold">Atalhos</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {shortcuts.map(([label, href, icon]) => (
          <Link key={href} href={href} className="flex items-center gap-3 rounded-2xl bg-ink p-4 font-bold text-white hover:bg-black">
            <Icon name={icon} className="size-5 text-orange" /> {label}
          </Link>
        ))}
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <Summary title="Notícias" href="/admin/noticias" items={news.slice(0, 4).map((n) => [n.title, n.published ? "Publicada" : "Rascunho"])} />
        <Summary title="Eventos" href="/admin/eventos" items={events.slice(0, 4).map((e) => [e.title, e.published ? "Publicado" : "Rascunho"])} />
        <Summary title="Cursos" href="/admin/cursos" items={courses.slice(0, 4).map((c) => [c.title, c.published ? "Publicado" : "Rascunho"])} />
      </div>
    </>
  );
}

function Summary({ title, href, items }: { title: string; href: string; items: [string, string][] }) {
  return (
    <div className="card p-5">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="serif text-xl font-semibold">{title}</h3>
        <Link href={href} className="link">Gerenciar <Icon name="arrow" /></Link>
      </div>
      <ul className="divide-y divide-line text-sm">
        {items.map(([t, s]) => (
          <li key={t} className="flex justify-between gap-3 py-2.5"><span className="line-clamp-1">{t}</span><span className="shrink-0 text-muted">{s}</span></li>
        ))}
        {items.length === 0 && <li className="py-2.5 text-muted">Nada cadastrado ainda.</li>}
      </ul>
    </div>
  );
}
