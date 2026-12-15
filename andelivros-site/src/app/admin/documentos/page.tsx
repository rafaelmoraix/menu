import { Icon } from "@/components/icon";
import { adminDocuments } from "@/lib/admin";
import { categoryName, documentCategories } from "@/lib/institutional";
import { deleteDocument, saveDocument } from "../actions";
import { Area, PageTitle, Text } from "../fields";
import { AdminForm, DeleteButton, SubmitButton } from "../ui";

const sectionName = { institucional: "Institucional", transparencia: "Transparência" } as const;

export default async function AdminDocumentos() {
  const docs = await adminDocuments();
  return (
    <>
      <PageTitle title="Documentos" />
      <p className="-mt-3 mb-6 max-w-3xl text-muted">
        Estatuto, atas, prestação de contas, execução financeira, contratos e relatórios. Os documentos aparecem nas páginas Institucional e Transparência.
      </p>
      <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
        <AdminForm action={saveDocument} className="card h-fit space-y-4 p-5 md:p-7" resetOnOk okText="Documento publicado.">
          <div>
            <label className="label" htmlFor="slot">Onde publicar</label>
            <div className="field">
              <select id="slot" name="slot" required defaultValue="">
                <option value="" disabled>Escolha a categoria…</option>
                {(Object.keys(documentCategories) as (keyof typeof documentCategories)[]).map((section) => (
                  <optgroup key={section} label={sectionName[section]}>
                    {documentCategories[section].map((c) => (
                      <option key={c.id} value={`${section}|${c.id}`}>{c.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
          <Text label="Título" name="title" required placeholder="Ex.: Prestação de contas 2025" />
          <Text label="Mês/ano de referência" name="reference_date" type="month" />
          <Area label="Descrição (opcional)" name="description" rows={2} />
          <div>
            <label className="label" htmlFor="file">Arquivo PDF</label>
            <input id="file" name="file" type="file" accept="application/pdf" className="block w-full rounded-2xl border-[1.5px] border-dashed border-line bg-white p-3 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-orange-l file:px-4 file:py-2 file:font-bold file:text-orange-d" />
            <p className="mt-1.5 text-xs text-muted">PDF de até 10 MB. Ou cole um link abaixo (Google Drive, por exemplo).</p>
          </div>
          <Text label="Ou link do documento" name="file_link" placeholder="https://…" />
          <SubmitButton><Icon name="plus" /> Publicar documento</SubmitButton>
        </AdminForm>
        <div className="card divide-y divide-line overflow-hidden">
          {docs.map((d) => (
            <div key={d.id} className="flex items-center gap-3 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-l text-orange-d"><Icon name="file" className="size-5" /></span>
              <a href={d.file_url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 hover:text-orange-d">
                <b className="block text-sm leading-snug">{d.title}</b>
                <span className="text-xs text-muted">{sectionName[d.section]} · {categoryName(d.section, d.category)}{d.reference_date ? ` · ${d.reference_date.slice(0, 7)}` : ""}</span>
              </a>
              <form action={deleteDocument}><input type="hidden" name="id" value={d.id} /><DeleteButton label="" confirmText="Excluir este documento do site?" /></form>
            </div>
          ))}
          {docs.length === 0 && <p className="p-5 text-muted">Nenhum documento publicado ainda.</p>}
        </div>
      </div>
    </>
  );
}
