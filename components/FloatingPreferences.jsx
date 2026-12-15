"use client";

import { useEffect, useState } from "react";
import { Sun, Moon, Globe } from "lucide-react";
import { KEYS } from "../lib/store";

export default function FloatingPreferences({ lang, setLang }) {
  const [fontScale, setFontScale] = useState("normal");
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEYS.PREFS) || "{}");
      if (saved.fontScale) applyFontScale(saved.fontScale);
      if (saved.darkMode) applyDarkMode(true);
    } catch {}
  }, []);

  const persist = (next) => {
    try {
      const prev = JSON.parse(localStorage.getItem(KEYS.PREFS) || "{}");
      localStorage.setItem(KEYS.PREFS, JSON.stringify({ ...prev, ...next }));
    } catch {}
  };

  const applyFontScale = (scale) => {
    setFontScale(scale);
    const html = document.documentElement;
    html.classList.remove("font-large", "font-xlarge");
    if (scale === "large") html.classList.add("font-large");
    if (scale === "xlarge") html.classList.add("font-xlarge");
    persist({ fontScale: scale });
  };

  const cycleFontScale = () => {
    const order = ["normal", "large", "xlarge"];
    const next = order[(order.indexOf(fontScale) + 1) % order.length];
    applyFontScale(next);
  };

  const applyDarkMode = (enabled) => {
    setDarkMode(enabled);
    const html = document.documentElement;
    if (enabled) html.classList.add("dark");
    else html.classList.remove("dark");
    persist({ darkMode: enabled });
  };

  const toggleLang = () => {
    const next = lang === "es" ? "en" : "es";
    setLang(next);
    persist({ lang: next });
  };

  return (
    <div
      aria-label="Preferencias de visualización"
      className="fixed right-3 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-1.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-xl rounded-2xl p-1.5"
    >
      <button
        onClick={cycleFontScale}
        title="Cambiar tamaño de letra"
        className="w-11 h-11 rounded-xl flex flex-col items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-800 hover:text-teal-700 transition font-extrabold text-xs"
      >
        <span>{fontScale === "normal" ? "A+" : fontScale === "large" ? "A++" : "A"}</span>
        <span className="text-[10px] font-medium opacity-70">
          {fontScale === "normal" ? "100%" : fontScale === "large" ? "112%" : "125%"}
        </span>
      </button>

      <div className="w-7 h-px bg-slate-200 dark:bg-slate-700" />

      <button
        onClick={toggleLang}
        title="Cambiar idioma (ES / EN)"
        className="w-11 h-11 rounded-xl flex flex-col items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-800 hover:text-teal-700 transition"
      >
        <Globe className="w-4 h-4 mb-0.5" />
        <span className="text-[10px] font-extrabold uppercase">{lang === "es" ? "ES / EN" : "EN / ES"}</span>
      </button>

      <div className="w-7 h-px bg-slate-200 dark:bg-slate-700" />

      <button
        onClick={() => applyDarkMode(!darkMode)}
        title={darkMode ? "Pasar a modo claro" : "Pasar a modo oscuro"}
        className="w-11 h-11 rounded-xl flex flex-col items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-800 hover:text-teal-700 transition"
      >
        {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        <span className="text-[10px] font-bold mt-0.5">{darkMode ? "Claro" : "Oscuro"}</span>
      </button>
    </div>
  );
}
