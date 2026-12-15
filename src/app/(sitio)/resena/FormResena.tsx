"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { enviarResena, type EstadoResena } from "./acciones";

const campo = "w-full rounded-lg bg-card px-3 py-2.5 text-text";
const borde = { border: "1px solid var(--card-border)" };

export default function FormResena() {
  const [estado, accion, pendiente] = useActionState<EstadoResena, FormData>(enviarResena, { ok: false, error: null });
  const [estrellas, setEstrellas] = useState(0);
  const [inicio] = useState(() => Date.now());

  if (estado.ok) {
    return (
      <div className="mt-8 rounded-xl bg-card p-6" style={borde}>
        <p className="font-display text-2xl text-dark">¡Gracias!</p>
        <p className="mt-2 text-text">
          Recibimos tu reseña. Si autorizaste publicarla, aparecerá en la página cuando la revisemos.
        </p>
        <Link href="/#catalogo" className="mt-4 inline-block font-semibold text-accent underline">
          Ver el catálogo
        </Link>
      </div>
    );
  }

  return (
    <form action={accion} className="mt-8 flex flex-col gap-5">
      <input type="hidden" name="inicio" value={inicio} />
      {/* Campo trampa anti-spam: invisible para las personas. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Sitio web
          <input name="web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-dark">Tu calificación</legend>
        <input type="hidden" name="estrellas" value={estrellas || ""} />
        <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Calificación de 1 a 5 estrellas">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={estrellas === n}
              aria-label={`${n} estrella${n === 1 ? "" : "s"}`}
              onClick={() => setEstrellas(n)}
              className="text-4xl leading-none transition-transform duration-150 hover:scale-110"
              style={{ color: n <= estrellas ? "var(--gold)" : "var(--card-border)" }}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1 text-sm font-semibold text-dark">
        Tu nombre
        <input name="nombre" required maxLength={60} autoComplete="given-name" className={campo} style={borde} placeholder="ej. Carolina M." />
        <span className="text-xs font-normal text-muted">Si se publica, se muestra tal cual lo escribas (puedes poner solo tu nombre y la inicial del apellido).</span>
      </label>

      <label className="flex flex-col gap-1 text-sm font-semibold text-dark">
        Tu comentario
        <textarea name="comentario" required maxLength={1000} rows={5} className={campo} style={borde} placeholder="¿Qué te pareció la calidad, la atención, el despacho?" />
      </label>

      <label className="flex items-start gap-2 text-sm text-text">
        <input type="checkbox" name="autorizaPublicar" className="mt-1" defaultChecked />
        Autorizo a La Gran Carnicería a publicar mi reseña (nombre, estrellas y comentario) en su sitio web.
      </label>

      {estado.error && <p className="text-sm font-semibold text-offer">{estado.error}</p>}
      <button
        disabled={pendiente || estrellas === 0}
        className="rounded-lg px-5 py-3 font-semibold disabled:opacity-50"
        style={{ background: "var(--accent)", color: "var(--background)" }}
      >
        {pendiente ? "Enviando…" : estrellas === 0 ? "Elige tus estrellas" : "Enviar reseña"}
      </button>
    </form>
  );
}
