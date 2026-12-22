"use client";

import { useState } from "react";

const INICIAL = [
  { id: 1, quien: "Carla M.", cuando: "Lun 21/12 · 08:20", os: "OSEP", motivo: "Control niño sano", estado: "pendiente" },
  { id: 2, quien: "Diego L.", cuando: "Mié 23/12 · 10:00", os: "OSDE", motivo: "Vacunas", estado: "pendiente" },
  { id: 3, quien: "Sofía R.", cuando: "Jue 24/12 · 15:00", os: "Particular", motivo: "", estado: "aceptado" }
];
const TONO = { pendiente: "bg-amber-50 text-amber-800", aceptado: "bg-menta-50 text-menta-700", rechazado: "bg-red-50 text-red-700" };

// Ejemplo de cómo van a llegar las solicitudes de turno. Hoy la ficha pública solo ofrece llamar o escribir por WhatsApp.
export default function SolicitudesTurno() {
  const [items, setItems] = useState(INICIAL);
  const set = (id, estado) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, estado } : x)));
  const pendientes = items.filter((x) => x.estado === "pendiente").length;
  return (
    <section id="solicitudes" className="scroll-mt-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
      <h2 className="font-extrabold text-base">Solicitudes de turno {pendientes > 0 && <span className="ml-2 text-xs font-bold px-2 py-1 rounded-full bg-amber-50 text-amber-800">{pendientes} nuevas</span>}</h2>
      {items.map((x) => (
        <div key={x.id} className="flex items-center gap-3 text-sm py-2 border-b border-slate-100 dark:border-slate-800 last:border-0 flex-wrap">
          <div className="flex-1 min-w-[200px]"><b>{x.quien}</b> · {x.cuando}<div className="text-slate-500">{x.os}{x.motivo ? ` · ${x.motivo}` : ""}</div></div>
          {x.estado === "pendiente" ? (
            <span className="flex gap-2">
              <button onClick={() => set(x.id, "aceptado")} className="h-9 px-3 rounded-lg bg-menta-700 text-white font-bold">Aceptar</button>
              <button onClick={() => set(x.id, "rechazado")} className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 font-bold">Rechazar</button>
            </span>
          ) : <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${TONO[x.estado]}`}>{x.estado === "aceptado" ? "Aceptado" : "Rechazado"}</span>}
        </div>
      ))}
      <p className="text-xs text-slate-500">Vista de ejemplo: los turnos por la web todavía no funcionan. Por ahora, los pacientes te contactan desde tu ficha. Tu WhatsApp se ve solo si lo aceptás en «Mi ficha».</p>
    </section>
  );
}
