"use server";

import { del, put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requerirSesion } from "@/lib/etiquetado/auth";

export type ResultadoDisenoGeneral = { ok: true } | { ok: false; error: string };

const TIPOS = ["image/webp", "image/jpeg", "image/png"];
const MAX_BYTES = 3.5 * 1024 * 1024;

const medida = z.coerce.number().positive("Las medidas deben ser mayores a 0").max(27, "Máximo 27 cm (alto de una hoja A4)");
const schema = z.object({
  nombre: z.string().trim().min(1, "Ponle un nombre al diseño").max(80),
  anchoCm: medida.max(19, "Máximo 19 cm de ancho (hoja A4 con márgenes)"),
  altoCm: medida,
  forma: z.enum(["rect", "circulo"]),
});

export async function subirDisenoGeneral(fd: FormData): Promise<ResultadoDisenoGeneral> {
  await requerirSesion();
  if (!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)) {
    return { ok: false, error: "Falta conectar Vercel Blob al proyecto (Storage → Blob) y redesplegar." };
  }
  const archivo = fd.get("diseno");
  const parsed = schema.safeParse({
    nombre: fd.get("nombre"),
    anchoCm: String(fd.get("anchoCm") ?? "").replace(",", "."),
    altoCm: String(fd.get("altoCm") ?? "").replace(",", "."),
    forma: fd.get("forma"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  if (!(archivo instanceof File)) return { ok: false, error: "Elige la imagen del diseño" };
  if (!TIPOS.includes(archivo.type)) return { ok: false, error: "Formato no soportado (usa PNG, JPG o WebP)" };
  if (archivo.size > MAX_BYTES) return { ok: false, error: "La imagen es demasiado pesada" };

  const ext = archivo.type.split("/")[1].replace("jpeg", "jpg");
  try {
    const blob = await put(`etiquetas-generales/${Date.now()}.${ext}`, archivo, {
      access: "public",
      contentType: archivo.type,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    await prisma.disenoGeneral.create({ data: { ...parsed.data, url: blob.url } });
  } catch (err) {
    console.error("[diseño general] error al subir:", err);
    return { ok: false, error: `No se pudo subir: ${err instanceof Error ? err.message : String(err)}` };
  }
  revalidatePath("/etiquetado/generales");
  return { ok: true };
}

export async function eliminarDisenoGeneral(fd: FormData): Promise<void> {
  await requerirSesion();
  const id = Number(fd.get("id"));
  if (!Number.isInteger(id)) return;
  const d = await prisma.disenoGeneral.findUnique({ where: { id } });
  if (!d) return;
  await prisma.disenoGeneral.delete({ where: { id } });
  try {
    await del(d.url);
  } catch (err) {
    console.error("[diseño general] no se pudo borrar el archivo:", err);
  }
  revalidatePath("/etiquetado/generales");
}
