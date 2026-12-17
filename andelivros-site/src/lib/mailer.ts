import "server-only";

// Envio de e-mails automáticos pela API da Resend (HTTPS, funciona no Cloudflare Workers).
// Fica desligado enquanto o segredo RESEND_API_KEY não estiver cadastrado no Worker.

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const mailEnabled = () => Boolean(process.env.RESEND_API_KEY);

export async function sendMail({ to, subject, html, text, replyTo }: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "ANDELIVROS <naoresponda@andelivros.org.br>",
        to: [to],
        subject,
        html,
        text,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("e-mail não enviado", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("e-mail não enviado", e);
    return false;
  }
}

/** Monta um e-mail simples: parágrafos + tabela de campos. */
export function mailBody(intro: string[], rows: [string, string][], outro: string[] = []) {
  const p = (t: string) => `<p style="margin:0 0 12px">${esc(t)}</p>`;
  const table = rows
    .map(([k, v]) => `<tr><th style="text-align:left;vertical-align:top;padding:6px 12px 6px 0;color:#555;white-space:nowrap">${esc(k)}</th><td style="padding:6px 0;white-space:pre-line">${esc(v)}</td></tr>`)
    .join("");
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1a1a18;max-width:620px">${intro.map(p).join("")}<table style="border-collapse:collapse;margin:8px 0 16px">${table}</table>${outro.map(p).join("")}<p style="margin:24px 0 0;font-size:13px;color:#6b675f">ANDELIVROS — Associação do Nordeste de Distribuidoras e Editoras de Livros · CNPJ 01.062.929/0001-08<br>Rua Visconde de Goiana, 209, Boa Vista, Recife – PE, CEP 50070-405</p></div>`;
  const text = [...intro, "", ...rows.map(([k, v]) => `${k}: ${v}`), "", ...outro, "", "ANDELIVROS — CNPJ 01.062.929/0001-08"].join("\n");
  return { html, text };
}
