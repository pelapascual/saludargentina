// Zonas del sitio: las que se eligen en los botones («Ciudad», «Luján», «Chacras») no se llaman igual que
// los departamentos cargados en las fichas («Capital», «Luján de Cuyo»). Acá se decide si un lugar es de una zona.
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

// x: ficha del directorio (zone, localidad, address) o farmacia (area)
export function enZona(x, zona) {
  const z = zonaCanonica(zona);
  if (z === "todas") return true;
  const suya = limpio(x.zone || x.area);
  if (z === "Mendoza Capital") return ["mendoza", "ciudad"].includes(suya) || suya.includes("capital");
  if (z === "Chacras de Coria") return `${suya} ${limpio(x.localidad)} ${limpio(x.address)}`.includes("chacras");
  if (z === "Luján de Cuyo") return suya.includes("lujan") || suya.includes("chacras");
  return suya.includes(limpio(z));
}
