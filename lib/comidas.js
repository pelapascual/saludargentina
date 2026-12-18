// Tabla aproximada de calorías por porción común. Son estimaciones orientativas, no consejo médico.
// [palabras clave, nombre, kcal por porción, porción, "bien" = lo positivo de incluirlo]
export const ALIMENTOS = [
  [["omelette", "omelet", "tortilla de huevo"], "Omelette (2 huevos)", 200, "1 unidad", "proteína que te deja satisfecho"],
  [["huevo"], "Huevo", 75, "1 unidad", "proteína"],
  [["lechuga"], "Lechuga", 10, "1 taza", "fibra y agua"],
  [["tomate"], "Tomate", 20, "1 unidad", "vitamina C"],
  [["palta", "aguacate"], "Palta", 160, "1/2 unidad", "grasas buenas"],
  [["zanahoria"], "Zanahoria", 25, "1 unidad", "vitamina A"],
  [["ensalada"], "Ensalada verde", 30, "1 plato", "verduras y fibra"],
  [["hamburguesa"], "Hamburguesa con pan", 550, "1 unidad", ""],
  [["papas fritas", "papitas"], "Papas fritas", 365, "porción mediana", ""],
  [["pizza"], "Pizza", 285, "1 porción", ""],
  [["empanada"], "Empanada", 290, "1 unidad", ""],
  [["milanesa"], "Milanesa (horno)", 330, "1 unidad", "proteína"],
  [["asado", "carne"], "Carne asada", 300, "150 g", "proteína y hierro"],
  [["pollo"], "Pollo", 240, "150 g", "proteína magra"],
  [["pescado", "merluza"], "Pescado", 180, "150 g", "proteína y omega 3"],
  [["arroz"], "Arroz", 200, "1 taza cocida", "energía"],
  [["fideos", "pasta"], "Fideos", 300, "1 plato", "energía"],
  [["pan"], "Pan", 140, "2 rodajas", ""],
  [["factura", "medialuna"], "Medialuna", 230, "1 unidad", ""],
  [["manzana"], "Manzana", 80, "1 unidad", "fibra"],
  [["banana"], "Banana", 105, "1 unidad", "potasio"],
  [["naranja"], "Naranja", 60, "1 unidad", "vitamina C"],
  [["yogur"], "Yogur", 120, "1 pote", "calcio"],
  [["queso"], "Queso", 110, "30 g", "calcio"],
  [["gaseosa", "coca"], "Gaseosa común", 140, "1 vaso grande", ""],
  [["agua"], "Agua", 0, "1 vaso", "hidratación"],
  [["mate"], "Mate (sin azúcar)", 5, "1 termo", ""],
  [["cafe", "café"], "Café solo", 5, "1 taza", ""],
  [["alfajor"], "Alfajor", 250, "1 unidad", ""],
  [["helado"], "Helado", 270, "1 cucurucho", ""],
  [["avena"], "Avena", 150, "1/2 taza", "fibra"],
  [["lentejas", "legumbres", "garbanzos"], "Legumbres", 230, "1 taza", "fibra y proteína vegetal"]
];
const norm = (t) => (t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function estimar(texto) {
  const t = norm(texto);
  const usados = [];
  ALIMENTOS.forEach((a) => { if (a[0].some((k) => t.includes(norm(k))) && !usados.some((u) => u[1] === a[1])) usados.push(a); });
  // si dice "ensalada de lechuga, tomate..." no sumar "ensalada" además de sus ingredientes
  const sinDup = usados.filter((a) => !(a[1] === "Ensalada verde" && usados.some((u) => ["Lechuga", "Tomate", "Zanahoria"].includes(u[1]))))
    .filter((a) => !(a[1] === "Huevo" && usados.some((u) => u[1].startsWith("Omelette"))));
  return { items: sinDup, kcal: sinDup.reduce((s, a) => s + a[2], 0) };
}
// Comparación neutra con una opción rápida común
export const COMPARAR = { nombre: "hamburguesa con papas fritas", kcal: 915 };
