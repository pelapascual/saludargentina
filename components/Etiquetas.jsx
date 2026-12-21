"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";

// Etiquetas como chips: se escriben y se agregan con Enter o coma; sugiere las que ya existen.
export default function Etiquetas({ valor = [], onChange, sugerencias = [], className = "" }) {
  const [txt, setTxt] = useState("");
  const lista = Array.isArray(valor) ? valor : [];
  const low = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const agregar = (t) => {
    const nuevas = t.split(/[,;]/).map((x) => x.trim()).filter(Boolean).filter((x) => !lista.some((y) => low(y) === low(x)));
    if (nuevas.length) onChange([...lista, ...nuevas].slice(0, 60));
    setTxt("");
  };
  const quitar = (t) => onChange(lista.filter((x) => x !== t));
  const sug = useMemo(() => {
    const q = low(txt.trim());
    if (!q) return [];
    return [...new Set(sugerencias)].filter((s) => low(s).includes(q) && !lista.some((y) => low(y) === low(s))).slice(0, 8);
  }, [txt, sugerencias, lista]);

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2 items-center min-h-11 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
        {lista.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 h-8 pl-3 pr-1 rounded-full bg-celeste/30 text-sm font-bold">
            {t}
            <button type="button" onClick={() => quitar(t)} aria-label={`Quitar ${t}`} className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/10"><X className="w-3.5 h-3.5" /></button>
          </span>
        ))}
        <input value={txt} onChange={(e) => (/[,;]$/.test(e.target.value) ? agregar(e.target.value) : setTxt(e.target.value))}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); agregar(txt); } else if (e.key === "Backspace" && !txt && lista.length) quitar(lista[lista.length - 1]); }}
          onBlur={() => txt.trim() && agregar(txt)}
          placeholder={lista.length ? "Agregar otra" : "Escribí y apretá Enter (ej: sillas de ruedas)"} className="flex-1 min-w-[160px] h-8 bg-transparent outline-none text-sm" />
      </div>
      {sug.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {sug.map((s) => <button key={s} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => agregar(s)} className="h-8 px-3 rounded-full border border-slate-300 dark:border-slate-700 text-sm">+ {s}</button>)}
        </div>
      )}
    </div>
  );
}
