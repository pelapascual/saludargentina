// Provincia elegida por la persona (Mendoza por defecto). Todo el directorio filtra por esta.
// Por ahora solo se publica Mendoza. Para sumar otra provincia, agregarla acá.
export const PROVINCIAS = ["Mendoza"];
const KEY = "salud_argentina_provincia_v1";
export const getProvincia = () => "Mendoza";
export const setProvincia = (p) => { localStorage.setItem(KEY, p); window.dispatchEvent(new Event("salud:data")); };
// Lo cargado sin provincia (datos de ejemplo) cuenta como Mendoza
// Una tienda solo online que manda a todo el país sirve en cualquier provincia
export const enProvincia = (x, p) => p === "Todas" || (x.provincia || "Mendoza") === p || (x.venta?.local === false && x.venta?.envio === "pais");

// Departamento (zona) donde está la persona. Vacío = todo la provincia. Se detecta al entrar y se puede cambiar a mano.
const KEY_DEP = "salud_argentina_departamento_v1";
export const getDepartamento = () => { try { return localStorage.getItem(KEY_DEP) || ""; } catch { return ""; } };
export const setDepartamento = (d) => { try { localStorage.setItem(KEY_DEP, d || ""); } catch {} window.dispatchEvent(new Event("salud:data")); };
// Distancia en km entre dos puntos (para encontrar el departamento más cercano)
export const kmEntre = (a, b) => {
  const R = 6371, rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
