"use client";

import { useState } from "react";

// Se muestra antes de sumar al carrito un producto cuyo peso real varía
// (combos, trutro entero de pollo, piezas enteras) — ver src/lib/avisoPeso.ts
// para qué productos la disparan. Exige marcar la casilla antes de poder
// continuar, para que la persona no la cierre sin leerla sin querer.
export default function AvisoPesoModal({
  parrafos,
  onConfirmar,
  onCancelar,
}: {
  parrafos: string[];
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  const [aceptado, setAceptado] = useState(false);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center" onClick={onCancelar}>
      <div
        className="w-full max-w-md rounded-t-2xl bg-card p-6 sm:rounded-2xl"
        style={{ boxShadow: "0 -8px 30px rgba(0,0,0,.25)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-xl text-dark">Antes de continuar</h3>
        <div className="mt-3 flex flex-col gap-3 text-sm text-text">
          {parrafos.map((parrafo) => (
            <p key={parrafo}>{parrafo}</p>
          ))}
        </div>

        <label className="mt-5 flex items-start gap-2 text-sm font-medium text-dark">
          <input
            type="checkbox"
            checked={aceptado}
            onChange={(e) => setAceptado(e.target.checked)}
            className="mt-0.5"
          />
          Entiendo que los pesos pueden variar dentro de los rangos informados y quiero continuar.
        </label>

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onCancelar}
            className="flex-1 rounded-lg py-3 text-sm font-semibold transition-colors duration-300"
            style={{ background: "var(--surface)", color: "var(--text)", border: "1px solid var(--card-border)" }}
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!aceptado}
            onClick={onConfirmar}
            className="flex-1 rounded-lg py-3 text-sm font-semibold transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50"
            style={{ background: "var(--accent)", color: "var(--background)" }}
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}
