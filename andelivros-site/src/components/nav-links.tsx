"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/site";
import { Icon } from "./icon";

const basePath = (href: string) => href.split("#")[0];

export function isActive(item: NavItem, pathname: string) {
  if (item.href === "/") return pathname === "/";
  const paths = [item.href, ...(item.children ?? []).map((c) => c.href)].map(basePath);
  return paths.some((p) => p !== "/" && pathname.startsWith(p));
}

/** Menu do computador: itens com submenu abrem ao passar o mouse ou com o teclado (Tab). */
export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return items.map((item) => {
    const active = isActive(item, pathname);
    const cls = `relative flex items-center gap-1 py-2 text-left leading-[1.15] whitespace-pre shrink-0 transition hover:text-orange-d ${active ? "text-orange-d after:absolute after:inset-x-0 after:-bottom-[30px] after:h-[3px] after:bg-orange" : ""}`;
    if (!item.children) {
      return (
        <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cls}>
          {item.label.replace(" (e-SIC)", "\n(e-SIC)").replace("Perguntas Frequentes", "Perguntas\nFrequentes")}
        </Link>
      );
    }
    return (
      <div key={item.label} className="group relative">
        <Link href={item.href} className={cls} aria-haspopup="true">
          {item.label}
          <Icon name="chev" className="size-3.5 rotate-90 opacity-60 transition group-hover:-rotate-90" strokeWidth={2.4} />
        </Link>
        <div className="invisible absolute top-full left-1/2 z-40 w-64 -translate-x-1/2 pt-[26px] opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
          <ul className="overflow-hidden rounded-2xl border border-line bg-white py-2 shadow-[0_24px_48px_-20px_rgba(11,31,51,.35)]">
            {item.children.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="block px-5 py-2.5 text-[14.5px] font-semibold text-[#3b3934] hover:bg-cream hover:text-orange-d">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  });
}
