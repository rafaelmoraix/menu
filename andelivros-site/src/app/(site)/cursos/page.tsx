import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard } from "@/components/cards";
import { Icon } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { getCourses } from "@/lib/content";

export const metadata: Metadata = { title: "Cursos gratuitos" };

export default async function Cursos() {
  const courses = await getCourses();
  return (
    <>
      <PageHero image="/img/estudantes.webp"
        kicker="Portal de cursos"
        title="Cursos gratuitos"
        accent="com certificado"
        text="Para professores, mediadores de leitura, livreiros e qualquer pessoa apaixonada por livros. Estude no seu ritmo, pelo celular ou computador."
      />
      <section className="bg-cream py-12 md:py-20">
        <div className="wrap">
          <div className="mb-8 flex flex-col gap-4 rounded-[22px] bg-teal p-6 text-white md:flex-row md:items-center md:justify-between md:p-8">
            <div>
              <b className="serif text-2xl font-semibold md:text-[28px]">Crie sua conta grátis e comece agora</b>
              <p className="mt-1 opacity-90">Seu progresso fica salvo e você recebe o certificado ao concluir.</p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Link href="/cadastro" className="btn btn-white">Criar conta <Icon name="arrow" /></Link>
              <Link href="/entrar" className="btn btn-ghost-light">Já tenho conta</Link>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
        </div>
      </section>
    </>
  );
}
