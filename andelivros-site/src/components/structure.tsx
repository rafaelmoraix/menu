import type { Institutional } from "@/lib/institutional";
import { lines } from "@/lib/institutional";

export const competencias: { orgao: string; base: string; itens: string[]; nota?: string }[] = [
  {
    orgao: "Assembleia Geral",
    base: "Estatuto, art. 4º",
    itens: [
      "eleger e destituir os administradores",
      "fiscalizar a associação",
      "deliberar sobre orçamento e prestação de contas",
      "fixar as contribuições dos associados",
      "deliberar sobre compra e venda de imóveis",
      "aprovar o regimento interno",
      "alterar o Estatuto",
      "deliberar sobre a dissolução",
      "decidir em última instância os assuntos de interesse social e os casos omissos",
    ],
  },
  {
    orgao: "Diretoria Executiva",
    base: "art. 14",
    itens: [
      "dirigir a associação e administrar o patrimônio",
      "cumprir e fazer cumprir o Estatuto e as decisões da Assembleia",
      "promover cursos profissionalizantes e atividades culturais e criar comissões",
      "representar e defender os interesses dos associados",
      "elaborar o orçamento anual",
      "apresentar à Assembleia o relatório de gestão e a prestação de contas",
      "decidir sobre a admissão e a demissão voluntária de associados",
    ],
  },
  {
    orgao: "Presidente",
    base: "art. 15",
    itens: [
      "representar a associação, em juízo ou fora dele",
      "convocar e presidir as reuniões da Diretoria e as Assembleias",
      "com os tesoureiros, manter contas e assinar documentos bancários e contábeis",
      "apresentar o relatório anual e o balanço",
      "contratar funcionários",
      "criar departamentos",
    ],
    nota: "O Vice-Presidente substitui o Presidente.",
  },
  {
    orgao: "Secretários",
    base: "art. 16",
    itens: ["correspondência", "atas", "guarda do arquivo", "direção da Secretaria"],
    nota: "O 2º substitui o 1º.",
  },
  {
    orgao: "Tesoureiros",
    base: "art. 17",
    itens: [
      "guarda dos valores em bancos",
      "assinatura conjunta com o Presidente",
      "pagamentos e recebimentos",
      "balancetes semestrais e balanço anual",
      "supervisão da tesouraria e da contabilidade",
    ],
    nota: "O 2º substitui o 1º.",
  },
  {
    orgao: "Conselho Fiscal",
    base: "art. 18",
    itens: [
      "fiscalizar e dar parecer sobre os atos da Diretoria",
      "examinar os livros",
      "opinar sobre balanços e relatórios",
      "requisitar documentos",
      "acompanhar auditorias",
      "convocar extraordinariamente a Assembleia",
    ],
  },
];

function Box({ title, sub, tone }: { title: string; sub: string; tone: string }) {
  return (
    <div className={`rounded-2xl px-4 py-3 text-center ${tone}`}>
      <b className="block text-[15px] leading-tight">{title}</b>
      <span className="mt-0.5 block text-[12.5px] opacity-85">{sub}</span>
    </div>
  );
}

/** Organograma em HTML (lista aninhada, legível por leitores de tela). */
export function Organogram() {
  return (
    <figure className="rounded-2xl border border-line bg-white p-5 md:p-7">
      <figcaption className="mb-5 text-sm font-bold tracking-[.12em] text-muted uppercase">Organograma</figcaption>
      <ul className="sr-only">
        <li>Assembleia Geral (órgão máximo e soberano)
          <ul>
            <li>Diretoria Executiva (administração): Presidente; Vice-Presidente; 1º e 2º Secretários; 1º e 2º Tesoureiros</li>
            <li>Conselho Fiscal (fiscalização): três membros efetivos e três suplentes</li>
          </ul>
        </li>
      </ul>
      <div aria-hidden className="mx-auto max-w-3xl">
        <div className="mx-auto max-w-xs"><Box title="Assembleia Geral" sub="órgão máximo e soberano" tone="bg-navy text-white" /></div>
        <div className="mx-auto h-5 w-px bg-line" />
        <div className="mx-auto hidden h-px w-1/2 bg-line sm:block" />
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-8">
          <div>
            <div className="mx-auto hidden h-5 w-px bg-line sm:block" />
            <Box title="Diretoria Executiva" sub="administração" tone="bg-orange text-white" />
            <div className="mx-auto h-4 w-px bg-line" />
            <div className="grid grid-cols-2 gap-2 text-[13px]">
              {["Presidente", "Vice-Presidente", "1º Secretário", "2º Secretário", "1º Tesoureiro", "2º Tesoureiro"].map((c) => (
                <span key={c} className="rounded-xl border border-orange/40 bg-orange-l px-2 py-2 text-center font-semibold text-orange-d">{c}</span>
              ))}
            </div>
          </div>
          <div>
            <div className="mx-auto hidden h-5 w-px bg-line sm:block" />
            <Box title="Conselho Fiscal" sub="fiscalização" tone="bg-teal text-white" />
            <div className="mx-auto h-4 w-px bg-line" />
            <div className="grid grid-cols-2 gap-2 text-[13px]">
              <span className="rounded-xl border border-teal/40 bg-teal-l px-2 py-2 text-center font-semibold text-teal-d">3 membros efetivos</span>
              <span className="rounded-xl border border-teal/40 bg-teal-l px-2 py-2 text-center font-semibold text-teal-d">3 membros suplentes</span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

export function Competencias() {
  return (
    <div className="grid gap-3.5 md:grid-cols-2">
      {competencias.map((c) => (
        <section key={c.orgao} className="card p-5">
          <h3 className="text-[17px] font-bold">{c.orgao} <span className="text-sm font-normal text-muted">({c.base})</span></h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-[#3b3934]">
            {c.itens.map((i) => <li key={i}>{i};</li>)}
          </ul>
          {c.nota && <p className="mt-2 text-[14px] text-muted">{c.nota}</p>}
        </section>
      ))}
    </div>
  );
}

/** Dirigentes: só nome e cargo. */
export function Dirigentes({ info }: { info: Institutional }) {
  const board = lines(info.diretoria);
  const efetivos = info.conselho_efetivos.split("\n").map((l) => l.trim()).filter(Boolean);
  const suplentes = info.conselho_suplentes.split("\n").map((l) => l.trim()).filter(Boolean);
  const row = "border-t border-line";
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full text-left text-[15px]">
        <caption className="px-5 pt-4 pb-1 text-left text-sm font-semibold text-muted">{info.mandato}</caption>
        <thead className="bg-paper">
          <tr><th scope="col" className="px-5 py-2.5">Cargo</th><th scope="col" className="px-5 py-2.5">Nome</th></tr>
        </thead>
        <tbody>
          <tr className={row}><th colSpan={2} scope="colgroup" className="bg-orange-l/60 px-5 py-2 text-[13px] tracking-[.1em] text-orange-d uppercase">Diretoria Executiva</th></tr>
          {board.map((m) => (
            <tr key={m.label + m.value} className={row}><td className="px-5 py-2.5">{m.label}</td><td className="px-5 py-2.5 font-semibold">{m.value}</td></tr>
          ))}
          <tr className={row}><th colSpan={2} scope="colgroup" className="bg-teal-l/60 px-5 py-2 text-[13px] tracking-[.1em] text-teal-d uppercase">Conselho Fiscal</th></tr>
          {efetivos.map((n) => <tr key={n} className={row}><td className="px-5 py-2.5">Membro efetivo</td><td className="px-5 py-2.5 font-semibold">{n}</td></tr>)}
          {suplentes.map((n) => <tr key={n} className={row}><td className="px-5 py-2.5">Membro suplente</td><td className="px-5 py-2.5 font-semibold">{n}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}

export function Comissoes({ info }: { info: Institutional }) {
  const committees = lines(info.comissoes);
  if (!committees.length) return <p className="text-[16px] text-[#3b3934]">Não há comissões constituídas no momento.</p>;
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
      {committees.map((c) => (
        <li key={c.label + c.value} className="px-5 py-4"><b>{c.label}</b>{c.value && <p className="mt-1 text-[15px] text-muted">{c.value}</p>}</li>
      ))}
    </ul>
  );
}

/** Bloco completo "Estrutura e dirigentes", usado em Institucional e em Transparência. */
export function EstruturaCompleta({ info, heading = "h2" }: { info: Institutional; heading?: "h2" | "h3" }) {
  const H = heading;
  const hc = "serif mb-4 text-[24px] font-semibold tracking-tight md:text-[28px]";
  return (
    <div className="space-y-12">
      <section id="estrutura" className="scroll-mt-28">
        <H className={hc}>Estrutura organizacional</H>
        <p className="mb-6 max-w-3xl text-[16px] leading-relaxed text-[#3b3934]">{info.estrutura}</p>
        <Organogram />
      </section>
      <section id="competencias" className="scroll-mt-28">
        <H className={hc}>Competências dos órgãos e dos cargos</H>
        <Competencias />
      </section>
      <section id="dirigentes" className="scroll-mt-28">
        <H className={hc}>Dirigentes</H>
        <Dirigentes info={info} />
      </section>
      <section id="comissoes" className="scroll-mt-28">
        <H className={hc}>Comissões</H>
        <Comissoes info={info} />
      </section>
    </div>
  );
}
