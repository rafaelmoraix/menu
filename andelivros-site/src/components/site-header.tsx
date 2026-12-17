import Link from "next/link";
import { getInstitutional } from "@/lib/institutional";
import { getViewer } from "@/lib/portal";
import { nav, site } from "@/lib/site";
import { Icon } from "./icon";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

export async function SiteHeader() {
  const [viewer, info] = await Promise.all([getViewer(), getInstitutional()]);
  const portalLabel = viewer ? "Meus cursos" : "Área do aluno";
  return (
    <>
      <div className="hidden bg-navy text-[13px] text-white/75 md:block">
        <div className="wrap flex h-10 items-center justify-between">
          <div className="flex gap-6">
            <a href={`mailto:${info.email}`} className="flex items-center gap-2 hover:text-white">
              <Icon name="mail" className="size-[15px] text-orange" />
              {info.email}
            </a>
            <span className="flex items-center gap-2">
              <Icon name="phone" className="size-[15px] text-orange" />
              {info.telefone}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/transparencia" className="hover:text-white">Transparência</Link>
            <Link href="/portal" className="flex items-center gap-1.5 hover:text-white">
              <Icon name="user" className="size-[15px] text-orange" />
              {portalLabel}
            </Link>
            <SocialLinks className="flex gap-4 border-l border-white/15 pl-5" iconClass="size-4 text-white hover:text-orange" />
          </div>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="wrap flex h-[68px] items-center justify-between md:h-[92px]">
          <Link href="/" aria-label="ANDELIVROS — página inicial">
            <span className="md:hidden" aria-hidden><Logo size="sm" tagline={false} /></span>
            <span className="hidden md:inline" aria-hidden><Logo /></span>
          </Link>
          <nav className="hidden items-center gap-4 text-[14.5px] font-semibold text-[#3b3934] 2xl:gap-6 xl:flex" aria-label="Principal">
            <NavLinks items={nav} />
          </nav>
          <div className="flex items-center gap-1 md:gap-3">
            <Link href="/busca" className="grid size-11 place-items-center rounded-xl text-ink hover:bg-cream" aria-label="Pesquisar no site">
              <Icon name="search" className="size-[21px]" />
            </Link>
            <MobileMenu portalLabel={portalLabel} />
          </div>
        </div>
      </header>
    </>
  );
}

export function SocialLinks({ className, iconClass }: { className: string; iconClass: string }) {
  const items = [
    { href: `https://wa.me/${site.whatsapp}`, icon: "whatsapp", label: "WhatsApp" },
    { href: site.social.instagram, icon: "instagram", label: "Instagram" },
    { href: site.social.facebook, icon: "facebook", label: "Facebook" },
    { href: site.social.youtube, icon: "youtube", label: "YouTube" },
  ] as const;
  return (
    <div className={className}>
      {items.map((i) => (
        <a key={i.label} href={i.href} target="_blank" rel="noopener noreferrer" aria-label={`${i.label} da ANDELIVROS (abre em nova aba)`}>
          <Icon name={i.icon} className={iconClass} />
        </a>
      ))}
    </div>
  );
}
