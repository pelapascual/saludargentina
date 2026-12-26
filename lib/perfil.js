// Perfil personal del paciente. Todo opcional; cada dato se puede borrar.
// Hoy vive solo en este dispositivo. Con base de datos: cifrado y con consentimiento guardado por dato.
const KEY = "salud_argentina_perfil_v1";
export const getPerfil = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
export const savePerfil = (p) => { localStorage.setItem(KEY, JSON.stringify(p)); window.dispatchEvent(new Event("perfil:cambio")); };
export const setDato = (k, v) => { const p = getPerfil(); if (v === undefined) delete p[k]; else p[k] = v; savePerfil(p); return p; };
export const borrarTodo = () => { localStorage.removeItem(KEY); window.dispatchEvent(new Event("perfil:cambio")); };

// Preguntas que aparecen de a una, con el tiempo (una nueva cada pocos días de uso)
export const PREGUNTAS = [
  { k: "deporte", q: "¿Hacés algún deporte o actividad física?", tipo: "texto", ph: "Ej: caminar, fútbol, yoga" },
  { k: "hijos", q: "¿Tenés hijos? Así te avisamos de sus vacunas y controles.", tipo: "hijos" },
  { k: "estadoCivil", q: "¿Estado civil?", tipo: "opciones", ops: ["Soltero/a", "En pareja", "Casado/a", "Separado/a", "Viudo/a"] },
  { k: "nacimiento", q: "¿Cuándo naciste? Sirve para recordarte controles según tu edad.", tipo: "fecha" },
  { k: "altura", q: "¿Cuánto medís (cm)?", tipo: "numero" },
  { k: "fuma", q: "¿Fumás?", tipo: "opciones", ops: ["No", "A veces", "Sí", "Lo dejé"] }
];

// Lo anotado a mano más lo que trae el reloj (lib/reloj.js), sin contar dos veces el mismo día:
// si un día está en los dos lados, los pasos son los del reloj y los minutos, los del que tenga más.
export function actividadTotal(p) {
  const mano = p.actividad || [];
  const dias = p.reloj?.dias || {};
  const minMano = {};
  mano.forEach((a) => { minMano[a.fecha] = (minMano[a.fecha] || 0) + (Number(a.minutos) || 0); });
  return [
    ...mano.map((a) => (dias[a.fecha]?.pasos ? { ...a, pasos: "" } : a)),
    ...Object.entries(dias).filter(([, d]) => d.pasos || d.min).map(([fecha, d]) => ({ fecha, tipo: "Reloj", pasos: d.pasos || "", minutos: Math.max(0, (d.min || 0) - (minMano[fecha] || 0)) }))
  ];
}

// Índice simple, orientativo, NO es un diagnóstico. 0 a 100.
export function indiceSalud(p) {
  const act = actividadTotal(p);
  const semana = act.filter((a) => (Date.now() - new Date(a.fecha)) / 864e5 <= 7);
  const minutos = semana.reduce((s, a) => s + (Number(a.minutos) || 0), 0);
  const pasos = semana.filter((a) => a.pasos).map((a) => Number(a.pasos));
  const pasosProm = pasos.length ? pasos.reduce((a, b) => a + b, 0) / pasos.length : 0;
  const partes = [
    ["Actividad (meta 150 min/semana)", Math.min(1, minutos / 150), `${minutos} min esta semana`],
    ["Pasos (meta 8.000 por día)", Math.min(1, pasosProm / 8000), pasos.length ? `${Math.round(pasosProm).toLocaleString("es-AR")} promedio` : "sin datos"],
    ["Registro de peso al día", (p.peso || []).some((x) => (Date.now() - new Date(x.fecha)) / 864e5 <= 30) ? 1 : 0, (p.peso || []).length ? `último: ${p.peso[p.peso.length - 1].kg} kg` : "sin datos"],
    ["No fumar", p.fuma ? (p.fuma === "No" || p.fuma === "Lo dejé" ? 1 : p.fuma === "A veces" ? 0.4 : 0) : 0.5, p.fuma || "sin responder"]
  ];
  return { total: Math.round((partes.reduce((s, x) => s + x[1], 0) / partes.length) * 100), partes };
}
