import Link from "next/link";
import { getInstitutional } from "@/lib/institutional";
import { formatUpdate, lastUpdate } from "@/lib/transparencia";
import { nav, whatsappLink } from "@/lib/site";
import { Icon } from "./icon";
import { Logo } from "./logo";
import { SocialLinks } from "./site-header";

export async function SiteFooter() {
  const [info, updated] = await Promise.all([getInstitutional(), lastUpdate()]);
  const columns = nav.filter((n) => n.children);
  return (
    <footer className="relative overflow-hidden bg-navy text-white/75">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/publico.webp" alt="" className="pointer-events-none absolute inset-0 size-full object-cover opacity-25 grayscale" loading="lazy" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy/80 to-navy/95" />
      <div className="absolute inset-x-0 top-0 flex h-1.5">
        <span className="flex-1 bg-orange" /><span className="flex-1 bg-teal" /><span className="flex-1 bg-blue" />
      </div>
      <div className="wrap relative pt-12 md:pt-20">
        {/* Menu do site em colunas */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 border-b border-white/10 pb-10 sm:grid-cols-3 lg:grid-cols-5">
          {columns.map((col) => (
            <div key={col.label}>
              <h2 className="mb-4 text-[15px] font-extrabold tracking-[.12em] text-white uppercase">
                <Link href={col.href} className="hover:text-orange">{col.label}</Link>
              </h2>
              <ul className="space-y-2.5 text-[14.5px]">
                {col.children!.map((c) => (
                  <li key={c.href}><Link href={c.href} className="hover:text-white">{c.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="mb-4 text-[15px] font-extrabold tracking-[.12em] text-white uppercase">
              <Link href="/contato" className="hover:text-orange">Fale conosco</Link>
            </h2>
            <ul className="space-y-2.5 text-[14.5px]">
              <li><Link href="/contato" className="hover:text-white">Contato</Link></li>
              <li><Link href="/contato" className="hover:text-white">Seja parceiro</Link></li>
              <li><Link href="/acesso-a-informacao" className="hover:text-white">Acesso à informação (e-SIC)</Link></li>
              <li><Link href="/perguntas-frequentes" className="hover:text-white">Perguntas frequentes</Link></li>
              <li><Link href="/certificado" className="hover:text-white">Validar certificado</Link></li>
            </ul>
          </div>
        </div>

        {/* Dados institucionais */}
        <div className="grid gap-9 border-b border-white/10 py-10 md:grid-cols-[1.3fr_1fr_.9fr] md:gap-12">
          <div>
            <Logo light />
            <dl className="mt-6 space-y-1.5 text-[14.5px]">
              <div><dt className="sr-only">Razão social</dt><dd className="font-semibold text-white">{info.razao_social}</dd></div>
              {info.cnpj && <div className="flex gap-1.5"><dt className="font-semibold text-white/90">CNPJ:</dt><dd>{info.cnpj}</dd></div>}
              {info.inscricao_estadual && <div className="flex gap-1.5"><dt className="font-semibold text-white/90">Insc. Estadual:</dt><dd>{info.inscricao_estadual}</dd></div>}
            </dl>
          </div>
          <div className="space-y-4 text-[14.5px] leading-normal">
            <p className="flex gap-3.5">
              <Icon name="pin" className="mt-0.5 size-6 shrink-0 text-orange" />
              <span>{info.endereco.split("\n").map((l) => <span key={l} className="block">{l}</span>)}</span>
            </p>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3.5 hover:text-white">
              <Icon name="phone" className="size-6 shrink-0 text-orange" />{info.telefone}
            </a>
            <a href={`mailto:${info.email}`} className="flex items-center gap-3.5 hover:text-white">
              <Icon name="mail" className="size-6 shrink-0 text-orange" />{info.email}
            </a>
            {info.horario && (
              <p className="flex gap-3.5"><Icon name="clock" className="size-6 shrink-0 text-orange" />{info.horario}</p>
            )}
          </div>
          <div>
            <h2 className="mb-4 text-[15px] font-extrabold tracking-[.12em] text-white uppercase">Redes sociais</h2>
            <SocialLinks className="flex flex-wrap gap-2.5" iconClass="size-[46px] p-3 rounded-xl bg-white/[.08] text-white hover:bg-orange" />
          </div>
        </div>

        <div className="flex flex-col-reverse items-start gap-4 py-6 text-[13px] text-white/50 md:flex-row md:items-center md:justify-between">
          <span>
            © {new Date().getFullYear()} · Todos os direitos reservados — {info.razao_social}
            {info.cnpj && ` · CNPJ ${info.cnpj}`}
            <span className="block">Portal atualizado em {formatUpdate(updated)}</span>
          </span>
          <a href="#topo" className="grid size-11 place-items-center rounded-xl bg-white/10 text-white" aria-label="Voltar ao topo">
            <Icon name="up" />
          </a>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppButton() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed right-4 bottom-4 z-20 grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-[0_14px_30px_-8px_rgba(37,211,102,.7)] md:right-6 md:bottom-6 md:size-[60px]"
    >
      <Icon name="whatsapp" className="size-7" />
    </a>
  );
}
