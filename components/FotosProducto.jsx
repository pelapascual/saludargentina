"use client";

import { Camera, Star, X } from "lucide-react";

export const MAX_FOTOS = 8; // lo mismo que en public/api/planes.php (fotos_producto)

// Fotos de un producto, al cargarlo o editarlo. La primera es la portada: la que se ve en los listados.
//   fotos: direcciones para mostrar · onAgregar(archivos) · onQuitar(i) · onPortada(i)
export default function FotosProducto({ fotos, onAgregar, onQuitar, onPortada, ocupado = false }) {
  const btn = "absolute w-9 h-9 rounded-full bg-white/95 text-noche grid place-items-center shadow disabled:opacity-60";
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-2">
        {fotos.map((u, i) => (
          <div key={u} className="relative w-28 h-28 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white">
            <img src={u} alt={`Foto ${i + 1}`} className="w-full h-full object-contain" />
            {i === 0 && fotos.length > 1 && <span className="absolute bottom-1 left-1 text-xs font-extrabold bg-menta text-noche px-1.5 py-0.5 rounded">Portada</span>}
            {i > 0 && <button type="button" disabled={ocupado} onClick={() => onPortada(i)} aria-label={`Usar la foto ${i + 1} de portada`} title="Usar de portada" className={`${btn} bottom-1 left-1`}><Star className="w-4 h-4" /></button>}
            <button type="button" disabled={ocupado} onClick={() => onQuitar(i)} aria-label={`Quitar la foto ${i + 1}`} title="Quitar" className={`${btn} top-1 right-1`}><X className="w-4 h-4" /></button>
          </div>
        ))}
        {fotos.length < MAX_FOTOS && (
          <label className={`w-28 h-28 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center gap-1 cursor-pointer text-slate-500 text-sm font-bold text-center focus-within:border-celeste-600 ${ocupado ? "opacity-60 pointer-events-none" : ""}`}>
            <Camera className="w-7 h-7" aria-hidden="true" />{fotos.length ? "Sumar otra" : "Poner fotos"}
            <input type="file" accept="image/*" multiple disabled={ocupado} className="sr-only" onChange={(e) => { const f = [...(e.target.files || [])]; e.target.value = ""; if (f.length) onAgregar(f); }} />
          </label>
        )}
      </div>
      <p className="text-xs text-slate-500">Hasta {MAX_FOTOS} fotos de este producto.{fotos.length > 1 && " Con la ★ elegís la portada."}</p>
    </div>
  );
}

// Lleva la foto i al primer lugar
export const alFrente = (xs, i) => [xs[i], ...xs.filter((_, j) => j !== i)];
