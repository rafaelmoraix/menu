"use client";

import { useEffect, useSyncExternalStore } from "react";

// Barra de acessibilidade: tamanho do texto e alto contraste (guardados no navegador).
const zooms = [1, 1.1, 1.2, 1.3];
type Prefs = { zoom: number; contrast: boolean };
const DEFAULT: Prefs = { zoom: 0, contrast: false };
let current: Prefs | null = null;
const listeners = new Set<() => void>();

function read(): Prefs {
  if (current) return current;
  try {
    const z = Number(localStorage.getItem("a11y-zoom") ?? 0) || 0;
    current = { zoom: Math.min(Math.max(z, 0), zooms.length - 1), contrast: localStorage.getItem("a11y-contraste") === "1" };
  } catch {
    current = DEFAULT;
  }
  return current;
}

function apply({ zoom, contrast }: Prefs) {
  const html = document.documentElement;
  html.style.setProperty("zoom", zoom === 0 ? "" : String(zooms[zoom]));
  html.classList.toggle("alto-contraste", contrast);
}

function update(change: Partial<Prefs>) {
  current = { ...read(), ...change };
  apply(current);
  try {
    localStorage.setItem("a11y-zoom", String(current.zoom));
    localStorage.setItem("a11y-contraste", current.contrast ? "1" : "0");
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function AccessibilityBar() {
  const { zoom, contrast } = useSyncExternalStore(subscribe, read, () => DEFAULT);
  useEffect(() => apply(read()), []);
  const setZoom = (f: (z: number) => number) => update({ zoom: f(read().zoom) });
  const setContrast = (f: (c: boolean) => boolean) => update({ contrast: f(read().contrast) });

  const btn = "rounded-md px-2 py-1 font-bold hover:bg-white/15 disabled:opacity-40";
  return (
    <div className="bg-[#06121e] text-[13px] text-white">
      <div className="wrap flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1">
        <a href="#conteudo" className="rounded-md px-2 py-1 font-semibold underline-offset-2 hover:underline">Ir para o conteúdo</a>
        <div className="flex items-center gap-1" role="group" aria-label="Acessibilidade">
          <svg viewBox="0 0 24 24" className="mr-1 size-5" fill="currentColor" role="img" aria-label="Acessibilidade">
            <circle cx="12" cy="4" r="2" />
            <path d="M21 9h-6v12h-2v-6h-2v6H9V9H3V7h18v2z" />
          </svg>
          <button type="button" className={btn} onClick={() => setZoom((z) => Math.max(z - 1, 0))} disabled={zoom === 0} aria-label="Diminuir o texto">A−</button>
          <button type="button" className={btn} onClick={() => setZoom(() => 0)} aria-label="Tamanho original do texto">A</button>
          <button type="button" className={btn} onClick={() => setZoom((z) => Math.min(z + 1, zooms.length - 1))} disabled={zoom === zooms.length - 1} aria-label="Aumentar o texto">A+</button>
          <button type="button" className={`${btn} ml-1 flex items-center gap-1.5`} onClick={() => setContrast((c) => !c)} aria-pressed={contrast}>
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" /></svg>
            Alto contraste
          </button>
        </div>
      </div>
    </div>
  );
}
