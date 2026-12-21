// Aclaraciones sobre peso/envasado que hay que mostrarle a la persona antes
// de dejarla agregar ciertos productos al pedido — a pedido del usuario,
// para que nadie se sorprenda con el peso real de lo que le llega (el trutro
// entero de pollo siempre viene en paquetes de 2 kg de origen, y cualquier
// "pieza" entera varía de forma natural entre 1,5 y 1,9 kg). Se exige una
// confirmación explícita (ver AvisoPesoModal) antes de sumarlo al carrito.
export const AVISO_TRUTRO_ENTERO =
  "El trutro entero de pollo viene envasado de origen en paquetes de 2 kg: congelado, marinado y sin rabadilla.";

export const AVISO_PIEZA =
  "Cuando hablamos de una «pieza» (por ejemplo, pieza de choclillo entera) nos referimos al corte entero, " +
  "envasado de origen — su peso varía entre 1,5 y 1,9 kg.";

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function categoriaEsCombo(categoriaNombre: string): boolean {
  return normalizar(categoriaNombre) === "combos";
}

interface ProductoConTexto {
  descripcion: string;
  descripcionCorta?: string | null;
  categoriaNombre: string;
}

// Los combos siempre muestran las dos aclaraciones completas (empaquetan
// justamente este tipo de piezas por naturaleza, aunque su propio texto no
// las mencione palabra por palabra); un producto suelto solo las muestra si
// su propia descripción calza con el aviso correspondiente.
export function avisoPesoProducto(producto: ProductoConTexto): string[] {
  if (categoriaEsCombo(producto.categoriaNombre)) {
    return [AVISO_TRUTRO_ENTERO, AVISO_PIEZA];
  }
  const texto = normalizar(`${producto.descripcion} ${producto.descripcionCorta ?? ""}`);
  const avisos: string[] = [];
  if (texto.includes("trutro") && texto.includes("entero")) avisos.push(AVISO_TRUTRO_ENTERO);
  if (texto.includes("pieza")) avisos.push(AVISO_PIEZA);
  return avisos;
}

// Mismo aviso pero para un combo armado en memoria (ej. la Calculadora de
// asados, que agrega varios productos de una sola vez) — junta las
// aclaraciones de cada producto sin repetir ninguna.
export function avisoPesoProductos(productos: ProductoConTexto[]): string[] {
  const avisos: string[] = [];
  for (const producto of productos) {
    for (const aviso of avisoPesoProducto(producto)) {
      if (!avisos.includes(aviso)) avisos.push(aviso);
    }
  }
  return avisos;
}
