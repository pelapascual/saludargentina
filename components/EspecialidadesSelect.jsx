"use client";

import { useEffect, useState } from "react";
import CategoriaSelect from "./CategoriaSelect";
import { separarCategoria } from "../lib/categorias";
import IconoEspecialidad from "./IconoEspecialidad";

// Varias especialidades para un profesional. Se guardan como "Cat / Sub · Cat / Sub" en el campo de especialidades.
export default function EspecialidadesSelect({ valor, onChange, className = "" }) {
  const inicial = String(valor || "").split(" · ").filter(Boolean);
  const [filas, setFilas] = useState(inicial.length ? inicial : [""]);
  useEffect(() => { setFilas(String(valor || "").split(" · ").filter(Boolean).length ? String(valor).split(" · ").filter(Boolean) : [""]); }, [valor]);
  const emitir = (nuevas) => { setFilas(nuevas); onChange(nuevas.filter(Boolean).join(" · ")); };
  return (
    <div className="flex flex-col gap-2">
      {filas.map((f, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="mt-2 shrink-0 text-[#1C8FC7]" title={separarCategoria(f).cat || "Especialidad"}><IconoEspecialidad categoria={separarCategoria(f).cat} /></span>
          <div className="flex-1 min-w-0">
            <CategoriaSelect tipo="profesional" valor={f} onChange={(v) => emitir(filas.map((x, j) => (j === i ? v : x)))} className={className} label={false} />
          </div>
          {filas.length > 1 && <button type="button" onClick={() => emitir(filas.filter((_, j) => j !== i))} className="h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold">Quitar</button>}
        </div>
      ))}
      <button type="button" onClick={() => setFilas([...filas, ""])} className="self-start h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold">+ Agregar otra especialidad</button>
    </div>
  );
}
