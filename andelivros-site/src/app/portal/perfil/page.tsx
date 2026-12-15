import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { Icon } from "@/components/icon";
import { requireViewer } from "@/lib/portal";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Meu perfil" };

export default async function Perfil() {
  const { profile } = await requireViewer();
  return (
    <div className="max-w-2xl px-[18px] pt-6 md:px-11 md:pt-10">
      <h1 className="serif text-[30px] font-semibold tracking-tight md:text-[46px]">Meu perfil</h1>
      <p className="mt-1 text-muted">{profile.email}</p>
      <ProfileForm fullName={profile.full_name} city={profile.city ?? ""} />
      <div className="mt-4 grid gap-3">
        <Link href="/nova-senha" className="card flex items-center gap-3 p-5 font-semibold hover:border-orange">
          <Icon name="lock" className="size-5 text-orange-d" /> Alterar senha <Icon name="chev" className="ml-auto size-5 text-muted" />
        </Link>
        {profile.role === "admin" && (
          <Link href="/admin" className="card flex items-center gap-3 p-5 font-semibold hover:border-orange md:hidden">
            <Icon name="settings" className="size-5 text-orange-d" /> Administração <Icon name="chev" className="ml-auto size-5 text-muted" />
          </Link>
        )}
        <form action={signOut}>
          <button className="card flex w-full items-center gap-3 p-5 font-semibold text-red-700 hover:border-red-300">
            <Icon name="logout" className="size-5" /> Sair da conta
          </button>
        </form>
      </div>
    </div>
  );
}
