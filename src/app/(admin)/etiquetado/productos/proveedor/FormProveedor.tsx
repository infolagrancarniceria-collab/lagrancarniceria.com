"use client";

import { useActionState } from "react";
import { crearProductoProveedor, type EstadoForm } from "../../acciones";

const input = "rounded-lg border border-card-border bg-white px-3 py-2";

const CAMPOS: { name: string; label: string }[] = [
  { name: "energiaKcal", label: "Energía (kcal)" },
  { name: "proteinasG", label: "Proteínas (g)" },
  { name: "grasaTotalG", label: "Grasa total (g)" },
  { name: "grasaSatG", label: "Grasa saturada (g)" },
  { name: "grasaMonoG", label: "Grasa monoinsat. (g)" },
  { name: "grasaPoliG", label: "Grasa poliinsat. (g)" },
  { name: "grasaTransG", label: "Grasa trans (g)" },
  { name: "colesterolMg", label: "Colesterol (mg)" },
  { name: "hcDispG", label: "H. de C. disponibles (g)" },
  { name: "azucaresG", label: "Azúcares totales (g)" },
  { name: "sodioMg", label: "Sodio (mg)" },
];

export default function FormProveedor() {
  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(crearProductoProveedor, { error: null });
  return (
    <form action={accion} className="mt-4 flex flex-col gap-5">
      <fieldset className="grid gap-3 rounded-xl border border-card-border bg-card p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-bold text-dark">Producto</legend>
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          Nombre del alimento (como va en el rótulo)
          <input name="nombre" required className={input} placeholder="ej. Queso gouda laminado" />
        </label>
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          Elaborado por (datos del fabricante, de su etiqueta)
          <input
            name="fabricanteExterno"
            required
            className={input}
            placeholder="ej. Lácteos del Sur S.A., Av. X 123, Osorno. Res. Sanitaria N° … País de origen: Chile."
          />
        </label>
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          Ingredientes (copiados de la etiqueta del proveedor)
          <textarea
            name="ingredientes"
            required
            rows={2}
            className={input}
            placeholder="ej. leche pasteurizada, sal, cultivos lácticos, cuajo, cloruro de calcio, colorante natural annatto"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Alérgenos (separados por coma)
          <input name="alergeno" defaultValue="leche" className={input} />
        </label>
      </fieldset>

      <fieldset className="rounded-xl border border-card-border bg-card p-4">
        <legend className="px-1 text-sm font-bold text-dark">Información nutricional por 100 g (de la etiqueta del proveedor)</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CAMPOS.map((c) => (
            <label key={c.name} className="flex flex-col gap-1 text-sm">
              {c.label}
              <input name={c.name} defaultValue="0" required inputMode="decimal" className={`${input} tabular`} />
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">
          Si la etiqueta no declara mono, poli, trans o colesterol, déjalos en 0. Acepta coma o punto decimal.
        </p>
      </fieldset>

      <fieldset className="rounded-xl border border-card-border bg-card p-4">
        <legend className="px-1 text-sm font-bold text-dark">Ingredientes que &quot;adicionan&quot; (para los sellos)</legend>
        <div className="flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="adicionaSodio" defaultChecked /> Lleva sal u otro aditivo con sodio
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="adicionaAzucares" /> Lleva azúcar, miel o jarabes
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="adicionaGrasas" /> Lleva aceites o grasas añadidas
          </label>
        </div>
        <p className="mt-2 text-xs text-muted">
          Los quesos casi siempre llevan sal. Revisa que los sellos que calcule el sistema coincidan con los de la etiqueta del
          proveedor; si no coinciden, avísanos antes de imprimir.
        </p>
      </fieldset>

      <fieldset className="grid gap-3 rounded-xl border border-card-border bg-card p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-bold text-dark">Porción y conservación</legend>
        <label className="flex flex-col gap-1 text-sm">
          Porción (g)
          <input name="porcionG" required defaultValue="30" inputMode="decimal" className={input} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Porción en medida casera
          <input name="porcionMedidaCasera" required defaultValue="2 láminas" className={input} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Vida útil (días)
          <input name="vidaUtilDias" inputMode="numeric" className={input} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Conservación
          <input name="almacenamiento" defaultValue="Mantener refrigerado entre 0 °C y 4 °C." className={input} />
        </label>
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          Modo de uso (opcional)
          <input name="instruccionesUso" className={input} />
        </label>
      </fieldset>

      {estado.error && <p className="text-sm text-offer">{estado.error}</p>}
      <button disabled={pendiente} className="self-start rounded-lg bg-accent px-5 py-2 font-bold text-background disabled:opacity-60">
        {pendiente ? "Creando…" : "Crear producto"}
      </button>
    </form>
  );
}
