// Avisos push de remedios con la app cerrada (Web Push).
// Al servidor van solo la dirección de aviso de este navegador y los horarios (hora, días, hasta cuándo).
// Nunca el nombre del remedio ni la dosis: el aviso que llega dice "Hora de tu medicación".
import { api } from "./api";
import { horariosDe, diasDe } from "./remedios";

const K = "salud_argentina_push_remedios_v1";
export const pushSoportado = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && typeof Notification !== "undefined";
export const pushActivo = () => typeof window !== "undefined" && localStorage.getItem(K) === "1";

const aBytes = (b64) => { const s = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(s, (c) => c.charCodeAt(0)); };

// Solo horarios, días y fecha de fin. Sin nombres.
function horariosPara(lista) {
  const vistos = new Set();
  return lista.flatMap((m) => horariosDe(m).map((h) => ({ h, d: diasDe(m), hasta: m.hasta || "" })))
    .filter((x) => { const k = JSON.stringify(x); if (vistos.has(k)) return false; vistos.add(k); return true; });
}

async function suscripcion(crear) {
  const reg = await navigator.serviceWorker.ready;
  let s = await reg.pushManager.getSubscription();
  if (!s && crear) {
    const { clave } = await api("push/clave");
    s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: aBytes(clave) });
  }
  return s;
}

export async function activarPush(lista) {
  if (!pushSoportado()) throw new Error("Este navegador no permite avisos con la app cerrada.");
  if ((await Notification.requestPermission()) !== "granted") throw new Error("Hace falta permitir las notificaciones.");
  const s = await suscripcion(true);
  await api("push/suscribir", { method: "POST", body: { endpoint: s.endpoint, horarios: horariosPara(lista), tz: Intl.DateTimeFormat().resolvedOptions().timeZone } });
  localStorage.setItem(K, "1");
}

// Se llama cada vez que cambian los remedios (y al abrir el sitio) para mandar los horarios nuevos
export async function sincronizarPush(lista) {
  if (!pushActivo() || !pushSoportado() || Notification.permission !== "granted") return;
  try {
    const s = await suscripcion(true);
    await api("push/suscribir", { method: "POST", body: { endpoint: s.endpoint, horarios: horariosPara(lista), tz: Intl.DateTimeFormat().resolvedOptions().timeZone } });
  } catch {}
}

export async function desactivarPush() {
  localStorage.removeItem(K);
  try {
    const s = await suscripcion(false);
    if (s) { await api("push/baja", { method: "POST", body: { endpoint: s.endpoint } }).catch(() => {}); await s.unsubscribe(); }
  } catch {}
}

export async function probarPush() {
  const s = await suscripcion(false);
  if (!s) throw new Error("Este dispositivo no tiene avisos activados.");
  await api("push/probar", { method: "POST", body: { endpoint: s.endpoint } });
}
