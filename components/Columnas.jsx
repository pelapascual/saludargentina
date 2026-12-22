"use client";

import { useEffect, useState } from "react";
import { LayoutGrid } from "lucide-react";

// Elegir cuántas columnas ver en un listado (2, 3 o 4). Se guarda por listado.
// En celular, hasta que la persona elige, el listado usa su base (1 o 2 columnas);
// cuando elige, se respeta también en celular (6 se ve como 3).
// minmax(0,1fr): las columnas no se estiran más que el ancho del celular aunque una tarjeta tenga texto largo
const MD = { 1: "md:grid-cols-[minmax(0,1fr)]", 2: "md:grid-cols-[repeat(2,minmax(0,1fr))]", 3: "md:grid-cols-[repeat(3,minmax(0,1fr))]", 4: "md:grid-cols-[repeat(4,minmax(0,1fr))]", 6: "md:grid-cols-[repeat(6,minmax(0,1fr))]" };
const XS = { 1: "grid-cols-[minmax(0,1fr)]", 2: "grid-cols-[repeat(2,minmax(0,1fr))]", 3: "grid-cols-[repeat(3,minmax(0,1fr))]", 4: "grid-cols-[repeat(4,minmax(0,1fr))]", 6: "grid-cols-[repeat(3,minmax(0,1fr))]" };
const LABEL = { 1: "Lista", 2: "2", 3: "3", 4: "4", 6: "6" };

export function useColumnas(id, inicial = 3) {
  const key = `sa_columnas_${id}`;
  const [n, setN] = useState(inicial);
  const [elegido, setElegido] = useState(false);
  useEffect(() => { const v = Number(localStorage.getItem(key)); if (MD[v]) { setN(v); setElegido(true); } }, [key]);
  const set = (v) => { setN(v); setElegido(true); try { localStorage.setItem(key, String(v)); } catch {} };
  return [n, set, elegido];
}

export const gridCols = (n, base = "grid-cols-[minmax(0,1fr)]", elegido = false) => `grid ${elegido ? XS[n] : base} ${MD[n] || MD[3]}`;

export default function Columnas({ value, onChange, opciones = [2, 3, 4] }) {
  return (
    <div role="group" aria-label="Columnas" className="inline-flex flex-wrap items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400">
      <span className="mr-1 inline-flex items-center gap-1 text-celeste-600 dark:text-celeste"><LayoutGrid className="w-4 h-4" /> Columnas</span>
      {opciones.map((o) => (
        <button key={o} type="button" onClick={() => onChange(o)} aria-pressed={value === o}
          className={`h-8 min-w-8 px-2.5 rounded-lg border ${value === o ? "bg-celeste border-celeste text-[#0B1A30]" : "border-slate-300 dark:border-slate-700 hover:border-celeste-600"}`}>
          {LABEL[o]}
        </button>
      ))}
    </div>
  );
}
