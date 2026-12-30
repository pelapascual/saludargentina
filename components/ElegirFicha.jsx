"use client";

import { useEffect, useState } from "react";
import { Plus, Store } from "lucide-react";
import NuevaTienda from "./NuevaTienda";
import { api, hasAdminToken } from "../lib/api";

const campo = "h-12 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base";
const btn = "min-h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5";

// Los productos que no son de ningún negocio van a la tienda de Salud Argentina.
export function BotonTienda({ onElegir }) {
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const elegir = async () => {
    setOcupado(true); setMsg("");
    try { onElegir((await api("admin/tienda-propia", { method: "POST", admin: true, body: {} })).ficha); } catch (x) { setMsg(x.message); setOcupado(false); }
  };
  return (
    <>
      <button type="button" disabled={ocupado} onClick={elegir} className={`${btn} disabled:opacity-60`}><Store className="w-4 h-4" /> Tienda de Salud Argentina</button>
      {msg && <p role="status" className="text-sm font-bold">{msg}</p>}
    </>
  );
}

// Las tiendas que ya tienen productos y la última que se usó, para elegirlas con un toque
const ULTIMA = "sa_ultima_tienda";
const PROPIA = "Tienda Salud Argentina"; // tiene su propio botón
const recordar = (f) => { try { localStorage.setItem(ULTIMA, JSON.stringify({ id: f.id, nombre: f.nombre })); } catch {} };
function useTiendas() {
  const [tiendas, setTiendas] = useState([]);
  useEffect(() => {
    let ultima = null; try { ultima = JSON.parse(localStorage.getItem(ULTIMA)); } catch {}
    const armar = (xs) => setTiendas([...new Map([...(ultima ? [ultima] : []), ...xs].filter((x) => x?.id && x.nombre && x.nombre !== PROPIA).map((x) => [String(x.id), x])).values()].slice(0, 12));
    armar([]);
    if (hasAdminToken()) api("admin/productos", { method: "POST", admin: true, body: {} }).then((r) => armar([...r.negocios].sort((a, b) => b.n - a.n))).catch(() => {});
  }, []);
  return tiendas;
}

// Elegir a qué ficha van los productos: una tienda que ya está, la propia, o una nueva que se crea ahí mismo.
// Con «servicio» se buscan también profesionales e instituciones, y las tiendas quedan de lado.
export function ElegirFicha({ value, onChange, servicio = false }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState(null); // null: todavía no se buscó
  const [creando, setCreando] = useState(false);
  const tiendas = useTiendas();
  useEffect(() => {
    setRes(null);
    if (q.trim().length < 2 || !hasAdminToken()) return;
    let vigente = true;
    const t = setTimeout(() => api("admin/entidades", { method: "POST", admin: true, body: { lista: "", q: q.trim() } }).then((x) => vigente && setRes(x.filas.slice(0, 6))).catch(() => {}), 300);
    return () => { vigente = false; clearTimeout(t); };
  }, [q]);
  const elegir = (f) => { recordar(f); setQ(""); setCreando(false); onChange(f); };
  if (value) return (
    <div className="text-sm">
      <p className="flex flex-wrap items-center gap-2"><span className="text-base">{value.nueva ? "Tienda creada: " : "Tienda: "}<b>{value.nombre}</b></span> <button type="button" onClick={() => onChange(null)} className={btn}>Cambiar</button></p>
      {value.aviso && <p className="mt-1 font-bold text-amber-800 dark:text-amber-300">{value.aviso}</p>}
      {(value.sinContacto || value.aviso) && <p className="mt-1">{value.sinContacto && "La tienda todavía no tiene WhatsApp ni teléfono, así que nadie puede consultar por los productos. "}<a href={`/panel/mi-ficha/?id=${value.id}`} target="_blank" rel="noopener noreferrer" className="font-bold text-celeste-600 hover:underline">Completar los datos de la tienda</a></p>}
    </div>
  );
  if (creando) return <NuevaTienda servicio={servicio} nombre={q.trim()} onCreada={elegir} onCancelar={() => setCreando(false)} />;
  const buscador = <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={servicio ? "Buscar quién lo ofrece" : "Buscar la tienda"} placeholder={servicio ? "Escribí el nombre del profesional, centro o negocio" : "O buscá otra por nombre"} className={`${campo} w-full`} />;
  return (
    <div className="grid gap-2 w-full">
      {servicio && buscador}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setCreando(true)} className={`${btn} !border-celeste-600 text-celeste-600`}><Plus className="w-4 h-4" /> {servicio ? "Crear un lugar nuevo" : "Crear tienda nueva"}</button>
        {!servicio && <BotonTienda onElegir={onChange} />}
        {!servicio && tiendas.map((x) => <button key={x.id} type="button" onClick={() => elegir({ id: Number(x.id), nombre: x.nombre })} className={`${btn} max-w-full`}><span className="truncate">{x.nombre}</span></button>)}
      </div>
      {!servicio && buscador}
      {res?.length > 0 && <div className="w-full grid gap-1">{res.map((f) => <button key={f.id} type="button" onClick={() => elegir(f)} className="text-left px-3 py-2 min-h-11 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-celeste-600 text-sm truncate"><b>{f.nombre}</b> <span className="text-slate-500">· {f.zona || f.provincia || "sin zona"}</span></button>)}</div>}
      {res?.length === 0 && <p className="text-sm">No encontramos a nadie con ese nombre. <button type="button" onClick={() => setCreando(true)} className="font-bold text-celeste-600 underline">Crear «{q.trim()}»</button></p>}
    </div>
  );
}
