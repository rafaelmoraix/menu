"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Icon } from "@/components/icon";
import { signIn, signInWithGoogle, signUp, sendReset, updatePassword, type AuthState } from "./actions";

function Alert({ state }: { state: AuthState }) {
  if (state.error) return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">{state.error}</p>;
  if (state.message) return <p className="rounded-xl bg-teal-l px-4 py-3 text-sm font-semibold text-teal-d" role="status">{state.message}</p>;
  return null;
}

function PasswordField({ name = "password", label = "Senha", autoComplete }: { name?: string; label?: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <div className="field">
        <Icon name="lock" />
        <input id={name} name={name} type={show ? "text" : "password"} required minLength={autoComplete === "new-password" ? 8 : undefined} autoComplete={autoComplete} />
        <button type="button" onClick={() => setShow(!show)} className="text-[#9a9385] hover:text-ink" aria-label={show ? "Esconder senha" : "Mostrar senha"}>
          <Icon name="eye" />
        </button>
      </div>
    </div>
  );
}

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending} className="btn btn-orange w-full !min-h-14 !rounded-2xl !text-base disabled:opacity-60">
      {pending ? "Aguarde…" : children} {!pending && <Icon name="arrow" />}
    </button>
  );
}

function GoogleButton({ volta }: { volta: string }) {
  return (
    <form action={signInWithGoogle}>
      <input type="hidden" name="volta" value={volta} />
      <div className="my-5 flex items-center gap-3.5 text-[13px] text-[#aaa294] before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">ou</div>
      <button className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border-[1.5px] border-line bg-white font-bold hover:border-ink">
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
        Entrar com Google
      </button>
    </form>
  );
}

export function LoginForm({ volta, error }: { volta: string; error?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, { error });
  return (
    <>
      <form action={action} className="space-y-4">
        <input type="hidden" name="volta" value={volta} />
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <div className="field"><Icon name="mail" /><input id="email" name="email" type="email" required autoComplete="email" inputMode="email" /></div>
        </div>
        <PasswordField autoComplete="current-password" />
        <div className="-mt-1 text-right"><Link href="/recuperar-senha" className="text-sm font-bold text-orange-d hover:underline">Esqueci minha senha</Link></div>
        <Alert state={state} />
        <Submit pending={pending}>Entrar</Submit>
      </form>
      <GoogleButton volta={volta} />
      <p className="mt-7 text-center text-[15px] text-muted">
        Ainda não tem conta? <Link href={`/cadastro?volta=${encodeURIComponent(volta)}`} className="font-bold text-teal-d hover:underline">Criar conta grátis</Link>
      </p>
    </>
  );
}

export function SignUpForm({ volta }: { volta: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUp, {});
  if (state.message) return <Alert state={state} />;
  return (
    <>
      <form action={action} className="space-y-4">
        <input type="hidden" name="volta" value={volta} />
        <div>
          <label className="label" htmlFor="name">Nome completo <span className="font-normal text-muted">(vai no certificado)</span></label>
          <div className="field"><Icon name="user" /><input id="name" name="name" required autoComplete="name" /></div>
        </div>
        <div>
          <label className="label" htmlFor="city">Cidade</label>
          <div className="field"><Icon name="pin" /><input id="city" name="city" autoComplete="address-level2" /></div>
        </div>
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <div className="field"><Icon name="mail" /><input id="email" name="email" type="email" required autoComplete="email" inputMode="email" /></div>
        </div>
        <PasswordField autoComplete="new-password" label="Crie uma senha (mín. 8 caracteres)" />
        <Alert state={state} />
        <Submit pending={pending}>Criar minha conta</Submit>
      </form>
      <GoogleButton volta={volta} />
      <p className="mt-7 text-center text-[15px] text-muted">
        Já tem conta? <Link href={`/entrar?volta=${encodeURIComponent(volta)}`} className="font-bold text-teal-d hover:underline">Entrar</Link>
      </p>
    </>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(sendReset, {});
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">E-mail da sua conta</label>
        <div className="field"><Icon name="mail" /><input id="email" name="email" type="email" required autoComplete="email" /></div>
      </div>
      <Alert state={state} />
      <Submit pending={pending}>Enviar link</Submit>
      <p className="text-center text-[15px]"><Link href="/entrar" className="font-bold text-teal-d hover:underline">Voltar para o login</Link></p>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePassword, {});
  return (
    <form action={action} className="space-y-4">
      <PasswordField autoComplete="new-password" label="Nova senha" />
      <PasswordField name="confirm" autoComplete="new-password" label="Repita a nova senha" />
      <Alert state={state} />
      <Submit pending={pending}>Salvar nova senha</Submit>
    </form>
  );
}
