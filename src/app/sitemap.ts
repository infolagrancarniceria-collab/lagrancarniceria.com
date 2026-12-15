import type { MetadataRoute } from "next";
import { SITIO_URL } from "@/lib/negocio";

// La home (todo el catálogo) y el formulario de reseñas.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITIO_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${SITIO_URL}/resena`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];
}
