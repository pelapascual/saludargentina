// Carga Leaflet una sola vez (desde unpkg) y devuelve window.L
let loading = null;
export function loadLeaflet() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.L) return Promise.resolve(window.L);
  if (!loading) {
    loading = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = () => resolve(window.L);
      document.body.appendChild(script);
    });
  }
  return loading;
}

// Mapa de OpenStreetMap: gratis y sin API key (pide citar la fuente, que va en la atribución).
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTR = "&copy; OpenStreetMap";
