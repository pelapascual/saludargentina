// Lee los productos de un PDF en el navegador, sin servicios pagos: el texto sale del PDF (pdf.js) o, si la página
// es una imagen, se reconoce con tesseract.js. Después se arman los productos por cómo están ubicados los textos.
// Es una propuesta: siempre se revisa antes de cargar.

let pdfjs = null;
export async function abrirPDF(file) {
  if (!pdfjs) {
    pdfjs = await import(/* webpackIgnore: true */ "/pdfjs/pdf.min.js");
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.js";
  }
  try { return await pdfjs.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise; }
  catch (x) { throw new Error(x?.name === "PasswordException" ? "El PDF tiene contraseña. Guardalo sin contraseña y probá de nuevo." : "No pudimos abrir el PDF."); }
}

let lector = null; // el reconocedor tarda en arrancar: se usa el mismo para todas las páginas
async function reconocer(hoja) {
  lector ||= (async () => {
    const { createWorker } = await import("tesseract.js");
    const raiz = `${window.location.origin}/ocr`;
    const w = await createWorker("spa", 1, { workerPath: `${raiz}/worker.min.js`, corePath: raiz, langPath: raiz });
    await w.setParameters({ tessedit_pageseg_mode: "11" }); // textos sueltos, como en un folleto
    return w;
  })().catch((x) => { lector = null; throw x; });
  // Cada punto queda con su canal más oscuro: así las letras celestes sobre blanco se leen como negras
  const [gris, ctx] = lienzo(hoja.width, hoja.height); ctx.drawImage(hoja, 0, 0);
  const px = ctx.getImageData(0, 0, gris.width, gris.height), d = px.data;
  for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = Math.min(d[i], d[i + 1], d[i + 2]);
  ctx.putImageData(px, 0, 0);
  const { data } = await (await lector).recognize(gris, {}, { blocks: true });
  return (data.blocks || []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines)).filter((l) => l.confidence >= 65 && /[\p{L}\d]{2}/u.test(l.text))
    .map((l) => ({ t: l.text.trim(), x0: l.bbox.x0, y0: l.bbox.y0, x1: l.bbox.x1, y1: l.bbox.y1 }));
}

// ---------- Textos ----------
const alto = (s) => s.y1 - s.y0;
const pisaX = (a, b, m = 0) => a.x0 < b.x1 + m && b.x0 < a.x1 + m;
const mismaLinea = (a, b) => Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > Math.min(alto(a), alto(b)) * 0.5;

// Junta las palabras seguidas en tramos: un espacio grande separa columnas
export function tramos(items) {
  const out = [];
  for (const i of [...items].sort((a, b) => a.y1 - b.y1 || a.x0 - b.x0)) {
    const h = alto(i), s = out.find((o) => Math.abs(o.y1 - i.y1) < h * 0.3 && Math.abs(alto(o) - h) < h * 0.4 && i.x0 - o.x1 < h * 1.1 && o.x0 - i.x1 < h * 1.1);
    if (!s) { out.push({ ...i }); continue; }
    const [a, b] = i.x0 >= s.x0 ? [s, i] : [i, s];
    s.t = a.t + (b.x0 - a.x1 > h * 0.12 && !/\s$/.test(a.t) && !/^\s/.test(b.t) ? " " : "") + b.t;
    s.x0 = Math.min(s.x0, i.x0); s.x1 = Math.max(s.x1, i.x1); s.y0 = Math.min(s.y0, i.y0); s.y1 = Math.max(s.y1, i.y1);
  }
  return out.map((s) => ({ ...s, t: s.t.replace(/\s+/g, " ").trim() })).filter((s) => s.t);
}

const MONTO = String.raw`(?:\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d{1,3}(?:,\d{3})+\.\d{2}|\d+,\d{2}|\d+\.\d{2})`;
const PRECIO = new RegExp(String.raw`^(.*?)\s*(?:(?:\$|ARS)\s*(${MONTO}|\d+)|(?:^|\s)(${MONTO}))\s*(?:c\/u\.?|\+\s*iva|-)?$`, "i");
// Al formato argentino, que es el que lee el importador
const monto = (m) => (/,\d{3}\.\d{2}$|^\d+\.\d{2}$/.test(m) ? m.replace(/,/g, "").replace(".", ",") : m);
const CODIGO = /^(?=.*\d{2})[A-Z]{0,4}[-./]?\d[A-Z0-9-./]{1,}$/i;
const letras = (t) => (t.match(/\p{L}/gu) || []).length;
const UNIDAD = "unidades|unidad|unid|un|u|comprimidos|comp|cápsulas|capsulas|cáps|caps|sobres|ampollas|ml|cc|cm3|lts|lt|l|grs|gr|g|kg|mts|mt|m";
const CANTIDAD = new RegExp(String.raw`^(.*?)[\s.,:–-]*(?:\b(?:por|x)\s*|[-–]\s*|^)(\d+(?:[.,]\d+)?(?:\s*(?:,|y|o|\/)\s*\d+(?:[.,]\d+)?)*)\s*(${UNIDAD})\b\.?$`, "i");
const limpio = (t) => t.replace(/^[\s•·*_\-–—>.,:]+|[\s_\-–—,:]+$/g, "").trim();
const presentar = (n, u) => (/^(u|un|unid|unidad|unidades)$/i.test(u) ? [`x ${n}`, `${n} ${Number(n) === 1 ? "unidad" : "unidades"}`] : [`x ${n} ${/^grs?$/i.test(u) ? "g" : u}`, `${n} ${/^grs?$/i.test(u) ? "g" : u}`]);

// Con precios: una fila de lista («código, nombre, precio») o una tarjeta (el nombre arriba y el precio abajo)
function conPrecio(ss) {
  const titulo = ss.find((s) => /^(precio|p\.?\s?v\.?\s?p|importe)/i.test(s.t) && s.t.length < 30);
  const precios = new Map();
  for (const s of ss) {
    const m = s.t.match(PRECIO);
    if (m) precios.set(s, { antes: limpio(m[1]), precio: monto(m[2] || m[3]) });
    else if (titulo && s.y0 > titulo.y1 && pisaX(s, titulo) && /^\d{2,8}$/.test(s.t)) precios.set(s, { antes: "", precio: s.t });
  }
  const usados = new Set(), out = [];
  for (const [s, { antes, precio }] of [...precios].sort(([a], [b]) => a.y0 - b.y0 || a.x0 - b.x0)) {
    if (usados.has(s)) continue; usados.add(s);
    const linea = ss.filter((x) => x !== s && mismaLinea(x, s)), previo = Math.max(-1, ...linea.filter((x) => precios.has(x) && x.x1 <= s.x0).map((x) => x.x1));
    let partes = [...linea.filter((x) => !precios.has(x) && x.x1 <= s.x0 + 2 && x.x0 >= previo), ...(antes ? [{ ...s, t: antes }] : [])].sort((a, b) => a.x0 - b.x0), dudas = [], caja = s;
    if (letras(partes.map((p) => p.t).join("")) < 3) {
      // Un segundo precio del mismo renglón (mayorista, con descuento...)
      const vecino = previo >= 0 && linea.some((x) => !precios.has(x) && letras(x.t) >= 3 && x.x1 <= previo);
      if (vecino) { const u = out.at(-1); if (u) u.duda = "el precio. Hay más de uno y quedó el primero."; continue; }
      const arriba = []; let borde = s;
      for (const x of ss.filter((x) => x.y1 <= s.y0 + 2 && pisaX(x, s, alto(s))).sort((a, b) => b.y1 - a.y1)) {
        if (precios.has(x) || borde.y0 - x.y1 > Math.max(alto(s), alto(x)) * 2.2 || arriba.length === 4) break;
        arriba.unshift(x); borde = x;
      }
      partes = [...arriba, ...partes]; caja = borde;
    }
    const cod = partes.find((p) => CODIGO.test(p.t)), textos = partes.filter((p) => p !== cod && letras(p.t) >= 3).map((p) => limpio(p.t));
    let [nombre = "", ...resto] = textos, codigo = cod?.t || "";
    const pegado = !codigo && nombre.match(/^(\S+)\s+(.+)$/);
    if (pegado && CODIGO.test(pegado[1]) && !/^\d+(ml|mg|gr?|cm|cc|kg)$/i.test(pegado[1])) { codigo = pegado[1]; nombre = pegado[2]; }
    if (!nombre) dudas.push("falta el nombre.");
    out.push({ nombre, codigo, precio, descripcion: resto.join(". "), duda: dudas.join(" "), caja: { x0: Math.min(caja.x0, s.x0, ...partes.map((p) => p.x0)), x1: s.x1, y0: Math.min(caja.y0, s.y0), y1: s.y1 } });
  }
  return out;
}

const TALLE = "extra extra grande|extra grande|extra chico|grande|mediano|chico|pequeño|xxl|xl|xs|l|m|s";
const FINAL = new RegExp(`^(.*?)\\b(${TALLE})$`, "i"), DOS = new RegExp(`^(.*?)\\b(${TALLE})\\s*(?:y|,|/)\\s*(${TALLE})$`, "i");
// «Adulto Grande y Extra Grande» son dos talles
const talles = (v) => { const d = v.match(DOS), u = v.match(FINAL); return d ? [[d[1] + d[2], d[2]], [d[1] + d[3], d[3]]] : [[v, u ? u[2] : ""]]; };

// Sin precios: un título y abajo las presentaciones («Grande por 10 y 20 u.»). Sale un producto por cada una.
function conCantidad(ss) {
  const casos = ss.map((s) => [s, s.t.match(CANTIDAD)]).filter(([, m]) => m), es = new Map(casos), grupoDe = new Map(), out = [];
  for (const [s, m] of casos.sort(([a], [b]) => a.y0 - b.y0)) {
    const h = alto(s), previas = []; let borde = s, grupo = null;
    for (const x of ss.filter((x) => x !== s && x.y1 <= s.y0 + h * 0.4 && pisaX(x, s)).sort((a, b) => b.y1 - a.y1)) {
      if (borde.y0 - x.y1 > h * 1.6) break;
      if (es.has(x)) { grupo = grupoDe.get(x); break; }
      if (alto(x) >= h * 1.18) { grupo = { titulo: limpio(x.t), caja: { ...x } }; break; }
      previas.unshift(x); borde = x;
      if (previas.length > 3) break;
    }
    const antes = limpio(m[1]);
    // El título puede estar más lejos, por ejemplo del otro lado de la foto
    if (!grupo) {
      const lejos = ss.filter((x) => !es.has(x) && x.y1 <= s.y0 && s.y0 - x.y1 < h * 12 && alto(x) >= h * 1.18 && letras(x.t) >= 6 && x.x0 < s.x1 + h * 20 && s.x0 < x.x1 + h * 6).sort((a, b) => b.y1 - a.y1)[0];
      grupo = { titulo: lejos ? limpio(lejos.t) : previas.length && !antes ? limpio(previas.shift().t) : "", caja: { ...s }, duda: lejos ? "el nombre, porque tomamos el título más cercano." : "el nombre, porque no encontramos el título." };
      if (!grupo.titulo && letras(antes) < 3) continue; // «16 unidades» suelto, impreso en un envase
    }
    grupoDe.set(s, grupo);
    Object.assign(grupo.caja, { x0: Math.min(grupo.caja.x0, s.x0), x1: Math.max(grupo.caja.x1, s.x1), y1: s.y1 });
    const variante = limpio([...previas.map((p) => limpio(p.t)), antes].filter(Boolean).join(" "));
    for (const [v, talle] of talles(variante)) for (const n of m[2].split(/^u/i.test(m[3]) ? /[^\d]+/ : /\s*(?:,(?!\d)|\by\b|\bo\b|\/)\s*/).filter(Boolean)) {
      const [corto, presentacion] = presentar(n, m[3]);
      out.push({ nombre: [grupo.titulo, v, corto].filter(Boolean).join(" "), presentacion, talle, codigo: "", precio: "", descripcion: "", duda: grupo.duda || "", grupo, caja: grupo.caja });
    }
  }
  // Las presentaciones de un mismo título van juntas
  const orden = [...new Set(out.map((p) => p.grupo))];
  return out.sort((a, b) => orden.indexOf(a.grupo) - orden.indexOf(b.grupo));
}
export const productosDe = (ss) => { const p = conPrecio(ss); return p.length ? p : conCantidad(ss); };

// ---------- Fotos ----------
// Dónde está dibujada cada imagen del PDF, en píxeles de la hoja
async function imagenes(pagina, vp) {
  const { fnArray, argsArray } = await pagina.getOperatorList(), { OPS, Util } = pdfjs, out = [], pila = []; let m = vp.transform;
  fnArray.forEach((f, i) => {
    const a = argsArray[i];
    if (f === OPS.save) pila.push(m);
    else if (f === OPS.restore) m = pila.pop() || m;
    else if (f === OPS.transform) m = Util.transform(m, a);
    else if (f === OPS.paintFormXObjectBegin) { pila.push(m); if (a[0]) m = Util.transform(m, a[0]); }
    else if (f === OPS.paintFormXObjectEnd) m = pila.pop() || m;
    else if (f === OPS.paintImageXObject || f === OPS.paintInlineImageXObject) {
      const e = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]), xs = e.map((p) => p[0]), ys = e.map((p) => p[1]);
      out.push({ x0: Math.max(0, Math.min(...xs)), x1: Math.min(vp.width, Math.max(...xs)), y0: Math.max(0, Math.min(...ys)), y1: Math.min(vp.height, Math.max(...ys)) });
    }
  });
  const min = vp.width * 0.04;
  return out.filter((r) => r.x1 - r.x0 > min && alto(r) > min && (r.x1 - r.x0) * alto(r) < vp.width * vp.height * 0.4);
}
const hueco = (a, b) => Math.hypot(Math.max(0, a.x0 - b.x1, b.x0 - a.x1), Math.max(0, a.y0 - b.y1, b.y0 - a.y1));

// Cada foto va con el producto más cercano, de a una. Las presentaciones de un mismo título comparten la foto.
function repartir(productos, fotos, ancho) {
  const cajas = [...new Set(productos.map((p) => p.caja))], pares = [];
  cajas.forEach((c) => fotos.forEach((f) => { const d = hueco(c, f) + Math.abs(c.x0 - f.x0) * 0.05 + (mismaLinea(c, f) || f.y1 <= c.y1 ? 0 : ancho * 0.03); if (d < ancho * 0.2) pares.push([d, c, f]); }));
  const de = new Map(), usadas = new Set();
  for (const [, c, f] of pares.sort((a, b) => a[0] - b[0])) if (!de.has(c) && !usadas.has(f)) { de.set(c, f); usadas.add(f); }
  return de;
}

const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); return [c, x]; };
const jpeg = (c, q) => new Promise((ok) => c.toBlob(ok, "image/jpeg", q));

// Recorta un cuadro de la hoja y lo centra en un cuadrado blanco, para que entre entero en las tarjetas del Market
export async function recortar(hoja, { x0, y0, x1, y1 }) {
  const w = x1 - x0, h = y1 - y0; if (w < 20 || h < 20) return null;
  const f = Math.min(660 / w, 505 / h, 2), [c, ctx] = lienzo(700, 700);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(hoja, x0, y0, w, h, (700 - w * f) / 2, (700 - h * f) / 2, w * f, h * f);
  const blob = await jpeg(c, 0.88);
  return { blob, vista: URL.createObjectURL(blob) };
}

// → { productos, hoja: { n, url, ancho, alto } }. La hoja queda para marcar fotos a mano.
export async function leerPagina(pdf, n, avisar = () => {}) {
  const pagina = await pdf.getPage(n), base = pagina.getViewport({ scale: 1 });
  const vp = pagina.getViewport({ scale: Math.min(220 / 72, 3400 / Math.max(base.width, base.height)) }), [hoja, ctx] = lienzo(Math.round(vp.width), Math.round(vp.height));
  await pagina.render({ canvasContext: ctx, viewport: vp }).promise;
  const { items } = await pagina.getTextContent();
  const textos = tramos(items.filter((i) => i.str?.trim()).map((i) => {
    const [x, y] = vp.convertToViewportPoint(i.transform[4], i.transform[5]), h = Math.hypot(i.transform[2], i.transform[3]) * vp.scale;
    return { t: i.str, x0: x, x1: x + i.width * vp.scale, y0: y - h * 0.8, y1: y + h * 0.2 };
  }));
  let lista = productosDe(textos);
  if (!lista.length) { avisar("reconociendo el texto de la imagen"); lista = productosDe(await reconocer(hoja)); }
  const fotos = repartir(lista, await imagenes(pagina, vp), vp.width), recortes = new Map();
  for (const [c, f] of fotos) recortes.set(c, await recortar(hoja, f));
  const productos = lista.map(({ caja, grupo, ...p }, i) => ({ ...p, tipo: "producto", categoria: "", marca: "", hoja: n, grupo: grupo ? `${n}-${lista.findIndex((x) => x.grupo === grupo)}` : `${n}-${i}`, recorte: recortes.get(caja) || null }));
  const url = URL.createObjectURL(await jpeg(hoja, 0.85)); pagina.cleanup();
  return { productos, hoja: { n, url, ancho: hoja.width, alto: hoja.height } };
}
