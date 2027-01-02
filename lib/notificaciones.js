// Pide permiso para las notificaciones del navegador. Devuelve el permiso y, si hace falta, un mensaje para mostrar.
// Lo usan la campana del encabezado (compu) y la de Ajustes (celular).
export const permisoNotif = () => (typeof Notification === "undefined" ? "default" : Notification.permission);

export async function activarNotificaciones(t) {
  if (typeof Notification === "undefined") return { permiso: "default", mensaje: t("Tu navegador no permite notificaciones.") };
  const permiso = await Notification.requestPermission();
  if (permiso !== "granted") return { permiso, mensaje: t("Las notificaciones quedaron desactivadas.") };
  const reg = await navigator.serviceWorker?.ready;
  reg?.showNotification("Salud Argentina", { body: t("¡Listo! Te vamos a avisar de tus turnos y farmacias de turno."), icon: "/icon.svg" });
  return { permiso, mensaje: "" };
}
