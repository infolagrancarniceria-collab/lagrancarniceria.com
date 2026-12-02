-- Productos de proveedor sin receta propia (ej. quesos) y fabricante externo.
ALTER TABLE "ProductoArtesanal" ADD COLUMN "valoresDeclarados" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "ProductoArtesanal" ADD COLUMN "fabricanteExterno" TEXT;
