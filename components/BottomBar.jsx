"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Home, Search, Map, User, Type, Moon, Sun, SlidersHorizontal } from "lucide-react";
import { KEYS } from "../lib/store";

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
    setToast(`Letra: ${SCALE_LABEL[n]}`); setTimeout(() => setToast(""), 2000);
  };
  const toggleDark = () => { const n = !dark; setDark(n); document.documentElement.classList.toggle("dark", n); savePrefs({ darkMode: n }); };
  if (path.startsWith("/admin")) return null;

  const items = [
    ["/", "Inicio", Home], ["/buscar", "Buscar", Search], ["/mapa", "Mapa", Map],
    ["ajustes", "Ajustes", SlidersHorizontal], ["/panel/paciente", "Cuenta", User]
  ];
  const active = (h) => (h === "/" ? path === "/" : path.startsWith(h));
  const ctl = "w-10 h-10 rounded-full bg-white/95 dark:bg-noche-2/95 border border-slate-200 dark:border-noche-3 shadow-lg flex items-center justify-center text-noche dark:text-celeste";

  return (
    <>
      <div className={`fixed left-3 bottom-[76px] sm:bottom-5 z-40 gap-1.5 ${ajustes ? "flex" : "hidden sm:flex"}`}>
        <button onClick={cycle} className={ctl} aria-label={`Tamaño de letra: ${SCALE_LABEL[scale]}`} title="Tamaño de letra"><Type className="w-4 h-4" /></button>
        <button onClick={toggleDark} className={ctl} aria-label={dark ? "Modo claro" : "Modo oscuro"} title="Claro / oscuro">{dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
        {toast && <span role="status" className="self-center ml-1 px-3 py-1.5 rounded-full bg-noche text-white text-xs font-bold">{toast}</span>}
      </div>
      <div className="h-16 sm:hidden" aria-hidden />
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-noche text-slate-300 border-t border-noche-3 grid grid-cols-6 pb-[env(safe-area-inset-bottom)]" aria-label="Menú">
        {items.map(([h, l, I]) => {
          const cls = `h-16 flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${h !== "drsal" && active(h) ? "text-menta" : ""}`;
          return h === "ajustes"
            ? <button key={h} onClick={() => setAjustes(!ajustes)} aria-expanded={ajustes} className={`${cls} ${ajustes ? "text-menta" : ""}`}><I className="w-5 h-5" />{l}</button>
            : <Link key={h} href={h} className={cls}><I className="w-5 h-5" />{l}</Link>;
        })}
        <button onClick={() => setAjustes(!ajustes)} className={`h-16 flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${ajustes ? "text-menta" : ""}`} aria-expanded={ajustes}><SlidersHorizontal className="w-5 h-5" />Ajustes</button>
      </nav>
    </>
  );
}
