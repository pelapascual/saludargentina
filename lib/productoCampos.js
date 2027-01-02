// Qué datos puede tener un producto. Hay campos que sirven para cualquier producto
// y otros que dependen del tipo (ortopedia, medicamento, equipo médico, óptica...).
// La ficha del producto muestra solo los que tienen dato; el comercio carga los que quiera.

export const CAMPOS_COMUNES = [
  ["marca", "Marca"],
  ["modelo", "Modelo"],
  ["presentacion", "Presentación"],
  ["condicion", "Condición"], // nuevo, usado o alquiler
  ["alquilerPeriodo", "Alquiler por"],
  ["unidades", "Unidades"],
  ["peso", "Peso"],
  ["medidas", "Medidas"],
  ["talle", "Talles"],
  ["color", "Color"],
  ["material", "Material"],
  ["garantia", "Garantía"],
  ["anmat", "Registro ANMAT"],
  ["codigo", "Código (SKU / EAN)"],
  ["incluye", "Qué incluye"],
  ["entrega", "Entrega"], // texto libre
  ["envio", "Envío a domicilio"],
  ["retiro", "Retiro en el local"],
  ["cubreObraSocial", "Lo cubre la obra social"],
  ["bajoReceta", "Venta bajo receta"],
];
const CAPITAL = { nuevo: "Nuevo", usado: "Usado", alquiler: "Alquiler" };

export const GRUPOS = {
  ortopedia: {
    nombre: "Ortopedia y movilidad",
    campos: [["medidas", "Medidas"], ["talle", "Talles"], ["peso", "Peso"], ["pesoMaximo", "Soporta hasta"], ["material", "Material"], ["color", "Color"], ["regulable", "Regulable"], ["lado", "Lado (izq./der.)"]],
  },
  medicamento: {
    nombre: "Medicamento",
    campos: [["principioActivo", "Principio activo (droga)"], ["concentracion", "Concentración"], ["forma", "Forma (comprimidos, jarabe...)"], ["cantidad", "Cantidad por envase"], ["laboratorio", "Laboratorio"], ["venta", "Condición de venta"], ["cobertura", "Cobertura de obras sociales"]],
  },
  equipo: {
    nombre: "Equipo médico",
    campos: [["uso", "Para qué sirve"], ["alimentacion", "Alimentación (pilas, red, batería)"], ["precision", "Precisión"], ["memoria", "Memoria / conectividad"], ["medidas", "Medidas"], ["peso", "Peso"]],
  },
  optica: {
    nombre: "Óptica",
    campos: [["tipoLente", "Tipo de lente"], ["graduacion", "Graduación"], ["armazon", "Armazón"], ["color", "Color"], ["medidas", "Medidas"]],
  },
  cuidado: {
    nombre: "Cuidado e higiene",
    campos: [["uso", "Para qué sirve"], ["medidas", "Medidas"], ["pesoMaximo", "Soporta hasta"], ["material", "Material"], ["cantidad", "Cantidad"]],
  },
};

// Elige el grupo según la categoría (o el campo grupo si el comercio lo cargó)
export function grupoDe(p) {
  if (p?.grupo && GRUPOS[p.grupo]) return p.grupo;
  const c = (p?.category || "").toLowerCase();
  if (/medicamento|farmac|remedio|venta libre/.test(c)) return "medicamento";
  if (/ortoped|movilidad|traumat/.test(c)) return "ortopedia";
  if (/[oó]ptic|lente|anteojo/.test(c)) return "optica";
  if (/cuidado|higiene|pañal|botiqu|ap[oó]sito|adultos mayores|mam[aá] y embarazo/.test(c)) return "cuidado";
  return "equipo";
}

// Lista de [etiqueta, valor] con todo lo que el producto tiene cargado
export function caracteristicas(p) {
  const g = GRUPOS[grupoDe(p)];
  const vistos = new Set();
  const out = [];
  for (const [k, l] of [...g.campos, ...CAMPOS_COMUNES]) {
    if (vistos.has(k)) continue; vistos.add(k);
    const v = p?.[k];
    if (v !== undefined && v !== null && v !== "") out.push([l, typeof v === "boolean" ? (v ? "Sí" : "No") : Array.isArray(v) ? v.join(", ") : k === "condicion" ? (CAPITAL[v] || String(v)) : String(v)]);
  }
  // Atributos libres que el comercio quiera sumar: { "Color de ruedas": "Negro" }
  Object.entries(p?.atributos || {}).forEach(([k, v]) => v !== "" && out.push([k, String(v)]));
  return out;
}

export const necesitaReceta = (p) => p?.bajoReceta === true || (/receta/i.test(p?.venta || "") && !/libre/i.test(p?.venta || ""));

// "servicio" | "hay" | "sin" | "web": si se compra en la tienda online del negocio y no cargaron stock, el dato está allá
export const estadoStock = (p) => (p?.tipo === "servicio" ? "servicio" : Number(p?.stock) > 0 ? "hay" : p?.link ? "web" : "sin");

// Quién vende el producto: un comercio (comercioId) o una farmacia (farmaciaId)
export function vendedorDe(p, data) {
  if (!p) return null;
  if (p.farmaciaId != null) { const f = (data.pharmacies || []).find((x) => x.id === p.farmaciaId); return f ? { ...f, zone: f.zone || f.area, href: `/ficha/f${f.id}` } : null; }
  const c = (data.entities || []).find((x) => x.id === p.comercioId);
  return c ? { ...c, href: `/ficha/e${c.id}` } : null;
}
