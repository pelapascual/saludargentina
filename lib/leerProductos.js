// Lee productos de una planilla (Excel o CSV) en el navegador. Los PDF se leen en leerPDF.js.
import { norm } from "./busqueda";
import { listaCategorias, listaSubcategorias, unirCategoria } from "./categorias";

// Campo → [cómo se muestra, títulos con los que suele venir en las listas de precios]
export const CAMPOS = {
  nombre: ["Nombre", ["nombre", "producto", "articulo", "detalle", "nombre del producto", "item"]],
  precio: ["Precio", ["precio", "precio final", "precio venta", "precio de venta", "pvp", "precio unitario", "precio publico", "precio lista", "importe", "valor"]],
  stock: ["Stock", ["stock", "cantidad", "existencia", "existencias", "disponible"]],
  categoria: ["Categoría", ["categoria", "rubro", "familia", "linea", "seccion"]],
  descripcion: ["Descripción", ["descripcion", "observaciones", "descripcion larga"]],
  marca: ["Marca", ["marca", "laboratorio", "fabricante"]],
  presentacion: ["Presentación", ["presentacion", "envase", "contenido"]],
  talle: ["Talle", ["talle", "talles"]],
  color: ["Color", ["color", "colores"]],
  peso: ["Peso", ["peso", "peso neto"]],
  unidades: ["Unidades", ["unidades", "unidades por envase", "unidades por caja"]],
  medidas: ["Medidas", ["medidas", "medida", "dimensiones"]],
  material: ["Material", ["material"]],
  codigo: ["Código", ["codigo", "cod", "sku", "ean", "codigo de barras", "codigo de barra"]],
  foto: ["Foto (link)", ["foto", "imagen", "link foto"]],
  link: ["Link para comprar", ["link", "url", "web"]],
  envio: ["Envío (sí/no)", ["envio", "envio a domicilio"]],
  tipo: ["Tipo (producto o servicio)", ["tipo"]],
  ficha: ["Ficha del negocio", ["ficha", "numero de ficha", "nro ficha"]],
};
const titulo = (x) => norm(x).replace(/[^a-z0-9]+/g, " ").trim();
const texto = (v) => (v == null ? "" : String(v).trim());

// CSV separado por coma o punto y coma, con comillas
function filasCSV(t) {
  const linea = t.split("\n")[0], sep = (linea.match(/;/g) || []).length > (linea.match(/,/g) || []).length ? ";" : ",";
  const filas = []; let f = [], c = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === sep) { f.push(c); c = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && t[i + 1] === "\n") i++; f.push(c); filas.push(f); f = []; c = ""; }
    else c += ch;
  }
  if (c !== "" || f.length) { f.push(c); filas.push(f); }
  return filas;
}

// Qué columna es cada campo, según los títulos de esa fila
function mapear(fila) {
  const t = fila.map(titulo), mapa = {};
  for (const [k, [, nombres]] of Object.entries(CAMPOS)) { const i = nombres.map((n) => t.indexOf(n)).find((x) => x >= 0); if (i != null) mapa[k] = i; }
  // Muchas listas traen solo «Descripción», que en realidad es el nombre
  if (mapa.nombre == null && mapa.descripcion != null) { mapa.nombre = mapa.descripcion; delete mapa.descripcion; }
  return mapa;
}

// → { filas, cab, mapa }: todas las filas, en cuál están los títulos y qué columna es cada campo
export async function leerPlanilla(file) {
  const buf = await file.arrayBuffer();
  let hojas;
  if (/\.csv$/i.test(file.name)) {
    let t; try { t = new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { t = new TextDecoder("windows-1252").decode(buf); } // Excel guarda los CSV así
    hojas = [filasCSV(t.replace(/^\ufeff/, ""))];
  } else {
    const XLSX = await import("xlsx"), wb = XLSX.read(buf);
    hojas = wb.SheetNames.map((n) => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: "", blankrows: false }));
  }
  let mejor = null;
  for (const todas of hojas) {
    const filas = todas.filter((f) => f.some((v) => texto(v) !== ""));
    if (filas.length < 2) continue;
    filas.slice(0, 20).forEach((f, cab) => { const mapa = mapear(f), n = Object.keys(mapa).length + (mapa.nombre != null ? 5 : 0); if (!mejor || n > mejor.n) mejor = { filas, cab, mapa, n }; });
  }
  if (!mejor) throw new Error("No encontramos filas con datos en el archivo.");
  return mejor;
}

const categoriasProducto = () => listaCategorias("producto").flatMap((c) => [c, ...listaSubcategorias("producto", c).map((s) => unirCategoria(c, s))]);
// «Andadores» → «Ortopedia y movilidad / Andadores». Si no coincide con ninguna o hay más de una, queda como vino.
function categoriaDelSitio(v) {
  const t = titulo(v), todas = categoriasProducto();
  const r = todas.filter((c) => titulo(c) === t || titulo(c.split(" / ")[1] || "") === t);
  return t && r.length === 1 ? r[0] : v;
}

export function filasAProductos({ filas, cab, mapa }) {
  if (mapa.nombre == null) return [];
  return filas.slice(cab + 1).map((f) => {
    const p = {};
    for (const [k, i] of Object.entries(mapa)) {
      const v = f[i];
      // Los números de Excel van con coma decimal, como los lee el importador (12.345 serían doce mil)
      p[k] = k === "precio" && typeof v === "number" ? String(Math.round(v * 100) / 100).replace(".", ",") : texto(v);
    }
    return p.categoria && p.tipo !== "servicio" ? { ...p, categoria: categoriaDelSitio(p.categoria) } : p;
  }).filter((p) => p.nombre && Object.values(p).filter(Boolean).length > (Object.keys(mapa).length > 1 ? 1 : 0)); // sin títulos sueltos de sección
}
