"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, Download, Instagram, ShoppingBag } from "lucide-react";
import { logueado, salir } from "../lib/api";
import { activarNotificaciones, permisoNotif } from "../lib/notificaciones";
import { INSTAGRAM_URL } from "../lib/social";
import ProvinciaSelect from "./ProvinciaSelect";
import { useT } from "../lib/i18n";

// En el celular quedan solo el logo y la zona: la campana está en Ajustes, e ingresar o salir, en Cuenta (menú de abajo).
export default function SiteHeader({ subtitle }) {
  const [notif, setNotif] = useState("default");
  const [installable, setInstallable] = useState(false);
  const [instalada, setInstalada] = useState(false);
  const [toast, setToast] = useState("");
  const [conSesion, setConSesion] = useState(false);
  useEffect(() => setConSesion(logueado()), []);
  const { t } = useT();

  useEffect(() => {
    setNotif(permisoNotif());
    if (window.__saInstallPrompt) setInstallable(true);
    const on = () => setInstallable(true);
    if (window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone) setInstalada(true);
    const fin = () => setInstalada(true);
    window.addEventListener("sa:installable", on);
    window.addEventListener("appinstalled", fin);
    return () => { window.removeEventListener("sa:installable", on); window.removeEventListener("appinstalled", fin); };
  }, []);

  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 3500); };

  const enableNotifications = async () => {
    const r = await activarNotificaciones(t);
    setNotif(r.permiso);
    if (r.mensaje) say(r.mensaje);
  };

  const install = async () => {
    const p = window.__saInstallPrompt;
    if (!p) return say(t("Para instalarla: en el menú del navegador elegí \"Agregar a pantalla de inicio\"."));
    p.prompt();
    await p.userChoice;
    window.__saInstallPrompt = null;
    setInstallable(false);
  };

  const iconBtn = "hidden sm:flex w-10 h-10 shrink-0 rounded-xl border border-noche-3 items-center justify-center text-white hover:bg-noche-2 transition";

  return (
    <header className="bg-noche text-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-8 py-2.5 sm:py-4 flex items-center justify-between sm:justify-start gap-4 sm:gap-5">
        <Link href="/" className="shrink-0">
          <img src="/logo.svg" alt="Salud Argentina" className="h-9 sm:h-12 w-auto" />
        </Link>
        <ProvinciaSelect className="justify-end sm:justify-start" />
        <div className="hidden sm:block flex-1" />
        <Link href="/mercado" className="hidden sm:flex items-center gap-2 h-10 px-4 rounded-xl bg-celeste text-[#0B1A30] text-sm font-extrabold hover:brightness-95">
          <ShoppingBag className="w-4 h-4" /> Market
        </Link>
        <button onClick={enableNotifications} className={`${iconBtn} relative`} aria-label={t("Activar notificaciones")} title={t("Notificaciones")}>
          <Bell className="w-5 h-5" />
          {notif !== "granted" && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-celeste" />}
        </button>
        <a href={INSTAGRAM_URL || undefined} target="_blank" rel="noreferrer" className={iconBtn} aria-label="Instagram de Salud Argentina" title={INSTAGRAM_URL ? "Instagram" : "Instagram (falta el link)"}>
          <Instagram className="w-5 h-5" />
        </a>
        {!instalada && <button onClick={install} className="hidden md:flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white">
          <Download className="w-4 h-4" /> {installable ? t("Instalar la app") : t("Descargá la app")}
        </button>}
        {conSesion
          ? <button onClick={salir} className="hidden sm:inline text-sm font-semibold text-slate-300 hover:text-white">{t("Salir")}</button>
          : <Link href="/registro?modo=ingresar" className="hidden sm:inline text-sm font-semibold text-slate-300 hover:text-white">{t("Ingresar")}</Link>}
        <Link href="/registro" className="hidden sm:inline bg-menta text-[#0B1A30] text-sm font-extrabold px-4 py-2.5 rounded-xl hover:brightness-95">
          {t("Sumá tu consultorio o negocio")}
        </Link>
      </div>
      {toast && (
        <div role="status" className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-noche text-white text-sm font-semibold px-4 py-3 rounded-xl shadow-xl border border-noche-3">
          {toast}
        </div>
      )}
    </header>
  );
}
