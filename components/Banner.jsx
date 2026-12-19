"use client";

import { useEffect, useState } from "react";

// Muestra un banner activo del espacio (si hay). El clic pasa por /api para contarlo.
export default function Banner({ espacio, zona = "", className = "" }) {
  const [a, setA] = useState(null);
  useEffect(() => {
    fetch(`/api/?r=anuncios&espacio=${encodeURIComponent(espacio)}&zona=${encodeURIComponent(zona)}`)
      .then((r) => r.json()).then((r) => setA(r.anuncios?.[0] || null)).catch(() => {});
  }, [espacio, zona]);
  if (!a) return null;
  return (
    <a href={`/api/?r=clic&id=${a.id}`} rel="sponsored noopener" className={`block relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 ${className}`}>
      <img src={a.imagen} alt={a.titulo || a.anunciante} className="w-full h-auto block" loading="lazy" />
      <span className="absolute top-2 right-2 text-[10px] font-bold uppercase tracking-wider bg-black/50 text-white px-2 py-0.5 rounded-md">Publicidad</span>
    </a>
  );
}
