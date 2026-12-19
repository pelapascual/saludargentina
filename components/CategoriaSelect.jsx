"use client";

import { listaCategorias, listaSubcategorias, separarCategoria, unirCategoria } from "../lib/categorias";

// Dos listas desplegables: categoría y subcategoría, según el tipo (producto, servicio o profesional).
export default function CategoriaSelect({ tipo, valor, onChange, className = "", label = true }) {
  const { cat, sub } = separarCategoria(valor);
  const cats = listaCategorias(tipo);
  const subs = listaSubcategorias(tipo, cat);
  const sel = `${className} w-full`;
  return (
    <div className="grid grid-cols-2 gap-2 col-span-2">
      <label className="flex flex-col gap-1 text-xs font-bold text-slate-500">
        {label && "Categoría"}
        <select value={cat} onChange={(e) => onChange(unirCategoria(e.target.value, ""))} className={sel}>
          <option value="">Elegí una categoría</option>
          {cats.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-bold text-slate-500">
        {label && "Subcategoría"}
        <select value={sub} disabled={!cat} onChange={(e) => onChange(unirCategoria(cat, e.target.value))} className={sel}>
          <option value="">{cat ? "Elegí una subcategoría" : "Primero la categoría"}</option>
          {subs.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
    </div>
  );
}
