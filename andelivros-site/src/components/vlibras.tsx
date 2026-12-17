"use client";

import Script from "next/script";

// VLibras (Governo Federal): tradução do conteúdo para Libras. Gratuito, sem "overlay" pago.
export function VLibras() {
  return (
    <>
      <div {...{ vw: "" }} className="enabled">
        <div {...{ "vw-access-button": "" }} className="active" />
        <div {...{ "vw-plugin-wrapper": "" }}>
          <div className="vw-plugin-top-wrapper" />
        </div>
      </div>
      <Script
        src="https://vlibras.gov.br/app/vlibras-plugin.js"
        strategy="afterInteractive"
        onReady={() => {
          const w = window as unknown as { VLibras?: { Widget: new (url: string) => unknown }; onload: ((e: Event) => void) | null };
          if (!w.VLibras || document.querySelector("[vw] .vw-plugin-top-wrapper iframe, [vw-plugin-wrapper] img")) return;
          new w.VLibras.Widget("https://vlibras.gov.br/app");
          // O plugin espera o evento "load", que já passou numa página React.
          w.onload?.(new Event("load"));
        }}
      />
    </>
  );
}
