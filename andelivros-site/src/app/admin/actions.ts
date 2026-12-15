"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { slugify } from "@/lib/format";
import { requireAdmin } from "@/lib/portal";
import { createClient } from "@/lib/supabase/server";

export type AdminState = { ok?: boolean; error?: string };

const DEMO_MSG = "Esta é uma versão de demonstração: as alterações não são salvas.";

const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);
const bool = (f: FormData, k: string) => f.get(k) === "on";
const int = (f: FormData, k: string) => Number.parseInt(String(f.get(k) ?? "0"), 10) || 0;

/** Aceita o link do YouTube inteiro ou só o código do vídeo. */
export async function parseYouTube(input: string): Promise<string | null> {
  const s = input.trim();
  if (!s) return null;
  const m = s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) ?? s.match(/^([\w-]{11})$/);
  return m ? m[1] : null;
}

async function admin() {
  const viewer = await requireAdmin();
  if (viewer.demo) return null;
  return createClient();
}

/** Envia a imagem do formulário (se houver) e devolve a URL pública. */
async function uploadCover(supabase: Awaited<ReturnType<typeof createClient>>, form: FormData, folder: string) {
  const file = form.get("cover_file");
  if (!(file instanceof File) || file.size === 0) return undefined;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Envie uma imagem JPG, PNG ou WEBP.");
  if (file.size > 5 * 1024 * 1024) throw new Error("A imagem deve ter no máximo 5 MB.");
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("imagens").upload(path, file, { contentType: file.type });
  if (error) throw new Error("Não foi possível enviar a imagem.");
  return supabase.storage.from("imagens").getPublicUrl(path).data.publicUrl;
}

function refreshSite() {
  revalidatePath("/", "layout");
}

function fail(e: unknown): AdminState {
  const msg = e instanceof Error ? e.message : "";
  if (/duplicate key|unique/i.test(msg)) return { error: "Já existe um item com esse endereço (slug). Mude o título ou o slug." };
  return { error: msg && !/^[a-z_]+:/.test(msg) ? msg : "Não foi possível salvar." };
}

// ───────────── Notícias ─────────────
export async function saveNews(_: AdminState, f: FormData): Promise<AdminState> {
  const s = await admin();
  if (!s) return { error: DEMO_MSG };
  const id = str(f, "id", 64);
  const title = str(f, "title", 200);
  if (title.length < 3) return { error: "Informe o título." };
  try {
    const cover = await uploadCover(s, f, "noticias");
    const row = {
      title,
      slug: slugify(str(f, "slug", 80) || title),
      excerpt: str(f, "excerpt", 400),
      body: str(f, "body", 20000),
      category: str(f, "category", 40) || "Notícias",
      published: bool(f, "published"),
      published_at: str(f, "published_at", 40) ? new Date(`${str(f, "published_at", 16)}:00-03:00`).toISOString() : new Date().toISOString(),
      ...(cover ? { cover_url: cover } : {}),
      ...(bool(f, "remove_cover") ? { cover_url: null } : {}),
    };
    const { error } = id ? await s.from("news").update(row).eq("id", id) : await s.from("news").insert(row);
    if (error) throw error;
  } catch (e) {
    return fail(e);
  }
  refreshSite();
  redirect("/admin/noticias?salvo=1");
}

export async function deleteNews(f: FormData) {
  const s = await admin();
  if (!s) return;
  await s.from("news").delete().eq("id", str(f, "id", 64));
  refreshSite();
  redirect("/admin/noticias");
}

// ───────────── Eventos ─────────────
export async function saveEvent(_: AdminState, f: FormData): Promise<AdminState> {
  const s = await admin();
  if (!s) return { error: DEMO_MSG };
  const id = str(f, "id", 64);
  const title = str(f, "title", 200);
  const starts = str(f, "starts_at", 40);
  if (title.length < 2) return { error: "Informe o nome do evento." };
  if (!starts) return { error: "Informe a data de início." };
  try {
    const cover = await uploadCover(s, f, "eventos");
    const ends = str(f, "ends_at", 40);
    const row = {
      title,
      slug: slugify(str(f, "slug", 80) || `${title}-${starts.slice(0, 4)}`),
      kind: str(f, "kind", 40) || "Evento",
      description: str(f, "description", 4000),
      location: str(f, "location", 200),
      starts_at: new Date(`${starts}T12:00:00-03:00`).toISOString(),
      ends_at: ends ? new Date(`${ends}T12:00:00-03:00`).toISOString() : null,
      published: bool(f, "published"),
      ...(cover ? { cover_url: cover } : {}),
      ...(bool(f, "remove_cover") ? { cover_url: null } : {}),
    };
    const { error } = id ? await s.from("events").update(row).eq("id", id) : await s.from("events").insert(row);
    if (error) throw error;
  } catch (e) {
    return fail(e);
  }
  refreshSite();
  redirect("/admin/eventos?salvo=1");
}

export async function deleteEvent(f: FormData) {
  const s = await admin();
  if (!s) return;
  await s.from("events").delete().eq("id", str(f, "id", 64));
  refreshSite();
  redirect("/admin/eventos");
}

// ───────────── Vídeos ─────────────
export async function saveVideo(_: AdminState, f: FormData): Promise<AdminState> {
  const s = await admin();
  if (!s) return { error: DEMO_MSG };
  const youtube_id = await parseYouTube(str(f, "youtube", 300));
  const title = str(f, "title", 200);
  if (!youtube_id) return { error: "Cole o link do vídeo do YouTube." };
  if (title.length < 3) return { error: "Informe o título." };
  const { error } = await s.from("videos").insert({ title, label: str(f, "label", 60), youtube_id, published: true });
  if (error) return fail(error);
  refreshSite();
  return { ok: true };
}

export async function deleteVideo(f: FormData) {
  const s = await admin();
  if (!s) return;
  await s.from("videos").delete().eq("id", str(f, "id", 64));
  refreshSite();
}

// ───────────── Cursos ─────────────
export async function saveCourse(_: AdminState, f: FormData): Promise<AdminState> {
  const s = await admin();
  if (!s) return { error: DEMO_MSG };
  const id = str(f, "id", 64);
  const title = str(f, "title", 200);
  if (title.length < 3) return { error: "Informe o nome do curso." };
  let newId = id;
  try {
    const cover = await uploadCover(s, f, "cursos");
    const row = {
      title,
      slug: slugify(str(f, "slug", 80) || title),
      category: str(f, "category", 40) || "Leitura",
      summary: str(f, "summary", 400),
      description: str(f, "description", 8000),
      instructor_name: str(f, "instructor_name", 120),
      instructor_bio: str(f, "instructor_bio", 600),
      position: int(f, "position"),
      published: bool(f, "published"),
      ...(cover ? { cover_url: cover } : {}),
      ...(bool(f, "remove_cover") ? { cover_url: null } : {}),
    };
    if (id) {
      const { error } = await s.from("courses").update(row).eq("id", id);
      if (error) throw error;
    } else {
      const { data, error } = await s.from("courses").insert(row).select("id").single();
      if (error) throw error;
      newId = data.id;
    }
  } catch (e) {
    return fail(e);
  }
  refreshSite();
  if (!id) redirect(`/admin/cursos/${newId}`);
  return { ok: true };
}

export async function deleteCourse(f: FormData) {
  const s = await admin();
  if (!s) return;
  await s.from("courses").delete().eq("id", str(f, "id", 64));
  refreshSite();
  redirect("/admin/cursos");
}

export async function saveModule(_: AdminState, f: FormData): Promise<AdminState> {
  const s = await admin();
  if (!s) return { error: DEMO_MSG };
  const id = str(f, "id", 64);
  const title = str(f, "title", 200);
  if (title.length < 2) return { error: "Informe o nome do módulo." };
  const row = { title, position: int(f, "position"), course_id: str(f, "course_id", 64) };
  const { error } = id ? await s.from("modules").update({ title: row.title, position: row.position }).eq("id", id) : await s.from("modules").insert(row);
  if (error) return fail(error);
  refreshSite();
  return { ok: true };
}

export async function deleteModule(f: FormData) {
  const s = await admin();
  if (!s) return;
  await s.from("modules").delete().eq("id", str(f, "id", 64));
  refreshSite();
}

export async function saveLesson(_: AdminState, f: FormData): Promise<AdminState> {
  const s = await admin();
  if (!s) return { error: DEMO_MSG };
  const id = str(f, "id", 64);
  const title = str(f, "title", 200);
  if (title.length < 2) return { error: "Informe o título da aula." };
  const yt = str(f, "youtube", 300);
  const youtube_id = await parseYouTube(yt);
  if (yt && !youtube_id) return { error: "Link do YouTube inválido." };
  const row = {
    title,
    description: str(f, "description", 4000),
    youtube_id,
    duration_min: Math.max(0, Math.min(600, int(f, "duration_min"))),
    position: int(f, "position"),
  };
  const { data, error } = id
    ? await s.from("lessons").update(row).eq("id", id).select("id").single()
    : await s.from("lessons").insert({ ...row, module_id: str(f, "module_id", 64) }).select("id").single();
  if (error) return fail(error);

  const matTitle = str(f, "material_title", 200);
  const matUrl = str(f, "material_url", 1000);
  if (matTitle && matUrl) {
    if (!/^https?:\/\//.test(matUrl)) return { error: "O link do material precisa começar com https://" };
    await s.from("lesson_materials").insert({ lesson_id: data.id, title: matTitle, url: matUrl });
  }
  refreshSite();
  return { ok: true };
}

export async function deleteLesson(f: FormData) {
  const s = await admin();
  if (!s) return;
  await s.from("lessons").delete().eq("id", str(f, "id", 64));
  refreshSite();
}

export async function deleteMaterial(f: FormData) {
  const s = await admin();
  if (!s) return;
  await s.from("lesson_materials").delete().eq("id", str(f, "id", 64));
  refreshSite();
}

// ───────────── Mensagens e alunos ─────────────
export async function toggleMessageRead(f: FormData) {
  const s = await admin();
  if (!s) return;
  await s.from("contact_messages").update({ read: f.get("read") === "1" }).eq("id", str(f, "id", 64));
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(f: FormData) {
  const s = await admin();
  if (!s) return;
  await s.from("contact_messages").delete().eq("id", str(f, "id", 64));
  revalidatePath("/admin", "layout");
}

export async function setRole(f: FormData) {
  const viewer = await requireAdmin();
  if (viewer.demo) return;
  const id = str(f, "id", 64);
  if (id === viewer.profile.id) return; // não tira o próprio acesso
  const role = f.get("role") === "admin" ? "admin" : "aluno";
  const s = await createClient();
  await s.rpc("set_user_role", { p_user: id, p_role: role });
  revalidatePath("/admin/alunos");
}

// ───────────── Dados institucionais ─────────────
export async function saveSettings(_: AdminState, f: FormData): Promise<AdminState> {
  const s = await admin();
  if (!s) return { error: DEMO_MSG };
  const { settingFields } = await import("@/lib/institutional");
  const rows = settingFields.map((field) => ({
    key: field.key,
    value: str(f, field.key, field.kind === "area" ? 20000 : 300),
    updated_at: new Date().toISOString(),
  }));
  const { error } = await s.from("settings").upsert(rows);
  if (error) return fail(error);
  refreshSite();
  return { ok: true };
}

// ───────────── Documentos (institucional e transparência) ─────────────
export async function saveDocument(_: AdminState, f: FormData): Promise<AdminState> {
  const s = await admin();
  if (!s) return { error: DEMO_MSG };
  const { documentCategories } = await import("@/lib/institutional");
  const [section, category] = str(f, "slot", 90).split("|");
  const title = str(f, "title", 200);
  if (section !== "institucional" && section !== "transparencia") return { error: "Escolha a área do documento." };
  if (!documentCategories[section].some((c) => c.id === category)) return { error: "Escolha a categoria." };
  if (title.length < 2) return { error: "Informe o título do documento." };

  let fileUrl = str(f, "file_link", 1000);
  const file = f.get("file");
  try {
    if (file instanceof File && file.size > 0) {
      if (file.type !== "application/pdf") throw new Error("Envie o documento em PDF.");
      if (file.size > 10 * 1024 * 1024) throw new Error("O PDF deve ter no máximo 10 MB.");
      const path = `${section}/${category}/${crypto.randomUUID()}.pdf`;
      const { error } = await s.storage.from("documentos").upload(path, file, { contentType: "application/pdf" });
      if (error) throw new Error("Não foi possível enviar o PDF.");
      fileUrl = s.storage.from("documentos").getPublicUrl(path).data.publicUrl;
    }
    if (!/^https?:\/\//.test(fileUrl)) throw new Error("Envie um PDF ou cole o link do documento.");
    const month = str(f, "reference_date", 7);
    const { error } = await s.from("documents").insert({
      section,
      category,
      title,
      description: str(f, "description", 1000),
      file_url: fileUrl,
      reference_date: /^\d{4}-\d{2}$/.test(month) ? `${month}-01` : null,
      published: true,
    });
    if (error) throw error;
  } catch (e) {
    return fail(e);
  }
  refreshSite();
  return { ok: true };
}

export async function deleteDocument(f: FormData) {
  const s = await admin();
  if (!s) return;
  const id = str(f, "id", 64);
  const { data } = await s.from("documents").select("file_url").eq("id", id).maybeSingle();
  await s.from("documents").delete().eq("id", id);
  const marker = "/storage/v1/object/public/documentos/";
  if (data?.file_url?.includes(marker)) {
    await s.storage.from("documentos").remove([decodeURIComponent(data.file_url.split(marker)[1])]);
  }
  refreshSite();
}
