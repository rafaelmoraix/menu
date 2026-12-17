import { AccessibilityBar } from "@/components/accessibility-bar";
import { DemoBanner } from "@/components/demo-banner";
import { SiteFooter, WhatsAppButton } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { VLibras } from "@/components/vlibras";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id="topo" className="bg-white">
      <AccessibilityBar />
      <DemoBanner />
      <SiteHeader />
      <main id="conteudo" tabIndex={-1} className="outline-none">{children}</main>
      <SiteFooter />
      <WhatsAppButton />
      <VLibras />
    </div>
  );
}
