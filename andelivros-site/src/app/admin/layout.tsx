import Link from "next/link";
import { DemoBanner } from "@/components/demo-banner";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { requireAdmin } from "@/lib/portal";
import { AdminNav } from "./nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-dvh bg-cream">
      <DemoBanner />
      <header className="bg-navy text-white">
        <div className="wrap flex h-16 items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3">
            <Logo light size="sm" tagline={false} />
            <span className="hidden rounded-full bg-white/10 px-3 py-1 text-[11px] font-extrabold tracking-[.18em] sm:inline">ADMIN</span>
          </Link>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Link href="/" className="hidden rounded-xl px-3 py-2 hover:bg-white/10 sm:block" target="_blank">Ver site <Icon name="external" className="inline size-4" /></Link>
            <Link href="/portal" className="rounded-xl bg-white/10 px-3 py-2 hover:bg-white/15">Portal</Link>
          </div>
        </div>
        <AdminNav />
      </header>
      <main className="wrap py-6 md:py-10">{children}</main>
    </div>
  );
}
