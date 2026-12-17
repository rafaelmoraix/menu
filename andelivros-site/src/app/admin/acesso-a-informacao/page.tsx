import { Icon } from "@/components/icon";
import { adminLaiRequests } from "@/lib/admin";
import { brDate, formatCNPJ, maskCPF, todayRecife } from "@/lib/lai";
import { PageTitle } from "../fields";
import { updateLaiStatus } from "./actions";

export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  recebido: "Recebido",
  em_analise: "Em análise",
  prorrogado: "Prorrogado",
  respondido: "Respondido",
  em_recurso: "Em recurso",
  encerrado: "Encerrado",
};
const channelLabel = { email: "E-mail", sede: "Retirada na sede", correio: "Correio" } as const;

export default async function AdminLai() {
  const rows = await adminLaiRequests();
  const today = todayRecife();
  return (
    <>
      <PageTitle title="Pedidos de acesso à informação" />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <a href="/admin/acesso-a-informacao/exportar.csv" className="btn btn-dark !min-h-10 !px-4 !text-sm"><Icon name="download" /> Exportar CSV</a>
        <p className="text-sm text-muted">Dados pessoais: uso restrito ao atendimento do pedido. O CPF aparece mascarado; a planilha exportada traz o CPF completo — guarde-a em local protegido.</p>
      </div>
      <div className="space-y-3">
        {rows.map((r) => {
          const open = !["respondido", "encerrado"].includes(r.status);
          const late = open && r.deadline < today;
          return (
            <article key={r.id} className={`card p-5 ${late ? "border-red-600" : ""}`}>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="mr-2 rounded-full bg-orange-l px-2.5 py-1 text-xs font-bold text-orange-d">{r.protocol}</span>
                  <b>{r.name}</b>{" "}
                  <span className="text-sm text-muted">
                    {r.requester_type === "pf" ? `CPF ${maskCPF(r.cpf ?? "")}` : `CNPJ ${formatCNPJ(r.cnpj ?? "")} · repr. ${r.representative}`}
                  </span>
                </div>
                <span className={`text-sm ${late ? "font-bold text-red-700" : "text-muted"}`}>
                  Recebido em {brDate(r.received_on)} · prazo {brDate(r.deadline)}{late ? " (vencido)" : ""}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">{r.description}</p>
              <p className="mt-3 text-sm text-muted">
                Resposta por: <b>{channelLabel[r.response_channel]}</b>
                {r.postal_address ? ` — ${r.postal_address}` : ""} · {r.email}{r.phone ? ` · ${r.phone}` : ""}
                {r.attachment_path ? " · com anexo (pasta privada lai-anexos no Supabase)" : ""}
              </p>
              <form action={updateLaiStatus} className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <input type="hidden" name="id" value={r.id} />
                <label htmlFor={`st-${r.id}`} className="font-semibold">Situação</label>
                <select id={`st-${r.id}`} name="status" defaultValue={r.status} className="rounded-xl border border-line bg-white px-3 py-2">
                  {Object.entries(statusLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <button className="btn btn-ghost !min-h-10 !px-4 !text-sm">Salvar</button>
                <a href={`mailto:${r.email}?subject=${encodeURIComponent(`Pedido ${r.protocol}`)}`} className="btn btn-dark !min-h-10 !px-4 !text-sm"><Icon name="mail" /> Responder</a>
              </form>
            </article>
          );
        })}
        {rows.length === 0 && <p className="card p-6 text-muted">Nenhum pedido registrado ainda.</p>}
      </div>
    </>
  );
}
