"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { optimizarImagen } from "@/lib/imagen";
import { subirDisenoGeneral } from "./acciones";

const input = "rounded-lg border border-card-border bg-white px-3 py-2";

// Sube un diseño propio (PNG/JPG de Canva). Al elegir la imagen propone el
// alto según su proporción, para que no salga deformada.
export default function SubirDiseno() {
  const router = useRouter();
  const [archivo, setArchivo] = useState<File | null>(null);
  const [proporcion, setProporcion] = useState<number | null>(null);
  const [nombre, setNombre] = useState("");
  const [ancho, setAncho] = useState("9");
  const [alto, setAlto] = useState("");
  const [forma, setForma] = useState<"rect" | "circulo">("rect");
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const n = (s: string) => Number(s.replace(",", "."));
  const altoSugerido = (a: string, p: number | null) => (p && n(a) > 0 ? String(Math.round((n(a) / p) * 10) / 10).replace(".", ",") : "");

  async function elegir(f: File | undefined) {
    if (!f) return;
    setArchivo(f);
    if (!nombre) setNombre(f.name.replace(/\.[^.]+$/, ""));
    const bmp = await createImageBitmap(f);
    const p = bmp.width / bmp.height;
    bmp.close();
    setProporcion(p);
    setAlto(altoSugerido(ancho, p));
    setForma(Math.abs(p - 1) < 0.03 ? forma : "rect");
  }

  async function subir() {
    if (!archivo) return setMensaje("Elige la imagen del diseño");
    setOcupado(true);
    setMensaje(null);
    try {
      const fd = new FormData();
      fd.set("diseno", await optimizarImagen(archivo, 2400, 0.92));
      fd.set("nombre", nombre);
      fd.set("anchoCm", ancho);
      fd.set("altoCm", forma === "circulo" ? ancho : alto);
      fd.set("forma", forma);
      const r = await subirDisenoGeneral(fd);
      if (!r.ok) setMensaje(r.error);
      else {
        setArchivo(null);
        setNombre("");
        setProporcion(null);
        setMensaje("Diseño guardado");
        router.refresh();
      }
    } catch (err) {
      setMensaje(err instanceof Error ? err.message : "No se pudo subir");
    } finally {
      setOcupado(false);
    }
  }

  const deforma =
    proporcion && forma === "rect" && n(ancho) > 0 && n(alto) > 0 && Math.abs(n(ancho) / n(alto) - proporcion) / proporcion > 0.03;

  return (
    <div id="subir-diseno" className="mt-3 grid gap-3 rounded-xl border border-card-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
      <label className="flex flex-col gap-1 text-sm lg:col-span-2">
        Imagen (PNG o JPG exportado de Canva)
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => elegir(e.target.files?.[0])} className="text-sm" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Nombre
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} className={input} placeholder="ej. Sello caja regalo" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Forma
        <select value={forma} onChange={(e) => setForma(e.target.value as "rect" | "circulo")} className={input}>
          <option value="rect">Rectangular</option>
          <option value="circulo">Circular (recorta en círculo)</option>
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-sm">
          {forma === "circulo" ? "Diámetro (cm)" : "Ancho (cm)"}
          <input
            value={ancho}
            onChange={(e) => {
              setAncho(e.target.value);
              setAlto(altoSugerido(e.target.value, proporcion) || alto);
            }}
            inputMode="decimal"
            className={input}
          />
        </label>
        {forma === "rect" && (
          <label className="flex flex-col gap-1 text-sm">
            Alto (cm)
            <input value={alto} onChange={(e) => setAlto(e.target.value)} inputMode="decimal" className={input} />
          </label>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-5">
        <button
          type="button"
          onClick={subir}
          disabled={ocupado}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-background disabled:opacity-60"
        >
          {ocupado ? "Subiendo…" : "Guardar diseño"}
        </button>
        {deforma && <span className="text-sm text-offer">Esas medidas no respetan la proporción de la imagen: saldrá deformada.</span>}
        {mensaje && <span className="text-sm text-dark">{mensaje}</span>}
      </div>
    </div>
  );
}
