"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, X } from "lucide-react";

// Aviso que ofrece instalar la app (PWA). Se oculta si ya está instalada
// o si la persona lo cerró (vuelve a ofrecerse a los 7 días).
const KEY = "sa:installBannerHasta";

export default function InstallBanner() {
  const path = usePathname() || "";
  const [ver, setVer] = useState(false);
  const [ios, setIos] = useState(false);
  const [prompt, setPrompt] = useState(null);

  useEffect(() => {
    const instalada = window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone;
    if (instalada) return;
    // El botón "App" del menú lo abre siempre, aunque la persona lo haya cerrado antes
    const forzar = () => { setIos(/iphone|ipad|ipod/i.test(navigator.userAgent)); setPrompt(window.__saInstallPrompt || null); setVer(true); };
    window.addEventListener("sa:mostrar-instalar", forzar);
    if (Number(localStorage.getItem(KEY) || 0) > Date.now()) return () => window.removeEventListener("sa:mostrar-instalar", forzar);
    // En pantallas grandes no se ofrece solo: el botón ya está en el encabezado
    if (window.matchMedia?.("(min-width: 768px)").matches) return () => window.removeEventListener("sa:mostrar-instalar", forzar);
    const esIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    setIos(esIos);
    const tomar = () => { setPrompt(window.__saInstallPrompt || null); setVer(true); };
    if (window.__saInstallPrompt) tomar();
    window.addEventListener("sa:installable", tomar);
    const t = esIos ? setTimeout(() => setVer(true), 6000) : null;
    const fin = () => { setVer(false); localStorage.setItem(KEY, String(Date.now() + 3650 * 864e5)); };
    window.addEventListener("appinstalled", fin);
    return () => { window.removeEventListener("sa:mostrar-instalar", forzar); window.removeEventListener("sa:installable", tomar); window.removeEventListener("appinstalled", fin); if (t) clearTimeout(t); };
  }, []);

  if (!ver || /^\/(panel|sumate)/.test(path)) return null;

  const cerrar = () => { setVer(false); localStorage.setItem(KEY, String(Date.now() + 7 * 864e5)); };
  const instalar = async () => {
    if (!prompt) return;
    prompt.prompt();
    try { await prompt.userChoice; } catch {}
    window.__saInstallPrompt = null;
    setVer(false);
  };

  return (
    <div role="dialog" aria-label="Instalar la app" className="fixed left-3 right-3 bottom-[84px] sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-sm z-[60] rounded-2xl bg-noche text-white shadow-2xl ring-1 ring-white/10 p-4 flex gap-3 items-start">
      <img src="/icon.svg" alt="" className="w-11 h-11 rounded-xl bg-white shrink-0" onError={(e) => { e.currentTarget.style.display = "none"; }} />
      <div className="flex-1 min-w-0">
        <p className="font-bold leading-tight">Bajate la app de Salud Argentina</p>
        {ios ? (
          <p className="text-sm text-white/80 mt-1">En Safari tocá <b>Compartir</b> y después <b>“Agregar a inicio”</b>.</p>
        ) : (
          <p className="text-sm text-white/80 mt-1">Gratis, sin ocupar lugar. Abrila desde tu pantalla de inicio y recibí avisos.</p>
        )}
        {!ios && prompt && (
          <button onClick={instalar} className="mt-3 h-10 px-4 rounded-xl bg-menta text-noche font-bold text-sm inline-flex items-center gap-2">
            <Download size={16} /> Instalar app
          </button>
        )}
        {!ios && !prompt && (
          <p className="text-xs text-white/70 mt-2">Menú del navegador ⋮ → “Instalar app”.</p>
        )}
      </div>
      <button onClick={cerrar} aria-label="Cerrar" className="p-1 -m-1 text-white/70 hover:text-white"><X size={18} /></button>
    </div>
  );
}
