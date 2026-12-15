import type { Metadata } from "next";
import { requireViewer } from "@/lib/portal";
import { NewPasswordForm } from "../forms";
import { AuthHeading } from "../heading";

export const metadata: Metadata = { title: "Nova senha" };

export default async function NovaSenha() {
  await requireViewer();
  return (
    <>
      <AuthHeading title="Crie uma" accent="nova senha" text="Escolha uma senha com pelo menos 8 caracteres." />
      <NewPasswordForm />
    </>
  );
}
