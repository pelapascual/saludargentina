// Cliente de la API (/api). Si la base no está configurada, todo sigue andando con los datos locales.
import { saveAppData, loadAppData, setSessionUser } from "./store";

const BASE = "/api/";
const TK = "salud_argentina_token_v1";
const ATK = "salud_argentina_admin_token_v1";

export async function api(ruta, { method = "GET", body, admin = false } = {}) {
  const t = typeof window !== "undefined" && (admin ? localStorage.getItem(ATK) : localStorage.getItem(TK));
  // "mi/ficha&id=5": la ruta va sola en r y el resto son parámetros de la URL (como ?id=5)
  const [nombre, ...extra] = ruta.split("&");
  const url = `${BASE}?r=${encodeURIComponent(nombre)}${extra.length ? "&" + extra.join("&") : ""}`;
  const res = await fetch(url, {
    method, headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}`, "X-Sa-Token": t } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  let data = {};
  try { data = await res.json(); } catch { throw new Error("La API no respondió (¿falta subir la base?)"); }
  if (!res.ok || data.ok === false) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

export const setToken = (t) => (t ? localStorage.setItem(TK, t) : localStorage.removeItem(TK));
export const setAdminToken = (t) => (t ? localStorage.setItem(ATK, t) : localStorage.removeItem(ATK));
export const hasAdminToken = () => typeof window !== "undefined" && !!localStorage.getItem(ATK);

// Trae el directorio de la base y lo guarda localmente; avisa a las páginas abiertas.
let syncing = null;
// forzar: volver a pedirlo después de crear una ficha, para que ya se pueda elegir sin recargar la página.
export function syncDirectorio(forzar = false) {
  if (syncing && !forzar) return syncing;
  syncing = api("directorio").then((d) => {
    if (!d.entities || !d.entities.length) return false;
    const cur = loadAppData();
    if (d.demo === false) localStorage.setItem("salud_argentina_sin_demo_v1", "1");
    else if (d.demo === true) localStorage.removeItem("salud_argentina_sin_demo_v1");
    saveAppData({ ...cur, config: { ...cur.config, fuente: "db", demoEnBase: !!d.demoEnBase }, entities: d.entities, pharmacies: d.pharmacies, products: d.products.length ? d.products : cur.products, especialidades: d.especialidades });
    window.dispatchEvent(new Event("salud:data"));
    return true;
  }).catch(() => false);
  return syncing;
}

// Pide el ingreso de superadmin en pantalla (lo muestra AdminAvisoIngreso, montado en el panel).
export function pedirIngreso() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("sa:pedir-ingreso"));
  return "Ingresá con la contraseña de superadmin para ver esta sección.";
}

export const logueado = () => typeof window !== "undefined" && !!localStorage.getItem(TK);
// Cierra la sesión en el servidor y en este dispositivo. Los datos guardados solo en el celular (remedios, perfil) quedan.
export async function salir() {
  try { await api("salir", { method: "POST" }); } catch {}
  setToken(null); setSessionUser(null);
  window.location.href = "/";
}

// Sube la foto de un producto a la ficha de un negocio (superadmin) y devuelve su dirección completa.
export async function subirFotoProducto(ficha, blob) {
  const fd = new FormData(); fd.append("id", ficha); fd.append("foto", blob, "foto.jpg");
  const t = localStorage.getItem(ATK);
  const r = await (await fetch(`${BASE}?r=mi%2Fproducto-foto`, { method: "POST", headers: { Authorization: `Bearer ${t}`, "X-Sa-Token": t }, body: fd })).json();
  if (!r.ok) throw new Error(r.error || "No se pudo subir la foto");
  return window.location.origin + r.url;
}
