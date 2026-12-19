// Provincia elegida por la persona (Mendoza por defecto). Todo el directorio filtra por esta.
// Por ahora solo se publica Mendoza. Para sumar otra provincia, agregarla acá.
export const PROVINCIAS = ["Mendoza"];
const KEY = "salud_argentina_provincia_v1";
export const getProvincia = () => "Mendoza";
export const setProvincia = (p) => { localStorage.setItem(KEY, p); window.dispatchEvent(new Event("salud:data")); };
// Lo cargado sin provincia (datos de ejemplo) cuenta como Mendoza
export const enProvincia = (x, p) => p === "Todas" || (x.provincia || "Mendoza") === p;
