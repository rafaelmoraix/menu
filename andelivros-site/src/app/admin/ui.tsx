"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/icon";
import type { AdminState } from "./actions";

type Action = (state: AdminState, form: FormData) => Promise<AdminState>;

/** Formulário do admin com mensagens de erro/sucesso. */
export function AdminForm({ action, children, className = "", resetOnOk = false, okText = "Salvo!" }: { action: Action; children: React.ReactNode; className?: string; resetOnOk?: boolean; okText?: string }) {
  const [state, run] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnOk) ref.current?.reset();
  }, [state, resetOnOk]);
  return (
    <form ref={ref} action={run} className={className}>
      {children}
      {state.error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">{state.error}</p>}
      {state.ok && <p className="mt-3 rounded-xl bg-teal-l px-4 py-3 text-sm font-semibold text-teal-d" role="status">{okText}</p>}
    </form>
  );
}

export function SubmitButton({ children = "Salvar", className = "btn btn-orange" }: { children?: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${className} disabled:opacity-60`}>
      {pending ? "Salvando…" : children}
    </button>
  );
}

export function DeleteButton({ label = "Excluir", confirmText = "Tem certeza? Isso não pode ser desfeito." }: { label?: string; confirmText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!confirm(confirmText)) e.preventDefault();
      }}
      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-60"
    >
      <Icon name="trash" className="size-4" /> {label}
    </button>
  );
}
