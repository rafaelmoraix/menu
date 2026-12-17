import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageHero } from "@/components/page-hero";
import { getInstitutional } from "@/lib/institutional";

export const metadata: Metadata = {
  title: "Perguntas Frequentes",
  description: "Respostas sobre a ANDELIVROS, transparência, acesso à informação, CLIPE, Bônus Livro e cursos.",
};

export default async function PerguntasFrequentes() {
  const info = await getInstitutional();
  const horario = info.horario.charAt(0).toLowerCase() + info.horario.slice(1);
  const faq: [string, ReactNode][] = [
    ["O que é a ANDELIVROS?", "Associação civil sem fins lucrativos, fundada em 1995, em Recife, que reúne distribuidoras e editoras de livros do Nordeste e promove o livro e a leitura com feiras, eventos literários e cursos de formação."],
    ["A ANDELIVROS é órgão público?", "Não. A ANDELIVROS é associação civil de direito privado, sem fins econômicos. Publica informações sobre as despesas que executa, em sua maioria com recursos públicos, por força da Lei nº 12.527/2011 e da Lei nº 13.019/2014."],
    ["Quais parcerias com o poder público ela mantém?", <>Ver <Link href="/transparencia/parcerias-com-o-poder-publico" className="link">Transparência &gt; Parcerias com o poder público</Link>.</>],
    ["Como peço uma informação?", <>Pelo <Link href="/acesso-a-informacao" className="link">formulário de Acesso à Informação</Link>, pelo e-mail <a href={`mailto:${info.email_transparencia}`} className="link">{info.email_transparencia}</a> ou na sede, {horario}. O canal atende a pedidos sobre a estrutura, os dirigentes e os recursos públicos recebidos; outros pedidos serão analisados pela associação.</>],
    ["Preciso explicar o motivo?", "Não."],
    ["Qual o prazo de resposta?", <>Imediato, se a informação estiver disponível; senão, de acordo com a <Link href="/transparencia/legislacao-aplicavel" className="link">legislação específica</Link>.</>],
    ["Tem custo?", "Não. Só o custo de cópias físicas, se pedidas, com isenção para quem declarar não poder pagar."],
    ["Quem dirige a ANDELIVROS?", <>A Diretoria Executiva, a Presidência, sob a fiscalização do Conselho Fiscal, eleitos pela Assembleia Geral (ver <Link href="/transparencia/estrutura-e-dirigentes" className="link">Transparência &gt; Estrutura e dirigentes</Link>).</>],
    ["Os dirigentes são remunerados?", "Não. O Estatuto vigente proíbe remuneração pelo exercício dos cargos (art. 22)."],
    ["Onde está o Estatuto?", <>Em <Link href="/transparencia/estatuto-e-atas" className="link">Transparência &gt; Estatuto e atas</Link>.</>],
    ["O que é CLIPE?", "O Circuito Literário é um evento literário e cultural itinerante gratuito, realizado pela Andelivros, em parceria com o Governo do Estado, criado para democratizar o acesso ao livro, incentivar a leitura e fomentar debates educacionais do litoral ao sertão."],
    ["O que é o Bônus Livro?", "Benefício que o poder público costuma conceder aos profissionais da educação para a compra de livros e material didático. Em Pernambuco, foi instituído pela Lei estadual nº 18.410/2023, que o concede aos servidores em exercício na Secretaria de Educação para uso em feiras de livros apoiadas pela Secretaria. Dúvidas sobre o direito ao bônus devem ser dirigidas à Secretaria de Educação."],
    ["Os cursos são gratuitos? Como valido o certificado?", <>Sim. A validação é feita em <Link href="/certificado" className="link">Validar certificado</Link>, com o código impresso.</>],
    ["Como meus dados são tratados?", "Conforme a Política de Privacidade da ANDELIVROS."],
    ["Como posso apoiar as atividades institucionais da Andelivros?", <>Entre em contato com a associação pelo e-mail <a href={`mailto:${info.email}`} className="link">{info.email}</a>.</>],
  ];
  return (
    <>
      <PageHero image="/img/publico.webp" kicker="Perguntas Frequentes" title="Dúvidas" accent="frequentes" text="Respostas rápidas sobre a associação, a transparência e o acesso à informação." />
      <div className="bg-cream">
        <div className="wrap max-w-3xl py-10 md:py-16">
          <div className="space-y-3">
            {faq.map(([q, a]) => (
              <details key={q} className="card group p-0 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-[17px] font-bold text-ink">
                  <h2>{q}</h2>
                  <span aria-hidden className="text-2xl leading-none text-orange transition group-open:rotate-45">+</span>
                </summary>
                <div className="px-5 pb-5 text-[16px] leading-relaxed text-[#3b3934]">{a}</div>
              </details>
            ))}
          </div>
          <p className="mt-8 text-[15px] text-muted">
            Veja também a <Link href="/transparencia/legislacao-aplicavel" className="link">legislação aplicável</Link> e a área de{" "}
            <Link href="/transparencia" className="link">Transparência</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
