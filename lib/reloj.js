// Datos del reloj (Amazfit y otros que usan la app Zepp). La web no puede entrar sola a la cuenta de Zepp:
// la persona baja su archivo desde Zepp y lo elige acá. Se lee en el navegador y no se manda a ningún servidor.
// Queda un resumen por día dentro del perfil: { dias: { "2026-12-01": { pasos, km, min, sueno, pulso, pulsoMin, pulsoMax } }, importado }
import { getPerfil, setDato } from "./perfil";
import { fechaKey } from "./remedios";

const DIAS_GUARDADOS = 365;
// ACTIVITY/ACTIVITY_123.csv sí; ACTIVITY_MINUTE, SLEEP_MINUTE y otros no
const ARCHIVO = /(?:^|\/)(ACTIVITY|SLEEP|HEARTRATE_AUTO|SPORT)(?:_\d[\d_]*)?\.csv$/i;
export const tipoArchivo = (ruta) => (ruta.match(ARCHIVO)?.[1] || "").toUpperCase();

export const getReloj = () => getPerfil().reloj || null;
export const borrarReloj = () => setDato("reloj", undefined);

export class FaltaClave extends Error {}

function filas(texto) {
  const lineas = texto.replace(/^\uFEFF/, "").split(/\r?\n/);
  const cab = lineas[0].split(",").map((x) => x.trim().replace(/^"|"$/g, "").toLowerCase());
  return { cab, datos: lineas.slice(1).filter(Boolean).map((l) => l.split(",").map((x) => x.trim().replace(/^"|"$/g, ""))) };
}
const numero = (x, max) => { const n = Number(x); return x !== "" && x !== undefined && n > 0 && n <= max ? n : 0; };
const esFecha = (f) => /^\d{4}-\d{2}-\d{2}$/.test(f || "");

// Suma el contenido de un CSV de Zepp a `dias`. Busca las columnas por nombre: el orden puede cambiar.
export function sumarCsv(tipo, texto, dias) {
  const { cab, datos } = filas(texto);
  const col = (...nombres) => cab.findIndex((c) => nombres.includes(c));
  const dia = (f) => (dias[f] = dias[f] || {});
  const fecha = col("date");
  if (tipo === "ACTIVITY") {
    const pasos = col("steps"), metros = col("distance");
    if (fecha < 0 || pasos < 0) return;
    for (const r of datos) {
      const n = numero(r[pasos], 200000);
      if (!esFecha(r[fecha]) || !n) continue;
      const d = dia(r[fecha]); d.pasos = Math.round(n);
      const m = numero(r[metros], 300000); if (m) d.km = Math.round(m / 100) / 10;
    }
  } else if (tipo === "SLEEP") {
    const partes = [col("deepsleeptime"), col("shallowsleeptime"), col("remtime")].filter((i) => i >= 0);
    if (fecha < 0 || !partes.length) return;
    for (const r of datos) {
      const min = partes.reduce((s, i) => s + numero(r[i], 1440), 0);
      if (esFecha(r[fecha]) && min && min <= 1440) dia(r[fecha]).sueno = min;
    }
  } else if (tipo === "HEARTRATE_AUTO") {
    const pulso = col("heartrate");
    if (fecha < 0 || pulso < 0) return;
    const porDia = {};
    for (const r of datos) {
      const n = numero(r[pulso], 250);
      if (!esFecha(r[fecha]) || n < 25) continue;
      const x = (porDia[r[fecha]] = porDia[r[fecha]] || { s: 0, n: 0, min: n, max: n });
      x.s += n; x.n++; x.min = Math.min(x.min, n); x.max = Math.max(x.max, n);
    }
    Object.entries(porDia).forEach(([f, x]) => Object.assign(dia(f), { pulso: Math.round(x.s / x.n), pulsoMin: x.min, pulsoMax: x.max }));
  } else if (tipo === "SPORT") {
    const ini = col("starttime"), seg = col("sporttime(s)", "sporttime");
    if (ini < 0 || seg < 0) return;
    const porDia = {};
    for (const r of datos) {
      // «2026-12-01 22:30:00+0000» → día en la hora local
      const t = new Date((r[ini] || "").replace(" ", "T").replace(/([+-]\d{2})(\d{2})$/, "$1:$2"));
      const s = numero(r[seg], 86400);
      if (!isNaN(t) && s) porDia[fechaKey(t)] = (porDia[fechaKey(t)] || 0) + s;
    }
    Object.entries(porDia).forEach(([f, s]) => { const m = Math.round(s / 60); if (m) dia(f).min = m; });
  }
}

// Lee el .zip de Zepp (con o sin clave) o los .csv sueltos. Devuelve los días encontrados.
export async function leerZepp(archivos, clave = "") {
  const dias = {};
  for (const a of archivos) {
    if (/\.csv$/i.test(a.name)) { const t = tipoArchivo(a.name); if (t) sumarCsv(t, await a.text(), dias); continue; }
    const { ZipReader, BlobReader, TextWriter, configure } = await import("@zip.js/zip.js");
    configure({ useWebWorkers: false });
    const zip = new ZipReader(new BlobReader(a));
    try {
      let entradas;
      try { entradas = await zip.getEntries(); } catch { throw new Error("Ese archivo no es un .zip de Zepp o se bajó incompleto. Probá bajarlo de nuevo."); }
      for (const e of entradas) {
        const t = !e.directory && tipoArchivo(e.filename);
        if (!t) continue;
        if (e.encrypted && !clave) throw new FaltaClave("El archivo tiene clave. Escribí la que te dio Zepp.");
        let texto;
        try { texto = await e.getData(new TextWriter(), { password: clave || undefined, checkSignature: true }); }
        catch { throw e.encrypted ? new FaltaClave("La clave no coincide. Copiala tal cual te la dio Zepp.") : new Error("El archivo está dañado. Probá bajarlo de nuevo."); }
        sumarCsv(t, texto, dias);
      }
    } finally { await zip.close(); }
  }
  if (!Object.keys(dias).length) throw new Error("No encontramos pasos, sueño ni pulso en ese archivo. Tiene que ser el que baja la app Zepp.");
  return dias;
}

// Junta lo nuevo con lo que ya había (lo nuevo pisa el mismo día) y guarda el último año
export function guardarDias(nuevos) {
  const antes = getReloj()?.dias || {};
  const juntos = { ...antes };
  Object.entries(nuevos).forEach(([f, d]) => { juntos[f] = { ...juntos[f], ...d }; });
  const corte = fechaKey(new Date(Date.now() - DIAS_GUARDADOS * 864e5));
  const dias = Object.fromEntries(Object.entries(juntos).filter(([f]) => f >= corte).sort(([a], [b]) => a.localeCompare(b)));
  if (!Object.keys(dias).length) throw new Error("Los datos de ese archivo tienen más de un año. Pedile a Zepp los últimos meses.");
  const reloj = { dias, importado: fechaKey() };
  try { setDato("reloj", reloj); } catch { throw new Error("No hay lugar en este navegador para guardar los datos."); }
  return reloj;
}

export const horas = (min) => `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min`;

// ---- Pulso en vivo por Bluetooth (servicio estándar de pulso, 0x180D) ----
export const bluetoothSoportado = () => typeof navigator !== "undefined" && !!navigator.bluetooth;

export function leerPulso(v) {
  const largo = v.getUint8(0) & 1; // bit 0: el valor viene en 16 bits
  return largo ? v.getUint16(1, true) : v.getUint8(1);
}

// Abre la lista de relojes del navegador y avisa cada valor. Devuelve { nombre, cortar }.
export async function conectarPulso({ alPulso, alCortar }) {
  const reloj = await navigator.bluetooth.requestDevice({
    filters: [{ services: ["heart_rate"] }, { namePrefix: "Amazfit" }, { namePrefix: "Zepp" }],
    optionalServices: ["heart_rate"]
  });
  const cortar = () => { if (reloj.gatt.connected) reloj.gatt.disconnect(); };
  try {
    const gatt = await reloj.gatt.connect();
    const c = await (await gatt.getPrimaryService("heart_rate")).getCharacteristic("heart_rate_measurement");
    c.addEventListener("characteristicvaluechanged", (e) => { const n = leerPulso(e.target.value); if (n) alPulso(n); });
    await c.startNotifications();
    reloj.addEventListener("gattserverdisconnected", alCortar, { once: true });
  } catch (e) { cortar(); throw e; }
  return { nombre: reloj.name || "Tu reloj", cortar };
}
