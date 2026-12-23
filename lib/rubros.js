import { capaDe, CAPAS } from "../components/InteractiveMapSection";

const capaLabel = (k) => (CAPAS.find((c) => c[0] === k) || [])[1];
// Rubros cargados con otro nombre que el del tipo de lugar
const IGUALES = { "Vacunación": "Vacunatorios", "Centro médico": "Centros médicos", "Clínica o sanatorio": "Clínicas" };

// Rubros de una ficha. En la base pueden venir varios juntos («Odontología;Pediatría», «Odontología / Ortodoncia»);
// si no tiene ninguno cargado, vale el tipo de lugar (Hospitales, Salitas / CAPS, Centros médicos).
export function rubrosDe(e) {
  const propios = (e.category || "").split(/;|·/).map((x) => x.split(" / ")[0].trim()).filter(Boolean).map((x) => IGUALES[x] || x);
  const capa = capaDe(e);
  if (!["profesional", "comercio", "centro"].includes(capa) || !propios.length) propios.push(capaLabel(capa));
  return [...new Set(propios)];
}
