import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { allLessons, getCourses } from "./content";
import { demoInitialProgress, demoProfile } from "./demo";
import { DEMO_COOKIE, DEMO_PROGRESS_COOKIE } from "./demo-session";
import { isSupabaseConfigured } from "./supabase/config";
import { createClient } from "./supabase/server";
import type { CourseWithModules, Enrollment, Profile } from "./types";

export type Viewer = { profile: Profile; demo: boolean };

/** Quem está logado (ou null). Em modo demonstração, a aluna de exemplo. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (!isSupabaseConfigured) {
    const jar = await cookies();
    return jar.get(DEMO_COOKIE) ? { profile: demoProfile, demo: true } : null;
  }
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, city, role")
    .eq("id", auth.user.id)
    .single();
  return {
    profile: {
      ...(profile ?? { id: auth.user.id, full_name: "", city: null, role: "aluno" }),
      email: auth.user.email,
    },
    demo: false,
  };
});

export async function requireViewer() {
  const viewer = await getViewer();
  if (!viewer) redirect("/entrar");
  return viewer;
}

export async function requireAdmin() {
  const viewer = await requireViewer();
  if (viewer.profile.role !== "admin") redirect("/portal");
  return viewer;
}

/** Aulas concluídas e matrículas do aluno logado. */
export const getStudentState = cache(async () => {
  const viewer = await requireViewer();
  if (viewer.demo) {
    const jar = await cookies();
    let done: string[] = demoInitialProgress;
    try {
      const raw = jar.get(DEMO_PROGRESS_COOKIE)?.value;
      if (raw) done = JSON.parse(raw);
    } catch {}
    const courses = await getCourses();
    const enrollments: Enrollment[] = courses
      .filter((c) => allLessons(c).some((l) => done.includes(l.id)))
      .map((c) => {
        const complete = allLessons(c).every((l) => done.includes(l.id));
        return {
          course_id: c.id,
          enrolled_at: "2026-09-01T12:00:00Z",
          completed_at: complete ? new Date().toISOString() : null,
          certificate_code: `demo-${c.id}`,
        };
      });
    return { done: new Set(done), enrollments };
  }

  const supabase = await createClient();
  const [{ data: progress }, { data: enrollments }] = await Promise.all([
    supabase.from("lesson_progress").select("lesson_id").eq("user_id", viewer.profile.id),
    supabase
      .from("enrollments")
      .select("course_id, enrolled_at, completed_at, certificate_code")
      .eq("user_id", viewer.profile.id)
      .order("enrolled_at", { ascending: false }),
  ]);
  return {
    done: new Set((progress ?? []).map((p) => p.lesson_id as string)),
    enrollments: (enrollments ?? []) as Enrollment[],
  };
});

export function courseProgress(course: CourseWithModules, done: Set<string>) {
  const lessons = allLessons(course);
  const completed = lessons.filter((l) => done.has(l.id)).length;
  const next = lessons.find((l) => !done.has(l.id)) ?? lessons[lessons.length - 1];
  return {
    total: lessons.length,
    completed,
    percent: lessons.length ? Math.round((completed / lessons.length) * 100) : 0,
    next,
  };
}

export async function getLessonMaterials(lessonId: string) {
  const viewer = await requireViewer();
  if (viewer.demo) {
    const courses = await getCourses();
    return courses.flatMap(allLessons).find((l) => l.id === lessonId)?.lesson_materials ?? [];
  }
  const supabase = await createClient();
  const { data } = await supabase.from("lesson_materials").select("id, title, url, size_label").eq("lesson_id", lessonId);
  return data ?? [];
}
