import { partnershipSummary, summaryFields } from "@/lib/transparencia";

const cell = (v: string) => (/[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export async function GET() {
  const rows = await partnershipSummary();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const keys = Object.keys(summaryFields) as (keyof (typeof rows)[number])[];
  const lines = [keys.join(";"), ...rows.map((r) => keys.map((k) => cell(k === "pagina" ? origin + r[k] : r[k])).join(";"))];
  return new Response("\uFEFF" + lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="parcerias.csv"',
      "Cache-Control": "public, max-age=300",
    },
  });
}
