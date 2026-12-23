// Agrupa los pines que quedarían encimados en la pantalla (el mapa tiene miles de lugares).
// Devuelve [{ lat, lng, puntos }]: con un solo punto es un pin; con más, un círculo con la cantidad.
const CELDA = 64; // px
export const ZOOM_SIN_GRUPOS = 18;

export function agruparPines(map, puntos, seleccionado) {
  const zoom = map.getZoom();
  const area = map.getBounds().pad(0.2);
  const visibles = puntos.filter((p) => area.contains([p.lat, p.lng]));
  const sueltos = zoom >= ZOOM_SIN_GRUPOS;
  const lado = sueltos ? 24 : CELDA;
  const celdas = new Map();
  const grupos = [];
  visibles.forEach((p) => {
    // El elegido siempre se ve como pin, aunque tenga otros al lado
    if (!sueltos && p === seleccionado) { grupos.push({ lat: p.lat, lng: p.lng, puntos: [p] }); return; }
    const { x, y } = map.project([p.lat, p.lng], zoom);
    const k = `${Math.floor(x / lado)}:${Math.floor(y / lado)}`;
    if (!celdas.has(k)) celdas.set(k, []);
    celdas.get(k).push({ p, x, y });
  });
  celdas.forEach((c) => {
    if (c.length === 1) { grupos.push({ lat: c[0].p.lat, lng: c[0].p.lng, puntos: [c[0].p] }); return; }
    if (sueltos) {
      // Varios en el mismo edificio: con el máximo zoom se abren en espiral para poder tocar cada uno
      c.forEach(({ p, x, y }, i) => {
        const r = 28 * Math.sqrt(i), a = i * 2.4;
        const ll = map.unproject([x + r * Math.cos(a), y + r * Math.sin(a)], zoom);
        grupos.push({ lat: ll.lat, lng: ll.lng, puntos: [p] });
      });
      return;
    }
    const n = c.length;
    grupos.push({ lat: c.reduce((s, { p }) => s + p.lat, 0) / n, lng: c.reduce((s, { p }) => s + p.lng, 0) / n, puntos: c.map(({ p }) => p) });
  });
  return grupos;
}
