import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { getInstitutional } from "@/lib/institutional";
import { whatsappLink } from "@/lib/site";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Contato" };

export default async function Contato() {
  const info = await getInstitutional();
  return (
    <>
      <PageHero image="/img/jovens.webp" kicker="Contato" title="Vamos" accent="conversar?" text="Parcerias, associação, eventos, imprensa ou dúvidas sobre os cursos: fale com a Andelivros." />
      <section className="bg-cream py-12 md:py-20">
        <div className="wrap grid gap-8 md:grid-cols-[.8fr_1.2fr] md:gap-14">
          <div className="space-y-4">
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-[22px] bg-whatsapp p-5 text-white">
              <Icon name="whatsapp" className="size-8" />
              <div>
                <b className="block text-lg">Chamar no WhatsApp</b>
                <span className="text-sm opacity-90">{info.telefone}</span>
              </div>
            </a>
            <div className="card space-y-4 p-6 text-[15px]">
              <p className="flex gap-3"><Icon name="pin" className="size-5 shrink-0 text-orange" /><span>{info.endereco.split("\n").map((l) => <span key={l} className="block">{l}</span>)}</span></p>
              <a href={`mailto:${info.email}`} className="flex gap-3 hover:text-orange-d"><Icon name="mail" className="size-5 text-orange" />{info.email}</a>
              <p className="flex gap-3"><Icon name="clock" className="size-5 shrink-0 text-orange" />{info.horario}</p>
              <p className="border-t border-line pt-4 text-[14px] text-muted">{info.razao_social}<br />CNPJ {info.cnpj} · Inscrição estadual {info.inscricao_estadual}</p>
            </div>
            <a href="/acesso-a-informacao" className="card flex items-center gap-4 p-5 hover:border-orange">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal text-white"><Icon name="search" /></span>
              <span><b className="block">Acesso à Informação (e-SIC)</b><span className="text-sm text-muted">Pedidos de informação têm formulário próprio, com número de protocolo.</span></span>
            </a>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
