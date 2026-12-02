import Link from "next/link";
import { requerirSesion } from "@/lib/etiquetado/auth";
import FormProveedor from "./FormProveedor";

export default async function ProductoProveedorPage() {
  await requerirSesion();
  return (
    <div className="max-w-3xl">
      <Link href="/etiquetado" className="text-sm text-accent">
        ← Productos
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-dark">Producto de proveedor (sin receta)</h1>
      <p className="text-sm text-muted">
        Para productos que no elaboran ustedes (ej. quesos): copia los datos de la etiqueta del proveedor. El sistema arma la tabla,
        evalúa los sellos y emite la etiqueta con &quot;Elaborado por&quot; (el proveedor) y &quot;Envasado por&quot; (ustedes).
      </p>
      <FormProveedor />
    </div>
  );
}
