// Fechas de los turnos con profesionales. Vienen del servidor en hora argentina: «2027-01-05» o «2027-01-05 10:00:00».
// Se leen como UTC para que el huso del dispositivo no las corra de día ni de hora.
const aFecha = (t) => new Date(`${t.slice(0, 10)}T12:00:00Z`);
const fmt = (t, o) => new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", ...o }).format(aFecha(t)).replace(/\./g, "");
export const horaDe = (t) => t.slice(11, 16);
export const diaCorto = (t) => fmt(t, { weekday: "short" });
export const diaMes = (t) => fmt(t, { day: "numeric", month: "short" });
// «Martes 5 de enero»
export const diaLargo = (t) => { const s = fmt(t, { weekday: "long", day: "numeric", month: "long" }).replace(",", ""); return s[0].toUpperCase() + s.slice(1); };

// Cómo está un turno, para mostrar: un pedido o un turno cuya hora ya pasó no está ni esperando ni por venir.
export function estadoTurno(t, ahora) {
  const paso = t.inicio <= ahora;
  if (t.estado === "pendiente") return paso ? { k: "vencido", texto: "Sin respuesta", tono: "celeste" } : { k: "pendiente", texto: "Espera confirmación", tono: "amber" };
  if (t.estado === "confirmado") return paso ? { k: "pasado", texto: "Ya pasó", tono: "celeste" } : { k: "confirmado", texto: "Confirmado", tono: "menta" };
  if (t.estado === "rechazado") return { k: "rechazado", texto: "Rechazado", tono: "red" };
  return { k: "cancelado", texto: t.cancelo === "paciente" ? "Cancelado por el paciente" : "Cancelado por el profesional", tono: "red" };
}
