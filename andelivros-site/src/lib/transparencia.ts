import "server-only";
import { cache } from "react";
import data from "./transparencia-data.json";
import { getDocuments } from "./institutional";

export type TFile = { url: string; ext: string; size: number };
export type TDoc = {
  id: string;
  title: string;
  description: string;
  section: string;
  partnership: string | null;
  date: string | null; // data do documento (AAAA-MM-DD)
  year: number | null;
  publishedAt: string; // data de publicação no portal (AAAA-MM-DD)
  status: "Vigente" | "Revogado" | "Substituído";
  files: TFile[];
  table?: string[][];
};

export type Partnership = {
  slug: string;
  title: string;
  short: string;
  data: { campo: string; info: string; fonte: string }[];
  team: string | null; // texto sobre equipe remunerada; null = não informado
};

type RawFile = { section: string; partnership: string | null; name: string; url: string; ext: string; size: number; table?: string[][]; xlsx?: { url: string; size: number } };

/** Data em que os documentos enviados pela associação foram publicados no portal. */
const PUBLICADO_EM = "2026-12-17";

// Títulos e descrições dos arquivos enviados pela associação (os nomes dos arquivos são mantidos).
const meta: Record<string, { title: string; description?: string; date?: string }> = {
  "2024-04-09_Certidao_registro_alteracao_de_atividades.pdf": { title: "Certidão de registro da alteração de atividades (art. 2º do Estatuto)", description: "Registro nº 503.182, de 09/04/2024, da alteração aprovada na Assembleia Geral Extraordinária de 18/03/2024." },
  "2026-01-25_Termo_de_posse_registrado.pdf": { title: "Termo de posse da Diretoria e do Conselho Fiscal (mandato 2026–2028)", description: "Eleitos na Assembleia Geral Ordinária de 16/12/2025; termo registrado em 04/02/2026." },
  "2026-07-24_Certidao_registro_alteracao_de_endereco.pdf": { title: "Certidão de registro da alteração de endereço (art. 1º do Estatuto)", description: "Registro nº 525495, de 23/07/2026, da alteração aprovada na Assembleia Geral Extraordinária de 05/06/2026. Documento com assinatura digital." },
  "Estatuto_Social_texto_consolidado.txt": { title: "Estatuto Social – texto consolidado", description: "Texto consolidado para consulta, sem valor oficial. As vias registradas estão disponíveis na sede." },
  "Natureza_juridica_e_qualificacao.pdf": { title: "Natureza jurídica e qualificação", description: "Associação civil de direito privado, sem fins econômicos, qualificada como organização da sociedade civil (Lei nº 13.019/2014).", date: "2026-12-17" },
  "00_Dados_gerais_CLIPE_2026.csv": { title: "Dados gerais da parceria – CLIPE 2026", description: "Instrumento, concedente, objeto, vigência, valores e situação da prestação de contas.", date: "2026-12-17" },
  "2026-03-19_Termo_de_Fomento_01-2026_SEE-PE_assinado.pdf": { title: "Termo de Fomento nº 01/2026 – SEE-PE (assinado)" },
  "2026-03-21_Extrato_DOE-PE_Termo_de_Fomento_01-2026.pdf": { title: "Extrato do Termo de Fomento nº 01/2026 no Diário Oficial (DOE-PE)" },
  "00_Dados_gerais_Jua_Literario_2026.csv": { title: "Dados gerais da parceria – Juá Literário 2026", description: "Instrumento, concedente, objeto, vigência, valores e situação da prestação de contas.", date: "2026-12-17" },
  "2026-06-09_Termo_de_Fomento_003-2026_Juazeiro-BA_assinado.pdf": { title: "Termo de Fomento nº 003/2026 – Município de Juazeiro-BA (assinado)" },
  "01_Despesas_do_Termo_de_Fomento_01-2026_CLIPE_2026.csv": { title: "Despesas do Termo de Fomento nº 01/2026 – CLIPE 2026", description: "Pagamentos realizados com recursos da parceria e da contrapartida.", date: "2026-12-17" },
  "02_Bonus-Livro_CLIPE_2026_valor_consumido_pelos_profissionais.csv": { title: "Bônus-Livro no CLIPE 2026 – valor consumido pelos profissionais", description: "Informações sobre o benefício do Governo de Pernambuco usado nas feiras do CLIPE 2026, que não integra o valor do termo de fomento.", date: "2026-12-17" },
  "Despesas_do_Termo_de_Fomento_003-2026_Jua_Literario_2026_parcial.csv": { title: "Despesas do Termo de Fomento nº 003/2026 – Juá Literário 2026 (parcial)", description: "Pagamentos realizados até a prestação de contas parcial.", date: "2026-10-21" },
  "2026-08-18_Oficio_045_encaminhamento_prestacao_de_contas_final.pdf": { title: "Ofício nº 045 – encaminhamento da prestação de contas final" },
  "2026-08-18_Relatorio_de_cumprimento_do_objeto.pdf": { title: "Relatório de cumprimento do objeto – CLIPE 2026" },
  "Extrato_da_prestacao_de_contas_CLIPE_2026.pdf": { title: "Extrato da prestação de contas – CLIPE 2026", date: "2026-12-17" },
  "2026-10-21_Oficio_052_encaminhamento_prestacao_de_contas_parcial.pdf": { title: "Ofício nº 052 – encaminhamento da prestação de contas parcial" },
  "Extrato_da_prestacao_de_contas_Jua_Literario_2026.pdf": { title: "Extrato da prestação de contas – Juá Literário 2026", date: "2026-12-17" },
  "2026-02-02_Regulamento_de_compras_e_contratacao_de_servicos_assinado.pdf": { title: "Regulamento de compras e contratação de serviços (assinado)" },
  "Remuneracao_da_equipe_de_trabalho.pdf": { title: "Remuneração da equipe de trabalho", description: "Não há remuneração de equipe de trabalho custeada com recursos públicos do Termo de Fomento nº 01/2026 (CLIPE 2026).", date: "2026-12-17" },
};

const partnershipInfo: Record<string, { title: string; short: string; team: string | null }> = {
  "clipe-2026-termo-de-fomento-01-2026": {
    title: "CLIPE 2026 – Termo de Fomento nº 01/2026",
    short: "CLIPE 2026",
    team: "Não houve equipe remunerada com recursos desta parceria.",
  },
  "jua-literario-2026-termo-de-fomento-003-2026": {
    title: "Juá Literário 2026 – Termo de Fomento nº 003/2026",
    short: "Juá Literário 2026",
    team: null,
  },
};

function fileDate(name: string) {
  const m = name.match(/^(\d{4}-\d{2}-\d{2})_/);
  return m ? m[1] : null;
}

const staticDocs: TDoc[] = (data.files as RawFile[]).map((f) => {
  const m = meta[f.name];
  const date = m?.date ?? fileDate(f.name);
  const files: TFile[] = [{ url: f.url, ext: f.ext, size: f.size }];
  if (f.xlsx) files.push({ url: f.xlsx.url, ext: "xlsx", size: f.xlsx.size });
  return {
    id: f.url,
    title: m?.title ?? f.name.replace(/\.[^.]+$/, "").replace(/_/g, " "),
    description: m?.description ?? "",
    section: f.section,
    partnership: f.partnership,
    date,
    year: date ? Number(date.slice(0, 4)) : null,
    publishedAt: PUBLICADO_EM,
    status: "Vigente",
    files,
    table: f.table,
  };
});

export const getPartnerships = cache((): Partnership[] =>
  Object.entries(partnershipInfo).map(([slug, info]) => {
    const general = staticDocs.find((d) => d.partnership === slug && d.table && d.files[0].url.includes("00_Dados_gerais"));
    const rows = (general?.table ?? []).slice(1).filter((r) => r[0]);
    return { slug, ...info, data: rows.map((r) => ({ campo: r[0], info: r[1] ?? "", fonte: r[2] ?? "" })) };
  }),
);

export const findPartnership = (slug: string) => getPartnerships().find((p) => p.slug === slug);

/** Documentos estáticos (enviados pela associação) + documentos cadastrados no painel. */
export const getTransparencyDocs = cache(async (): Promise<TDoc[]> => {
  const fromDb = (await getDocuments("transparencia")).map<TDoc>((d) => {
    const ext = (d.file_url.split("?")[0].split(".").pop() ?? "").toLowerCase();
    return {
      id: d.id,
      title: d.title,
      description: d.description,
      section: d.category,
      partnership: null,
      date: d.reference_date,
      year: d.reference_date ? Number(d.reference_date.slice(0, 4)) : null,
      publishedAt: d.created_at.slice(0, 10),
      status: "Vigente",
      files: [{ url: d.file_url, ext, size: 0 }],
    };
  });
  return [...staticDocs, ...fromDb];
});

/** Data e hora da última alteração do portal: a mais recente entre a publicação do site e os documentos. */
export async function lastUpdate() {
  const docs = await getTransparencyDocs();
  const build = process.env.BUILD_TIME ?? new Date().toISOString();
  const latestDoc = docs.map((d) => d.publishedAt).sort().pop() ?? "";
  return latestDoc > build ? latestDoc : build;
}

export function formatUpdate(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString("pt-BR", { timeZone: "America/Recife" });
  const time = d.toLocaleTimeString("pt-BR", { timeZone: "America/Recife", hour: "2-digit", minute: "2-digit" });
  return `${date}, às ${time}`;
}

export const formatDateBr = (iso: string | null) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "—");

export function formatSize(bytes: number) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

export const field = (p: Partnership, campo: string) => p.data.find((d) => d.campo.toLowerCase() === campo.toLowerCase())?.info ?? "";

/** Quadro de despesas de uma parceria (CSV "Despesas_do_Termo..."). */
export async function expenseDoc(slug: string) {
  const docs = await getTransparencyDocs();
  return docs.find((d) => d.partnership === slug && d.section === "despesas-com-recursos-publicos" && d.table && /Despesas_do/.test(d.files[0].url));
}

/** Valor da linha de total do quadro de despesas (coluna "Valor pago"). */
export function expenseTotal(table: string[][] | undefined) {
  if (!table) return "";
  const col = table[0].findIndex((h) => /valor pago/i.test(h));
  const total = table.find((r) => !r[0] && r.some((c) => /total/i.test(c)));
  return total && col >= 0 ? total[col] : "";
}

/** Quadro-resumo geral das parcerias (também exportado em CSV/JSON em endereço fixo). */
export async function partnershipSummary() {
  const rows = [];
  for (const p of getPartnerships()) {
    const exp = await expenseDoc(p.slug);
    rows.push({
      parceria: p.short,
      pagina: `/transparencia/parcerias/${p.slug}`,
      instrumento: field(p, "Instrumento"),
      concedente: field(p, "Órgão concedente"),
      objeto: field(p, "Objeto"),
      data_assinatura: field(p, "Data de assinatura"),
      vigencia: field(p, "Vigência"),
      valor_total: field(p, "Valor total"),
      valores_liberados: field(p, "Valores liberados pelo Estado") || field(p, "Valores liberados pelo Município"),
      total_pago: expenseTotal(exp?.table),
      situacao_prestacao_de_contas: field(p, "Situação da prestação de contas"),
      atualizacao: field(p, "Atualização"),
    });
  }
  return rows;
}

export const summaryFields: Record<string, string> = {
  parceria: "Nome curto da parceria",
  pagina: "Endereço da página da parceria neste portal",
  instrumento: "Tipo e número do instrumento (termo de fomento, convênio etc.)",
  concedente: "Órgão público concedente, com CNPJ",
  objeto: "Objeto da parceria",
  data_assinatura: "Data de assinatura do instrumento",
  vigencia: "Período de vigência",
  valor_total: "Valor total da parceria",
  valores_liberados: "Valores efetivamente liberados pelo concedente, com datas",
  total_pago: "Total pago com recursos da parceria, conforme o quadro de despesas",
  situacao_prestacao_de_contas: "Situação da prestação de contas",
  atualizacao: "Data da última atualização das informações",
};
