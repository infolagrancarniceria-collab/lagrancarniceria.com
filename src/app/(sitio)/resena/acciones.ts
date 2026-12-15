"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";

export type EstadoResena = { ok: boolean; error: string | null };

const schema = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre").max(60, "El nombre es muy largo"),
  estrellas: z.coerce.number().int().min(1, "Elige de 1 a 5 estrellas").max(5),
  comentario: z.string().trim().min(5, "Cuéntanos un poco más").max(1000, "El comentario es muy largo (máx. 1.000 caracteres)"),
  autorizaPublicar: z.preprocess((v) => v === "on", z.boolean()),
});

// Formulario público: anti-spam simple sin captcha — un campo trampa que los
// humanos no ven ("web") y un tiempo mínimo de llenado. La reseña queda
// "pendiente": nunca se publica sin aprobación en el panel.
export async function enviarResena(_prev: EstadoResena, fd: FormData): Promise<EstadoResena> {
  if (String(fd.get("web") ?? "").trim() !== "") return { ok: true, error: null };
  const inicio = Number(fd.get("inicio"));
  if (!Number.isFinite(inicio) || Date.now() - inicio < 3000) {
    return { ok: false, error: "Ups, fue muy rápido. Revisa tu reseña y vuelve a enviarla." };
  }
  const parsed = schema.safeParse(Object.fromEntries(fd.entries()));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  try {
    await prisma.resena.create({ data: { ...parsed.data, estado: "pendiente" } });
  } catch (err) {
    console.error("[resena] no se pudo guardar:", err);
    return { ok: false, error: "No pudimos guardar tu reseña. Inténtalo de nuevo en unos minutos." };
  }
  return { ok: true, error: null };
}
