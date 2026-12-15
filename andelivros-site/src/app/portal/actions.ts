"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { allLessons, getCourses } from "@/lib/content";
import { demoInitialProgress } from "@/lib/demo";
import { DEMO_PROGRESS_COOKIE } from "@/lib/demo-session";
import { requireViewer } from "@/lib/portal";
import { createClient } from "@/lib/supabase/server";

export async function setLessonDone(lessonId: string, done: boolean) {
  const viewer = await requireViewer();
  if (typeof lessonId !== "string" || lessonId.length > 64) throw new Error("aula inválida");

  if (viewer.demo) {
    const courses = await getCourses();
    if (!courses.some((c) => allLessons(c).some((l) => l.id === lessonId))) throw new Error("aula inválida");
    const jar = await cookies();
    let list: string[] = demoInitialProgress;
    try {
      const raw = jar.get(DEMO_PROGRESS_COOKIE)?.value;
      if (raw) list = JSON.parse(raw);
    } catch {}
    const set = new Set(list);
    if (done) set.add(lessonId);
    else set.delete(lessonId);
    jar.set(DEMO_PROGRESS_COOKIE, JSON.stringify([...set]), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  } else {
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_lesson_done", { p_lesson: lessonId, p_done: done });
    if (error) throw new Error("Não foi possível salvar o progresso.");
  }
  revalidatePath("/portal", "layout");
}

export type ProfileState = { ok?: boolean; error?: string };

export async function updateProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const viewer = await requireViewer();
  const full_name = String(form.get("full_name") ?? "").trim();
  const city = String(form.get("city") ?? "").trim();
  if (full_name.length < 2) return { error: "Informe seu nome completo." };
  if (viewer.demo) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: full_name.slice(0, 120), city: city.slice(0, 80) || null })
    .eq("id", viewer.profile.id);
  if (error) return { error: "Não foi possível salvar." };
  revalidatePath("/portal", "layout");
  return { ok: true };
}
