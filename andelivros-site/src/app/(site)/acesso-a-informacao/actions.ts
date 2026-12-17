"use server";

import { headers } from "next/headers";
import { brDate, deadlineFor, maskCPF, onlyDigits, todayRecife, validCNPJ, validCPF } from "@/lib/lai";
import { mailBody, sendMail } from "@/lib/mailer";
import { site } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

export type LaiState = {
  ok?: { protocol: string; deadline: string; receivedOn: string; summary: [string, string][] };
  error?: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FILE = 10 * 1024 * 1024;
const TYPES: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function submitLai(_: LaiState, form: FormData): Promise<LaiState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();

  // Proteção contra robôs: campo escondido e tempo mínimo de preenchimento.
  if (get("site")) return { error: "Não foi possível enviar o pedido." };
  const started = Number(get("t"));
  if (!started || Date.now() - started < 4000) return { error: "Revise os dados e envie novamente." };

  const type = get("tipo") === "pj" ? "pj" : "pf";
  const name = get("nome");
  const cpf = onlyDigits(get("cpf"));
  const cnpj = get("cnpj").toUpperCase().replace(/[^0-9A-Z]/g, "");
  const rep = get("representante");
  const email = get("email").toLowerCase();
  const email2 = get("email2").toLowerCase();
  const phone = get("telefone");
  const channel = ["email", "sede", "correio"].includes(get("resposta")) ? get("resposta") : "email";
  const address = get("endereco");
  const description = get("pedido");
  const ack = form.get("ciencia") === "on";
  const file = form.get("anexo");

  if (name.length < 3) return { error: "Informe o nome completo." };
  if (type === "pf" && !validCPF(cpf)) return { error: "CPF inválido. Confira os números." };
  if (type === "pj") {
    if (!validCNPJ(cnpj)) return { error: "CNPJ inválido. Confira os caracteres." };
    if (rep.length < 3) return { error: "Informe o nome do representante da pessoa jurídica." };

  }
  if (!EMAIL.test(email)) return { error: "Informe um e-mail válido." };
  if (email !== email2) return { error: "A confirmação do e-mail não confere." };
  if (channel === "correio" && address.length < 10) return { error: "Informe o endereço completo para resposta por correio." };
  if (description.length < 10) return { error: "Descreva a informação desejada." };
  if (description.length > 8000) return { error: "A descrição está muito longa (máximo de 8.000 caracteres)." };
  if (!ack) return { error: "Marque a ciência do aviso de privacidade." };

  const hasFile = file instanceof File && file.size > 0;
  if (hasFile) {
    if (file.size > MAX_FILE) return { error: "O anexo passa de 10 MB." };
    if (!TYPES[file.type]) return { error: "O anexo deve ser PDF, JPG ou PNG." };
  }

  const receivedOn = todayRecife();
  const deadline = deadlineFor(receivedOn);
  const summary: [string, string][] = [
    ["Solicitante", type === "pf" ? "Pessoa física" : "Pessoa jurídica"],
    ["Nome", name],
    ...(type === "pj" ? ([["CNPJ", get("cnpj")], ["Representante", rep]] as [string, string][]) : []),
    ["E-mail", email],
    ["Forma de resposta", channel === "email" ? "E-mail" : channel === "sede" ? "Retirada na sede" : "Correio"],
    ["Pedido", description],
  ];

  if (!isSupabaseConfigured) {
    return { ok: { protocol: `LAI-${receivedOn.slice(0, 4)}-0000`, deadline, receivedOn, summary } };
  }

  const supabase = createPublicClient();
  let attachmentPath = "";
  if (hasFile) {
    attachmentPath = `${receivedOn.slice(0, 4)}/${crypto.randomUUID()}.${TYPES[file.type]}`;
    const { error } = await supabase.storage.from("lai-anexos").upload(attachmentPath, file, { contentType: file.type });
    if (error) return { error: "Não foi possível enviar o anexo. Tente sem ele ou envie para transparencia@andelivros.org.br." };
  }

  const h = await headers();
  const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "";
  const { data, error } = await supabase.rpc("create_lai_request", {
    p_requester_type: type,
    p_name: name.slice(0, 160),
    p_cpf: type === "pf" ? cpf : "",
    p_cnpj: type === "pj" ? cnpj : "",
    p_representative: type === "pj" ? rep.slice(0, 160) : "",
    p_email: email.slice(0, 200),
    p_phone: phone.slice(0, 40),
    p_response_channel: channel,
    p_postal_address: channel === "correio" ? address.slice(0, 400) : "",
    p_description: description,
    p_attachment_path: attachmentPath,
    p_privacy_ack: ack,
    p_ip_hash: ip ? await sha256(`andelivros-lai:${ip}`) : null,
    p_received_on: receivedOn,
    p_deadline: deadline,
  });
  if (error || !data?.[0]) {
    if (error?.message.includes("limite")) return { error: "Recebemos vários pedidos seus em pouco tempo. Aguarde um pouco ou escreva para transparencia@andelivros.org.br." };
    return { error: "Não foi possível registrar o pedido agora. Envie para transparencia@andelivros.org.br ou entregue-o na sede." };
  }
  const protocol: string = data[0].protocol;

  // Avisos por e-mail (não impedem o registro se falharem).
  const base = [["Protocolo", protocol], ["Recebido em", brDate(receivedOn)], ["Prazo de resposta", brDate(deadline)]] as [string, string][];
  const toRequester = mailBody(
    [`Olá, ${name}.`, `Recebemos o seu pedido de acesso à informação. Guarde o número do protocolo para acompanhar o atendimento.`],
    [...base, ...summary, ...(hasFile ? ([["Anexo", "recebido"]] as [string, string][]) : [])],
    [`Dúvidas: responda a este e-mail ou escreva para ${site.emailTransparencia}. Telefone ${site.phone}.`],
  );
  const doc = type === "pf" ? (["CPF", maskCPF(cpf)] as [string, string]) : (["CNPJ", get("cnpj")] as [string, string]);
  const toTeam = mailBody(
    [`Novo pedido de acesso à informação registrado pelo site.`],
    [...base, ["Nome", name], doc, ...summary.slice(type === "pj" ? 4 : 2), ["Telefone", phone || "—"], ...(channel === "correio" ? ([["Endereço", address]] as [string, string][]) : []), ["Anexo", hasFile ? "sim (pasta lai-anexos)" : "não"]],
    [`Veja e atualize a situação no painel: ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/admin/acesso-a-informacao`],
  );
  await Promise.all([
    sendMail({ to: email, subject: `Pedido de acesso à informação ${protocol} recebido`, replyTo: site.emailTransparencia, ...toRequester }),
    sendMail({ to: process.env.LAI_NOTIFY_TO || site.emailTransparencia, subject: `Novo pedido ${protocol} — prazo ${brDate(deadline)}`, replyTo: email, ...toTeam }),
  ]);

  return { ok: { protocol, deadline, receivedOn, summary } };
}
