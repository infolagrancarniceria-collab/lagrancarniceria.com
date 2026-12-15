import Link from "next/link";
import { prisma } from "@/lib/prisma";

// Reseñas reales de clientes — no se inventan testimonios ni nombres. Vienen
// del formulario /resena y se muestran solo las que el cliente autorizó
// publicar y que alguien aprobó en el panel (/etiquetado/resenas).
const MAXIMO = 12;

async function resenasPublicadas() {
  try {
    return await prisma.resena.findMany({
      where: { estado: "aprobada", autorizaPublicar: true },
      orderBy: { creadoEn: "desc" },
      take: MAXIMO,
      select: { id: true, nombre: true, estrellas: true, comentario: true },
    });
  } catch (err) {
    console.error("[resenas] no se pudieron leer:", err);
    return [];
  }
}

function Estrellas({ cantidad }: { cantidad: number }) {
  return (
    <div aria-label={`${cantidad} de 5 estrellas`} className="text-sm leading-none" style={{ color: "var(--gold)" }}>
      {"★".repeat(cantidad)}
      <span style={{ color: "var(--card-border)" }}>{"★".repeat(5 - cantidad)}</span>
    </div>
  );
}

export default async function Resenas() {
  const resenas = await resenasPublicadas();
  return (
    <section id="resenas" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-3xl text-dark sm:text-4xl">Reseñas</h2>
        <Link
          href="/resena"
          className="rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-300"
          style={{ background: "var(--accent)", color: "var(--background)" }}
        >
          Deja tu reseña
        </Link>
      </div>

      {resenas.length === 0 ? (
        <p className="mt-6 rounded-xl bg-card p-6 text-muted" style={{ border: "1px solid var(--card-border)" }}>
          Todavía no publicamos reseñas de clientes acá — muy pronto.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resenas.map((r) => (
            <blockquote key={r.id} className="rounded-xl bg-card p-5" style={{ border: "1px solid var(--card-border)" }}>
              <Estrellas cantidad={r.estrellas} />
              <p className="mt-2 whitespace-pre-line text-text">&ldquo;{r.comentario}&rdquo;</p>
              <footer className="mt-3 text-sm font-semibold text-accent">{r.nombre}</footer>
            </blockquote>
          ))}
        </div>
      )}
    </section>
  );
}
