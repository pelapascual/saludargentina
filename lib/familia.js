// Familia del paciente: los hijos que carga en su perfil (solo en este dispositivo).
// Cada hijo tiene un id fijo para colgarle remedios, vacunas y controles de peso y talla.
import { getPerfil, setDato } from "./perfil";

// Les da id a los hijos cargados antes (que solo tenían nombre y nacimiento)
export function getHijos() {
  const hijos = getPerfil().hijos || [];
  if (hijos.every((h) => h.id)) return hijos;
  const conId = hijos.map((h, i) => (h.id ? h : { ...h, id: `h${Date.now()}${i}` }));
  setDato("hijos", conId);
  return conId;
}
export const saveHijos = (lista) => setDato("hijos", lista);
export const actualizarHijo = (id, cambios) => { const l = getHijos().map((h) => (h.id === id ? { ...h, ...cambios } : h)); saveHijos(l); return l; };

// Edad en texto: «3 meses», «1 año y 2 meses», «7 años»
export function edadTexto(nac, hoy = new Date()) {
  if (!nac) return "";
  const n = new Date(nac + "T12:00");
  let meses = (hoy.getFullYear() - n.getFullYear()) * 12 + hoy.getMonth() - n.getMonth() - (hoy.getDate() < n.getDate() ? 1 : 0);
  if (meses < 0) return "";
  if (meses < 1) { const d = Math.floor((hoy - n) / 864e5); return `${d} ${d === 1 ? "día" : "días"}`; }
  if (meses < 24) return `${meses} ${meses === 1 ? "mes" : "meses"}`;
  const a = Math.floor(meses / 12), m = meses % 12;
  return a < 6 && m ? `${a} años y ${m} ${m === 1 ? "mes" : "meses"}` : `${a} años`;
}

// Último peso cargado de un hijo (de sus controles), en kg
export const ultimoPeso = (h) => [...(h?.medidas || [])].filter((x) => Number(x.kg) > 0).sort((a, b) => a.fecha.localeCompare(b.fecha)).pop() || null;
