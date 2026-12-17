import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { getInstitutional } from "@/lib/institutional";
import { LaiForm } from "./lai-form";

export const metadata: Metadata = {
  title: "Acesso à Informação (e-SIC)",
  description: "Peça informações à ANDELIVROS sobre sua estrutura, seus dirigentes e os recursos públicos que recebe.",
};

export default async function AcessoInformacao() {
  const info = await getInstitutional();
  return (
    <>
      <PageHero image="/img/publico.webp" kicker="Acesso à Informação (e-SIC)" title="Peça informações à" accent="Andelivros" text="Qualquer pessoa, física ou jurídica, pode pedir informações à ANDELIVROS, sem precisar explicar o motivo." />
      <div className="bg-cream">
        <div className="wrap grid gap-10 py-10 md:grid-cols-[.9fr_1.1fr] md:gap-14 md:py-16">
          <div className="space-y-6 text-[16px] leading-relaxed text-[#3b3934]">
            <p>
              A ANDELIVROS é associação privada. As regras de acesso à informação aplicam-se a ela, no que couber, quanto à parcela dos recursos públicos
              que recebe e à sua destinação, sem prejuízo das prestações de contas a que está legalmente obrigada (Lei nº 12.527/2011, art. 2º; Lei estadual nº 14.804/2012, art. 2º).
            </p>
            <section>
              <h2 className="serif mb-2 text-[24px] font-semibold text-ink">Como pedir</h2>
              <ul className="space-y-2">
                <li className="flex gap-3"><Icon name="file" className="mt-1 size-5 shrink-0 text-orange" />Pelo formulário desta página;</li>
                <li className="flex gap-3"><Icon name="mail" className="mt-1 size-5 shrink-0 text-orange" /><span>Pelo e-mail <a href={`mailto:${info.email_transparencia}`} className="link">{info.email_transparencia}</a>;</span></li>
                <li className="flex gap-3"><Icon name="pin" className="mt-1 size-5 shrink-0 text-orange" />
                  <span>Pessoalmente ou por correspondência, na sede ({info.endereco.split("\n").join(", ")}), aos cuidados do Serviço de Informação ao Cidadão (SIC), {info.horario.charAt(0).toLowerCase() + info.horario.slice(1)}.</span>
                </li>
              </ul>
              <p className="mt-3 text-[15px]">Responsável: Simone Comte. Telefone: {info.telefone}.</p>
            </section>
            <p>
              O pedido deve conter o nome do solicitante, o número de um documento de identificação válido, um endereço eletrônico ou físico para a resposta
              e a descrição da informação desejada. Quem não tiver CPF ou preferir outro documento pode enviar o pedido por e-mail ou entregá-lo na sede.
            </p>
            <section>
              <h2 className="serif mb-2 text-[24px] font-semibold text-ink">Prazos</h2>
              <p>Se a informação estiver disponível, o acesso é imediato.</p>
            </section>
            <p>
              Os pedidos sobre as parcerias com o Estado de Pernambuco também podem ser dirigidos ao órgão estadual concedente (Decreto estadual nº 38.787/2012, art. 37).
            </p>
            <div className="card space-y-1.5 p-5 text-[14.5px]">
              <p className="font-semibold text-ink">{info.razao_social}</p>
              <p>CNPJ {info.cnpj}</p>
              <p>{info.endereco.split("\n").join(", ")}</p>
              <p>{info.horario}</p>
            </div>
            <p className="text-[15px]">
              Antes de pedir, veja se a informação já está publicada em <Link href="/transparencia" className="link">Transparência</Link> ou nas <Link href="/perguntas-frequentes" className="link">Perguntas Frequentes</Link>.
            </p>
          </div>
          <div>
            <h2 className="serif mb-4 text-[28px] font-semibold tracking-tight">Formulário de pedido</h2>
            <LaiForm emailTransparencia={info.email_transparencia} />
          </div>
        </div>
      </div>
    </>
  );
}
