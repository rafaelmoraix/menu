import { partnershipSummary, summaryFields } from "@/lib/transparencia";

export async function GET() {
  const rows = await partnershipSummary();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  return Response.json(
    {
      titulo: "Quadro-resumo das parcerias da ANDELIVROS com o poder público",
      fonte: "ANDELIVROS – Associação do Nordeste de Distribuidoras e Editoras de Livros (CNPJ 01.062.929/0001-08)",
      gerado_em: new Date().toISOString(),
      campos: summaryFields,
      registros: rows.map((r) => ({ ...r, pagina: origin + r.pagina })),
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
