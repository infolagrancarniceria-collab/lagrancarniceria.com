import { requerirSesion } from "@/lib/etiquetado/auth";
import { NEGOCIO_INSTAGRAM, NEGOCIO_TELEFONO, SITIO_URL } from "@/lib/negocio";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import BotonImprimir from "../productos/[id]/etiqueta/BotonImprimir";
import SubirDiseno from "./SubirDiseno";
import { eliminarDisenoGeneral } from "./acciones";

// Etiquetas generales de marca (sin información nutricional): para pegar por
// fuera del envase, cajas, bolsas de productos crudos, sellos de regalo, etc.
// Todo va por la URL (formulario GET): se pueden guardar como favoritos.

const MARGEN_HOJA_CM = 0.5;
const SEP_PIEZAS_CM = 0.2;

const MENSAJES: Record<string, string> = {
  ninguno: "",
  refrigerado: "Mantener refrigerado entre 0 °C y 4 °C.",
  crudo: "Producto crudo. Cocinar completamente antes de consumir.",
  crudoRefrigerado: "Producto crudo. Mantener refrigerado entre 0 °C y 4 °C y cocinar completamente antes de consumir.",
  congelado: "Mantener congelado a −18 °C. No volver a congelar una vez descongelado.",
  gracias: "¡Gracias por preferirnos!",
};

const FONDOS = {
  blanco: { fondo: "#ffffff", texto: "#201c19", logo: "" },
  crema: { fondo: "#efede8", texto: "#201c19", logo: "" },
  carbon: { fondo: "#201c19", texto: "#efede8", logo: "-crema" },
} as const;

function numero(v: string | string[] | undefined): number | null {
  if (typeof v !== "string" || v.trim() === "") return null;
  const t = v.trim();
  const x = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(x) && x > 0 ? x : null;
}
const texto = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().slice(0, 120) : "");

const input = "rounded-lg border border-card-border bg-white px-3 py-2";

export default async function EtiquetasGeneralesPage({ searchParams }: PageProps<"/etiquetado/generales">) {
  await requerirSesion();
  const sp = await searchParams;
  const disenos = await prisma.disenoGeneral.findMany({ orderBy: { creadoEn: "desc" } });
  const disenoId = Number(sp.diseno) || null;
  const diseno = disenoId ? disenos.find((d) => d.id === disenoId) ?? null : null;

  const logo = sp.logo === "charcuteria" ? "charcuteria" : "carniceria";
  const forma = diseno ? (diseno.forma === "circulo" ? "circulo" : "rect") : sp.forma === "circulo" ? "circulo" : "rect";
  const fondoClave = sp.fondo === "crema" || sp.fondo === "carbon" ? sp.fondo : "blanco";
  const colores = FONDOS[fondoClave];
  const ancho = diseno ? diseno.anchoCm : Math.min(numero(sp.ancho) ?? (forma === "circulo" ? 6 : 9), 19);
  const alto = diseno ? diseno.altoCm : forma === "circulo" ? ancho : Math.min(numero(sp.alto) ?? 5, 27);
  const titulo = texto(sp.titulo);
  const mensajeClave = typeof sp.mensaje === "string" && sp.mensaje in MENSAJES ? sp.mensaje : "ninguno";
  const mensaje = mensajeClave === "ninguno" ? texto(sp.mensajeLibre) : MENSAJES[mensajeClave];
  const contacto = sp.contacto === "on";
  const borde = sp.borde === "on";
  const hoja = sp.hoja === "carta" ? "carta" : "a4";

  const [hojaAncho, hojaAlto] = hoja === "carta" ? [21.59, 27.94] : [21, 29.7];
  const porHoja =
    Math.max(0, Math.floor((hojaAncho - 2 * MARGEN_HOJA_CM + SEP_PIEZAS_CM) / (ancho + SEP_PIEZAS_CM))) *
    Math.max(0, Math.floor((hojaAlto - 2 * MARGEN_HOJA_CM + SEP_PIEZAS_CM) / (alto + SEP_PIEZAS_CM)));
  const hojas = numero(sp.hojas) ? Math.min(Math.round(numero(sp.hojas)!), 20) : null;
  const copias = Math.min(Math.max(hojas ? Math.max(porHoja, 1) * hojas : Math.round(numero(sp.copias) ?? porHoja ?? 1), 1), 300);

  const instagram = "@" + NEGOCIO_INSTAGRAM.replace(/\/$/, "").split("/").pop();
  const telefono = NEGOCIO_TELEFONO.replace(/^\+56(\d)(\d{4})(\d{4})$/, "+56 $1 $2 $3");
  const web = SITIO_URL.replace(/^https?:\/\//, "");

  // Tamaños de texto proporcionales a la pieza (en pt).
  const base = Math.min(ancho, alto * 1.6);
  const tituloPt = Math.max(8, Math.min(22, base * 1.5));
  const mensajePt = Math.max(5.5, Math.min(10, base * 0.75));
  const contactoPt = Math.max(5, Math.min(8, base * 0.6));
  const lineas = (titulo ? 1 : 0) + (mensaje ? 1 : 0) + (contacto ? 1 : 0);
  const logoAltoPct = forma === "circulo" ? (lineas === 0 ? 70 : 52) : lineas === 0 ? 82 : lineas === 1 ? 62 : 50;

  // Diseño propio: la imagen a tamaño exacto (en círculo si corresponde).
  const piezaDiseno = (k: number) => (
    <div
      key={k}
      className="pieza-etiqueta"
      style={{
        width: `${ancho}cm`,
        height: `${alto}cm`,
        borderRadius: forma === "circulo" ? "50%" : 0,
        outline: "1px dashed #999",
        overflow: "hidden",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={diseno!.url} alt="" style={{ width: "100%", height: "100%", objectFit: "fill", display: "block" }} />
    </div>
  );

  const pieza = (k: number) => (
    <div
      key={k}
      className="pieza-etiqueta"
      style={{
        width: `${ancho}cm`,
        height: `${alto}cm`,
        background: colores.fondo,
        color: colores.texto,
        borderRadius: forma === "circulo" ? "50%" : "0.15cm",
        outline: "1px dashed #999",
        boxShadow: borde ? `inset 0 0 0 0.08cm ${colores.fondo}, inset 0 0 0 0.11cm #c4a574` : undefined,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.08cm",
        padding: forma === "circulo" ? `${ancho * 0.12}cm` : "0.25cm",
        textAlign: "center",
        fontFamily: "Georgia, 'Times New Roman', serif",
        overflow: "hidden",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/logos/la-gran-${logo}${colores.logo}.svg`}
        alt=""
        style={{ maxWidth: "92%", maxHeight: `${logoAltoPct}%`, objectFit: "contain" }}
      />
      {titulo && <div style={{ fontWeight: 700, fontSize: `${tituloPt}pt`, lineHeight: 1.05 }}>{titulo}</div>}
      {mensaje && <div style={{ fontSize: `${mensajePt}pt`, lineHeight: 1.15 }}>{mensaje}</div>}
      {contacto && (
        <div style={{ fontSize: `${contactoPt}pt`, lineHeight: 1.2, color: fondoClave === "carbon" ? "#c4a574" : "#7a2e24" }}>
          {instagram} · {telefono} · {web}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div className="no-print">
        <h1 className="text-2xl font-bold text-dark">Etiquetas generales</h1>
        <p className="text-sm text-muted">
          Etiquetas de marca para pegar por fuera del envase: cajas, bolsas de productos crudos, sellos de regalo. No reemplazan la
          etiqueta nutricional de los productos envasados.
        </p>
        <h2 id="mis-disenos" className="mt-5 text-lg font-bold text-dark">Mis diseños</h2>
        <p className="text-sm text-muted">
          Sube tus propios diseños (Canva u otro) con la medida a la que se imprimen. Después elige &quot;Usar&quot; y llena las hojas.
        </p>
        <SubirDiseno />
        {disenos.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {disenos.map((d) => (
              <div
                key={d.id}
                className={`flex flex-col gap-2 rounded-xl border bg-card p-2 ${diseno?.id === d.id ? "border-accent ring-2 ring-accent" : "border-card-border"}`}
              >
                <div className="flex aspect-square items-center justify-center bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={d.url}
                    alt={d.nombre}
                    className="max-h-full max-w-full object-contain"
                    style={{ borderRadius: d.forma === "circulo" ? "50%" : 0 }}
                  />
                </div>
                <p className="text-xs font-semibold leading-tight text-dark">{d.nombre}</p>
                <p className="text-xs text-muted">
                  {d.forma === "circulo" ? `Ø ${d.anchoCm} cm` : `${d.anchoCm} × ${d.altoCm} cm`}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/etiquetado/generales?diseno=${d.id}&hojas=1`} className="rounded bg-accent px-2 py-1 text-xs font-bold text-background">
                    Usar
                  </Link>
                  <form action={eliminarDisenoGeneral}>
                    <input type="hidden" name="id" value={d.id} />
                    <button className="text-xs text-offer underline">Eliminar</button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}

        {diseno ? (
          <form method="get" className="mt-5 flex flex-wrap items-end gap-3 rounded-xl border border-accent bg-card p-4">
            <input type="hidden" name="diseno" value={diseno.id} />
            <p className="w-full text-sm">
              Imprimiendo tu diseño <b>{diseno.nombre}</b> ({forma === "circulo" ? `Ø ${ancho} cm` : `${ancho} × ${alto} cm`}).{" "}
              <Link href="/etiquetado/generales" className="text-accent underline">
                Volver a las etiquetas con logo
              </Link>
            </p>
            <label className="flex flex-col gap-1 text-sm">
              Hoja
              <select name="hoja" defaultValue={hoja} className={input}>
                <option value="a4">A4</option>
                <option value="carta">Carta</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Hojas a llenar
              <input name="hojas" defaultValue={hojas ?? ""} inputMode="numeric" className={input} placeholder="1" />
            </label>
            <button className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-background">Actualizar</button>
            <BotonImprimir />
            <span className="text-xs text-muted">
              <b className="text-dark">
                Caben {porHoja} por hoja {hoja === "carta" ? "carta" : "A4"}. Se imprimen {copias}.
              </b>{" "}
              Escala 100 % al imprimir.
            </span>
          </form>
        ) : (
        <form method="get" className="mt-5 grid gap-3 rounded-xl border border-card-border bg-card p-4 sm:grid-cols-3 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-sm">
            Logo
            <select name="logo" defaultValue={logo} className={input}>
              <option value="carniceria">La Gran Carnicería</option>
              <option value="charcuteria">La Gran Charcutería</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Forma
            <select name="forma" defaultValue={forma} className={input}>
              <option value="rect">Rectangular</option>
              <option value="circulo">Circular</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            {forma === "circulo" ? "Diámetro (cm)" : "Ancho (cm)"}
            <input name="ancho" defaultValue={ancho} inputMode="decimal" className={input} />
          </label>
          {forma === "rect" && (
            <label className="flex flex-col gap-1 text-sm">
              Alto (cm)
              <input name="alto" defaultValue={alto} inputMode="decimal" className={input} />
            </label>
          )}
          <label className="flex flex-col gap-1 text-sm">
            Fondo
            <select name="fondo" defaultValue={fondoClave} className={input}>
              <option value="blanco">Blanco</option>
              <option value="crema">Crema</option>
              <option value="carbon">Carbón (logo en crema)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            Texto principal (opcional)
            <input name="titulo" defaultValue={titulo} className={input} placeholder="ej. Lomo vetado · Para la parrilla" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Mensaje
            <select name="mensaje" defaultValue={mensajeClave} className={input}>
              <option value="ninguno">Ninguno / texto libre</option>
              <option value="crudoRefrigerado">Producto crudo + refrigerado</option>
              <option value="crudo">Producto crudo, cocinar</option>
              <option value="refrigerado">Mantener refrigerado</option>
              <option value="congelado">Mantener congelado</option>
              <option value="gracias">¡Gracias por preferirnos!</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Mensaje libre
            <input name="mensajeLibre" defaultValue={texto(sp.mensajeLibre)} className={input} placeholder="si el mensaje es 'Ninguno'" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="contacto" defaultChecked={contacto} /> Instagram, teléfono y web
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="borde" defaultChecked={borde} /> Marco dorado
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Hoja
            <select name="hoja" defaultValue={hoja} className={input}>
              <option value="a4">A4</option>
              <option value="carta">Carta</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Hojas a llenar
            <input name="hojas" defaultValue={hojas ?? ""} inputMode="numeric" className={input} placeholder="1" />
          </label>
          <div className="flex flex-wrap items-end gap-3 sm:col-span-3 lg:col-span-4">
            <button className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-background">Actualizar</button>
            <BotonImprimir />
            <span className="text-xs text-muted">
              <b className="text-dark">
                Caben {porHoja} por hoja {hoja === "carta" ? "carta" : "A4"}. Se imprimen {copias}.
              </b>{" "}
              Escala 100 % al imprimir; las líneas punteadas son guías de corte.
            </span>
          </div>
        </form>
        )}
        {!diseno && mensajeClave.startsWith("crudo") && (
          <p className="mt-3 rounded-xl border border-gold bg-card p-3 text-sm">
            La carne cruda que se pesa y envasa delante del cliente no necesita tabla nutricional, pero si la venden ya envasada
            (por ejemplo, al vacío en una feria), además de esta etiqueta necesita su rotulación completa: nombre, peso neto,
            fechas de envasado y vencimiento, conservación, datos del fabricante y, si corresponde, información nutricional.
          </p>
        )}
      </div>

      <style>{`@page { size: ${hoja === "carta" ? "letter" : "A4"} portrait; margin: ${MARGEN_HOJA_CM * 10}mm; }`}</style>
      <div className="hoja-etiquetas mt-6 flex flex-wrap items-start" style={{ gap: `${SEP_PIEZAS_CM}cm` }}>
        {Array.from({ length: copias }, (_, i) => (diseno ? piezaDiseno(i) : pieza(i)))}
      </div>
    </div>
  );
}
