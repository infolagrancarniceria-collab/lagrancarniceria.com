import type { Metadata } from "next";
import FormResena from "./FormResena";

export const metadata: Metadata = {
  title: "Deja tu reseña — La Gran Carnicería",
  description: "Cuéntanos cómo te fue con tu pedido en La Gran Carnicería.",
  alternates: { canonical: "/resena" },
};

export default function ResenaPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-display text-3xl text-dark sm:text-4xl">¿Cómo te fue?</h1>
      <p className="mt-2 text-text">
        Tu opinión nos ayuda a mejorar y a que más vecinos nos conozcan. Toma menos de un minuto.
      </p>
      <FormResena />
    </section>
  );
}
