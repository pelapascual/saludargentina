"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Contenedor con desplazamiento horizontal que se nota: flechas a los costados
// y un sombreado cuando hay más contenido para deslizar.
export default function Deslizar({ className = "", fuera = "", children, ...rest }) {
  const ref = useRef(null);
  const [izq, setIzq] = useState(false);
  const [der, setDer] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const upd = () => { setIzq(el.scrollLeft > 4); setDer(el.scrollLeft + el.clientWidth < el.scrollWidth - 4); };
    upd();
    el.addEventListener("scroll", upd, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(upd) : null;
    ro?.observe(el); window.addEventListener("resize", upd);
    return () => { el.removeEventListener("scroll", upd); ro?.disconnect(); window.removeEventListener("resize", upd); };
  }, []);
  const mover = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.7, behavior: "smooth" });
  const flecha = "absolute top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-celeste text-[#0B1A30] shadow-lg flex items-center justify-center";
  return (
    <div className={`relative min-w-0 ${fuera}`}>
      <div ref={ref} className={`overflow-x-auto ${className}`} {...rest}>{children}</div>
      {izq && <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/25 to-transparent rounded-l-xl" />}
      {der && <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/25 to-transparent rounded-r-xl" />}
      {izq && <button type="button" onClick={() => mover(-1)} aria-label="Ver anteriores" className={`${flecha} left-0`}><ChevronLeft className="w-5 h-5" /></button>}
      {der && <button type="button" onClick={() => mover(1)} aria-label="Deslizá para ver más" title="Deslizá para ver más" className={`${flecha} right-0 animate-pulse`}><ChevronRight className="w-5 h-5" /></button>}
    </div>
  );
}
