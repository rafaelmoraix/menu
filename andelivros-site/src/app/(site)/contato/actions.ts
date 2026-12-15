"use server";

import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

export type ContactState = { ok?: boolean; error?: string };

export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  // Campo escondido: robôs preenchem, pessoas não.
  if (form.get("site")) return { ok: true };

  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const phone = String(form.get("phone") ?? "").trim();
  const subject = String(form.get("subject") ?? "Contato").trim();
  const message = String(form.get("message") ?? "").trim();

  if (name.length < 2) return { error: "Informe seu nome." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Informe um e-mail válido." };
  if (message.length < 5) return { error: "Escreva sua mensagem." };
  if (message.length > 4000) return { error: "A mensagem está muito longa." };

  if (!isSupabaseConfigured) return { ok: true }; // modo demonstração

  const { error } = await createPublicClient()
    .from("contact_messages")
    .insert({ name: name.slice(0, 120), email: email.slice(0, 200), phone: phone.slice(0, 40) || null, subject: subject.slice(0, 80), message });
  if (error) return { error: "Não foi possível enviar agora. Tente pelo WhatsApp." };
  return { ok: true };
}
