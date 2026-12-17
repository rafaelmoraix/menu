import "server-only";
import { cache } from "react";
import { isSupabaseConfigured } from "./supabase/config";
import { createPublicClient } from "./supabase/public";
import { site } from "./site";
import { transparencySections } from "./transparencia-sections";

// Dados institucionais editáveis no painel (/admin/institucional).
// Texto vazio no banco = usa o valor padrão abaixo.
export const settingFields = [
  { key: "razao_social", label: "Razão social", kind: "text", default: "Associação do Nordeste de Distribuidoras e Editoras de Livros — ANDELIVROS" },
  { key: "cnpj", label: "CNPJ", kind: "text", default: site.cnpj },
  { key: "inscricao_estadual", label: "Inscrição estadual", kind: "text", default: site.inscricaoEstadual },
  { key: "telefone", label: "Telefone", kind: "text", default: site.phone },
  { key: "email", label: "E-mail", kind: "text", default: site.email },
  { key: "endereco", label: "Endereço (uma linha por linha do endereço)", kind: "area", default: site.address.join("\n") },
  { key: "horario", label: "Horário de atendimento", kind: "text", default: site.horario },
  { key: "atendimento_presencial", label: "Atendimento presencial", kind: "text", default: "Na sede, no horário de atendimento." },
  { key: "email_transparencia", label: "E-mail para pedidos de acesso à informação", kind: "text", default: site.emailTransparencia },
  { key: "historia", label: "História", kind: "area", default: "Fundada em 1995, a Andelivros representa distribuidoras e editoras do Nordeste, promovendo o livro e a leitura com foco social. Realizamos eventos como a Fenelivro, o Fliagreste e o Clipe, que levam milhares de leitores ao encontro dos livros todos os anos." },
  { key: "missao", label: "Missão", kind: "area", default: "Estimular o hábito da leitura, valorizar autores e editores locais, promover o acesso democrático à cultura e incentivar a troca de ideias e conhecimento." },
  { key: "estrutura", label: "Estrutura organizacional (texto)", kind: "area", default: "A ANDELIVROS – Associação do Nordeste de Distribuidoras e Editoras de Livros é associação civil de direito privado, sem fins econômicos, fundada em 30 de setembro de 1995. Conforme o Estatuto Social vigente, sua estrutura é composta pela Assembleia Geral, órgão máximo e soberano, formado pelos associados em pleno gozo de seus direitos; pela Diretoria Executiva, órgão de administração, com seis membros (Presidente, Vice-Presidente, 1º e 2º Secretários e 1º e 2º Tesoureiros); e pelo Conselho Fiscal, órgão de fiscalização, com três membros efetivos e três suplentes. Os membros da Diretoria Executiva e do Conselho Fiscal são eleitos pela Assembleia Geral para mandato de dois anos e não recebem remuneração de qualquer espécie pelo exercício dos cargos (Estatuto, arts. 19 e 22)." },
  { key: "mandato", label: "Mandato dos dirigentes", kind: "text", default: "Mandato de 25/01/2026 a 24/01/2028. Eleitos na Assembleia Geral Ordinária de 16/12/2025; Termo de Posse registrado no 2º Registro de Títulos e Documentos e Civil das Pessoas Jurídicas do Recife em 04/02/2026." },
  { key: "diretoria", label: "Diretoria Executiva (uma pessoa por linha: Cargo — Nome)", kind: "area", default: "Presidente — Rosiane Maria Nepomuceno da Costa\nVice-Presidente — Rosilene Rodrigues Nunes\n1º Tesoureiro — Derivaldo Vieira dos Santos\n2ª Tesoureira — Ana Carolina Cavalcanti Tavares Lima\n1ª Secretária — Sheila Silva Araújo\n2º Secretário — Rustein Dhiego Gomes da Silva" },
  { key: "conselho_efetivos", label: "Conselho Fiscal – membros efetivos (um por linha)", kind: "area", default: "Juan Roosevelt Lima dos Santos\nWilliams Roberto Ferreira\nThiago Henrique Lemos Lima" },
  { key: "conselho_suplentes", label: "Conselho Fiscal – membros suplentes (um por linha)", kind: "area", default: "José Jurandi da Silva\nJosé Carlos de Lima\nSimone Campos Conte" },
  { key: "comissoes", label: "Comissões (uma por linha: Comissão — Integrantes; vazio = 'Não há comissões constituídas')", kind: "area", default: "" },
  { key: "associados", label: "Associados (um por linha)", kind: "area", default: "" },
] as const;

export type SettingKey = (typeof settingFields)[number]["key"];
export type Institutional = Record<SettingKey, string>;

const defaults = Object.fromEntries(settingFields.map((f) => [f.key, f.default])) as Institutional;

export const getInstitutional = cache(async (): Promise<Institutional> => {
  if (!isSupabaseConfigured) return defaults;
  const { data } = await createPublicClient().from("settings").select("key, value");
  const fromDb = Object.fromEntries((data ?? []).filter((r) => r.value.trim()).map((r) => [r.key, r.value]));
  return { ...defaults, ...fromDb };
});

/** "Cargo — Nome" por linha → pares. */
export function lines(text: string) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [a, ...rest] = l.split(/\s+[—–-]\s+/);
      return { label: a, value: rest.join(" — ") };
    });
}

// ───────────── Documentos ─────────────
export type Section = "institucional" | "transparencia";

export const documentCategories: Record<Section, { id: string; name: string; description: string }[]> = {
  institucional: [
    { id: "estatuto", name: "Estatuto", description: "Estatuto social e suas alterações." },
    { id: "atas", name: "Atas", description: "Atas de assembleias e reuniões da diretoria." },
    { id: "regimento", name: "Regimento e normas", description: "Regimento interno, políticas e normas." },
    { id: "outros-institucionais", name: "Outros documentos", description: "Certidões e demais documentos institucionais." },
  ],
  transparencia: transparencySections
    .filter((s) => s.kind === "docs" || s.kind === "partnerships")
    .map((s) => ({ id: s.slug, name: s.title, description: s.description })),
};

export const categoryName = (section: Section, id: string) =>
  documentCategories[section].find((c) => c.id === id)?.name ?? id;

export type DocumentItem = {
  id: string;
  section: Section;
  category: string;
  title: string;
  description: string;
  file_url: string;
  reference_date: string | null;
  published: boolean;
  created_at: string;
};

export async function getDocuments(section: Section): Promise<DocumentItem[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await createPublicClient()
    .from("documents")
    .select("*")
    .eq("section", section)
    .eq("published", true)
    .order("reference_date", { ascending: false, nullsFirst: false });
  if (error) throw error;
  return data ?? [];
}
