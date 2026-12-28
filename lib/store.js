import { DEFAULT_SALUD_DATA } from "../data/seedData";

export const KEYS = {
  DATA: "salud_argentina_data_v2",
  USER: "salud_argentina_user_v2",
  BOOKINGS: "salud_argentina_bookings_v2",
  ORDERS: "salud_argentina_orders_v2",
  REGISTRATIONS: "salud_argentina_registrations_v2",
  PREFS: "salud_argentina_prefs_v2"
};

export function loadAppData() {
  if (typeof window === "undefined") return DEFAULT_SALUD_DATA;
  try {
    const raw = localStorage.getItem(KEYS.DATA);
    if (!raw) return DEFAULT_SALUD_DATA;
    const parsed = JSON.parse(raw);
    // Copias viejas de este navegador: lo que no vino de la base, o vino marcado como demo, eran datos de ejemplo
    const deLaBase = parsed.config && parsed.config.fuente === "db";
    const reales = (l) => (deLaBase && Array.isArray(l) ? l.filter((x) => !x.demo) : []);
    return {
      config: { ...DEFAULT_SALUD_DATA.config, ...(parsed.config || {}) },
      entities: reales(parsed.entities),
      pharmacies: reales(parsed.pharmacies),
      products: reales(parsed.products),
      especialidades: Array.isArray(parsed.especialidades) ? parsed.especialidades : []
    };
  } catch {
    return DEFAULT_SALUD_DATA;
  }
}

export function saveAppData(nextData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.DATA, JSON.stringify(nextData));
}

export function getSessionUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSessionUser(user) {
  if (typeof window === "undefined") return;
  if (!user) localStorage.removeItem(KEYS.USER);
  else localStorage.setItem(KEYS.USER, JSON.stringify(user));
}

export function appendList(key, item) {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    const next = [{ id: Date.now().toString(), createdAt: new Date().toISOString(), ...item }, ...list];
    localStorage.setItem(key, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function readList(key) {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
