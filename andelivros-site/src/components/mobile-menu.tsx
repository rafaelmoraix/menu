"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { nav, site } from "@/lib/site";
import { Icon } from "./icon";
import { Logo } from "./logo";
import { isActive } from "./nav-links";

export function MobileMenu({ portalLabel }: { portalLabel: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Trava a rolagem do fundo enquanto o menu está aberto.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-11 place-items-center rounded-xl bg-ink text-white lg:hidden"
        aria-label="Abrir menu"
        aria-expanded={open}
      >
        <Icon name="menu" className="size-[22px]" />
      </button>
      {/* O menu é renderizado no <body>: o backdrop-blur do cabeçalho prenderia um overlay "fixed" dentro dele. */}
      {open && createPortal(
        <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-navy px-[18px] pb-7 text-white lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex h-[68px] shrink-0 items-center justify-between">
            <Logo light size="sm" tagline={false} />
            <button type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-xl bg-white/10" aria-label="Fechar menu">
              <Icon name="x" className="size-[22px]" />
            </button>
          </div>
          <nav className="mt-4 flex flex-col" aria-label="Menu do celular">
            {nav.map((item) => {
              const active = isActive(item, pathname);
              const row = `serif flex w-full items-center justify-between border-b border-white/10 py-3.5 text-[26px] font-semibold tracking-tight ${active ? "text-orange" : ""}`;
              if (!item.children) {
                return (
                  <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={row}>
                    {item.label}
                    <Icon name="chev" className="size-5 text-white/40" />
                  </Link>
                );
              }
              return (
                <details key={item.label} className="group" open={active}>
                  <summary className={`${row} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                    {item.label}
                    <Icon name="chev" className="size-5 rotate-90 text-white/40 transition group-open:-rotate-90" />
                  </summary>
                  <ul className="border-b border-white/10 py-2">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} onClick={() => setOpen(false)} className="block py-2.5 pl-4 text-[17px] font-semibold text-white/80 hover:text-white">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </nav>
          <div className="mt-auto flex flex-col gap-2.5 pt-8">
            <Link href="/contato" onClick={() => setOpen(false)} className="btn btn-orange !min-h-14">Fale conosco</Link>
            <Link href="/portal" onClick={() => setOpen(false)} className="btn btn-ghost-light !min-h-14">
              <Icon name="user" />
              {portalLabel}
            </Link>
            <div className="mt-4 flex justify-center gap-3">
              {[
                { href: `https://wa.me/${site.whatsapp}`, icon: "whatsapp" as const, label: "WhatsApp" },
                { href: site.social.instagram, icon: "instagram" as const, label: "Instagram" },
                { href: site.social.facebook, icon: "facebook" as const, label: "Facebook" },
                { href: site.social.youtube, icon: "youtube" as const, label: "YouTube" },
              ].map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="grid size-12 place-items-center rounded-2xl bg-white/[.08]">
                  <Icon name={s.icon} className="size-[21px]" />
                </a>
              ))}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
