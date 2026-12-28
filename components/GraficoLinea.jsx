"use client";

import { useEffect, useRef, useState } from "react";

const ALTO = 220, M = { t: 16, r: 14, b: 26, l: 46 };

// Marcas redondas para el eje: 0 / 5 / 10, 0 / 200 / 400...
function marcas(max, tiempo) {
  if (tiempo) { const p = [15, 30, 60, 120, 300, 600, 1800].find((x) => max / x <= 4) || 3600; return Array.from({ length: Math.max(1, Math.ceil(max / p)) + 1 }, (_, i) => i * p); }
  const base = 10 ** Math.floor(Math.log10(Math.max(1, max / 4)));
  const p = [1, 2, 5, 10].map((x) => x * base).find((x) => max / x <= 4) || base * 10;
  return Array.from({ length: Math.max(1, Math.ceil(max / p)) + 1 }, (_, i) => i * p);
}

// Una sola línea en el tiempo. puntos: [{ x: "12 dic", largo: "viernes 12 de diciembre", y: 40 }]
export default function GraficoLinea({ puntos, nombre, fmt, tiempo = false }) {
  const caja = useRef(null);
  const [ancho, setAncho] = useState(640);
  const [i, setI] = useState(null);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setAncho(Math.max(260, e.contentRect.width)));
    o.observe(caja.current); return () => o.disconnect();
  }, []);
  useEffect(() => setI(null), [puntos]);

  const ejeY = marcas(Math.max(...puntos.map((p) => p.y), 0), tiempo), tope = ejeY[ejeY.length - 1];
  const w = ancho - M.l - M.r, h = ALTO - M.t - M.b, n = puntos.length;
  const X = (k) => M.l + (n > 1 ? (k / (n - 1)) * w : w / 2), Y = (v) => M.t + h - (v / tope) * h;
  const linea = puntos.map((p, k) => `${k ? "L" : "M"}${X(k).toFixed(1)},${Y(p.y).toFixed(1)}`).join("");
  const cada = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 64))));
  const mover = (e) => { const r = caja.current.getBoundingClientRect(); setI(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - M.l) / w) * (n - 1) || 0)))); };
  const tecla = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault(); setI((v) => Math.max(0, Math.min(n - 1, (v ?? (e.key === "ArrowRight" ? -1 : n)) + (e.key === "ArrowRight" ? 1 : -1))));
  };
  const p = i !== null ? puntos[i] : null;

  return (
    <div ref={caja} className="relative text-celeste-600 dark:text-celeste select-none">
      <svg width={ancho} height={ALTO} role="img" tabIndex={0} aria-label={`${nombre} en el tiempo. Los números están en la tabla de abajo.`} className="block outline-none focus-visible:ring-2 focus-visible:ring-menta rounded-lg touch-pan-y"
        onPointerMove={mover} onPointerDown={mover} onPointerLeave={() => setI(null)} onBlur={() => setI(null)} onKeyDown={tecla}>
        {ejeY.map((v) => (
          <g key={v}>
            <line x1={M.l} x2={ancho - M.r} y1={Y(v)} y2={Y(v)} className={v ? "stroke-slate-200 dark:stroke-slate-800" : "stroke-slate-400 dark:stroke-slate-600"} />
            <text x={M.l - 8} y={Y(v) + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[12px] tabular-nums">{fmt(v)}</text>
          </g>
        ))}
        {puntos.map((q, k) => k % cada === 0 && <text key={k} x={X(k)} y={ALTO - 6} textAnchor={n > 1 && k === 0 ? "start" : X(k) > ancho - 40 ? "end" : "middle"} className="fill-slate-500 dark:fill-slate-400 text-[12px]">{q.x}</text>)}
        {n > 1 && <path d={`${linea}L${X(n - 1)},${Y(0)}L${X(0)},${Y(0)}Z`} fill="currentColor" opacity="0.1" />}
        <path d={linea} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {p && <line x1={X(i)} x2={X(i)} y1={M.t} y2={Y(0)} className="stroke-slate-400 dark:stroke-slate-500" />}
        <circle cx={X(i ?? n - 1)} cy={Y(puntos[i ?? n - 1].y)} r="5" fill="currentColor" strokeWidth="2" className="stroke-white dark:stroke-slate-900" />
      </svg>
      {p && (
        <div role="status" className="absolute top-0 pointer-events-none rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md px-3 py-2 text-noche dark:text-slate-100 whitespace-nowrap"
          style={X(i) > ancho / 2 ? { right: ancho - X(i) + 10 } : { left: X(i) + 10 }}>
          <b className="block text-base leading-tight">{fmt(p.y)}</b>
          <span className="text-xs text-slate-500 dark:text-slate-400">{nombre} · {p.largo}</span>
        </div>
      )}
    </div>
  );
}
