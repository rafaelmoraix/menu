"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/portal";
import { createClient } from "@/lib/supabase/server";

const allowed = ["recebido", "em_analise", "prorrogado", "respondido", "em_recurso", "encerrado"];

export async function updateLaiStatus(form: FormData) {
  const viewer = await requireAdmin();
  if (viewer.demo) return;
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!id || !allowed.includes(status)) return;
  const s = await createClient();
  await s.from("lai_requests").update({ status }).eq("id", id);
  revalidatePath("/admin/acesso-a-informacao");
}
