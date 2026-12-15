import type { Metadata } from "next";
import { ResetForm } from "../forms";
import { AuthHeading } from "../heading";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Recuperar senha" };

export default function RecuperarSenha() {
  return (
    <>
      <AuthHeading title="Esqueceu a" accent="senha?" text="Informe seu e-mail e enviaremos um link para criar uma nova." />
      <ResetForm />
    </>
  );
}
