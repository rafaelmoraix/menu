"use client";

import { Icon } from "./icon";

export function PrintButton({ label = "Versão para impressão" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-ghost !px-4 !py-2 text-sm print:hidden">
      <Icon name="file" className="size-4" />
      {label}
    </button>
  );
}
