"use client";

import { useState } from "react";
import { CalendarCheck, X } from "lucide-react";

// Agenda de ejemplo; con base de datos sale de "Mi agenda" del profesional
export const DISPONIBLE = [
  { dia: "Lun 21/12", horas: ["08:00", "08:20", "09:40", "11:00"] },
  { dia: "Mié 23/12", horas: ["08:40", "10:00", "12:20"] },
  { dia: "Jue 24/12", horas: ["15:00", "16:30", "18:00"] }
];

// lugares: sedes donde atiende el profesional ({ nombre, direccion }). Si tiene más de una, se elige antes del día y la hora.
export default function PedirTurno({ nombre, obrasSociales = [], lugares = [], label, className, presetDia = 0, presetHora = null }) {
  const [open, setOpen] = useState(false);
  const [lugar, setLugar] = useState(0);
  const [dia, setDia] = useState(presetDia);
  const [hora, setHora] = useState(presetHora);
  const [enviado, setEnviado] = useState(false);

  const cerrar = () => { setOpen(false); setEnviado(false); };

  return (
    <>
      <button onClick={() => { setDia(presetDia); setHora(presetHora); setLugar(0); setOpen(true); }} className={className || "h-11 px-4 rounded-xl bg-menta text-[#0B1A30] font-extrabold flex items-center gap-2"}>
        {label || <><CalendarCheck className="w-4 h-4" /> Pedir turno</>}
      </button>
      {open && (
        <div className="fixed inset-0 z-[1000] bg-noche/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Pedir turno con ${nombre}`}>
          <div className="bg-white dark:bg-slate-900 text-noche dark:text-slate-100 rounded-3xl p-6 w-full max-w-md flex flex-col gap-4">
            <div className="flex justify-between items-start gap-3">
              <div><h2 className="text-xl font-extrabold">Pedir turno</h2><p className="text-sm text-slate-500">{nombre}</p></div>
              <button onClick={cerrar} aria-label="Cerrar" className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-5 h-5" /></button>
            </div>
            {enviado ? (
              <div className="rounded-2xl bg-menta-50 text-noche p-5 flex flex-col gap-2">
                <b className="text-lg">¡Solicitud enviada!</b>
                <p className="text-sm">Pediste el {DISPONIBLE[dia].dia} a las {hora}{lugares.length > 1 ? ` en ${lugares[lugar]?.nombre}` : ""}. Le avisamos por mail al profesional y te notificamos cuando lo acepte o te proponga otro horario.</p>
                <p className="text-sm font-bold">Estado: pendiente de confirmación</p>
              </div>
            ) : (
              <>
                {lugares.length > 1 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-semibold">Dónde querés atenderte</span>
                    {lugares.map((l, k) => (
                      <button key={k} onClick={() => setLugar(k)} className={`text-left p-3 rounded-xl border text-sm ${k === lugar ? "border-celeste bg-celeste-50 dark:bg-slate-800 font-bold" : "border-slate-300 dark:border-slate-700"}`}>
                        <span className="block">{l.nombre}</span>
                        {l.direccion && <span className="block text-xs text-slate-500">📍 {l.direccion}</span>}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 flex-wrap">
                  {DISPONIBLE.map((d, k) => (
                    <button key={d.dia} onClick={() => { setDia(k); setHora(null); }} className={`h-10 px-3 rounded-xl text-sm font-bold ${k === dia ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{d.dia}</button>
                  ))}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {DISPONIBLE[dia].horas.map((h) => (
                    <button key={h} onClick={() => setHora(h)} className={`h-10 rounded-xl text-sm font-bold ${h === hora ? "bg-celeste text-[#0B1A30]" : "bg-slate-100 dark:bg-slate-800"}`}>{h}</button>
                  ))}
                </div>
                <label className="text-sm font-semibold flex flex-col gap-1">Obra social
                  <select className="h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent">
                    {[...obrasSociales, "Particular"].map((o) => <option key={o}>{o}</option>)}
                  </select>
                </label>
                <label className="text-sm font-semibold flex flex-col gap-1">Motivo (opcional)
                  <input className="h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent" placeholder="Ej: control anual" />
                </label>
                <button disabled={!hora} onClick={() => setEnviado(true)} className="h-12 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-extrabold disabled:opacity-40">
                  {hora ? `Pedir turno ${DISPONIBLE[dia].dia} ${hora}` : "Elegí un horario"}
                </button>
                <p className="text-xs text-slate-500">Vista de ejemplo: la solicitud todavía no se envía. La disponibilidad se va a cargar por cada lugar. Funciona cuando el sitio tenga base de datos y avisos por mail.</p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
