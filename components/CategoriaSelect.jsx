"use client";

import { useEffect, useState } from "react";
import { listaCategorias, listaSubcategorias, separarCategoria, unirCategoria, cargarCategorias } from "../lib/categorias";

// Dos listas desplegables: categoría y subcategoría, según el tipo (producto, servicio o profesional).
export default function CategoriaSelect({ tipo, valor, onChange, className = "", label = true }) {
  const [, setV] = useState(0);
  useEffect(() => {
    const re = () => setV((v) => v + 1);
    cargarCategorias().then(re); window.addEventListener("salud:categorias", re);
    return () => window.removeEventListener("salud:categorias", re);
  }, []);
  const { cat, sub } = separarCategoria(valor);
  // Si el valor guardado no está en la lista (por ejemplo, vino de una importación), igual se muestra
  const cats = [...listaCategorias(tipo), ...(cat && !listaCategorias(tipo).includes(cat) ? [cat] : [])];
  const subs = [...listaSubcategorias(tipo, cat), ...(sub && !listaSubcategorias(tipo, cat).includes(sub) ? [sub] : [])];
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
