import "server-only";
import { demoCourses, demoEvents, demoNews, demoVideos } from "./demo";
import { isSupabaseConfigured } from "./supabase/config";
import { createPublicClient } from "./supabase/public";
import type { CourseWithModules, EventItem, News, Video } from "./types";

// Lê o conteúdo público do site. Sem Supabase configurado, devolve o conteúdo de exemplo.

export async function getNews(limit?: number): Promise<News[]> {
  if (!isSupabaseConfigured) return demoNews.slice(0, limit);
  let q = createPublicClient()
    .from("news")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function getNewsBySlug(slug: string): Promise<News | null> {
  if (!isSupabaseConfigured) return demoNews.find((n) => n.slug === slug) ?? null;
  const { data, error } = await createPublicClient()
    .from("news")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getEvents({ upcomingOnly = false, limit }: { upcomingOnly?: boolean; limit?: number } = {}): Promise<EventItem[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (!isSupabaseConfigured) {
    return demoEvents
      .filter((e) => !upcomingOnly || new Date(e.ends_at ?? e.starts_at) >= today)
      .slice(0, limit);
  }
  let q = createPublicClient()
    .from("events")
    .select("*")
    .eq("published", true)
    .order("starts_at", { ascending: true });
  const day = today.toISOString().slice(0, 10);
  if (upcomingOnly) q = q.or(`ends_at.gte.${day},and(ends_at.is.null,starts_at.gte.${day})`);
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function getVideos(limit = 3): Promise<Video[]> {
  if (!isSupabaseConfigured) return demoVideos.slice(0, limit);
  const { data, error } = await createPublicClient()
    .from("videos")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

const COURSE_SELECT =
  "*, modules(*, lessons(id, module_id, title, description, youtube_id, duration_min, position))";

function sortCourse(c: CourseWithModules): CourseWithModules {
  const modules = [...(c.modules ?? [])]
    .sort((a, b) => a.position - b.position)
    .map((m) => ({ ...m, lessons: [...(m.lessons ?? [])].sort((a, b) => a.position - b.position) }));
  return { ...c, modules };
}

export async function getCourses(): Promise<CourseWithModules[]> {
  if (!isSupabaseConfigured) return demoCourses;
  const { data, error } = await createPublicClient()
    .from("courses")
    .select(COURSE_SELECT)
    .eq("published", true)
    .order("position");
  if (error) throw error;
  return (data ?? []).map(sortCourse);
}

export async function getCourseBySlug(slug: string): Promise<CourseWithModules | null> {
  if (!isSupabaseConfigured) return demoCourses.find((c) => c.slug === slug) ?? null;
  const { data, error } = await createPublicClient()
    .from("courses")
    .select(COURSE_SELECT)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  return data ? sortCourse(data) : null;
}

// ───── utilidades de curso ─────
export const allLessons = (c: CourseWithModules) => c.modules.flatMap((m) => m.lessons);
export const courseMinutes = (c: CourseWithModules) =>
  allLessons(c).reduce((sum, l) => sum + l.duration_min, 0);
export const formatHours = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
};
