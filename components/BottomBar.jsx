"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Home, Search, Map, User, Type, Moon, Sun, SlidersHorizontal, ShoppingBag, Download, Lightbulb, Bell, LayoutDashboard, CircleHelp } from "lucide-react";
import { leerConsejos, guardarConsejos } from "./Consejo";
import { hasAdminToken } from "../lib/api";
import { activarNotificaciones, permisoNotif } from "../lib/notificaciones";
import { abrirGuia } from "../lib/guia";
import { KEYS } from "../lib/store";
import { useT } from "../lib/i18n";
import LangSelect from "./LangSelect";

// Abajo a la izquierda: tamaño de letra y claro/oscuro (en todas las páginas).
// En celular, además, un menú fijo abajo al alcance del pulgar.
const SCALES = ["normal", "large", "xlarge"];
const SCALE_LABEL = { normal: "Normal", large: "Grande", xlarge: "Muy grande" };
const savePrefs = (n) => { try { localStorage.setItem(KEYS.PREFS, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEYS.PREFS) || "{}"), ...n })); } catch {} };
const applyScale = (s) => { const h = document.documentElement; h.classList.remove("font-large", "font-xlarge"); if (s !== "normal") h.classList.add(`font-${s}`); };

export default function BottomBar() {
  const path = usePathname() || "/";
  const [scale, setScale] = useState("normal");
  const [dark, setDark] = useState(false);
  const [toast, setToast] = useState("");
  const [ajustes, setAjustes] = useState(false);
  const { t } = useT();
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(KEYS.PREFS) || "{}");
      if (p.fontScale) { setScale(p.fontScale); applyScale(p.fontScale); }
      if (p.darkMode) { setDark(true); document.documentElement.classList.add("dark"); }
    } catch {}
  }, []);
  const cycle = () => {
    const n = SCALES[(SCALES.indexOf(scale) + 1) % SCALES.length];
    setScale(n); applyScale(n); savePrefs({ fontScale: n });
    setToast(`${t("Letra")}: ${t(SCALE_LABEL[n])}`); setTimeout(() => setToast(""), 2000);
  };
  const [instalada, setInstalada] = useState(true);
  useEffect(() => { setInstalada(!!(window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone)); }, []);
  const instalar = async () => {
    const p = window.__saInstallPrompt;
    if (p) { p.prompt(); try { await p.userChoice; } catch {} window.__saInstallPrompt = null; }
    else window.dispatchEvent(new Event("sa:mostrar-instalar")); // iPhone o navegador sin botón: muestra cómo instalarla
  };
  const [consejos, setConsejos] = useState(true);
  useEffect(() => { setConsejos(!leerConsejos().off); }, []);
  const toggleConsejos = () => {
    const n = !consejos; setConsejos(n);
    guardarConsejos(n ? { off: false, vistos: [], cerrado: false } : { off: true });
    setToast(n ? t("Consejos activados") : t("Consejos apagados")); setTimeout(() => setToast(""), 2000);
  };
  const [notif, setNotif] = useState("granted");
  const [admin, setAdmin] = useState(false);
  useEffect(() => { setNotif(permisoNotif()); setAdmin(hasAdminToken()); }, [path]);
  const avisos = async () => {
    const r = await activarNotificaciones(t);
    setNotif(r.permiso);
    setToast(r.mensaje || t("Notificaciones activadas")); setTimeout(() => setToast(""), 3000);
  };
  const toggleDark = () => { const n = !dark; setDark(n); document.documentElement.classList.toggle("dark", n); savePrefs({ darkMode: n }); };
  if (path.startsWith("/admin")) return null;

  const items = [
    ["/", "Inicio", Home], ["/buscar", "Buscar", Search], ["/mapa", "Mapa", Map], ["/mercado", "Market", ShoppingBag],
    ["ajustes", "Ajustes", SlidersHorizontal], ["/panel/paciente", "Cuenta", User]
  ];
  const active = (h) => (h === "/" ? path === "/" : path.startsWith(h));
  const ctl = "w-11 h-11 rounded-full bg-white/95 dark:bg-noche-2/95 border border-slate-200 dark:border-noche-3 shadow-lg flex items-center justify-center text-noche dark:text-celeste";

  return (
    <>
      <div className={`fixed left-3 right-3 sm:right-auto bottom-[76px] sm:bottom-5 z-40 flex-wrap gap-1 ${ajustes ? "flex" : "hidden sm:flex"}`}>
        <button onClick={cycle} className={ctl} aria-label={`${t("Tamaño de letra")}: ${t(SCALE_LABEL[scale])}`} title={t("Tamaño de letra")}><Type className="w-4 h-4" /></button>
        <LangSelect className={ctl} />
        <button onClick={toggleDark} className={ctl} aria-label={dark ? t("Modo claro") : t("Modo oscuro")} title={t("Claro / oscuro")}>{dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
        <button onClick={toggleConsejos} aria-pressed={consejos} className={`${ctl} ${consejos ? "" : "opacity-50"}`} aria-label={consejos ? t("Apagar consejos") : t("Prender consejos")} title={t("Consejos «¿Sabías esto?»")}><Lightbulb className="w-4 h-4" /></button>
        {/* En la compu, la campana está en el encabezado y el panel en la barra de superadmin */}
        <button onClick={avisos} className={`${ctl} relative sm:hidden`} aria-label={t("Activar notificaciones")} title={t("Notificaciones")}>
          <Bell className="w-4 h-4" />{notif !== "granted" && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-celeste-600" />}
        </button>
        {/* En la compu está en el pie del inicio */}
        <button onClick={() => { setAjustes(false); abrirGuia(); }} className={`${ctl} sm:hidden`} aria-label={t("Cómo funciona el sitio")} title={t("Cómo funciona el sitio")}><CircleHelp className="w-4 h-4" /></button>
        {admin && <a href="/panel/superadmin/" className="sm:hidden h-11 px-3 rounded-full bg-menta text-noche shadow-lg flex items-center gap-1.5 text-xs font-extrabold"><LayoutDashboard className="w-4 h-4" />Panel</a>}
        {/* Desde 768 px, instalar la app está en el encabezado (SiteHeader): acá solo en pantallas chicas */}
        {!instalada && <button onClick={instalar} className="md:hidden h-10 px-3 rounded-full bg-menta text-noche border border-menta shadow-lg flex items-center gap-1.5 text-xs font-extrabold" aria-label={t("Descargar la app")} title={t("Descargar la app")}><Download className="w-4 h-4" />App</button>}
        {toast && <span role="status" className="self-center ml-1 px-3 py-1.5 rounded-full bg-noche text-white text-xs font-bold">{toast}</span>}
      </div>
      <div className="h-16 sm:hidden" aria-hidden />
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-noche text-slate-300 border-t border-noche-3 grid grid-cols-6 pb-[env(safe-area-inset-bottom)]" aria-label={t("Menú")}>
        {items.map(([h, l, I]) => {
          const cls = `h-16 flex flex-col items-center justify-center gap-0.5 text-xs font-bold ${h !== "drsal" && active(h) ? "text-menta" : ""}`;
          return h === "ajustes"
            ? <button key={h} onClick={() => setAjustes(!ajustes)} aria-expanded={ajustes} className={`${cls} ${ajustes ? "text-menta" : ""}`}><I className="w-6 h-6" />{t(l)}</button>
            : <Link key={h} href={h} className={cls}><I className="w-6 h-6" />{t(l)}</Link>;
        })}
      </nav>
    </>
  );
}
