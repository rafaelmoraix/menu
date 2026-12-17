import type { Metadata } from "next";
import Link from "next/link";
import { EstruturaCompleta } from "@/components/structure";
import { Icon, type IconName } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { getInstitutional, lines } from "@/lib/institutional";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Institucional" };

const pillars: [IconName, string, string, string][] = [
  ["book", "Estimular", "o hábito da leitura em crianças, jovens e adultos, dentro e fora da escola.", "bg-orange-l text-orange-d"],
  ["feather", "Valorizar", "autores e editores locais, dando visibilidade à produção nordestina.", "bg-teal-l text-teal-d"],
  ["users", "Promover", "acesso democrático à cultura com feiras e eventos abertos ao público.", "bg-orange text-white"],
  ["bulb", "Incentivar", "a troca de ideias e conhecimento entre leitores, escolas e o mercado do livro.", "bg-blue-l text-blue"],
];

const alts: Record<string, string> = {
  "/img/estande.webp": "Estande de livros em feira literária",
  "/img/maracatu.webp": "Apresentação de maracatu em evento da Andelivros",
  "/img/clipe.webp": "Público no Circuito Literário de Pernambuco (CLIPE)",
};

const sections = [
  ["quem-somos", "Quem somos"],
  ["historia", "História"],
  ["missao", "Missão"],
  ["estrutura", "Estrutura organizacional"],
  ["competencias", "Competências"],
  ["dirigentes", "Dirigentes"],
  ["comissoes", "Comissões"],
];

function Block({ id, kicker, title, children }: { id: string; kicker: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-line py-12 first:border-0 first:pt-0 md:py-16">
      <span className="eyebrow">{kicker}</span>
      <h2 className="serif mt-3 mb-6 text-[30px] leading-tight font-semibold tracking-tight md:text-[40px]">{title}</h2>
      {children}
    </section>
  );
}

export default async function Institucional() {
  const info = await getInstitutional();
  const members = lines(info.associados);
  const nav = members.length ? [...sections, ["associados", "Associados"]] : sections;

  return (
    <>
      <PageHero image="/img/sobre.webp" kicker="Institucional" title="Quem somos e" accent="como nos organizamos" text={`${site.name} — ${site.fullName}. Entidade sem fins lucrativos que, desde 1995, promove o livro e a leitura com foco social.`} />
      <div className="bg-cream">
        <div className="wrap grid gap-10 py-10 md:grid-cols-[240px_1fr] md:gap-14 md:py-16">
          <aside className="md:sticky md:top-32 md:self-start">
            <nav aria-label="Nesta página" className="-mx-[18px] flex gap-2 overflow-x-auto px-[18px] pb-1 md:mx-0 md:flex-col md:gap-0.5 md:px-0">
              {nav.map(([id, label]) => (
                <a key={id} href={`#${id}`} className="shrink-0 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold whitespace-nowrap hover:border-orange hover:text-orange-d md:rounded-xl md:border-0 md:bg-transparent md:px-3 md:py-2.5 md:text-[15px] md:hover:bg-white">
                  {label}
                </a>
              ))}
            </nav>
          </aside>

          <div>
            <Block id="quem-somos" kicker="Quem somos" title="Uma rede que faz o livro circular pelo Nordeste">
              <p className="max-w-3xl text-[17px] leading-relaxed text-[#3b3934]">
                Representamos distribuidoras e editoras do Nordeste, promovendo o livro e a leitura com foco social.
                Realizamos eventos como a Fenelivro, o Fliagreste e o Clipe, e oferecemos cursos de formação.
              </p>
              <dl className="mt-6 grid max-w-3xl gap-3 rounded-2xl border border-line bg-white p-5 text-[15px] sm:grid-cols-2">
                <div><dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">Razão social</dt><dd className="mt-1 font-semibold">{info.razao_social}</dd></div>
                <div><dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">CNPJ</dt><dd className="mt-1 font-semibold">{info.cnpj}</dd></div>
                <div><dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">Inscrição estadual</dt><dd className="mt-1 font-semibold">{info.inscricao_estadual}</dd></div>
                <div><dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">Endereço</dt><dd className="mt-1">{info.endereco.split("\n").map((l) => <span key={l} className="block">{l}</span>)}</dd></div>
                <div><dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">Contato</dt><dd className="mt-1">{info.telefone}<br />{info.email}</dd></div>
                <div className="sm:col-span-2"><dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">Horário de atendimento</dt><dd className="mt-1">{info.horario}</dd></div>
              </dl>
            </Block>

            <Block id="historia" kicker="História" title="Desde 1995 incentivando a cultura">
              <div className="prose-andelivros max-w-3xl">{info.historia.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>
              <div className="mt-6 grid max-w-3xl grid-cols-3 gap-3">
                {["/img/estande.webp", "/img/maracatu.webp", "/img/clipe.webp"].map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt={alts[src]} className="aspect-[4/3] w-full rounded-2xl object-cover" loading="lazy" />
                ))}
              </div>
            </Block>

            <Block id="missao" kicker="Missão" title="Quatro compromissos com a leitura">
              <p className="mb-6 max-w-3xl text-[17px] leading-relaxed text-[#3b3934]">{info.missao}</p>
              <div className="grid gap-3.5 sm:grid-cols-2">
                {pillars.map(([icon, title, text, cls]) => (
                  <div key={title} className="card flex gap-4 p-5">
                    <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${cls}`}><Icon name={icon} className="size-6" /></span>
                    <div><h3 className="serif text-xl font-semibold">{title}</h3><p className="mt-1 text-[15px] leading-relaxed text-muted">{text}</p></div>
                  </div>
                ))}
              </div>
            </Block>

            <Block id="estrutura-e-dirigentes" kicker="Estrutura e dirigentes" title="Como a associação se organiza">
              <EstruturaCompleta info={info} heading="h3" />
              <Link href="/transparencia/estatuto-e-atas" className="btn btn-dark mt-10">Estatuto, atas e documentos <Icon name="arrow" /></Link>
            </Block>

            {members.length > 0 && (
            <Block id="associados" kicker="Associados" title="Quem faz parte da Andelivros">
              <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((m) => <li key={m.label} className="card px-5 py-4 font-semibold">{m.label}{m.value && <span className="block text-sm font-normal text-muted">{m.value}</span>}</li>)}
              </ul>
              <Link href="/contato" className="btn btn-orange mt-6">Quero me associar <Icon name="arrow" /></Link>
            </Block>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
