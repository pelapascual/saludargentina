// Secciones donde puede aparecer un pop-up (según la dirección de la página)
export const SECCIONES_POPUP = [
  ["inicio", "Inicio", (p) => p === "/"],
  ["buscar", "Buscar", (p) => p.startsWith("/buscar")],
  ["mapa", "Mapa", (p) => p.startsWith("/mapa")],
  ["market", "Market", (p) => p.startsWith("/mercado")],
  ["profesionales", "Profesionales", (p) => p.startsWith("/profesionales")],
  ["fichas", "Fichas", (p) => p.startsWith("/ficha")],
  ["cuenta", "Cuenta y registro", (p) => p.startsWith("/registro")]
];
export const seccionDe = (path) => SECCIONES_POPUP.find(([, , f]) => f(path))?.[0] || "";
export const COLORES_POPUP = {
  noche: { bg: "#13213B", tx: "#FFFFFF", bt: "#3DDC97", btx: "#13213B" },
  celeste: { bg: "#1C8FC7", tx: "#FFFFFF", bt: "#13213B", btx: "#FFFFFF" },
  menta: { bg: "#E8F5EE", tx: "#13213B", bt: "#13213B", btx: "#FFFFFF" },
  durazno: { bg: "#FBF0E4", tx: "#3B2412", bt: "#C2571A", btx: "#FFFFFF" },
  lavanda: { bg: "#F1ECF8", tx: "#2A1F45", bt: "#6B4FB3", btx: "#FFFFFF" }
};
