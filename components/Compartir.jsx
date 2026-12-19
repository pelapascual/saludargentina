"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

// Botón compartir para cualquier tarjeta: usa el menú del celular; si no hay, copia el link.
export default function Compartir({ titulo, url, className = "", conTexto = false }) {
  const [ok, setOk] = useState(false);
  const share = async (e) => {
    e.preventDefault(); e.stopPropagation();
    const full = new URL(url || window.location.href, window.location.origin).href;
    if (navigator.share) { try { await navigator.share({ title: titulo, text: `${titulo} en Salud Argentina`, url: full }); } catch {} return; }
    try { await navigator.clipboard.writeText(full); setOk(true); setTimeout(() => setOk(false), 2000); }
    catch { window.open(`https://wa.me/?text=${encodeURIComponent(`${titulo} ${full}`)}`, "_blank"); }
  };
  return (
    <button type="button" onClick={share} aria-label={`Compartir ${titulo}`} title={ok ? "Link copiado" : "Compartir"}
      className={className || "w-8 h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-celeste-600 hover:text-celeste-600"}>
      {ok ? <Check className="w-4 h-4 text-menta-700" /> : <Share2 className="w-4 h-4" />}{conTexto && <span className="ml-1.5">{ok ? "Copiado" : "Compartir"}</span>}
    </button>
  );
}
