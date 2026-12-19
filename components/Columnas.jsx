"use client";

import { useEffect, useState } from "react";

// Elegir cuántas columnas ver en un listado (2, 3 o 4). Se guarda por listado.
// En celular el listado usa su base (1 o 2 columnas); la elección aplica desde tablet.
const MD = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4", 6: "md:grid-cols-6" };
const LABEL = { 1: "Lista", 2: "2", 3: "3", 4: "4", 6: "6" };

export function useColumnas(id, inicial = 3) {
  const key = `sa_columnas_${id}`;
  const [n, setN] = useState(inicial);
  useEffect(() => { const v = Number(localStorage.getItem(key)); if (MD[v]) setN(v); }, [key]);
  const set = (v) => { setN(v); try { localStorage.setItem(key, String(v)); } catch {} };
  return [n, set];
}

export const gridCols = (n, base = "grid-cols-1") => `grid ${base} ${MD[n] || MD[3]}`;

export default function Columnas({ value, onChange, opciones = [2, 3, 4] }) {
  return (
    <div role="group" aria-label="Columnas" className="hidden md:inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400">
      <span className="mr-1">Columnas</span>
      {opciones.map((o) => (
        <button key={o} type="button" onClick={() => onChange(o)} aria-pressed={value === o}
          className={`h-8 min-w-8 px-2.5 rounded-lg border ${value === o ? "bg-celeste border-celeste text-[#0B1A30]" : "border-slate-300 dark:border-slate-700 hover:border-celeste-600"}`}>
          {LABEL[o]}
        </button>
      ))}
    </div>
  );
}
