import { adminLaiRequests } from "@/lib/admin";

export const dynamic = "force-dynamic";

const cols = ["protocol", "received_on", "deadline", "status", "requester_type", "name", "cpf", "cnpj", "representative", "email", "phone", "response_channel", "postal_address", "description", "attachment_path", "created_at"] as const;

function cell(v: unknown) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // evita fórmulas ao abrir no Excel
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET() {
  const rows = await adminLaiRequests(); // exige administrador
  const csv = "\uFEFF" + [cols.join(";"), ...rows.map((r) => cols.map((c) => cell(r[c])).join(";"))].join("\r\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="pedidos-lai-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
