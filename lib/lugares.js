// Fichas propuestas a partir de un link o un nombre: qué tipo de lugar es, sus horarios y si ya está cargado.
import { DEPARTAMENTOS } from "./departamentos";
import { DIAS } from "./horarios";
import { kmEntre } from "./provincia";
import { localidad } from "./zonas";

// Qué se puede crear desde cada lista del superadmin: [tipo en la base, subtipo, etiqueta]
export const NUEVAS = {
  profesionales: [["profesional", "", "Profesional"]],
  instituciones: [["centro", "hospital", "Hospital"], ["centro", "clinica", "Clínica o sanatorio"], ["centro", "centro", "Centro médico"], ["centro", "salita", "Salita / CAPS"], ["centro", "vacunatorio", "Vacunatorio"], ["centro", "geriatrico", "Geriátrico / residencia"], ["centro", "maternidad", "Maternidad"], ["centro", "laboratorio", "Laboratorio"], ["centro", "consultorio", "Consultorio"], ["centro", "guardia", "Guardia"]],
  comercios: [["comerciante", "farmacia", "Farmacia"], ["comerciante", "optica", "Óptica"], ["comerciante", "ortopedia", "Ortopedia"], ["comerciante", "insumos", "Insumos médicos"], ["servicio", "shopping", "Centro comercial"], ["servicio", "", "Otro comercio o servicio"]],
};
export const TIPOS_LUGAR = [...NUEVAS.comercios, ...NUEVAS.instituciones, ...NUEVAS.profesionales];
export const claveTipo = (t) => `${t[0]}:${t[1]}`;

const norm = (t) => (t || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

// El nombre manda; si no dice nada, lo que informa la página o el mapa
const POR_NOMBRE = [
  [/\bfarmacias?\b|\bfarmacity\b/, "comerciante:farmacia"], [/\bopticas?\b/, "comerciante:optica"], [/\bortopedias?\b/, "comerciante:ortopedia"], [/\binsumos\b/, "comerciante:insumos"],
  [/\b(shopping|centro comercial|galeria)\b/, "servicio:shopping"],
  [/\bvacunatorio\b/, "centro:vacunatorio"], [/\b(geriatrico|residencia|hogar de ancianos)\b/, "centro:geriatrico"], [/\bmaternidad\b/, "centro:maternidad"],
  [/\bhospital\b/, "centro:hospital"], [/\b(clinica|sanatorio)\b/, "centro:clinica"], [/\blaboratorio\b/, "centro:laboratorio"],
  [/\b(caps|salita|centro de salud|posta sanitaria)\b/, "centro:salita"], [/\bconsultorios?\b/, "centro:consultorio"], [/\bcentro\b/, "centro:centro"], [/^(dr|dra|lic)\b/, "profesional:"],
];
const POR_CLASE = [
  [/pharmacy/i, "comerciante:farmacia"], [/optician/i, "comerciante:optica"], [/medical_supply/i, "comerciante:insumos"], [/hospital/i, "centro:hospital"],
  [/laboratory/i, "centro:laboratorio"], [/nursing_home|social_facility/i, "centro:geriatrico"], [/amenity\/doctors|dentist|physician/i, "centro:consultorio"], [/clinic/i, "centro:clinica"], [/^healthcare\//i, "centro:centro"],
];
export function sugerirTipo(nombre, clase) {
  const n = norm(nombre);
  return (POR_NOMBRE.find(([r]) => r.test(n)) || POR_CLASE.find(([r]) => r.test(clase || "")) || [])[1] || "servicio:";
}

// «Mo-Fr 09:00-13:00,16:00-20:00; Sa 09:00-13:00» o «24/7» a los horarios de la ficha.
// Si hay algo que no se entiende devuelve {}: mejor sin horarios que con horarios mal.
const DIA_OSM = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
export function leerHorario(texto) {
  const t = (texto || "").trim(); if (!t) return {};
  if (t === "24/7") return Object.fromEntries(DIAS.map((d) => [d, [["00:00", "23:59"]]]));
  const h = {}, tocados = new Set();
  for (const regla of t.split(";").map((x) => x.trim()).filter(Boolean)) {
    if (/^PH\b/.test(regla)) continue; // feriados: la ficha no los maneja
    const m = regla.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?,?\s*)+)?(off|closed|\d{1,2}:\d{2}.*)$/);
    if (!m) return {};
    const dias = new Set();
    for (const p of (m[1] || "Mo-Su").split(",").map((x) => x.trim()).filter((x) => x && x !== "PH")) {
      const [a, b] = p.split("-").map((x) => DIA_OSM.indexOf(x)); const fin = b === undefined ? a : b;
      for (let i = a; ; i = (i + 1) % 7) { dias.add(i); if (i === fin) break; }
    }
    const fr = [];
    if (!/^(off|closed)$/.test(m[2])) for (const x of m[2].split(",").map((y) => y.trim())) {
      const f = x.match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/); if (!f) return {};
      const a = `${f[1].padStart(2, "0")}:${f[2]}`, b = f[3] === "24" ? "23:59" : `${f[3].padStart(2, "0")}:${f[4]}`;
      if (b <= a) return {}; // cierra después de medianoche
      fr.push([a, b]);
    }
    for (const i of dias) {
      const d = DIAS[i];
      // schema.org manda una regla por franja; repetir el día suma la de la tarde
      if (!fr.length) delete h[d]; else h[d] = tocados.has(d) ? [...(h[d] || []), ...fr] : fr;
      tocados.add(d);
    }
  }
  // La ficha guarda hasta 3 franjas por día, sin repetir ni superponer
  for (const d of Object.keys(h)) {
    const f = [...new Map(h[d].map((x) => [x.join(), x])).values()].sort((x, y) => x[0].localeCompare(y[0]));
    if (f.length > 3 || f.some((x, i) => i && x[0] < f[i - 1][1])) return {};
    h[d] = f;
  }
  return h;
}

// Departamento de Mendoza que figura en la dirección, con el nombre que usa la guía
export function departamentoDe(partes = []) {
  const p = partes.map((x) => norm(x).replace(/^(departamento|distrito|ciudad de|ciudad)\s+/, "").replace(/^ciudad de\s+/, ""));
  const dep = partes.map(norm).filter((x) => x.startsWith("departamento ")).map((x) => x.replace("departamento ", ""));
  return DEPARTAMENTOS.find((d) => dep.includes(norm(d))) || DEPARTAMENTOS.find((d) => p.includes(norm(d))) || (p.includes("mendoza") && partes.some((x) => /ciudad de mendoza/i.test(x)) ? "Capital" : "");
}

// Suma a los datos lo que tenga una opción del mapa, sin pisar lo que ya había
export function sumarOpcion(datos, o) {
  const d = { ...datos };
  const poner = (k, v) => { if (v && !d[k]) d[k] = v; };
  poner("name", o.nombre); poner("address", o.direccion); poner("zone", departamentoDe(o.partes)); poner("phone", o.telefono);
  poner("web", o.web); poner("email", o.email); poner("instagram", o.instagram);
  if (!Object.keys(d.horarios || {}).length) d.horarios = leerHorario(o.horario);
  if (!d.lat) { d.lat = o.lat; d.lng = o.lng; }
  return d;
}

// Respuesta de admin/lugar-traer a los campos de la ficha. Con una sola opción se completa sola; con varias, se elige.
export function armarPropuesta(r) {
  const x = r.datos || {}, o = r.opciones || [];
  let datos = { name: x.nombre || "", phone: x.telefono || "", address: x.direccion || "", zone: x.localidad ? localidad(x.localidad) : "", web: x.web || "", email: x.email || "", instagram: x.instagram || "",
    facebook: x.facebook || "", whatsapp: x.whatsapp || "", maps: x.maps || "", bio: x.descripcion || "", horarios: leerHorario(x.horario), lat: Number(x.lat) || null, lng: Number(x.lng) || null };
  if (o.length === 1 && o[0].aprox) datos.puntoAprox = true;
  if (o.length === 1) {
    if (r.origen === "nombre" && o[0].nombre) datos.name = ""; // el nombre completo en vez de lo que se escribió para buscar
    datos = sumarOpcion(datos, o[0]);
  }
  return { datos, opciones: o.length > 1 ? o : [], tipo: sugerirTipo(datos.name, o.length === 1 ? o[0].clase : x.rubro) };
}

// Fichas que pueden ser el mismo lugar
const GENERICAS = new Set("farmacia farmacias optica ortopedia clinica sanatorio hospital centro medico medica salud consultorio consultorios laboratorio dr dra lic de del la las el los y sa srl sas mendoza san santa".split(" "));
const palabras = (t) => norm(t).split(" ").filter((x) => x.length > 2 && !GENERICAS.has(x));
const tel = (t) => { const n = (t || "").replace(/\D/g, ""); return n.length >= 7 ? n.slice(-7) : ""; };
const puerta = (t) => { const p = norm(t).split(" ").filter((x) => !["av", "avenida", "calle", "general", "gral", "de"].includes(x)); const i = p.findIndex((x, j) => j > 0 && /^\d+$/.test(x)); return i > 0 ? `${p[i - 1]} ${p[i]}` : ""; };
export function parecidas(d, fichas) {
  const n = norm(d.name), ps = palabras(d.name), t = tel(d.phone), pu = puerta(d.address), z = localidad(d.zone);
  return (fichas || []).map((e) => {
    const comparte = ps.length ? palabras(e.name).some((x) => ps.includes(x)) : norm(e.name) === n;
    const m = d.lat && e.lat && !e.ubicacionAprox ? kmEntre(d, e) * 1000 : null;
    const mismaPuerta = !!pu && puerta(e.address) === pu && (!z || !e.zone || localidad(e.zone) === z);
    const otraPuerta = !!pu && !!puerta(e.address) && !mismaPuerta;
    let puntos = 0;
    if (t && tel(e.phone) === t && comparte) puntos += 3;
    if (mismaPuerta && comparte) puntos += 3;
    if (m !== null && m < 120 && comparte) puntos += 3;
    if (comparte && !e.address && !e.lat && (!z || !e.zone || localidad(e.zone) === z)) puntos += 2; // recién creada, todavía sin ubicar
    if (n && norm(e.name) === n) puntos += otraPuerta || (m !== null && m > 300) ? 0 : 2; // mismo nombre en otra calle: es otra sucursal
    return [puntos, e];
  }).filter(([p]) => p >= 2).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, e]) => e);
}

// Lo importante que no se pudo traer, para decirlo en vez de dejarlo vacío sin explicación
export const faltantes = (d) => [["dirección", d.address], ["teléfono", d.phone || d.whatsapp], ["horarios", Object.keys(d.horarios || {}).length], ["punto en el mapa", d.lat]].filter(([, v]) => !v).map(([t]) => t);

// Pasa los datos traídos al editor de una ficha que ya existe
const PASE = "salud_completar_ficha_v1";
export const guardarPase = (id, datos) => sessionStorage.setItem(PASE, JSON.stringify({ id: Number(id), datos }));
export function tomarPase(id) {
  try { const p = JSON.parse(sessionStorage.getItem(PASE)); if (!p || p.id !== Number(id)) return null; sessionStorage.removeItem(PASE); return p.datos; } catch { return null; }
}

// Completa solo los campos vacíos de una ficha. Devuelve la ficha nueva y los nombres de lo que se completó.
const CAMPOS = { name: "nombre", phone: "teléfono", address: "dirección", zone: "zona", web: "web", email: "mail", instagram: "Instagram", facebook: "Facebook", whatsapp: "WhatsApp", bio: "descripción" };
export function completarFicha(f, datos) {
  const n = { ...f }, puestos = [];
  Object.entries(CAMPOS).forEach(([k, t]) => { if (datos[k] && !n[k]) { n[k] = datos[k]; puestos.push(t); } });
  if (Object.keys(datos.horarios || {}).length && !Object.keys(n.horarios || {}).length) { n.horarios = datos.horarios; puestos.push("horarios"); }
  if (datos.dentro && !n.dentro) { n.dentro = datos.dentro; puestos.push("dentro de qué lugar está"); }
  if (datos.lat && !n.lat) { n.lat = datos.lat; n.lng = datos.lng; puestos.push("punto en el mapa"); }
  return { ficha: n, puestos };
}
