import { DEPARTAMENTOS } from "./departamentos";
import { enLocalidad, localidad, localidadesDe } from "./zonas";
import { km } from "./cerca";
import { linkWhatsapp, numeroWhatsapp } from "./contacto";
import { norm } from "./busqueda";
import { necesitaReceta } from "./productoCampos";

// Cómo vende cada negocio. Se carga en «Mi ficha» → «Cómo vendés» y se guarda en la ficha como
//   venta: { local, envio: "" | "zonas" | "pais", zonas: ["Godoy Cruz", ...], costo, tienda }
// Sin nada cargado vale lo de siempre: tiene local y solo envía lo que cada producto diga.
export const ventaDe = (v) => ({ local: v?.venta?.local !== false, envio: v?.venta?.envio || "", zonas: v?.venta?.zonas || [], costo: v?.venta?.costo || "", tienda: v?.venta?.tienda || "" });
export const soloOnline = (v) => v?.venta?.local === false;

// Links que carga la gente: solo http(s); «mitienda.com.ar» también vale
export function linkWeb(u) {
  const t = String(u || "").trim();
  if (!t) return null;
  try { const x = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`); return /^https?:$/.test(x.protocol) && x.hostname.includes(".") ? x.href : null; } catch { return null; }
}

// ¿Este producto se manda a domicilio? Los servicios no se envían.
export const conEnvio = (p, v) => p?.tipo !== "servicio" && (p?.envio === true || !!ventaDe(v).envio);
// ¿Llega a esa localidad? Si el negocio no dijo a qué zonas, no se descarta: la zona se consulta.
export function llegaA(p, v, loc) {
  if (!conEnvio(p, v)) return false;
  const { envio, zonas } = ventaDe(v);
  return !loc || envio !== "zonas" || !zonas.length || zonas.some((z) => z === loc || (z === "Luján de Cuyo" && loc === "Chacras de Coria"));
}
// Se consigue en esa localidad: hay un local ahí o lo mandan
export const seConsigueEn = (p, v, loc) => !loc || (!soloOnline(v) && enLocalidad(v, loc)) || llegaA(p, v, loc);

// «Envío a todo el país», «Envío a Godoy Cruz y Maipú»
export function textoEnvio(t, p, v) {
  if (!conEnvio(p, v)) return "";
  const { envio, zonas } = ventaDe(v);
  if (envio === "pais") return t("Envío a todo el país");
  if (envio === "zonas" && zonas.length >= DEPARTAMENTOS.length) return t("Envío a toda Mendoza");
  if (envio === "zonas" && zonas.length) return t("Envío a {z}", { z: zonas.length > 3 ? `${zonas.slice(0, 2).join(", ")} ${t("y {n} zonas más", { n: zonas.length - 2 })}` : zonas.join(", ") });
  return t("Envío a domicilio");
}

// Dónde comprarlo por internet: la página del producto o, si no hay, la tienda del negocio
// Lo que lleva receta no se ofrece para comprar online: se consulta con la farmacia.
export const linkCompra = (p, v) => (necesitaReceta(p) ? null : linkWeb(p?.link) || linkWeb(ventaDe(v).tienda));
// Números que el negocio cargó para una marca o un rubro: waReglas [{ por: "marca" | "rubro", valor, numero }]. Primero las marcas y después los rubros, con la subcategoría antes que la general.
export function reglasWhatsapp(p, v) {
  const marca = norm(p.marca).trim(), rubro = norm(p.category).trim(), r = Array.isArray(v?.waReglas) ? v.waReglas : [];
  const valor = (x) => norm(x.valor).trim();
  return [
    ...r.filter((x) => x.por === "marca" && marca && valor(x) === marca),
    ...r.filter((x) => x.por === "rubro" && valor(x) && (rubro === valor(x) || rubro.startsWith(`${valor(x)} / `))).sort((a, b) => b.valor.length - a.valor.length)
  ].map((x) => x.numero);
}
// WhatsApp del vendedor con el producto ya escrito. El de un profesional sale solo si aceptó mostrarlo; el de un negocio, salvo que haya apagado el botón en toda la ficha o en ese producto (sinWhatsapp).
export function whatsappProducto(p, v) {
  if (p.sinWhatsapp === true) return null;
  const texto = `Hola, vi «${p.name}» en Salud Argentina. ¿Lo tienen disponible?`;
  // Gana lo más específico: el número del producto, el de su marca, el de su rubro y, si no hay, el del negocio
  const propios = v?.type === "profesional" || v?.waOculto === true ? [] : [p.whatsapp, ...reglasWhatsapp(p, v)];
  return [...propios, numeroWhatsapp(v)].map((n) => linkWhatsapp(n, texto)).find(Boolean) || null;
}

// Localidad donde está la persona: la de la ficha con ubicación más cercana (hasta 15 km)
export function localidadCercana(yo, data) {
  if (!yo) return "";
  let mejor = null;
  for (const x of [...(data.entities || []), ...(data.pharmacies || [])]) {
    const loc = localidadesDe(x)[0], d = loc && DEPARTAMENTOS.includes(loc) ? km(yo, x) : null;
    if (d != null && d <= 15 && (!mejor || d < mejor.d)) mejor = { loc, d };
  }
  return mejor?.loc || "";
}

// «Más cerca» en productos: una tienda online no tiene distancia, así que va en su propio grupo y no al final como si faltara un dato.
//   cerca: hay un local para ir · envio: lo mandan a la zona de la persona · resto: ni una cosa ni la otra
export function porCercania(lista, yo, loc, lugarDe) {
  const g = { cerca: [], envio: [], resto: [] };
  for (const p of lista) {
    const v = lugarDe(p), d = km(yo, v), llega = !!v && llegaA(p, v, loc);
    // Un local a más de 30 km que lo manda conviene pedirlo
    (d != null && (d <= 30 || !llega) ? g.cerca : llega ? g.envio : g.resto).push(p);
  }
  return g;
}

export const entregaOk = (p, v, entrega) => !entrega || (entrega === "envio" ? conEnvio(p, v) : !!v && !soloOnline(v));
// Localidades para elegir en un listado de productos: donde hay locales y a donde envían
export const localidadesVenta = (vendedores) => [...new Set(vendedores.flatMap((v) => { const { envio, zonas } = ventaDe(v); return [...localidadesDe(v), ...(envio === "pais" ? DEPARTAMENTOS : envio === "zonas" ? zonas : [])]; }))].sort((a, b) => a.localeCompare(b));
// Lo escrito en el buscador: «con envío» pone primero lo que mandan; «en Godoy Cruz» deja lo que se consigue ahí (si no hay nada, queda todo)
export function segunLoEscrito(lista, b, lugarDe) {
  const loc = b.hayZona ? localidad(b.zona) : "";
  const ahi = loc ? lista.filter((p) => seConsigueEn(p, lugarDe(p), loc)) : lista;
  const r = ahi.length ? ahi : lista;
  return b.envio ? [...r].sort((x, y) => conEnvio(y, lugarDe(y)) - conEnvio(x, lugarDe(x))) : r;
}

// El mismo producto en otros negocios: mismo código o, si a alguno le falta, mismo nombre, marca y presentación
const limpio = (x) => norm(x).replace(/[^a-z0-9]+/g, " ").trim();
export function mismoProducto(a, b) {
  if ((a.tipo === "servicio") !== (b.tipo === "servicio")) return false;
  if (a.codigo && b.codigo && limpio(a.codigo) === limpio(b.codigo)) return true;
  const igual = (k) => !a[k] || !b[k] || limpio(a[k]) === limpio(b[k]);
  return limpio(a.name) === limpio(b.name) && ["marca", "modelo", "presentacion", "condicion"].every(igual);
}
