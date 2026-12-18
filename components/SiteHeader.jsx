"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Moon, Sun, Bell, Download, Type } from "lucide-react";
import { KEYS } from "../lib/store";

const SCALES = ["normal", "large", "xlarge"];
const SCALE_LABEL = { normal: "Normal", large: "Grande", xlarge: "Muy grande" };

function savePrefs(next) {
  try {
    const prev = JSON.parse(localStorage.getItem(KEYS.PREFS) || "{}");
    localStorage.setItem(KEYS.PREFS, JSON.stringify({ ...prev, ...next }));
  } catch {}
}

function applyScale(scale) {
  const html = document.documentElement;
  html.classList.remove("font-large", "font-xlarge");
  if (scale === "large") html.classList.add("font-large");
  if (scale === "xlarge") html.classList.add("font-xlarge");
}

export default function SiteHeader({ subtitle }) {
  const [scale, setScale] = useState("normal");
  const [dark, setDark] = useState(false);
  const [notif, setNotif] = useState("default");
  const [installable, setInstallable] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(KEYS.PREFS) || "{}");
      if (p.fontScale) { setScale(p.fontScale); applyScale(p.fontScale); }
      if (p.darkMode) { setDark(true); document.documentElement.classList.add("dark"); }
    } catch {}
    if (typeof Notification !== "undefined") setNotif(Notification.permission);
    if (window.__saInstallPrompt) setInstallable(true);
    const on = () => setInstallable(true);
    window.addEventListener("sa:installable", on);
    return () => window.removeEventListener("sa:installable", on);
  }, []);

  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 3500); };

  const cycleScale = () => {
    const next = SCALES[(SCALES.indexOf(scale) + 1) % SCALES.length];
    setScale(next); applyScale(next); savePrefs({ fontScale: next });
    say(`Tamaño de letra: ${SCALE_LABEL[next]}`);
  };

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    savePrefs({ darkMode: next });
  };

  const enableNotifications = async () => {
    if (typeof Notification === "undefined") return say("Tu navegador no permite notificaciones.");
    const perm = await Notification.requestPermission();
    setNotif(perm);
    if (perm === "granted") {
      const reg = await navigator.serviceWorker?.ready;
      reg?.showNotification("Salud Argentina", { body: "¡Listo! Te vamos a avisar de tus turnos y farmacias de turno.", icon: "/icon.svg" });
    } else say("Las notificaciones quedaron desactivadas.");
  };

  const install = async () => {
    const p = window.__saInstallPrompt;
    if (!p) return say("Para instalarla: en el menú del navegador elegí \"Agregar a pantalla de inicio\".");
    p.prompt();
    await p.userChoice;
    window.__saInstallPrompt = null;
    setInstallable(false);
  };

  const iconBtn = "w-10 h-10 rounded-xl border border-noche-3 flex items-center justify-center text-white hover:bg-noche-2 transition";

  return (
    <header className="bg-noche text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex flex-wrap items-center gap-3 sm:gap-5">
        <Link href="/" className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
          salud<span className="text-menta">argentina</span>
        </Link>
        {subtitle && <span className="text-sm text-celeste border border-[#2E5A7A] px-3 py-1 rounded-full">{subtitle}</span>}
        <div className="flex-1" />
        <div className="flex gap-1.5">
          <button onClick={cycleScale} className={iconBtn} aria-label={`Tamaño de letra: ${SCALE_LABEL[scale]}`} title="Tamaño de letra">
            <Type className="w-5 h-5" />
          </button>
          <button onClick={toggleDark} className={iconBtn} aria-label={dark ? "Modo claro" : "Modo oscuro"} title="Claro / oscuro">
            {dark ? <Sun className="w-5 h-5 text-celeste" /> : <Moon className="w-5 h-5 text-celeste" />}
          </button>
          <button onClick={enableNotifications} className={`${iconBtn} relative`} aria-label="Activar notificaciones" title="Notificaciones">
            <Bell className="w-5 h-5" />
            {notif !== "granted" && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-celeste" />}
          </button>
        </div>
        <button onClick={install} className="hidden sm:flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white">
          <Download className="w-4 h-4" /> {installable ? "Instalar la app" : "Descargá la app"}
        </button>
        <Link href="/registro?modo=ingresar" className="text-sm font-semibold text-slate-300 hover:text-white">Ingresar</Link>
        <Link href="/registro" className="bg-menta text-[#0B1A30] text-sm font-extrabold px-4 py-2.5 rounded-xl hover:brightness-95">
          Sumá tu consultorio o negocio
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
