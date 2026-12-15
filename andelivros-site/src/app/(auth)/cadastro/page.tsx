import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/demo-session";
import { getViewer } from "@/lib/portal";
import { SignUpForm } from "../forms";
import { AuthHeading } from "../heading";

export const metadata: Metadata = { title: "Criar conta" };

export default async function Cadastro({ searchParams }: { searchParams: Promise<{ volta?: string }> }) {
  const next = safeNext((await searchParams).volta);
  if (await getViewer()) redirect(next);
  return (
    <>
      <AuthHeading title="Crie sua conta" accent="grátis" text="Leva menos de um minuto. Todos os cursos são gratuitos." />
      <SignUpForm volta={next} />
    </>
  );
}
