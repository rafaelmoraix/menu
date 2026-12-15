import { Icon } from "@/components/icon";
import { adminMessages } from "@/lib/admin";
import { formatDate } from "@/lib/format";
import { deleteMessage, toggleMessageRead } from "../actions";
import { PageTitle } from "../fields";
import { DeleteButton } from "../ui";

export default async function AdminMensagens() {
  const messages = await adminMessages();
  return (
    <>
      <PageTitle title="Mensagens do site" />
      <div className="space-y-3">
        {messages.map((m) => (
          <article key={m.id} className={`card p-5 ${m.read ? "opacity-70" : "border-orange"}`}>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="mr-2 rounded-full bg-orange-l px-2.5 py-1 text-xs font-bold text-orange-d">{m.subject}</span>
                <b>{m.name}</b>
              </div>
              <span className="text-xs text-muted">{formatDate(m.created_at)}</span>
            </div>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">{m.message}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <a href={`mailto:${m.email}`} className="btn btn-dark !min-h-10 !px-4 !text-sm"><Icon name="mail" /> Responder</a>
              {m.phone && (
                <a href={`https://wa.me/55${m.phone.replace(/\D/g, "").replace(/^55/, "")}`} target="_blank" rel="noopener noreferrer" className="btn !min-h-10 bg-whatsapp !px-4 !text-sm text-white">
                  <Icon name="whatsapp" /> {m.phone}
                </a>
              )}
              <form action={toggleMessageRead}>
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="read" value={m.read ? "0" : "1"} />
                <button className="rounded-xl px-3 py-2 font-semibold text-muted hover:bg-paper">{m.read ? "Marcar como não lida" : "Marcar como lida"}</button>
              </form>
              <form action={deleteMessage} className="ml-auto"><input type="hidden" name="id" value={m.id} /><DeleteButton label="" /></form>
            </div>
          </article>
        ))}
        {messages.length === 0 && <p className="card p-6 text-muted">Nenhuma mensagem ainda.</p>}
      </div>
    </>
  );
}
