import { adminSettings } from "@/lib/admin";
import { settingFields } from "@/lib/institutional";
import { saveSettings } from "../actions";
import { Area, PageTitle, Text } from "../fields";
import { AdminForm, SubmitButton } from "../ui";

export default async function AdminInstitucional() {
  const values = await adminSettings();
  return (
    <div className="max-w-3xl">
      <PageTitle title="Dados institucionais" />
      <p className="-mt-3 mb-6 text-muted">
        Aparecem no rodapé de todas as páginas, na página Institucional e na Transparência. Campo vazio usa o texto padrão do site.
      </p>
      <AdminForm action={saveSettings} className="card space-y-4 p-5 md:p-7" okText="Dados salvos. O site já foi atualizado.">
        {settingFields.map((f) =>
          f.kind === "area" ? (
            <Area key={f.key} label={f.label} name={f.key} defaultValue={values[f.key] ?? ""} rows={f.key === "endereco" ? 3 : 5} hint={f.default ? `Padrão: ${f.default.slice(0, 120)}${f.default.length > 120 ? "…" : ""}` : undefined} />
          ) : (
            <Text key={f.key} label={f.label} name={f.key} defaultValue={values[f.key] ?? ""} placeholder={f.default} />
          ),
        )}
        <SubmitButton>Salvar dados</SubmitButton>
      </AdminForm>
    </div>
  );
}
