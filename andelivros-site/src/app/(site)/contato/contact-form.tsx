"use client";

import { useActionState } from "react";
import { Icon } from "@/components/icon";
import { sendMessage, type ContactState } from "./actions";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, {});

  if (state.ok) {
    return (
      <div className="card p-8 text-center">
        <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-teal text-white">
          <Icon name="check" className="size-7" strokeWidth={3} />
        </div>
        <h2 className="serif text-2xl font-semibold">Mensagem enviada!</h2>
        <p className="mt-2 text-muted">Obrigado pelo contato. Responderemos pelo e-mail informado.</p>
      </div>
    );
  }

  return (
    <form action={action} className="card space-y-4 p-5 md:p-8">
      <input type="text" name="site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div>
        <label className="label" htmlFor="name">Nome</label>
        <div className="field"><Icon name="user" /><input id="name" name="name" required autoComplete="name" /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <div className="field"><Icon name="mail" /><input id="email" name="email" type="email" required autoComplete="email" /></div>
        </div>
        <div>
          <label className="label" htmlFor="phone">WhatsApp (opcional)</label>
          <div className="field"><Icon name="phone" /><input id="phone" name="phone" type="tel" autoComplete="tel" /></div>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="subject">Assunto</label>
        <div className="field">
          <select id="subject" name="subject" defaultValue="Contato">
            <option>Contato</option>
            <option>Quero ser parceiro</option>
            <option>Quero me associar</option>
            <option>Eventos</option>
            <option>Cursos</option>
            <option>Imprensa</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="message">Mensagem</label>
        <div className="field !items-start"><textarea id="message" name="message" rows={5} required className="resize-y" /></div>
      </div>
      <p className="text-[13px] text-muted">
        Usaremos seus dados apenas para responder a esta mensagem. Para pedidos de informação sobre a associação e os recursos públicos que ela recebe, use o{" "}
        <a href="/acesso-a-informacao" className="link">formulário de Acesso à Informação (e-SIC)</a>.
      </p>
      {state.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-orange w-full !min-h-14 disabled:opacity-60">
        {pending ? "Enviando…" : "Enviar mensagem"} <Icon name="arrow" />
      </button>
    </form>
  );
}
