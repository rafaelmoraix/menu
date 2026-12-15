import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { formatDate } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

export const metadata: Metadata = { title: "Validar certificado" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Result = { student: string; course: string; completed_at: string; hours: number };

export default async function Certificado({ searchParams }: { searchParams: Promise<{ codigo?: string }> }) {
  const code = ((await searchParams).codigo ?? "").trim();
  let result: Result | null = null;
  let checked = false;
  if (code && UUID.test(code) && isSupabaseConfigured) {
    const { data } = await createPublicClient().rpc("verify_certificate", { p_code: code });
    result = (data as Result[] | null)?.[0] ?? null;
    checked = true;
  } else if (code) {
    checked = true;
  }

  return (
    <>
      <PageHero image="/img/estudante-lendo.webp" kicker="Certificados" title="Validar" accent="certificado" text="Digite o código impresso no certificado para confirmar que ele foi emitido pela Andelivros." />
      <section className="bg-cream py-12 md:py-20">
        <div className="wrap max-w-2xl">
          <form className="card flex flex-col gap-3 p-5 sm:flex-row md:p-6">
            <div className="field flex-1">
              <Icon name="award" />
              <input name="codigo" defaultValue={code} placeholder="Código do certificado" aria-label="Código do certificado" />
            </div>
            <button className="btn btn-orange !min-h-14">Validar</button>
          </form>
          {checked && (
            result ? (
              <div className="card mt-6 border-teal p-6">
                <p className="flex items-center gap-2 font-bold text-teal-d"><Icon name="check" strokeWidth={3} /> Certificado válido</p>
                <p className="serif mt-3 text-2xl font-semibold">{result.student}</p>
                <p className="mt-1 text-muted">concluiu <b className="text-ink">{result.course}</b> em {formatDate(result.completed_at)} · carga horária de {result.hours}h.</p>
              </div>
            ) : (
              <p className="card mt-6 p-6 font-semibold text-red-700" role="alert">Não encontramos um certificado com esse código.</p>
            )
          )}
        </div>
      </section>
    </>
  );
}
