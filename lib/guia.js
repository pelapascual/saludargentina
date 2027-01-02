// Guía de bienvenida: sale sola una vez por dispositivo, al entrar al inicio. Se vuelve a abrir desde Ajustes o el pie del inicio.
const KEY = "sa_guia_vista_v1";
export const ABRIR_GUIA = "sa:abrir-guia";
const CERRADA = "sa:guia-cerrada";

export const abrirGuia = () => window.dispatchEvent(new Event(ABRIR_GUIA));

// Si el navegador no deja guardar, no sale sola: si no, saldría en cada visita
export function guiaPendiente() {
  try { return window.location.pathname === "/" && !localStorage.getItem(KEY); } catch { return false; }
}
export const marcarGuiaVista = () => { try { localStorage.setItem(KEY, "1"); } catch {} };
export const avisarGuiaCerrada = () => window.dispatchEvent(new Event(CERRADA));

// Corre fn ahora o, si falta mostrar la guía, cuando se cierre: así no se juntan dos carteles. Devuelve cómo cancelarlo.
export function trasGuia(fn) {
  if (!guiaPendiente()) { fn(); return () => {}; }
  window.addEventListener(CERRADA, fn, { once: true });
  return () => window.removeEventListener(CERRADA, fn);
}
