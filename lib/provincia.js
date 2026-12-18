// Provincia elegida por la persona (Mendoza por defecto). Todo el directorio filtra por esta.
export const PROVINCIAS = ["Buenos Aires", "CABA", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán"];
const KEY = "salud_argentina_provincia_v1";
export const getProvincia = () => (typeof window === "undefined" ? "Mendoza" : localStorage.getItem(KEY) || "Mendoza");
export const setProvincia = (p) => { localStorage.setItem(KEY, p); window.dispatchEvent(new Event("salud:data")); };
// Lo cargado sin provincia (datos de ejemplo) cuenta como Mendoza
export const enProvincia = (x, p) => p === "Todas" || (x.provincia || "Mendoza") === p;
