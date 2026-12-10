-- Salsa Barbecue Gourmet: valores de su etiqueta (entregados por el negocio).
-- Por 100 g: 152 kcal, 1,2 g proteínas, 0,4 g grasas, 36,1 g hidratos de
-- carbono, 28,7 g azúcares, 901 mg sodio. La etiqueta no desglosa ácidos
-- grasos ni colesterol (0,4 g de grasa: despreciable). Agua estimada por
-- diferencia. Solo reemplaza el valor provisorio si nadie lo editó.
UPDATE "IngredienteNutricional" SET
  "nombreRotulo" = 'salsa barbecue',
  "fuente" = 'Etiqueta Salsa Barbecue Gourmet (tabla nutricional)',
  "notas" = 'Valores de la etiqueta del producto. Falta copiar su lista de ingredientes en el nombre de rótulo, ej. "salsa barbecue (…ingredientes del envase…)", y revisar sus alérgenos.',
  "energiaKcal" = 152, "proteinasG" = 1.2, "grasaTotalG" = 0.4,
  "grasaSatG" = 0, "grasaMonoG" = 0, "grasaPoliG" = 0, "grasaTransG" = 0, "colesterolMg" = 0,
  "hcDispG" = 36.1, "azucaresG" = 28.7, "sodioMg" = 901, "aguaG" = NULL,
  "adicionaSodio" = true, "adicionaAzucares" = true,
  "actualizadoEn" = CURRENT_TIMESTAMP
WHERE "nombre" = 'Salsa BBQ ahumada (Gourmet)' AND "fuente" LIKE 'Referencial:%';
