import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requerirSesion } from "@/lib/etiquetado/auth";
import { cambiarEstadoResena, eliminarResena } from "./acciones";

const FILTROS = [
  { clave: "pendiente", texto: "Pendientes" },
  { clave: "aprobada", texto: "Publicadas" },
  { clave: "oculta", texto: "Ocultas" },
  { clave: "todas", texto: "Todas" },
] as const;

export default async function ResenasAdminPage({ searchParams }: PageProps<"/etiquetado/resenas">) {
  await requerirSesion();
  const { estado } = await searchParams;
  const filtro = FILTROS.some((f) => f.clave === estado) ? (estado as string) : "pendiente";
  const [resenas, conteos] = await Promise.all([
    prisma.resena.findMany({
      where: filtro === "todas" ? {} : { estado: filtro },
      orderBy: { creadoEn: "desc" },
      take: 200,
    }),
    prisma.resena.groupBy({ by: ["estado"], _count: true }),
  ]);
  const cuenta = (e: string) => conteos.find((c) => c.estado === e)?._count ?? 0;
  const fecha = (d: Date) => d.toLocaleDateString("es-CL", { timeZone: "America/Santiago" });

  const boton = (id: number, est: string, texto: string, clase: string) => (
    <form action={cambiarEstadoResena}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="estado" value={est} />
      <button className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${clase}`}>{texto}</button>
    </form>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-dark">Reseñas de clientes</h1>
      <p className="text-sm text-muted">
        Llegan desde <a href="/resena" target="_blank" className="underline">lagrancarniceria.cl/resena</a>. Solo aparecen en la portada las
        que el cliente autorizó publicar y que apruebes acá (se muestran las 12 más recientes).
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <Link
            key={f.clave}
            href={`/etiquetado/resenas?estado=${f.clave}`}
            className={`rounded-full px-3 py-1.5 text-sm ${filtro === f.clave ? "bg-accent text-background" : "border border-card-border bg-card"}`}
          >
            {f.texto}
            {f.clave !== "todas" ? ` (${cuenta(f.clave)})` : ""}
          </Link>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {resenas.length === 0 && <p className="text-sm text-muted">No hay reseñas en esta vista.</p>}
        {resenas.map((r) => (
          <div key={r.id} className="rounded-xl border border-card-border bg-card p-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="text-lg leading-none text-gold">
                {"★".repeat(r.estrellas)}
                <span className="text-card-border">{"★".repeat(5 - r.estrellas)}</span>
              </span>
              <b className="text-dark">{r.nombre}</b>
              <span className="text-muted">{fecha(r.creadoEn)}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${r.estado === "aprobada" ? "bg-dark text-background" : r.estado === "oculta" ? "bg-surface" : "bg-gold/40"}`}>
                {r.estado === "aprobada" ? "PUBLICADA" : r.estado === "oculta" ? "OCULTA" : "PENDIENTE"}
              </span>
              {!r.autorizaPublicar && <span className="rounded-full bg-offer px-2 py-0.5 text-xs font-bold text-background">NO AUTORIZA PUBLICAR</span>}
            </div>
            <p className="mt-2 whitespace-pre-line text-text">{r.comentario}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {r.estado !== "aprobada" && r.autorizaPublicar && boton(r.id, "aprobada", "Publicar", "bg-accent text-background")}
              {r.estado !== "oculta" && boton(r.id, "oculta", r.estado === "aprobada" ? "Quitar de la web" : "Ocultar", "border border-card-border bg-white")}
              <form action={eliminarResena}>
                <input type="hidden" name="id" value={r.id} />
                <button className="px-3 py-1.5 text-sm text-offer underline">Eliminar</button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
