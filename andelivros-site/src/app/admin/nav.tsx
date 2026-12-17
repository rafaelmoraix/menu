"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  ["/admin", "Visão geral"],
  ["/admin/institucional", "Institucional"],
  ["/admin/documentos", "Documentos"],
  ["/admin/noticias", "Notícias"],
  ["/admin/eventos", "Eventos"],
  ["/admin/cursos", "Cursos"],
  ["/admin/videos", "Vídeos"],
  ["/admin/alunos", "Alunos"],
  ["/admin/mensagens", "Mensagens"],
  ["/admin/acesso-a-informacao", "Pedidos LAI"],
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="wrap flex gap-1 overflow-x-auto pb-0 text-sm font-semibold" aria-label="Administração">
      {items.map(([href, label]) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`shrink-0 border-b-[3px] px-3 py-3 ${active ? "border-orange text-white" : "border-transparent text-white/60 hover:text-white"}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
