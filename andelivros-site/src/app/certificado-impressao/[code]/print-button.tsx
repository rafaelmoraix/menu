"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-orange">
      Imprimir / salvar em PDF
    </button>
  );
}
