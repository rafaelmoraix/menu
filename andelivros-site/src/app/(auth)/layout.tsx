import Link from "next/link";
import { DemoBanner } from "@/components/demo-banner";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-navy">
      <DemoBanner />
      <div className="grid flex-1 md:grid-cols-[1fr_560px]">
        <aside className="relative flex flex-col overflow-hidden px-[22px] pt-[18px] pb-12 text-white md:justify-between md:px-16 md:py-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/estudante-lendo.webp" alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-br from-navy/95 via-navy/85 to-teal-d/70" />
          <div className="relative flex items-center justify-between">
            <Link href="/" aria-label="Voltar ao site">
              <span className="md:hidden"><Logo light size="sm" tagline={false} /></span>
              <span className="hidden md:inline"><Logo light /></span>
            </Link>
            <span className="rounded-full border border-white/25 px-3 py-1.5 text-[10px] font-extrabold tracking-[.2em] md:text-xs">PORTAL DE CURSOS</span>
          </div>
          <div className="relative mt-10 max-w-[620px] md:mt-0">
            <span className="serif hidden h-12 text-[120px] leading-[.6] text-orange md:block">“</span>
            <h1 className="serif text-[36px] leading-[1.05] font-medium tracking-tight md:text-[60px]">
              Aprender é a forma mais bonita de <em className="text-orange">virar a página.</em>
            </h1>
            <p className="mt-3 max-w-[520px] text-[15px] leading-relaxed text-white/70 md:mt-5 md:text-lg">
              Cursos gratuitos sobre leitura, literatura e o mercado do livro, com certificado.
            </p>
          </div>
          <div className="relative hidden gap-3.5 md:flex">
            {[
              ["book", "Cursos", "100% gratuitos"],
              ["award", "Certificado", "ao concluir cada curso"],
              ["clock", "No seu ritmo", "assista quando quiser"],
            ].map(([icon, b, s]) => (
              <div key={b} className="flex items-center gap-3 rounded-[18px] border border-white/15 bg-white/10 px-5 py-4 backdrop-blur">
                <Icon name={icon as "book"} className="size-[22px] text-teal-glow" />
                <div><b className="serif block text-xl">{b}</b><span className="text-[12.5px] opacity-75">{s}</span></div>
              </div>
            ))}
          </div>
        </aside>
        <main className="relative z-10 -mt-6 rounded-t-[28px] bg-cream px-[22px] pt-8 pb-12 md:mt-0 md:flex md:flex-col md:justify-center md:rounded-none md:px-[72px]">
          <Link href="/" className="mb-6 hidden items-center gap-2 text-sm font-semibold text-muted hover:text-ink md:inline-flex">
            <Icon name="back" className="size-4" /> Voltar ao site
          </Link>
          {children}
        </main>
      </div>
    </div>
  );
}
