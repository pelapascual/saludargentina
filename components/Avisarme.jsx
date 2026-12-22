"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing } from "lucide-react";
import { TIPOS, CANALES, findAlerta, upsertAlerta } from "../lib/alertas";

// Botón "Avisarme": el usuario elige qué aviso quiere (turno, precio, stock) y por dónde.
export default function Avisarme({ objetoTipo, objetoId, nombre, link, precio, className = "", wrapClass = "" }) {
  const [open, setOpen] = useState(false);
  const [tipos, setTipos] = useState([]);
  const [canales, setCanales] = useState(["push"]);
  const [precioMax, setPrecioMax] = useState("");
  const [activa, setActiva] = useState(false);
  useEffect(() => {
    const a = findAlerta(objetoTipo, objetoId);
    if (a) { setTipos(a.tipos); setCanales(a.canales); setPrecioMax(a.precioMax || ""); setActiva(true); }
  }, [objetoTipo, objetoId]);
  const tog = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const guardar = () => {
    upsertAlerta({ objetoTipo, objetoId, nombre, link, tipos, canales, precioMax: precioMax ? Number(precioMax) : null });
    setActiva(tipos.length > 0); setOpen(false);
    if (tipos.includes && canales.includes("push") && typeof Notification !== "undefined" && Notification.permission === "default") Notification.requestPermission();
  };
  const Icon = activa ? BellRing : Bell;
  return (
    <span className={`relative inline-block ${wrapClass}`}>
      <button type="button" onClick={() => setOpen(!open)} className={className || "h-11 px-4 rounded-xl border border-noche-3 font-bold flex items-center gap-2"}>
        <Icon className="w-4 h-4" /> {activa ? "Aviso activo" : "Avisarme"}
      </button>
      {open && (
        <div className="absolute z-50 mt-2 right-0 w-72 max-w-[calc(100vw-2rem)] max-sm:fixed max-sm:inset-x-4 max-sm:bottom-20 max-sm:w-auto bg-white dark:bg-slate-900 text-noche dark:text-white border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-4 text-sm grid gap-3">
          <b>Avisarme sobre {nombre}</b>
          <div className="grid gap-1.5">
            {TIPOS[objetoTipo].map(([k, l]) => (
              <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={tipos.includes(k)} onChange={() => tog(tipos, setTipos, k)} /> {l}</label>
            ))}
          </div>
          {tipos.includes("precio") && (
            <label className="grid gap-1 text-xs">Avisame si baja de (opcional)
              <input type="number" value={precioMax} onChange={(e) => setPrecioMax(e.target.value)} placeholder={precio ? `Hoy $${precio}` : "$"} className="h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent" />
            </label>
          )}
          <div className="flex gap-3">
            {CANALES.map(([k, l]) => (
              <label key={k} className="flex items-center gap-1.5"><input type="checkbox" checked={canales.includes(k)} onChange={() => tog(canales, setCanales, k)} /> {l}</label>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={guardar} className="flex-1 h-9 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold">{tipos.length ? "Guardar aviso" : activa ? "Quitar aviso" : "Guardar"}</button>
            <a href="/panel/alertas" className="h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 grid place-items-center text-xs font-bold">Mis alertas</a>
          </div>
        </div>
      )}
    </span>
  );
}
