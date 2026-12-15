-- Reseñas de clientes (formulario público /resena, moderadas en el panel).
CREATE TABLE "Resena" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "estrellas" INTEGER NOT NULL,
    "comentario" TEXT NOT NULL,
    "autorizaPublicar" BOOLEAN NOT NULL DEFAULT false,
    "estado" TEXT NOT NULL DEFAULT 'pendiente',
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Resena_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Resena_estado_creadoEn_idx" ON "Resena"("estado", "creadoEn");

-- Las reseñas que ya se mostraban en la portada (autorizadas por sus autores),
-- como aprobadas, en el mismo orden.
INSERT INTO "Resena" ("nombre","estrellas","comentario","autorizaPublicar","estado","creadoEn") VALUES
('Sandra R.', 5, 'Todo bien, la atención, calidad y puntualidad.', true, 'aprobada', CURRENT_TIMESTAMP - INTERVAL '0 minutes'),
('María Eugenia G.', 5, 'Todo lo que pedí venía exactamente como lo encargué. Bien separado al vacío, bien porcionado, y al cocinarlo, de verdad muy sabroso. Nada de agua y sabor a carne y pollo de cuando uno era chica y compraba en carnicería, diferente a la del supermercado de todas maneras.', true, 'aprobada', CURRENT_TIMESTAMP - INTERVAL '1 minutes'),
('Paola A.', 5, 'Me encanta comprar acá. El despacho a domicilio es demasiado cómodo y me ayuda muchísimo a organizar las compras de la semana. Además, siempre tienen muy buena disposición para asesorarte y recomendarte qué corte de carne queda mejor según la preparación que quieras hacer. Se agradece muchísimo esa atención y preocupación, porque hace que comprar sea mucho más fácil. ¡Totalmente recomendados! 🥩❤️', true, 'aprobada', CURRENT_TIMESTAMP - INTERVAL '2 minutes'),
('Francisca A.', 5, 'Todo me pareció perfecto, muy buena calidad, empaque y la entrega 10/10.', true, 'aprobada', CURRENT_TIMESTAMP - INTERVAL '3 minutes'),
('Romina', 5, 'La verdad me parece genial que venga al vacío y que la separen como uno quiere que quede porcionada.', true, 'aprobada', CURRENT_TIMESTAMP - INTERVAL '4 minutes'),
('Valentina.', 5, 'Me gustó mucho la atención personalizada personalizada y lo bien organizade que viene todo, además de fresquito.', true, 'aprobada', CURRENT_TIMESTAMP - INTERVAL '5 minutes'),
('Génessis M.', 5, 'muy buena atención, se solicitó la carne buena atención, se solicitó la carne limpia y para la parrilla y lo hicieronnn, muy agradecidos. precios acorde a la calidad y buen precio de delivery. comprándoles x años en cerro navia 🙏', true, 'aprobada', CURRENT_TIMESTAMP - INTERVAL '6 minutes'),
('Carlos D.', 5, 'Excelente calidad de todos los productos, atención personalizada, muy preocupados de los detalles y del resultado de la entrega, la cual fue al momento preciso de necesitarlo. 100% recomendables', true, 'aprobada', CURRENT_TIMESTAMP - INTERVAL '7 minutes');

-- Diseños propios para etiquetas generales.
CREATE TABLE "DisenoGeneral" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "anchoCm" DOUBLE PRECISION NOT NULL,
    "altoCm" DOUBLE PRECISION NOT NULL,
    "forma" TEXT NOT NULL DEFAULT 'rect',
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DisenoGeneral_pkey" PRIMARY KEY ("id")
);
