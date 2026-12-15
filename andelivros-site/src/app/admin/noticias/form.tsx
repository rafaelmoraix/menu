import type { News } from "@/lib/types";
import { saveNews } from "../actions";
import { Area, Check, CoverInput, Select, Text, toInputDateTime } from "../fields";
import { AdminForm, SubmitButton } from "../ui";

export function NewsForm({ news }: { news?: News | null }) {
  return (
    <AdminForm action={saveNews} className="card space-y-4 p-5 md:p-7">
      <input type="hidden" name="id" value={news?.id ?? ""} />
      <Text label="Título" name="title" defaultValue={news?.title} required />
      <Area label="Resumo" name="excerpt" defaultValue={news?.excerpt} rows={2} hint="Aparece nos cartões e no Google." />
      <Area label="Texto da notícia" name="body" defaultValue={news?.body} rows={12} hint="Deixe uma linha em branco entre os parágrafos." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Categoria" name="category" defaultValue={news?.category ?? "Notícias"} options={["Notícias", "Eventos", "Cultura", "Educação", "Leitura", "Mercado", "Cursos"]} />
        <Text label="Data de publicação" name="published_at" type="datetime-local" defaultValue={toInputDateTime(news?.published_at)} hint="Em branco: agora." />
      </div>
      <CoverInput current={news?.cover_url} />
      <Text label="Endereço (slug)" name="slug" defaultValue={news?.slug} hint="Opcional. Gerado a partir do título." />
      <Check label="Publicar no site" name="published" defaultChecked={news?.published ?? true} />
      <SubmitButton>Salvar notícia</SubmitButton>
    </AdminForm>
  );
}
