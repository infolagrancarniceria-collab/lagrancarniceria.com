-- Brisket de punta picana (Normal y BBQ): sin salmuera; rub molido por kg de
-- carne (16 g sal, 4 g pimienta, 6 g paprika, 6 g ajo tostado, 4 g cebolla
-- tostada, 4 g romero, 4 g zumaque, 2 g glutamato); la versión BBQ lleva
-- además salsa BBQ ahumada (Gourmet), cantidad "al ojo" (supuesto 60 g/kg).
-- Horneado ~6 h. Primer pesaje real de cada uno como lote. Goteo de grasa en
-- 0 % (conservador) hasta medir la grasa que queda en la bandeja.

-- Ingredientes nuevos — USDA FoodData Central SR Legacy salvo donde se indica.
INSERT INTO "IngredienteNutricional" ("nombre","nombreRotulo","fuente","notas","energiaKcal","proteinasG","grasaTotalG","grasaSatG","grasaMonoG","grasaPoliG","grasaTransG","colesterolMg","hcDispG","azucaresG","sodioMg","aguaG","adicionaSodio","adicionaAzucares","adicionaGrasas","densidadGMl","pesoUnidadG","alergeno","actualizadoEn") VALUES
('Vacuno, punta picana (carne y grasa), cruda', 'carne de vacuno', 'USDA FoodData Central, SR Legacy (FDC 174706)', 'Beef, loin, top sirloin cap steak, boneless, separable lean and fat, trimmed to 1/8" fat, all grades, raw. Punta picana = tapa del cuadril (top sirloin cap / picanha).', 191, 19.9, 12.4, 4.619, 6.5, 0.406, 0.755, 68, 0, 0, 80, 67.4, false, false, false, 1, NULL, NULL, CURRENT_TIMESTAMP),
('Ajo tostado (en polvo)', 'ajo', 'USDA FoodData Central, SR Legacy (FDC 171325)', 'Spices, garlic powder.', 331, 16.55, 0.73, 0.249, 0.115, 0.178, 0, 0, 63.73, 2.43, 60, 6.45, false, false, false, 1, NULL, NULL, CURRENT_TIMESTAMP),
('Cebolla tostada (en polvo)', 'cebolla', 'USDA FoodData Central, SR Legacy (FDC 171327)', 'Spices, onion powder.', 341, 10.41, 1.04, 0.219, 0.202, 0.31, 0, 0, 63.92, 6.63, 73, 5.39, false, false, false, 1, NULL, NULL, CURRENT_TIMESTAMP),
('Romero seco', 'romero', 'USDA FoodData Central, SR Legacy (FDC 171333)', 'Spices, rosemary, dried. Sin dato USDA de azúcares (se usa 0).', 331, 4.88, 15.22, 7.371, 3.014, 2.339, 0, 0, 21.46, 0, 50, 9.31, false, false, false, 1, NULL, NULL, CURRENT_TIMESTAMP),
('Zumaque (sumac)', 'zumaque', 'Referencial: valores de paprika (USDA FDC 171329)', 'El zumaque no está en USDA SR Legacy: se usan los valores de la paprika como referencia. A 4 g/kg su aporte es despreciable. Si el zumaque comercial trae sal añadida, marcar "adiciona sodio" y corregir el sodio.', 282, 14.14, 12.89, 2.14, 1.695, 7.766, 0, 0, 19.09, 10.34, 68, 11.24, false, false, false, 1, NULL, NULL, CURRENT_TIMESTAMP),
('Salsa BBQ ahumada (Gourmet)', 'salsa BBQ ahumada', 'Referencial: USDA FoodData Central, SR Legacy (FDC 174523, Sauce, barbecue)', 'PROVISORIO: valores de una salsa barbecue genérica. Reemplazar con la tabla nutricional de la etiqueta Gourmet, y el nombre en rótulo con sus ingredientes, ej. "salsa BBQ ahumada (agua, azúcar, …)". Adiciona azúcares y sodio.', 172, 0.82, 0.63, 0.045, 0.082, 0.101, 0, 0, 39.87, 33.24, 1027, 54.71, true, true, false, 1, NULL, NULL, CURRENT_TIMESTAMP)
ON CONFLICT ("nombre") DO NOTHING;

INSERT INTO "ProductoArtesanal" ("nombre","kgBase","mermaPct","mermaMinPct","mermaMaxPct","mermaGrasaPct","porcionG","porcionMedidaCasera","vidaUtilDias","almacenamiento","instruccionesUso","supuestos","actualizadoEn") VALUES
('Brisket de punta picana', 1.728, 41.9, 36, 45, 0, 50, '3 láminas', 30,
 'Mantener refrigerado entre 0 °C y 4 °C. Una vez abierto, consumir dentro de 3 días.',
 'Producto cocido, listo para consumir. Puede calentarse antes de servir.',
 '{"corte": "supuesto", "merma": "confirmado", "mermaGrasa": "supuesto", "porcion": "supuesto", "hueso": "confirmado"}', CURRENT_TIMESTAMP),
('Brisket de punta picana BBQ', 1.172, 35.7, 32, 42, 0, 50, '3 láminas', 30,
 'Mantener refrigerado entre 0 °C y 4 °C. Una vez abierto, consumir dentro de 3 días.',
 'Producto cocido, listo para consumir. Puede calentarse antes de servir.',
 '{"corte": "supuesto", "merma": "confirmado", "mermaGrasa": "supuesto", "porcion": "supuesto", "hueso": "confirmado"}', CURRENT_TIMESTAMP)
ON CONFLICT ("nombre") DO NOTHING;

INSERT INTO "RecetaItem" ("productoId","ingredienteId","cantidad","unidad","porKgBase","enSalmuera","orden")
SELECT p."id", i."id", v.cantidad, v.unidad, true, false, v.orden
FROM (VALUES
  ('Vacuno, punta picana (carne y grasa), cruda', 1.0, 'kg', 0),
  ('Sal', 16.0, 'g', 1),
  ('Pimienta negra molida', 4.0, 'g', 2),
  ('Paprika (ají de color)', 6.0, 'g', 3),
  ('Ajo tostado (en polvo)', 6.0, 'g', 4),
  ('Cebolla tostada (en polvo)', 4.0, 'g', 5),
  ('Romero seco', 4.0, 'g', 6),
  ('Zumaque (sumac)', 4.0, 'g', 7),
  ('Glutamato monosódico', 2.0, 'g', 8)
) AS v(ingrediente, cantidad, unidad, orden)
CROSS JOIN "ProductoArtesanal" p
JOIN "IngredienteNutricional" i ON i."nombre" = v.ingrediente
WHERE p."nombre" IN ('Brisket de punta picana', 'Brisket de punta picana BBQ')
  AND NOT EXISTS (SELECT 1 FROM "RecetaItem" ri WHERE ri."productoId" = p."id");

INSERT INTO "RecetaItem" ("productoId","ingredienteId","cantidad","unidad","porKgBase","enSalmuera","orden")
SELECT p."id", i."id", 60, 'g', true, false, 9
FROM "ProductoArtesanal" p, "IngredienteNutricional" i
WHERE p."nombre" = 'Brisket de punta picana BBQ' AND i."nombre" = 'Salsa BBQ ahumada (Gourmet)'
  AND NOT EXISTS (SELECT 1 FROM "RecetaItem" ri WHERE ri."productoId" = p."id" AND ri."ingredienteId" = i."id");

-- Primer pesaje real (antes y después de ~6 h de horno).
INSERT INTO "LoteProduccion" ("productoId","codigo","fechaElaboracion","pesoAntesG","pesoFinalG","notas")
SELECT p."id", 'PRUEBA-01', '2026-12-10', v.antes, v.final, 'Primer pesaje: peso de la pieza antes de hornear y después (~6 h).'
FROM (VALUES ('Brisket de punta picana', 1728.0, 1004.0), ('Brisket de punta picana BBQ', 1172.0, 754.0)) AS v(nombre, antes, final)
JOIN "ProductoArtesanal" p ON p."nombre" = v.nombre
ON CONFLICT ("productoId","codigo") DO NOTHING;
