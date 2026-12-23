// Farmacias de turno por fecha. /turnos.json lo arma scripts/turnos.py con los cronogramas mensuales
// del Ministerio de Salud de Mendoza: { fuente, meses: { "2026-12": [{ zona, departamento, nota, pdf, dias: { "1": [{ n: "Farmacia", h: "noche" | "24" | "22" | "" }] } }] } }
import { useEffect, useState } from "react";

export const URL_TURNOS = "/buscar/?tipo=farmacias&turno=1";

// Fecha de hoy en hora argentina (AAAA-MM-DD), sin depender del reloj del dispositivo
export const hoyAR = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
export const sumarDias = (fecha, n) => { const d = new Date(`${fecha}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// Zonas con turno cargado para esa fecha. Vacío si no está el cronograma del mes: nunca se muestra otro día en su lugar.
export function turnosDe(datos, fecha) {
  const zonas = datos?.meses?.[fecha.slice(0, 7)] || [];
  return zonas.map((z) => ({ ...z, farmacias: z.dias?.[String(Number(fecha.slice(8)))] || [] })).filter((z) => z.farmacias.length);
}

export const HORARIO_TURNO = { noche: "Día y noche", 24: "Hasta las 24 hs", 22: "Hasta las 22 hs" };

// Dirección, teléfono y ubicación de cada farmacia: /farmacias.json, { "Zona|Farmacia": { d, t, lat, lng } }.
// Direcciones del listado oficial de Mendoza (agosto de 2022). Sin lat/lng: no se pudo confirmar dónde queda y va sin distancia.
export function useFichasFarmacias() {
  const [f, setF] = useState({});
  useEffect(() => { fetch("/farmacias.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).then(setF).catch(() => {}); }, []);
  return f;
}

// null mientras carga; {} si no se pudo leer
export function useTurnos() {
  const [datos, setDatos] = useState(null);
  useEffect(() => { fetch("/turnos.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).then(setDatos).catch(() => setDatos({})); }, []);
  return datos;
}
