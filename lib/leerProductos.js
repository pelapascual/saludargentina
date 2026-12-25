// Lee productos de un archivo en el navegador: planillas (Excel o CSV) y páginas de un catálogo en PDF.
import { norm } from "./busqueda";
import { api } from "./api";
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

// ---------- PDF ----------
let pdfjs = null;
export async function abrirPDF(file) {
  if (!pdfjs) {
    pdfjs = await import(/* webpackIgnore: true */ "/pdfjs/pdf.min.js");
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.js";
  }
  try { return await pdfjs.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise; }
  catch (x) { throw new Error(x?.name === "PasswordException" ? "El PDF tiene contraseña. Guardalo sin contraseña y probá de nuevo." : "No pudimos abrir el PDF."); }
}

// El tamaño más grande que el modelo mira sin achicar la imagen: así los recuadros de las fotos caen justo
function medida(w, h) {
  const entra = (a, b) => Math.max(a, b) <= 2548 && Math.ceil(a / 28) * Math.ceil(b / 28) <= 4784;
  let e = Math.min(2548 / Math.max(w, h), 4);
  while (!entra(Math.round(w * e), Math.round(h * e))) e *= 0.99;
  return [Math.round(w * e), Math.round(h * e)];
}
const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); return [c, x]; };
const jpeg = (c, q) => new Promise((ok) => c.toBlob(ok, "image/jpeg", q));

// Recorta la foto y la centra en un cuadrado blanco, para que entre entera en las tarjetas del Market
async function recortar(hoja, escala, { x1, y1, x2, y2 }) {
  const x = Math.max(0, x1 * escala), y = Math.max(0, y1 * escala), w = Math.min(hoja.width, x2 * escala) - x, h = Math.min(hoja.height, y2 * escala) - y;
  if (w < 40 || h < 40) return null;
  const f = Math.min(660 / w, 505 / h, 2), [c, ctx] = lienzo(700, 700);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(hoja, x, y, w, h, (700 - w * f) / 2, (700 - h * f) / 2, w * f, h * f);
  const blob = await jpeg(c, 0.88);
  return { blob, vista: URL.createObjectURL(blob) };
}

const categoriasProducto = () => listaCategorias("producto").flatMap((c) => [c, ...listaSubcategorias("producto", c).map((s) => unirCategoria(c, s))]);

export async function leerPaginaPDF(pdf, n) {
  const pagina = await pdf.getPage(n), base = pagina.getViewport({ scale: 1 });
  const [w, h] = medida(base.width, base.height), escala = 1.6; // la hoja se dibuja más grande para que las fotos salgan nítidas
  const vp = pagina.getViewport({ scale: (w * escala) / base.width }), [hoja, ctx] = lienzo(Math.round(w * escala), Math.round(h * escala));
  await pagina.render({ canvasContext: ctx, viewport: vp }).promise;
  const [chica, cx] = lienzo(w, h); cx.imageSmoothingQuality = "high"; cx.drawImage(hoja, 0, 0, w, h);
  const contenido = await pagina.getTextContent();
  const categorias = categoriasProducto();
  const r = await api("admin/catalogo-leer", { method: "POST", admin: true, body: { imagen: chica.toDataURL("image/jpeg", 0.85).split(",")[1], texto: contenido.items.map((i) => i.str + (i.hasEOL ? "\n" : " ")).join(""), categorias } });
  const fotos = {}, out = [];
  for (const { foto, ...p } of r.productos) {
    const k = foto && JSON.stringify(foto);
    if (k && !(k in fotos)) fotos[k] = await recortar(hoja, escala, foto);
    out.push({ ...p, categoria: categorias.includes(p.categoria) ? p.categoria : "", tipo: "producto", recorte: (k && fotos[k]) || null });
  }
  pagina.cleanup();
  return out;
}
