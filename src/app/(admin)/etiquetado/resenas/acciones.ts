"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requerirSesion } from "@/lib/etiquetado/auth";

export async function cambiarEstadoResena(fd: FormData): Promise<void> {
  await requerirSesion();
  const id = Number(fd.get("id"));
  const estado = String(fd.get("estado"));
  if (!Number.isInteger(id) || !["pendiente", "aprobada", "oculta"].includes(estado)) return;
  const r = await prisma.resena.findUnique({ where: { id } });
  // Sin autorización del cliente no se puede publicar.
  if (!r || (estado === "aprobada" && !r.autorizaPublicar)) return;
  await prisma.resena.update({ where: { id }, data: { estado } });
  revalidatePath("/", "layout");
  revalidatePath("/etiquetado/resenas");
}

export async function eliminarResena(fd: FormData): Promise<void> {
  await requerirSesion();
  const id = Number(fd.get("id"));
  if (!Number.isInteger(id)) return;
  await prisma.resena.delete({ where: { id } }).catch(() => null);
  revalidatePath("/", "layout");
  revalidatePath("/etiquetado/resenas");
}
