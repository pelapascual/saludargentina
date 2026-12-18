// Alertas que elige cada usuario. Hoy se guardan en el navegador;
// con base de datos, cada una es una fila y un proceso revisa cambios y envía.
// alerta { id, objetoTipo (profesional|producto|lugar), objetoId, nombre, link,
//          tipos: ["turno"|"precio"|"stock"|"guardia"|"turno_farmacia"], precioMax?, canales: ["push"|"mail"], creada }
const KEY = "salud_argentina_alertas_v1";
export const TIPOS = {
  profesional: [["turno", "Cuando tenga un turno libre"]],
  producto: [["precio", "Cuando baje de precio"], ["stock", "Cuando haya stock"]],
  lugar: [["turno_farmacia", "Cuando esté de turno"], ["guardia", "Cambios en la guardia"]]
};
export const CANALES = [["push", "Notificación"], ["mail", "Mail"]];
export const getAlertas = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
export const saveAlertas = (a) => localStorage.setItem(KEY, JSON.stringify(a));
export const findAlerta = (tipo, id) => getAlertas().find((a) => a.objetoTipo === tipo && a.objetoId === id);
export function upsertAlerta(al) {
  const rest = getAlertas().filter((a) => !(a.objetoTipo === al.objetoTipo && a.objetoId === al.objetoId));
  saveAlertas(al.tipos.length ? [...rest, { ...al, id: al.id || Date.now(), creada: al.creada || new Date().toISOString().slice(0, 10) }] : rest);
}
