"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { ID_MARCAS } from "./ListaMarcas";
import { ATRIBUTOS, POR_RUBRO, PRINCIPALES } from "../lib/producto";
import { grupoDe } from "../lib/productoCampos";

const inp = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base w-full min-w-0 font-normal text-noche dark:text-slate-100";
const MAX_OTROS = 10;

// Marca, color, peso, unidades y demás datos de un producto. Los cuatro de siempre a la vista, el resto se abre.
// Quien la usa pone una sola <ListaMarcas /> para las sugerencias de marca.
//   p: el producto (con sus atributos sueltos) · categoria · onChange(cambios) · otros: [[nombre, valor], ...] que inventa quien carga
export default function DatosProducto({ p, categoria, servicio = false, onChange, children }) {
  const [abierto, setAbierto] = useState(!!p.descripcion);
  const campo = ([k, l, ej]) => (
    <label key={k} className="flex flex-col gap-1 text-sm font-bold text-slate-600 dark:text-slate-300 min-w-0">{l}
      <input list={k === "marca" ? ID_MARCAS : undefined} value={p[k] || ""} onChange={(e) => onChange({ [k]: e.target.value })} placeholder={ej || ""} className={inp} />
    </label>
  );
  const delRubro = servicio || !categoria ? [] : POR_RUBRO[grupoDe({ category: categoria })] || [];
  const otros = p.otros || [];
  const poner = (i, j, v) => onChange({ otros: otros.map((o, n) => (n === i ? (j ? [o[0], v] : [v, o[1]]) : o)) });
  return (
    <>
      {!servicio && <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{ATRIBUTOS.filter(([k]) => PRINCIPALES.includes(k)).map(campo)}</div>}
      <details className="text-sm" open={abierto} onToggle={(e) => setAbierto(e.currentTarget.open)}>
        <summary className="cursor-pointer font-bold text-celeste-600 min-h-8 flex items-center">+ {servicio ? "Descripción y otros datos" : "Descripción, medidas, talle y más"} (opcional)</summary>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <label className="col-span-2 flex flex-col gap-1 font-bold text-slate-600 dark:text-slate-300">Descripción
            <textarea rows={3} value={p.descripcion || ""} onChange={(e) => onChange({ descripcion: e.target.value })} placeholder="Para qué sirve, qué incluye, cuidados..." className={`${inp} h-auto py-2`} /></label>
          {!servicio && [...delRubro, ...ATRIBUTOS.filter(([k]) => !PRINCIPALES.includes(k))].map(campo)}
          {children}
          <div className="col-span-2 flex flex-col gap-2">
            {otros.map(([a, b], i) => (
              <div key={i} className="flex gap-2">
                <input value={a} maxLength={40} onChange={(e) => poner(i, 0, e.target.value)} aria-label="Nombre del dato" placeholder="Dato. Ej: Sabor" className={inp} />
                <input value={b} maxLength={120} onChange={(e) => poner(i, 1, e.target.value)} aria-label={a || "Valor"} placeholder="Ej: Frutilla" className={inp} />
                <button type="button" onClick={() => onChange({ otros: otros.filter((_, n) => n !== i) })} aria-label={`Quitar ${a || "el dato"}`} className="shrink-0 w-11 h-11 grid place-items-center rounded-xl border border-slate-300 dark:border-slate-700"><X className="w-4 h-4" /></button>
              </div>
            ))}
            {otros.length < MAX_OTROS && <button type="button" onClick={() => onChange({ otros: [...otros, ["", ""]] })} className="self-start min-h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold inline-flex items-center gap-1.5"><Plus className="w-4 h-4" aria-hidden="true" /> Agregar otro dato</button>}
          </div>
        </div>
      </details>
    </>
  );
}

// La lista de «otros» datos ↔ { nombre: valor }, como se guarda
export const aOtros = (atributos) => Object.entries(atributos || {}).map(([k, v]) => [k, String(v)]);
export const deOtros = (otros) => Object.fromEntries((otros || []).map(([k, v]) => [k.trim(), v.trim()]).filter(([k, v]) => k && v));
