"use client";

import { useActionState } from "react";
import { Icon } from "@/components/icon";
import { updateProfile, type ProfileState } from "../actions";

export function ProfileForm({ fullName, city }: { fullName: string; city: string }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {});
  return (
    <form action={action} className="card mt-6 space-y-4 p-5 md:p-7">
      <div>
        <label className="label" htmlFor="full_name">Nome completo <span className="font-normal text-muted">(aparece no certificado)</span></label>
        <div className="field"><Icon name="user" /><input id="full_name" name="full_name" defaultValue={fullName} required autoComplete="name" /></div>
      </div>
      <div>
        <label className="label" htmlFor="city">Cidade</label>
        <div className="field"><Icon name="pin" /><input id="city" name="city" defaultValue={city} autoComplete="address-level2" /></div>
      </div>
      {state.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">{state.error}</p>}
      {state.ok && <p className="rounded-xl bg-teal-l px-4 py-3 text-sm font-semibold text-teal-d" role="status">Dados salvos.</p>}
      <button disabled={pending} className="btn btn-orange w-full sm:w-auto disabled:opacity-60">{pending ? "Salvando…" : "Salvar"}</button>
    </form>
  );
}
