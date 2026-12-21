// Horarios por día: { Lun: [["09:00","13:00"],["16:00","20:00"]], Mar: [...], ... }
// También acepta una sola franja por día (["09:00","13:00"]) o horas: "24 hs".
export const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const min = (t) => { const [h, m] = String(t).split(":").map(Number); return h * 60 + (m || 0); };
export const franjas = (v) => (!v ? [] : Array.isArray(v[0]) ? v : [v]);

// Día y minuto actuales en hora argentina, sin depender del reloj del dispositivo
function ahoraAR(fecha = new Date()) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Argentina/Buenos_Aires", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(fecha);
  const g = (t) => p.find((x) => x.type === t)?.value;
  const dia = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(g("weekday"));
  return { dia, minuto: Number(g("hour")) * 60 + Number(g("minute")) };
}

export function es24hs(item) { return /24\s*h/i.test(item?.hours || ""); }

// { abierto, texto } o null si no hay horarios cargados
export function estadoAhora(item, fecha) {
  if (es24hs(item)) return { abierto: true, texto: "Abierto las 24 hs" };
  const h = item?.horarios;
  if (!h) return null;
  const { dia, minuto } = ahoraAR(fecha);
  const hoy = franjas(h[DIAS[dia]]);
  const actual = hoy.find(([a, b]) => minuto >= min(a) && minuto < min(b));
  if (actual) return { abierto: true, texto: `Abierto ahora · cierra ${actual[1]}` };
  const luego = hoy.find(([a]) => min(a) > minuto);
  if (luego) return { abierto: false, texto: `Cerrado · abre hoy ${luego[0]}` };
  for (let i = 1; i <= 7; i++) {
    const d = DIAS[(dia + i) % 7], f = franjas(h[d]);
    if (f.length) return { abierto: false, texto: `Cerrado · abre ${i === 1 ? "mañana" : d} ${f[0][0]}` };
  }
  return { abierto: false, texto: "Cerrado" };
}

export function filasHorario(item, fecha) {
  const h = item?.horarios || {};
  const { dia } = ahoraAR(fecha);
  return DIAS.map((d, i) => ({ dia: d, hoy: i === dia, texto: franjas(h[d]).map(([a, b]) => `${a} a ${b}`).join(" y ") || "Cerrado" }));
}
