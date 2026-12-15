import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/demo-session";
import { getViewer } from "@/lib/portal";
import { LoginForm } from "../forms";
import { AuthHeading } from "../heading";

export const metadata: Metadata = { title: "Entrar" };

const errors: Record<string, string> = {
  link: "O link expirou ou já foi usado. Entre com sua senha ou peça um novo.",
  google: "Não foi possível entrar com o Google. Tente novamente.",
};

export default async function Entrar({ searchParams }: { searchParams: Promise<{ volta?: string; erro?: string }> }) {
  const { volta, erro } = await searchParams;
  const next = safeNext(volta);
  if (await getViewer()) redirect(next);
  return (
    <>
      <AuthHeading title="Bem-vindo" accent="de volta" text="Entre para continuar de onde parou." />
      <LoginForm volta={next} error={erro ? errors[erro] : undefined} />
    </>
  );
}
