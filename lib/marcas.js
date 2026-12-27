import { norm } from "./busqueda";

// «comodin», «COMODÍN» y «Comodín » son la misma marca
export const claveMarca = (m) => norm(m).replace(/[^a-z0-9]+/g, " ").trim();
export const linkMarca = (m) => `/mercado/?marca=${encodeURIComponent(m)}`;

// Deja una sola forma de escribir cada marca (la más usada), para que el filtro junte todos sus productos
export function unificarMarcas(products = []) {
  const formas = new Map();
  products.forEach(({ marca }) => {
    const k = claveMarca(marca); if (!k) return;
    const m = formas.get(k) || new Map(), escrita = String(marca).trim();
    m.set(escrita, (m.get(escrita) || 0) + 1); formas.set(k, m);
  });
  const elegida = new Map([...formas].map(([k, m]) => [k, [...m].sort((a, b) => b[1] - a[1])[0][0]]));
  return products.map((p) => { const m = elegida.get(claveMarca(p.marca)); return m && m !== p.marca ? { ...p, marca: m } : p; });
}

// Para el superadmin: una fila por marca, con todas las formas en que está escrita y cuántos productos tiene
export function agruparMarcas({ guardadas = [], usadas = [] }) {
  const grupos = new Map();
  const sumar = (escrita, n, guardada) => {
    const k = claveMarca(escrita) || escrita, g = grupos.get(k) || { clave: k, nombre: escrita, n: 0, max: 0, formas: [] };
    if (!g.formas.includes(escrita)) g.formas.push(escrita);
    if (guardada) { g.guardada = true; g.nombre = escrita; } else if (!g.guardada && n > g.max) g.nombre = escrita;
    g.max = Math.max(g.max, n); g.n += n; grupos.set(k, g);
  };
  guardadas.forEach((m) => sumar(m, 0, true));
  usadas.forEach((m) => sumar(m.marca, m.n));
  return [...grupos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}
