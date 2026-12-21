"use client";
// Curva de crecimiento de un chico sobre los patrones de la OMS (0 a 5 años).
// Bandas grises: entre los percentiles 3 y 97, y entre 15 y 85; línea del medio: percentil 50.
// Los puntos celestes son las medidas cargadas por la familia.
import { useState } from "react";
import { valorEn, percentil, mesesEntre, PERCENTILES, INDICADORES, MESES_MAX } from "../lib/curvasOMS";

const W = 440, H = 300, PAD = { l: 34, r: 34, t: 14, b: 38 };

export default function CurvaCrecimiento({ hijo, ind }) {
  const [hover, setHover] = useState(null);
  const sexo = hijo.sexo, campo = INDICADORES[ind].campo, unidad = INDICADORES[ind].unidad;
  const puntos = (hijo.medidas || []).filter((x) => Number(x[campo]) > 0)
    .map((x) => ({ ...x, meses: mesesEntre(hijo.nacimiento, x.fecha), v: Number(x[campo]) }))
    .filter((x) => x.meses >= 0 && x.meses <= MESES_MAX).sort((a, b) => a.meses - b.meses);
  const edad = Math.min(MESES_MAX, mesesEntre(hijo.nacimiento, new Date().toISOString().slice(0, 10)));
  const xMax = Math.min(MESES_MAX, Math.max(12, Math.ceil((Math.max(edad, ...puntos.map((p) => p.meses)) + 3) / 6) * 6));
  const meses = Array.from({ length: xMax * 2 + 1 }, (_, i) => i / 2);
  const linea = (z) => meses.map((m) => [m, valorEn(sexo, ind, m, z)]);
  const curvas = Object.fromEntries(PERCENTILES.map(([p, z]) => [p, linea(z)]));
  const yVals = [...curvas[3].map((c) => c[1]), ...curvas[97].map((c) => c[1]), ...puntos.map((p) => p.v)];
  const yMin = Math.floor(Math.min(...yVals) * 0.95), yMax = Math.ceil(Math.max(...yVals) * 1.02);
  const X = (m) => PAD.l + (m / xMax) * (W - PAD.l - PAD.r);
  const Y = (v) => H - PAD.b - ((v - yMin) / (yMax - yMin)) * (H - PAD.t - PAD.b);
  const path = (c) => c.map(([m, v], i) => `${i ? "L" : "M"}${X(m).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  const banda = (a, b) => path(curvas[a]) + curvas[b].slice().reverse().map(([m, v]) => `L${X(m).toFixed(1)},${Y(v).toFixed(1)}`).join("") + "Z";
  const pasoX = xMax <= 24 ? 3 : 6, ticksX = Array.from({ length: Math.floor(xMax / pasoX) + 1 }, (_, i) => i * pasoX);
  const pasoY = Math.max(1, Math.round((yMax - yMin) / 6)), ticksY = []; for (let v = Math.ceil(yMin / pasoY) * pasoY; v <= yMax; v += pasoY) ticksY.push(v);

  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto text-slate-400" role="img" aria-label={`Curva de ${INDICADORES[ind].nombre.toLowerCase()} de ${hijo.nombre} con los percentiles de la OMS`}>
        {ticksY.map((v) => <g key={v}><line x1={PAD.l} x2={W - PAD.r} y1={Y(v)} y2={Y(v)} stroke="currentColor" strokeOpacity=".18" /><text x={PAD.l - 6} y={Y(v) + 4} textAnchor="end" fontSize="13" fill="currentColor">{v}</text></g>)}
        {ticksX.map((m) => <text key={m} x={X(m)} y={H - PAD.b + 17} textAnchor="middle" fontSize="13" fill="currentColor">{m}</text>)}
        <text x={(PAD.l + W - PAD.r) / 2} y={H - 2} textAnchor="middle" fontSize="13" fill="currentColor">Edad en meses</text>
        <text x={2} y={PAD.t + 4} fontSize="13" fill="currentColor">{unidad}</text>
        <path d={banda(3, 97)} fill="currentColor" fillOpacity=".12" />
        <path d={banda(15, 85)} fill="currentColor" fillOpacity=".16" />
        <path d={path(curvas[50])} fill="none" stroke="currentColor" strokeOpacity=".7" strokeWidth="1.5" strokeDasharray="4 3" />
        {PERCENTILES.filter(([p]) => p !== 15 && p !== 85).map(([p]) => { const u = curvas[p][curvas[p].length - 1]; return <text key={p} x={W - PAD.r + 4} y={Y(u[1]) + 4} fontSize="12" fill="currentColor">P{p}</text>; })}
        {puntos.length > 1 && <path d={puntos.map((p, i) => `${i ? "L" : "M"}${X(p.meses)},${Y(p.v)}`).join("")} fill="none" stroke="#1C8FC7" strokeWidth="2" />}
        {puntos.map((p) => (
          <g key={p.fecha} onMouseEnter={() => setHover(p)} onMouseLeave={() => setHover(null)} onClick={() => setHover(hover === p ? null : p)} className="cursor-pointer">
            <circle cx={X(p.meses)} cy={Y(p.v)} r="14" fill="transparent" />
            <circle cx={X(p.meses)} cy={Y(p.v)} r="4.5" fill="#1C8FC7" stroke="white" strokeWidth="2" />
          </g>
        ))}
      </svg>
      {hover && (() => { const pc = percentil(sexo, ind, hover.meses, hover.v); return (
        <div className="absolute top-2 left-14 rounded-xl bg-noche text-white text-sm px-3 py-2 shadow-lg pointer-events-none">
          <b>{hover.v} {unidad}</b> · {hover.fecha.split("-").reverse().join("/")}<br />{Math.floor(hover.meses)} meses{pc && ` · percentil ${Math.round(pc.p)}`}
        </div>); })()}
      <figcaption className="text-xs text-slate-500 mt-1">Zona gris clara: entre los percentiles 3 y 97. Zona gris oscura: entre 15 y 85. Línea punteada: percentil 50. Puntos celestes: las medidas de {hijo.nombre}.</figcaption>
    </figure>
  );
}
