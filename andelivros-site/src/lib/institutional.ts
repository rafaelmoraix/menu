import "server-only";
import { cache } from "react";
import { isSupabaseConfigured } from "./supabase/config";
import { createPublicClient } from "./supabase/public";
import { site } from "./site";

// Dados institucionais editáveis no painel (/admin/institucional).
// Texto vazio no banco = usa o valor padrão abaixo.
export const settingFields = [
  { key: "razao_social", label: "Razão social", kind: "text", default: "Associação do Nordeste de Distribuidoras e Editoras de Livros — ANDELIVROS" },
  { key: "cnpj", label: "CNPJ", kind: "text", default: "01.062.929/0001-08" },
  { key: "inscricao_estadual", label: "Inscrição estadual", kind: "text", default: "0606506-64" },
  { key: "telefone", label: "Telefone", kind: "text", default: site.phone },
  { key: "email", label: "E-mail", kind: "text", default: site.email },
  { key: "endereco", label: "Endereço (uma linha por linha do endereço)", kind: "area", default: site.address.join("\n") },
  { key: "horario", label: "Horário de atendimento", kind: "text", default: "" },
  { key: "email_transparencia", label: "E-mail para pedidos de acesso à informação", kind: "text", default: site.email },
  { key: "historia", label: "História", kind: "area", default: "Fundada em 1995, a Andelivros representa distribuidoras e editoras do Nordeste, promovendo o livro e a leitura com foco social. Realizamos eventos como a Fenelivro, o Fliagreste e o Clipe, que levam milhares de leitores ao encontro dos livros todos os anos." },
  { key: "missao", label: "Missão", kind: "area", default: "Estimular o hábito da leitura, valorizar autores e editores locais, promover o acesso democrático à cultura e incentivar a troca de ideias e conhecimento." },
  { key: "diretoria", label: "Diretoria (uma pessoa por linha: Cargo — Nome)", kind: "area", default: "" },
  { key: "comissoes", label: "Comissões (uma por linha: Comissão — Integrantes ou descrição)", kind: "area", default: "" },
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
  transparencia: [
    { id: "prestacao-de-contas", name: "Prestação de contas", description: "Demonstrativos e balanços anuais." },
    { id: "execucao-financeira", name: "Execução financeira", description: "Receitas, despesas e aplicação de recursos." },
    { id: "contratos", name: "Contratos e convênios", description: "Contratos, termos de parceria e convênios firmados." },
    { id: "relatorios", name: "Relatórios de atividades", description: "Relatórios anuais e de projetos." },
  ],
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
