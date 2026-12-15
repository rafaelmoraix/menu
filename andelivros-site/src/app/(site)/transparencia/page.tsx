import type { Metadata } from "next";
import { DocumentList } from "@/components/document-list";
import { Icon } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { documentCategories, getDocuments, getInstitutional } from "@/lib/institutional";
import { ContactForm } from "../contato/contact-form";

export const metadata: Metadata = {
  title: "Transparência",
  description: "Prestação de contas, execução financeira, contratos, relatórios e acesso à informação da Andelivros.",
};

export default async function Transparencia() {
  const [docs, info] = await Promise.all([getDocuments("transparencia"), getInstitutional()]);
  const cats = documentCategories.transparencia;
  return (
    <>
      <PageHero image="/img/publico.webp" kicker="Transparência" title="Prestação de contas e" accent="acesso à informação" text="Documentos públicos sobre a gestão, os recursos e as atividades da Andelivros." />
      <div className="bg-cream">
        <div className="wrap py-10 md:py-16">
          <nav aria-label="Seções" className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-5">
            {[...cats.map((c) => [c.id, c.name]), ["acesso-a-informacao", "Acesso à informação"]].map(([id, name]) => (
              <a key={id} href={`#${id}`} className="card flex min-h-20 items-center gap-3 p-4 text-[15px] leading-snug font-bold hover:border-orange hover:text-orange-d">
                <Icon name={id === "acesso-a-informacao" ? "search" : "file"} className="size-5 shrink-0 text-orange-d" />
                {name}
              </a>
            ))}
          </nav>

          <div className="space-y-12 md:space-y-16">
            {cats.map((c) => (
              <section key={c.id} id={c.id} className="scroll-mt-28">
                <h2 className="serif text-[28px] font-semibold tracking-tight md:text-[36px]">{c.name}</h2>
                <p className="mt-1 mb-5 text-muted">{c.description}</p>
                <DocumentList docs={docs} section="transparencia" category={c.id} />
              </section>
            ))}

            <section id="acesso-a-informacao" className="scroll-mt-28 grid gap-8 md:grid-cols-[.8fr_1.2fr] md:gap-12">
              <div>
                <h2 className="serif text-[28px] font-semibold tracking-tight md:text-[36px]">Acesso à informação</h2>
                <p className="mt-3 text-[16px] leading-relaxed text-[#3b3934]">
                  Não encontrou o que procurava? Qualquer pessoa pode pedir informações sobre a Andelivros.
                  Preencha o formulário ao lado, informando o que deseja saber, e responderemos pelo e-mail informado.
                </p>
                <div className="card mt-6 space-y-3 p-5 text-[15px]">
                  <p className="flex gap-3"><Icon name="mail" className="size-5 shrink-0 text-orange" /><a href={`mailto:${info.email_transparencia}`} className="hover:text-orange-d">{info.email_transparencia}</a></p>
                  <p className="flex gap-3"><Icon name="phone" className="size-5 shrink-0 text-orange" />{info.telefone}</p>
                  {info.horario && <p className="flex gap-3"><Icon name="clock" className="size-5 shrink-0 text-orange" />{info.horario}</p>}
                </div>
              </div>
              <ContactForm defaultSubject="Acesso à informação" />
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
