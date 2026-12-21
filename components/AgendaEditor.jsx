"use client";

import { useState } from "react";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const aMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
// Cada día es una lista de franjas: [["08:00","13:00"],["16:00","20:00"]] (hasta dos por día)
const INICIAL = [
  { lugar: "Consultorio Luján", dias: { Lun: [["08:00", "13:00"], ["16:00", "20:00"]], Mié: [["08:00", "13:00"]] }, duracion: 20 },
  { lugar: "Clínica Chacras Salud", dias: { Jue: [["15:00", "20:00"]] }, duracion: 30 }
];

// Días y franjas horarias por lugar. Por ahora queda en la pantalla; se guarda cuando haya base de datos.
export default function AgendaEditor() {
  const [lugares, setLugares] = useState(INICIAL);
  const [i, setI] = useState(0);
  const l = lugares[i];

  const update = (fn) => setLugares((ls) => ls.map((x, k) => (k === i ? fn(structuredClone(x)) : x)));
  const toggle = (d) => update((x) => { if (x.dias[d]) delete x.dias[d]; else x.dias[d] = [["09:00", "13:00"]]; return x; });
  const setHora = (d, f, k, v) => update((x) => { x.dias[d][f][k] = v; return x; });
  const sumarFranja = (d) => update((x) => { x.dias[d].push(["16:00", "20:00"]); return x; });
  const quitarFranja = (d, f) => update((x) => { x.dias[d].splice(f, 1); if (!x.dias[d].length) delete x.dias[d]; return x; });

  const resumen = (x) => {
    const ds = DIAS.filter((d) => x.dias[d]);
    if (!ds.length) return "Sin días cargados";
    return ds.map((d) => `${d} ${x.dias[d].map(([a, b]) => `${a}–${b}`).join(" y ")}`).join(" · ");
  };
  const turnos = DIAS.reduce((acc, d) => {
    return acc + (l.dias[d] || []).reduce((n, [a, b]) => n + Math.max(0, Math.floor((aMin(b) - aMin(a)) / l.duracion)), 0);
  }, 0);

  return (
    <section id="mi-agenda" className="scroll-mt-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex justify-between items-center gap-3 flex-wrap">
        <h2 className="font-extrabold text-base">Mi agenda: días y horarios</h2>
        <div className="flex gap-2 flex-wrap">
          {lugares.map((x, k) => (
            <button key={x.lugar} onClick={() => setI(k)} className={`h-9 px-3 rounded-full text-sm font-bold ${k === i ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{x.lugar}</button>
          ))}
        </div>
      </div>
      <div className="grid gap-2">
        {DIAS.map((d) => {
          const on = !!l.dias[d];
          return (
            <div key={d} className="flex items-center gap-3 flex-wrap text-sm">
              <label className="flex items-center gap-2 w-24 font-bold">
                <input type="checkbox" checked={on} onChange={() => toggle(d)} className="w-5 h-5 accent-[#0E7A55]" /> {d}
              </label>
              {on ? (
                <span className="flex items-center gap-x-4 gap-y-2 flex-wrap">
                  {l.dias[d].map(([a, b], f) => (
                    <span key={f} className="flex items-center gap-2">
                      {f > 0 && <span className="font-bold">y</span>}
                      <label className="sr-only" htmlFor={`${d}-${f}-a`}>Desde</label>
                      <input id={`${d}-${f}-a`} type="time" value={a} onChange={(e) => setHora(d, f, 0, e.target.value)} className="h-10 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent" />
                      <span>a</span>
                      <label className="sr-only" htmlFor={`${d}-${f}-b`}>Hasta</label>
                      <input id={`${d}-${f}-b`} type="time" value={b} onChange={(e) => setHora(d, f, 1, e.target.value)} className="h-10 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent" />
                      {l.dias[d].length > 1 && <button type="button" onClick={() => quitarFranja(d, f)} aria-label="Quitar este horario" className="h-10 px-2 text-red-700 font-bold">×</button>}
                    </span>
                  ))}
                  {l.dias[d].length < 2 && <button type="button" onClick={() => sumarFranja(d)} className="h-10 px-3 rounded-full border border-slate-300 dark:border-slate-700 font-bold">+ Otro horario (ej. de tarde)</button>}
                </span>
              ) : <span className="text-slate-400">No atiendo</span>}
            </div>
          );
        })}
      </div>
      <label className="flex items-center gap-2 text-sm">
        Cada turno dura
        <select value={l.duracion} onChange={(e) => update((x) => { x.duracion = Number(e.target.value); return x; })} className="h-10 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent">
          {[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m} min</option>)}
        </select>
        <span className="text-slate-500">· {turnos} turnos por semana en este lugar</span>
      </label>
      <div className="rounded-xl bg-menta-50 text-noche p-4 text-sm">
        <b>Así lo ve el paciente en tu ficha:</b>
        {lugares.map((x) => <div key={x.lugar} className="mt-1">📍 {x.lugar}: {resumen(x)}</div>)}
        <div className="mt-2 text-slate-600">Cuando alguien te escribe o pide turno, ya sabe qué días y en qué horario atendés.</div>
      </div>
      <p className="text-xs text-slate-500">Vista de ejemplo: los cambios todavía no se guardan. Se guardan cuando el sitio tenga base de datos.</p>
    </section>
  );
}
