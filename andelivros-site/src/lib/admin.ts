import "server-only";
import { demoCourses, demoEvents, demoNews, demoProfile, demoVideos } from "./demo";
import type { DocumentItem } from "./institutional";
import { requireAdmin } from "./portal";
import { createClient } from "./supabase/server";
import type { CourseWithModules, EventItem, News, Video } from "./types";

// Leituras do painel admin. Com Supabase, usa a sessão do admin (o RLS libera
// também o que ainda não foi publicado). Em demonstração, usa o conteúdo de exemplo.

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  read: boolean;
  created_at: string;
};

export type StudentRow = {
  id: string;
  full_name: string;
  city: string | null;
  role: string;
  created_at: string;
  enrollments: { course_id: string; completed_at: string | null }[];
};

async function db() {
  const viewer = await requireAdmin();
  return viewer.demo ? null : await createClient();
}

export async function adminNews(): Promise<News[]> {
  const s = await db();
  if (!s) return demoNews;
  const { data } = await s.from("news").select("*").order("published_at", { ascending: false });
  return data ?? [];
}

export async function adminNewsById(id: string): Promise<News | null> {
  const s = await db();
  if (!s) return demoNews.find((n) => n.id === id) ?? null;
  const { data } = await s.from("news").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function adminEvents(): Promise<EventItem[]> {
  const s = await db();
  if (!s) return demoEvents;
  const { data } = await s.from("events").select("*").order("starts_at", { ascending: false });
  return data ?? [];
}

export async function adminEventById(id: string): Promise<EventItem | null> {
  const s = await db();
  if (!s) return demoEvents.find((e) => e.id === id) ?? null;
  const { data } = await s.from("events").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function adminVideos(): Promise<Video[]> {
  const s = await db();
  if (!s) return demoVideos;
  const { data } = await s.from("videos").select("*").order("published_at", { ascending: false });
  return data ?? [];
}

export async function adminCourses(): Promise<CourseWithModules[]> {
  const s = await db();
  if (!s) return demoCourses;
  const { data } = await s
    .from("courses")
    .select("*, modules(*, lessons(*, lesson_materials(*)))")
    .order("position");
  return (data ?? []).map(sortCourse);
}

export async function adminCourseById(id: string): Promise<CourseWithModules | null> {
  const s = await db();
  if (!s) return demoCourses.find((c) => c.id === id) ?? null;
  const { data } = await s
    .from("courses")
    .select("*, modules(*, lessons(*, lesson_materials(*)))")
    .eq("id", id)
    .maybeSingle();
  return data ? sortCourse(data) : null;
}

function sortCourse(c: CourseWithModules): CourseWithModules {
  return {
    ...c,
    modules: [...(c.modules ?? [])]
      .sort((a, b) => a.position - b.position)
      .map((m) => ({ ...m, lessons: [...(m.lessons ?? [])].sort((a, b) => a.position - b.position) })),
  };
}

export async function adminMessages(): Promise<ContactMessage[]> {
  const s = await db();
  if (!s) {
    return [
      { id: "m1", name: "Escola Municipal Exemplo", email: "escola@exemplo.com", phone: null, subject: "Quero ser parceiro", message: "Gostaríamos de levar a Fenelivro para os nossos alunos. Como funciona a parceria?", read: false, created_at: new Date().toISOString() },
    ];
  }
  const { data } = await s.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200);
  return data ?? [];
}

export async function adminStudents(): Promise<StudentRow[]> {
  const s = await db();
  if (!s) {
    return [{ id: demoProfile.id, full_name: demoProfile.full_name, city: demoProfile.city, role: "admin", created_at: "2026-09-01T12:00:00Z", enrollments: [{ course_id: "c1", completed_at: null }] }];
  }
  const { data } = await s
    .from("profiles")
    .select("id, full_name, city, role, created_at")
    .order("created_at", { ascending: false })
    .limit(500);
  const { data: enr } = await s.from("enrollments").select("user_id, course_id, completed_at");
  return (data ?? []).map((p) => ({
    ...p,
    enrollments: (enr ?? []).filter((e) => e.user_id === p.id).map(({ course_id, completed_at }) => ({ course_id, completed_at })),
  }));
}

// ───── Institucional e documentos ─────
export async function adminSettings(): Promise<Record<string, string>> {
  const s = await db();
  if (!s) return {};
  const { data } = await s.from("settings").select("key, value");
  return Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
}

export async function adminDocuments(): Promise<DocumentItem[]> {
  const s = await db();
  if (!s) return [];
  const { data } = await s
    .from("documents")
    .select("*")
    .order("section")
    .order("reference_date", { ascending: false, nullsFirst: false });
  return data ?? [];
}

export type LaiRow = {
  id: string;
  protocol: string;
  requester_type: "pf" | "pj";
  name: string;
  cpf: string | null;
  cnpj: string | null;
  representative: string | null;
  email: string;
  phone: string | null;
  response_channel: "email" | "sede" | "correio";
  postal_address: string | null;
  description: string;
  attachment_path: string | null;
  received_on: string;
  deadline: string;
  status: string;
  created_at: string;
};

/** Pedidos de acesso à informação (só administradores, pelo RLS). */
export async function adminLaiRequests(): Promise<LaiRow[]> {
  const s = await db();
  if (!s) return [];
  const { data } = await s.from("lai_requests").select("*").order("created_at", { ascending: false }).limit(1000);
  return (data ?? []) as LaiRow[];
}
