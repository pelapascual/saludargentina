import { DEPARTAMENTOS } from "./departamentos";

// Las zonas que elige la gente («Ciudad», «Luján», «Chacras») no se llaman igual que los centros del mapa
// («Mendoza Capital», «Luján de Cuyo»). Para saber si una ficha es de una zona está enZona en busqueda.js.
const limpio = (t) => (t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

// Nombre del departamento o localidad que corresponde a lo que eligió la persona
export function zonaCanonica(z) {
  const t = limpio(z);
  if (!t || t === "todas") return "todas";
  if (["ciudad", "capital", "mendoza", "mendoza capital", "ciudad de mendoza"].includes(t)) return "Mendoza Capital";
  if (t.startsWith("chacras")) return "Chacras de Coria";
  if (t.startsWith("lujan")) return "Luján de Cuyo";
  return z;
}

// Localidad con un solo nombre: «Ciudad», «Mendoza» y «Mendoza Capital» son «Capital»; «Luján» es «Luján de Cuyo»
export function localidad(z) {
  if (!limpio(z)) return "";
  const c = zonaCanonica(z);
  if (c === "Mendoza Capital") return "Capital";
  return DEPARTAMENTOS.find((d) => limpio(d) === limpio(c)) || c.trim();
}
// Una ficha puede nombrar dos («Capital / Godoy Cruz»)
export const localidadesDe = (x) => (x?.zone || x?.area || "").split("/").map(localidad).filter(Boolean);
// Chacras de Coria queda en Luján de Cuyo
export const enLocalidad = (x, loc) => !loc || localidadesDe(x).some((l) => l === loc || (loc === "Luján de Cuyo" && l === "Chacras de Coria"));
export const listaLocalidades = (items) => [...new Set(items.flatMap(localidadesDe))].sort((a, b) => a.localeCompare(b));
