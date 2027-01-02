// Textos y formatos de la pantalla Estadísticas del superadmin
export const num = (n) => Number(n || 0).toLocaleString("es-AR");
export const pct = (n, total) => (total ? `${Math.round((n / total) * 100)}%` : "0%");
// 45 → «45 s»; 135 → «2 min 15 s»
export function duracion(s) {
  s = Math.round(s || 0);
  if (s < 60) return `${s} s`;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min${r ? ` ${r} s` : ""}`;
}

export const hoyAR = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
export const restarDias = (dia, n) => { const d = new Date(`${dia}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
export const PERIODOS = [["hoy", "Hoy", 0], ["7", "7 días", 6], ["30", "30 días", 29], ["90", "90 días", 89], ["365", "12 meses", 364]];

const f = (t, o) => new Date(t).toLocaleDateString("es-AR", { timeZone: "UTC", ...o });
// Una fila de la serie con sus dos nombres: el corto del eje y el largo del detalle
export function etiquetaSerie(k, por) {
  if (por === "hora") return { x: `${Number(k)} h`, largo: `de ${Number(k)} a ${Number(k) + 1} h` };
  if (por === "mes") return { x: f(`${k}-15T12:00:00Z`, { month: "short" }), largo: f(`${k}-15T12:00:00Z`, { month: "long", year: "numeric" }) };
  return { x: f(`${k}T12:00:00Z`, { day: "numeric", month: "numeric" }), largo: f(`${k}T12:00:00Z`, { weekday: "long", day: "numeric", month: "long" }) };
}
export const fechaLarga = (dia) => f(`${dia}T12:00:00Z`, { day: "numeric", month: "long", year: "numeric" });

const SECCIONES = {
  "/": "Inicio", "/buscar/": "Buscar", "/mapa/": "Mapa", "/mercado/": "Market", "/profesionales/": "Profesionales", "/registro/": "Crear cuenta o ingresar", "/sumate/": "Sumate (profesionales)", "/guia/": "Guía de salud",
  "/mercado/producto/": "Un producto", "/privacidad/": "Política de privacidad", "/terminos/": "Términos y condiciones", "/panel/paciente/": "Cuenta de paciente", "/panel/profesional/": "Panel de profesional", "/panel/institucion/": "Panel de institución",
  "/panel/comercio/": "Panel de comercio", "/panel/mi-ficha/": "Editor de ficha", "/panel/cargar/": "Sumar producto o servicio", "/panel/sucursales/": "Panel de sucursales", "/panel/alertas/": "Alertas"
};
const palabra = (t) => { t = t.replace(/-/g, " "); return t.charAt(0).toUpperCase() + t.slice(1); };
export function nombreRuta(ruta, nombres = {}) {
  if (nombres[ruta]) return nombres[ruta];
  if (SECCIONES[ruta]) return SECCIONES[ruta];
  if (ruta.startsWith("/guia/")) return `Guía: ${ruta.split("/").slice(2, -1).map(palabra).join(" · ")}`;
  if (ruta.startsWith("/ficha/")) return "Ficha de ejemplo o borrada";
  if (ruta.startsWith("/mercado/producto/")) return "Producto de ejemplo o borrado";
  return ruta;
}

let paises = null;
export function nombrePais(c) {
  if (!c) return "No se sabe";
  try { paises = paises || new Intl.DisplayNames(["es"], { type: "region" }); return paises.of(c); } catch { return c; }
}
export const nombreOrigen = (o) => o || "Directo";
export const DISPOSITIVOS = { celular: "Celular", computadora: "Computadora", tablet: "Tablet" };
export const ACCIONES = { whatsapp: "WhatsApp", llamar: "Llamar", mapa: "Cómo llegar", mail: "Mail", sitio: "Otro sitio web" };
export const DIAS_SEMANA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
