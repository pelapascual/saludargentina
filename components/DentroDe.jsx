"use client";

import { useState } from "react";
import { Building2, Plus, X } from "lucide-react";
import { api, syncDirectorio } from "../lib/api";
import { buscarLugares, mismaUbicacion, ubicacionDe } from "../lib/dentro";

const inp = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-normal text-noche dark:text-slate-100 w-full";
const btn2 = "min-h-11 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold inline-flex items-center gap-1.5 text-left disabled:opacity-60";
// Lo que se puede crear desde acá: lugares que suelen tener otros adentro
const QUE_ES = [["servicio", "shopping", "Centro comercial"], ["centro", "centro", "Centro médico"], ["centro", "clinica", "Clínica"], ["centro", "hospital", "Hospital"]];

// «Está dentro de otro lugar»: se elige de la guía o se escribe el nombre. valor: { id, nombre, detalle } o null.
// ubicacion: dirección, zona y punto actuales de la ficha. onElegir(lugar) avisa cuál se eligió; onUbicacion(datos) copia los del lugar.
export default function DentroDe({ valor, onChange, lugares, ubicacion = {}, onElegir, onUbicacion, admin = false }) {
  const [q, setQ] = useState("");
  const [que, setQue] = useState(0);
  const [creando, setCreando] = useState(false);
  const [err, setErr] = useState("");
  const nombre = q.trim();
  const sug = buscarLugares(q, lugares);
  const lugar = valor?.id ? lugares.find((x) => x.id === valor.id) : null;
  const elegir = (x) => { onChange({ id: x.id, nombre: x.name, detalle: valor?.detalle || "" }); onElegir?.(x); setQ(""); };

  // Superadmin: crea la ficha del lugar con la dirección y el punto que ya tenga esta
  const crear = async () => {
    setCreando(true); setErr("");
    const [type, subtipo, category] = QUE_ES[que];
    const { address, zone, provincia, lat, lng } = ubicacion;
    try {
      const r = await api("admin/importar", { method: "POST", admin: true, body: { tipo: type === "centro" ? "lugares" : "negocios", filas: [{ name: nombre, type, subtipo, category, provincia: provincia || "Mendoza", plan: "Básico",
        ...(address ? { address } : {}), ...(zone ? { zone } : {}), ...(lat && lng ? { lat, lng } : {}) }] } });
      onChange({ id: r.id, nombre, detalle: "" }); setQ("");
      syncDirectorio(true);
    } catch (x) { setErr(`No se pudo crear: ${x.message}`); }
    setCreando(false);
  };

  if (valor) return (
    <div className="flex flex-col gap-3 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
      <div className="flex items-start gap-2.5">
        <Building2 className="w-5 h-5 mt-0.5 shrink-0" />
        <p className="flex-1 min-w-0 text-sm"><span className="text-slate-500">Está dentro de</span> <b>{lugar?.name || valor.nombre}</b>
          {!valor.id && <span className="block text-slate-500">Se muestra solo el nombre, porque no tiene ficha en la guía.</span>}
          {admin && valor.id && <a href={`/panel/mi-ficha/?id=${valor.id}`} target="_blank" rel="noopener noreferrer" className="block font-bold underline py-1">Editar la ficha de ese lugar</a>}
        </p>
        <button type="button" onClick={() => onChange(null)} aria-label="Quitar: no está dentro de otro lugar" className="p-2 -m-1 text-slate-500"><X className="w-5 h-5" /></button>
      </div>
      <label className="flex flex-col gap-1 text-xs font-bold text-slate-500">Piso, local o consultorio (opcional)
        <input className={inp} maxLength={120} value={valor.detalle || ""} onChange={(e) => onChange({ ...valor, detalle: e.target.value })} placeholder="Ej: Local 24, planta baja" />
      </label>
      {lugar && onUbicacion && Object.keys(ubicacionDe(lugar)).some((k) => k === "address" || k === "lat") && (mismaUbicacion(ubicacion, lugar)
        ? <p className="text-sm font-bold text-menta-700 dark:text-menta">✓ Con la dirección{ubicacionDe(lugar).lat ? " y el punto del mapa" : ""} de ese lugar.</p>
        : <button type="button" onClick={() => onUbicacion(ubicacionDe(lugar))} className={`${btn2} self-start`}>Usar la dirección{ubicacionDe(lugar).lat ? " y el punto del mapa" : ""} de {lugar.name}</button>)}
    </div>
  );

  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-xs font-bold text-slate-500">¿Está dentro de otro lugar? (opcional)
        <input className={inp} maxLength={190} value={q} onChange={(e) => { setQ(e.target.value); setErr(""); }} placeholder="Buscá el centro comercial, la clínica o el edificio" />
      </label>
      {sug.map((x) => <button key={x.id} type="button" onClick={() => elegir(x)} className="text-left text-sm px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800"><b>{x.name}</b> <span className="text-slate-500">{[x.address, x.zone].filter(Boolean).join(", ")}</span></button>)}
      {nombre.length > 2 && (
        <div className="flex flex-col gap-2 border border-slate-200 dark:border-slate-700 rounded-xl p-3">
          <p className="text-sm font-bold">{sug.length ? "¿No es ninguno de esos?" : `No encontré «${nombre}» en la guía.`}</p>
          <div className="flex flex-wrap gap-2">
            {admin && <>
              <select value={que} onChange={(e) => setQue(Number(e.target.value))} aria-label="Qué es ese lugar" className={`${inp} !w-auto`}>{QUE_ES.map((o, i) => <option key={o[1]} value={i}>{o[2]}</option>)}</select>
              <button type="button" onClick={crear} disabled={creando} className={btn2}><Plus className="w-4 h-4 shrink-0" /> {creando ? "Creando..." : `Crear la ficha de «${nombre}»`}</button>
            </>}
            <button type="button" onClick={() => { onChange({ id: null, nombre, detalle: "" }); setQ(""); }} className={btn2}>{admin ? "Poner solo el nombre" : `Poner «${nombre}»`}</button>
          </div>
        </div>
      )}
      {err && <p role="alert" className="text-sm font-bold text-red-700 dark:text-red-400">{err}</p>}
    </div>
  );
}
