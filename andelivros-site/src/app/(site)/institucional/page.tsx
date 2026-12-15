import type { Metadata } from "next";
import Link from "next/link";
import { DocumentList } from "@/components/document-list";
import { Icon, type IconName } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { documentCategories, getDocuments, getInstitutional, lines } from "@/lib/institutional";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Institucional" };

const pillars: [IconName, string, string, string][] = [
  ["book", "Estimular", "o hábito da leitura em crianças, jovens e adultos, dentro e fora da escola.", "bg-orange-l text-orange-d"],
  ["feather", "Valorizar", "autores e editores locais, dando visibilidade à produção nordestina.", "bg-teal-l text-teal-d"],
  ["users", "Promover", "acesso democrático à cultura com feiras e eventos abertos ao público.", "bg-orange text-white"],
  ["bulb", "Incentivar", "a troca de ideias e conhecimento entre leitores, escolas e o mercado do livro.", "bg-blue-l text-blue"],
];

const sections = [
  ["quem-somos", "Quem somos"],
  ["historia", "História"],
  ["missao", "Missão"],
  ["diretoria", "Diretoria"],
  ["comissoes", "Comissões"],
  ["documentos", "Estatuto e documentos"],
  ["associados", "Associados"],
];

function Pending({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-[#d6cdbd] bg-white/60 px-5 py-4 text-[15px] text-muted">{children}</p>;
}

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
  const [info, docs] = await Promise.all([getInstitutional(), getDocuments("institucional")]);
  const board = lines(info.diretoria);
  const committees = lines(info.comissoes);
  const members = lines(info.associados);

  return (
    <>
      <PageHero image="/img/sobre.webp" kicker="Institucional" title="Quem somos e" accent="como nos organizamos" text={`${site.name} — ${site.fullName}. Entidade sem fins lucrativos que, desde 1995, promove o livro e a leitura com foco social.`} />
      <div className="bg-cream">
        <div className="wrap grid gap-10 py-10 md:grid-cols-[240px_1fr] md:gap-14 md:py-16">
          <aside className="md:sticky md:top-32 md:self-start">
            <nav aria-label="Nesta página" className="-mx-[18px] flex gap-2 overflow-x-auto px-[18px] pb-1 md:mx-0 md:flex-col md:gap-0.5 md:px-0">
              {sections.map(([id, label]) => (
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
                <div><dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">CNPJ</dt><dd className="mt-1 font-semibold">{info.cnpj || "A informar"}</dd></div>
                <div><dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">Endereço</dt><dd className="mt-1">{info.endereco.split("\n").map((l) => <span key={l} className="block">{l}</span>)}</dd></div>
                <div><dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">Contato</dt><dd className="mt-1">{info.telefone}<br />{info.email}</dd></div>
              </dl>
            </Block>

            <Block id="historia" kicker="História" title="Desde 1995 incentivando a cultura">
              <div className="prose-andelivros max-w-3xl">{info.historia.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>
              <div className="mt-6 grid max-w-3xl grid-cols-3 gap-3">
                {["/img/estande.webp", "/img/maracatu.webp", "/img/clipe.webp"].map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover" loading="lazy" />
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

            <Block id="diretoria" kicker="Diretoria" title="Quem dirige a associação">
              {board.length ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {board.map((m) => (
                    <div key={m.label + m.value} className="card flex items-center gap-3.5 p-4">
                      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-navy text-lg font-bold text-white">{(m.value || m.label)[0]}</span>
                      <div><b className="block leading-snug">{m.value || m.label}</b>{m.value && <span className="text-sm text-muted">{m.label}</span>}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <Pending>A composição da diretoria será publicada aqui.</Pending>
              )}
            </Block>

            <Block id="comissoes" kicker="Comissões" title="Comissões de trabalho">
              {committees.length ? (
                <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
                  {committees.map((c) => (
                    <li key={c.label + c.value} className="px-5 py-4"><b>{c.label}</b>{c.value && <p className="mt-1 text-[15px] text-muted">{c.value}</p>}</li>
                  ))}
                </ul>
              ) : (
                <Pending>As comissões e seus integrantes serão publicados aqui.</Pending>
              )}
            </Block>

            <Block id="documentos" kicker="Documentos" title="Estatuto e documentos institucionais">
              <div className="space-y-8">
                {documentCategories.institucional.map((c) => (
                  <div key={c.id}>
                    <h3 className="mb-1 text-lg font-bold">{c.name}</h3>
                    <p className="mb-3 text-sm text-muted">{c.description}</p>
                    <DocumentList docs={docs} section="institucional" category={c.id} />
                  </div>
                ))}
              </div>
            </Block>

            <Block id="associados" kicker="Associados" title="Quem faz parte da Andelivros">
              {members.length ? (
                <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {members.map((m) => <li key={m.label} className="card px-5 py-4 font-semibold">{m.label}{m.value && <span className="block text-sm font-normal text-muted">{m.value}</span>}</li>)}
                </ul>
              ) : (
                <Pending>A lista das editoras e distribuidoras associadas será publicada aqui.</Pending>
              )}
              <Link href="/contato" className="btn btn-orange mt-6">Quero me associar <Icon name="arrow" /></Link>
            </Block>
          </div>
        </div>
      </div>
    </>
  );
}
