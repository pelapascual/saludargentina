// Remedios del paciente: horarios, días, stock y recordatorios.
// Vive solo en este dispositivo (dentro del perfil en localStorage). Si la persona activa los avisos
// con la app cerrada, al servidor van solo los horarios (ver lib/push.js), nunca los nombres.
import { getPerfil, setDato } from "./perfil";
import { sincronizarPush } from "./push";
import { ultimoPeso } from "./familia";

export const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const pad = (n) => String(n).padStart(2, "0");
export const fechaKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Compatibilidad con los remedios cargados antes (cadaHoras + desde)
export function horariosDe(m) {
  if (Array.isArray(m.horarios) && m.horarios.length) return [...m.horarios].sort();
  const cada = Number(m.cadaHoras) || 24;
  const [h, mi] = (m.desde || "08:00").split(":").map(Number);
  return Array.from({ length: Math.max(1, Math.round(24 / cada)) }, (_, k) => `${pad((h + k * cada) % 24)}:${pad(mi)}`).sort();
}
export const diasDe = (m) => (Array.isArray(m.dias) && m.dias.length ? m.dias : [0, 1, 2, 3, 4, 5, 6]);
export const tocaHoy = (m, d = new Date()) => diasDe(m).includes(d.getDay()) && (!m.hasta || fechaKey(d) <= m.hasta);

export const getRemedios = () => (getPerfil().remedios || []).map((m, i) => ({ id: m.id || `r${i}`, ...m }));
export const saveRemedios = (lista) => { setDato("remedios", lista); sincronizarPush(lista); };

// Días de stock que quedan, según unidades compradas y tomas por semana
export function diasRestantes(m) {
  if (!m.unidades || !m.compra) return null;
  const porSemana = horariosDe(m).length * diasDe(m).length * (Number(m.porToma) || 1);
  const dura = Math.floor((m.unidades / porSemana) * 7);
  return dura - Math.floor((Date.now() - new Date(m.compra)) / 864e5);
}

// Tomas de hoy de todos los remedios, ordenadas por hora
export function tomasDeHoy(lista, d = new Date()) {
  const f = fechaKey(d);
  return lista.filter((m) => tocaHoy(m, d)).flatMap((m) => horariosDe(m).map((h) => ({ m, h, clave: `${f} ${h}`, tomada: !!(m.tomas || {})[`${f} ${h}`] })))
    .sort((a, b) => a.h.localeCompare(b.h));
}

export function marcarToma(id, clave, valor = true) {
  const lista = getRemedios().map((m) => {
    if (m.id !== id) return m;
    const tomas = { ...(m.tomas || {}) };
    if (valor) tomas[clave] = Date.now(); else delete tomas[clave];
    // guardamos los últimos 90 días para poder revisarlos sin crecer sin fin
    const corte = fechaKey(new Date(Date.now() - 90 * 864e5));
    Object.keys(tomas).forEach((k) => k < corte && delete tomas[k]);
    return { ...m, tomas };
  });
  setDato("remedios", lista); // marcar una toma no cambia horarios: no hace falta avisar al servidor
  return lista;
}

// Archivo de calendario (.ics) con alarmas: sirve para que el aviso llegue aunque la app esté cerrada
export function icsDe(lista) {
  const by = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const hoy = fechaKey().replace(/-/g, "");
  const ev = lista.flatMap((m) => horariosDe(m).map((h) => [
    "BEGIN:VEVENT",
    `UID:${m.id}-${h.replace(":", "")}@saludargentina.com.ar`,
    `DTSTAMP:${hoy}T000000`,
    `DTSTART:${hoy}T${h.replace(":", "")}00`,
    "DURATION:PT5M",
    `RRULE:FREQ=WEEKLY;BYDAY=${diasDe(m).map((d) => by[d]).join(",")}${m.hasta ? `;UNTIL=${m.hasta.replace(/-/g, "")}T235959` : ""}`,
    `SUMMARY:Tomar ${m.nombre}${m.dosis ? ` (${m.dosis})` : ""}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:Tomar ${m.nombre}`, "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT"
  ].join("\r\n")));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Salud Argentina//Remedios//ES", ...ev, "END:VCALENDAR"].join("\r\n");
}

// Aviso: notificación del sistema si hay permiso (por el service worker, que funciona en Android)
export async function avisar(titulo, cuerpo, url = "/panel/paciente/remedios") {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return false;
  const opts = { body: cuerpo, icon: "/icon.svg", badge: "/icon.svg", tag: titulo + cuerpo, renotify: true, data: { url } };
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) { await reg.showNotification(titulo, opts); return true; } } catch {}
  try { new Notification(titulo, opts); return true; } catch { return false; }
}

// Historial de los últimos `dias` días: cada toma prevista y si se marcó
export function historial(m, dias = 14) {
  const inicio = m.id && /^r\d{12,}$/.test(m.id) ? fechaKey(new Date(Number(m.id.slice(1)))) : "";
  const ahora = new Date().toTimeString().slice(0, 5);
  const filas = [];
  for (let i = 0; i < dias; i++) {
    const d = new Date(Date.now() - i * 864e5);
    const f = fechaKey(d);
    if (inicio && f < inicio) break;
    if (!tocaHoy(m, d)) continue;
    const tomas = horariosDe(m).filter((h) => i > 0 || h <= ahora).map((h) => ({ h, tomada: !!(m.tomas || {})[`${f} ${h}`] }));
    if (tomas.length) filas.push({ fecha: f, tomas });
  }
  const previstas = filas.reduce((s, x) => s + x.tomas.length, 0);
  const tomadas = filas.reduce((s, x) => s + x.tomas.filter((t) => t.tomada).length, 0);
  return { filas, previstas, tomadas };
}

// Remedios de chicos: la app NO calcula dosis. Se guarda la dosis tal como la indicó el pediatra
// y el peso que tenía el chico ese día. Si después el peso cambia bastante, avisamos que conviene
// preguntarle al pediatra si la dosis sigue igual (no decimos cuál debería ser).
export const CAMBIO_PESO = 0.1; // 10 %
export function avisoPeso(m, hijo) {
  if (!hijo || !Number(m.pesoIndicado)) return null;
  const u = ultimoPeso(hijo);
  if (!u || (m.fechaIndicado && u.fecha <= m.fechaIndicado)) return null;
  const dif = (Number(u.kg) - Number(m.pesoIndicado)) / Number(m.pesoIndicado);
  if (Math.abs(dif) < CAMBIO_PESO) return null;
  return `${hijo.nombre} pesaba ${m.pesoIndicado} kg cuando le indicaron ${m.nombre} y ahora pesa ${u.kg} kg. Preguntale al pediatra si la dosis sigue igual.`;
}
