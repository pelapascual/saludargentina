import { DEFAULT_SALUD_DATA } from "../data/seedData";

export const KEYS = {
  DATA: "sa_next_data_v1",
  BOOKINGS: "sa_next_bookings_v1",
  ORDERS: "sa_next_orders_v1",
  USERS: "sa_next_users_v1",
  SESSION: "sa_next_session_v1"
};

export function loadAppData() {
  if (typeof window === "undefined") return DEFAULT_SALUD_DATA;
  try {
    const raw = localStorage.getItem(KEYS.DATA);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_SALUD_DATA));
}

export function saveAppData(data) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.DATA, JSON.stringify(data));
}

export function resetAppData() {
  if (typeof window === "undefined") return DEFAULT_SALUD_DATA;
  localStorage.removeItem(KEYS.DATA);
  return loadAppData();
}

export function getList(key) {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch (e) {
    return [];
  }
}

export function appendList(key, item) {
  const list = getList(key);
  const next = [{ id: Date.now(), createdAt: new Date().toLocaleString("es-AR"), ...item }, ...list];
  localStorage.setItem(key, JSON.stringify(next));
  return next;
}

export function getSessionUser() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(KEYS.SESSION) || "null");
  } catch (e) {
    return null;
  }
}

export function setSessionUser(user) {
  if (typeof window === "undefined") return;
  if (user) localStorage.setItem(KEYS.SESSION, JSON.stringify(user));
  else localStorage.removeItem(KEYS.SESSION);
}
