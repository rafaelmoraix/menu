"use client";

import { useActionState, useState } from "react";
import { Icon } from "@/components/icon";
import { brDate, validCNPJ, validCPF } from "@/lib/lai";
import { submitLai, type LaiState } from "./actions";

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-[13px] text-muted">{hint}</p>}
      {error && <p id={`${id}-erro`} className="mt-1 text-[13px] font-semibold text-red-700" role="alert">{error}</p>}
    </div>
  );
}

export function LaiForm({ emailTransparencia }: { emailTransparencia: string }) {
  const [state, action, pending] = useActionState<LaiState, FormData>(submitLai, {});
  const [tipo, setTipo] = useState<"pf" | "pj">("pf");
  const [resposta, setResposta] = useState("email");
  const [cpf, setCpf] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [email, setEmail] = useState("");
  const [email2, setEmail2] = useState("");
  const [started] = useState(() => Date.now());

  if (state.ok) {
    const o = state.ok;
    return (
      <div className="card p-6 md:p-8" role="status">
        <div className="mb-4 grid size-14 place-items-center rounded-full bg-teal text-white"><Icon name="check" className="size-7" strokeWidth={3} /></div>
        <h2 className="serif text-2xl font-semibold">Pedido registrado</h2>
        <p className="mt-3 text-[15px]">Guarde o número do protocolo para acompanhar o pedido:</p>
        <p className="my-3 rounded-2xl bg-orange-l px-5 py-4 text-center font-mono text-2xl font-bold tracking-wider text-orange-d">{o.protocol}</p>
        <dl className="space-y-1 text-[15px]">
          <div className="flex gap-2"><dt className="font-semibold">Recebido em:</dt><dd>{brDate(o.receivedOn)}</dd></div>
          <div className="flex gap-2"><dt className="font-semibold">Data-limite para resposta:</dt><dd>{brDate(o.deadline)}</dd></div>
        </dl>
        <h3 className="mt-6 mb-2 font-bold">Cópia do pedido</h3>
        <dl className="divide-y divide-line rounded-2xl border border-line text-[14px]">
          {o.summary.map(([k, v]) => (
            <div key={k} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[150px_1fr]"><dt className="font-semibold">{k}</dt><dd className="whitespace-pre-wrap">{v}</dd></div>
          ))}
        </dl>
        <button type="button" onClick={() => window.print()} className="btn btn-dark mt-6 print:hidden"><Icon name="file" className="size-4" />Imprimir ou salvar em PDF</button>
      </div>
    );
  }

  const cpfErr = cpf.replace(/\D/g, "").length >= 11 && !validCPF(cpf) ? "CPF inválido. Confira os números." : undefined;
  const cnpjErr = cnpj.replace(/[^0-9A-Za-z]/g, "").length >= 14 && !validCNPJ(cnpj) ? "CNPJ inválido. Confira os caracteres." : undefined;
  const emailErr = email2 && email !== email2 ? "Os e-mails não conferem." : undefined;

  return (
    <form
      action={action}
      className="card space-y-5 p-5 md:p-8"
      onSubmit={(e) => {
        if ((tipo === "pf" && !validCPF(cpf)) || (tipo === "pj" && !validCNPJ(cnpj)) || email !== email2) {
          e.preventDefault();
          (e.currentTarget.querySelector("[aria-invalid=true]") as HTMLElement | null)?.focus();
        }
      }}
    >
      <input type="text" name="site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <input type="hidden" name="t" value={started} />

      <fieldset>
        <legend className="label">Tipo de solicitante</legend>
        <div className="grid grid-cols-2 gap-2">
          {[["pf", "Pessoa física"], ["pj", "Pessoa jurídica"]].map(([v, l]) => (
            <label key={v} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-[15px] font-semibold ${tipo === v ? "border-orange bg-orange-l text-orange-d" : "border-line bg-white"}`}>
              <input type="radio" name="tipo" value={v} checked={tipo === v} onChange={() => setTipo(v as "pf" | "pj")} className="accent-orange" />{l}
            </label>
          ))}
        </div>
      </fieldset>

      <Field id="nome" label={tipo === "pf" ? "Nome completo" : "Razão social"}>
        <div className="field"><Icon name="user" /><input id="nome" name="nome" required minLength={3} autoComplete={tipo === "pf" ? "name" : "organization"} /></div>
      </Field>

      {tipo === "pf" ? (
        <Field id="cpf" label="CPF" hint="Com ou sem pontuação. Apenas conferimos os dígitos; não consultamos a Receita Federal." error={cpfErr}>
          <div className="field"><input id="cpf" name="cpf" required inputMode="numeric" value={cpf} onChange={(e) => setCpf(e.target.value)} aria-invalid={Boolean(cpfErr) || undefined} aria-describedby={cpfErr ? "cpf-erro" : "cpf-hint"} placeholder="000.000.000-00" /></div>
        </Field>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="cnpj" label="CNPJ" hint="Aceita CNPJ numérico ou alfanumérico." error={cnpjErr}>
            <div className="field"><input id="cnpj" name="cnpj" required value={cnpj} onChange={(e) => setCnpj(e.target.value)} aria-invalid={Boolean(cnpjErr) || undefined} aria-describedby={cnpjErr ? "cnpj-erro" : "cnpj-hint"} placeholder="00.000.000/0000-00" /></div>
          </Field>
          <Field id="representante" label="Nome do representante">
            <div className="field"><input id="representante" name="representante" required minLength={3} autoComplete="name" /></div>
          </Field>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="email" label="E-mail">
          <div className="field"><Icon name="mail" /><input id="email" name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        </Field>
        <Field id="email2" label="Confirme o e-mail" error={emailErr}>
          <div className="field"><Icon name="mail" /><input id="email2" name="email2" type="email" required autoComplete="email" value={email2} onChange={(e) => setEmail2(e.target.value)} aria-invalid={Boolean(emailErr) || undefined} /></div>
        </Field>
      </div>

      <Field id="telefone" label="Telefone (opcional)">
        <div className="field"><Icon name="phone" /><input id="telefone" name="telefone" type="tel" autoComplete="tel" /></div>
      </Field>

      <fieldset>
        <legend className="label">Como deseja receber a resposta?</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {[["email", "Por e-mail"], ["sede", "Retirada na sede"], ["correio", "Por correio"]].map(([v, l]) => (
            <label key={v} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-[15px] font-semibold ${resposta === v ? "border-orange bg-orange-l text-orange-d" : "border-line bg-white"}`}>
              <input type="radio" name="resposta" value={v} checked={resposta === v} onChange={() => setResposta(v)} className="accent-orange" />{l}
            </label>
          ))}
        </div>
      </fieldset>

      {resposta === "correio" && (
        <Field id="endereco" label="Endereço para resposta (rua, número, bairro, cidade, UF e CEP)">
          <div className="field !items-start"><textarea id="endereco" name="endereco" rows={2} required minLength={10} autoComplete="street-address" /></div>
        </Field>
      )}

      <Field id="pedido" label="Descrição do pedido" hint="Descreva a informação que deseja. Não é preciso explicar o motivo.">
        <div className="field !items-start"><textarea id="pedido" name="pedido" rows={6} required minLength={10} maxLength={8000} className="resize-y" aria-describedby="pedido-hint" /></div>
      </Field>

      <Field id="anexo" label="Anexo (opcional): PDF, JPG ou PNG, até 10 MB" hint="Não anexe documentos pessoais.">
        <input id="anexo" name="anexo" type="file" accept="application/pdf,image/jpeg,image/png" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2 file:font-semibold file:text-white" aria-describedby="anexo-hint" />
      </Field>

      <label className="flex items-start gap-3 text-[15px]">
        <input type="checkbox" name="ciencia" required className="mt-1 size-5 accent-orange" />
        <span>Declaro estar ciente do aviso de privacidade.</span>
      </label>

      <p className="rounded-xl bg-paper px-4 py-3 text-[14px]">
        Se não tiver CPF ou preferir outro documento, envie o pedido para <a href={`mailto:${emailTransparencia}`} className="link">{emailTransparencia}</a> ou entregue-o na sede.
      </p>

      {state.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-orange w-full !min-h-14 disabled:opacity-60">
        {pending ? "Enviando…" : "Enviar pedido"} <Icon name="arrow" />
      </button>
    </form>
  );
}
