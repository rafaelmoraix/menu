import { DemoBanner } from "@/components/demo-banner";
import { SiteFooter, WhatsAppButton } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id="topo" className="bg-white">
      <DemoBanner />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}
