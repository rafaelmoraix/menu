import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { DemoBanner } from "@/components/demo-banner";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { requireViewer } from "@/lib/portal";
import { whatsappLink } from "@/lib/site";
import { PortalNav, PortalTabBar } from "./nav";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireViewer();
  const isAdmin = profile.role === "admin";

  return (
    <div className="min-h-dvh bg-cream">
      <DemoBanner />
      <div className="md:grid md:min-h-dvh md:grid-cols-[264px_1fr]">
        <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-navy px-5 pt-7 pb-6 text-white/75 md:flex">
          <Link href="/" className="pl-2" aria-label="Ir para o site"><Logo light size="sm" tagline={false} /></Link>
          <div className="mt-2.5 mb-8 pl-2 text-[10.5px] font-extrabold tracking-[.24em] text-teal-glow">PORTAL DE CURSOS</div>
          <PortalNav isAdmin={isAdmin} />
          <div className="mt-auto rounded-[20px] bg-gradient-to-br from-teal to-teal-d p-5 text-white">
            <div className="mb-3 grid size-10 place-items-center rounded-xl bg-white/20"><Icon name="whatsapp" /></div>
            <b className="block text-[15px]">Precisa de ajuda?</b>
            <span className="mt-1 mb-3.5 block text-[13px] leading-snug opacity-85">Fale com a equipe Andelivros pelo WhatsApp.</span>
            <a href={whatsappLink("Olá! Preciso de ajuda com o Portal de Cursos.")} target="_blank" rel="noopener noreferrer" className="block rounded-[10px] bg-white py-2.5 text-center text-[13px] font-extrabold text-teal-d">
              Abrir conversa
            </a>
          </div>
          <form action={signOut}>
            <button className="flex items-center gap-3 px-3.5 pt-4 text-sm font-semibold hover:text-white">
              <Icon name="logout" className="size-[18px]" /> Sair
            </button>
          </form>
        </aside>
        <div className="min-w-0 pb-28 md:pb-12">{children}</div>
      </div>
      <PortalTabBar />
    </div>
  );
}
