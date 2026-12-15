"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icon";

const items: { href: string; label: string; icon: IconName; exact?: boolean }[] = [
  { href: "/portal", label: "Início", icon: "home", exact: true },
  { href: "/portal/cursos", label: "Cursos", icon: "book" },
  { href: "/portal/certificados", label: "Certificados", icon: "award" },
  { href: "/portal/perfil", label: "Perfil", icon: "user" },
];

function useActive() {
  const pathname = usePathname();
  return (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));
}

export function PortalNav({ isAdmin }: { isAdmin: boolean }) {
  const isActive = useActive();
  const all = isAdmin ? [...items, { href: "/admin", label: "Administração", icon: "settings" as IconName }] : items;
  return (
    <nav className="flex flex-col gap-1" aria-label="Portal">
      {all.map((i) => {
        const active = isActive(i.href, "exact" in i ? i.exact : false);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3.5 rounded-[14px] px-3.5 py-3 text-[15px] font-semibold ${active ? "bg-orange text-white shadow-[0_12px_24px_-12px_rgba(242,140,27,.9)]" : "hover:bg-white/5 hover:text-white"}`}
          >
            <Icon name={i.icon} />
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function PortalTabBar() {
  const isActive = useActive();
  const pathname = usePathname();
  // Na tela da aula a barra inferior é a de "próxima aula".
  if (/^\/portal\/cursos\/[^/]+\/[^/]+/.test(pathname)) return null;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white px-2 pt-2.5 pb-[max(14px,env(safe-area-inset-bottom))] md:hidden" aria-label="Portal">
      {items.map((i) => {
        const active = isActive(i.href, i.exact);
        return (
          <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined} className={`flex flex-col items-center gap-1 text-[11.5px] font-bold ${active ? "text-orange-d" : "text-[#9a9385]"}`}>
            <span className={`grid h-[30px] w-[52px] place-items-center rounded-full ${active ? "bg-orange-l" : ""}`}>
              <Icon name={i.icon} className="size-6" />
            </span>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
