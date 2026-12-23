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
