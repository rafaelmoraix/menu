import type { Metadata } from "next";
import { Breadcrumb } from "@/components/transparency";
import { summaryFields } from "@/lib/transparencia";

export const metadata: Metadata = { title: "Nota explicativa dos dados abertos · Transparência" };

export default function NotaDados() {
  return (
    <div className="bg-cream">
      <div className="wrap max-w-4xl py-10 md:py-14">
        <Breadcrumb items={[{ href: "/", label: "Início" }, { href: "/transparencia", label: "Transparência" }, { href: "/transparencia/dados-abertos", label: "Dados abertos" }, { label: "Nota explicativa" }]} />
        <h1 className="serif text-[32px] font-semibold tracking-tight md:text-[42px]">Nota explicativa dos campos</h1>
        <p className="mt-3 text-[16px] text-muted">
          Quadro-resumo das parcerias, disponível em <a className="link" href="/transparencia/dados/parcerias.csv">/transparencia/dados/parcerias.csv</a> (separador ponto e vírgula, codificação UTF-8)
          e <a className="link" href="/transparencia/dados/parcerias.json">/transparencia/dados/parcerias.json</a>. Os valores estão em reais, no formato em que constam dos documentos oficiais.
        </p>
        <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-left text-[15px]">
            <thead className="bg-paper"><tr><th scope="col" className="px-5 py-3">Campo</th><th scope="col" className="px-5 py-3">Descrição</th></tr></thead>
            <tbody>
              {Object.entries(summaryFields).map(([k, v]) => (
                <tr key={k} className="border-t border-line"><td className="px-5 py-3"><code>{k}</code></td><td className="px-5 py-3">{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
