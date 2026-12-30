"use client";

import { useEffect, useState } from "react";
import { api, syncDirectorio } from "../lib/api";
import { DEPARTAMENTOS } from "../lib/departamentos";
import { NUEVAS, claveTipo, parecidas, sugerirTipo } from "../lib/lugares";
import { loadAppData } from "../lib/store";

const inp = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base w-full min-w-0 font-normal text-noche dark:text-slate-100";
const L = ({ t, children, className = "" }) => <label className={`flex flex-col gap-1 text-sm font-bold text-slate-600 dark:text-slate-300 min-w-0 ${className}`}>{t}{children}</label>;
const COMERCIOS = NUEVAS.comercios.filter((t) => t[1] !== "shopping");

// Superadmin: crear una tienda con lo mínimo, sin salir de la carga de productos. El resto se completa después en su ficha.
export default function NuevaTienda({ nombre = "", servicio = false, onCreada, onCancelar }) {
  const OPCIONES = servicio ? [...NUEVAS.instituciones, ...COMERCIOS] : COMERCIOS; // un servicio también lo da un centro o una clínica
  const [d, setD] = useState({ name: nombre, tipo: "", whatsapp: "", local: true, address: "", zone: "" });
  const [fichas, setFichas] = useState([]);
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => { syncDirectorio().finally(() => setFichas(loadAppData().entities || [])); }, []);
  const set = (c) => setD((x) => ({ ...x, ...c }));
  const sugerido = sugerirTipo(d.name), tipo = d.tipo || (OPCIONES.some((t) => claveTipo(t) === sugerido) ? sugerido : "servicio:");
  const repetidas = d.name.trim().length > 2 ? parecidas({ name: d.name, phone: d.whatsapp, address: d.local ? d.address : "", zone: d.local ? d.zone : "" }, fichas) : [];

  const crear = async (e) => {
    e.preventDefault(); if (ocupado) return;
    setOcupado(true); setMsg("");
    const op = OPCIONES.find((t) => claveTipo(t) === tipo), name = d.name.trim(), avisos = [];
    let id;
    try { id = (await api("admin/entidad-nueva", { method: "POST", admin: true, body: { nombre: name, tipo: op[0], subtipo: op[1], categoria: op[2] } })).id; }
    catch (x) { setMsg(x.message); setOcupado(false); return; }
    // La tienda ya existe: si algo de acá falla se avisa, pero no se crea otra vez
    const campos = { whatsapp: d.whatsapp.trim() };
    if (!d.local) campos.venta = { local: false, envio: "pais" };
    else {
      campos.address = d.address.trim(); campos.zone = d.zone;
      if (campos.address.length > 4) {
        const r = await api("ubicar-direccion", { method: "POST", admin: true, body: { direccion: campos.address, zona: d.zone, provincia: "Mendoza" } }).catch(() => null);
        if (r?.opciones?.length === 1 && r.tipo === "exacta") { campos.lat = r.opciones[0].lat; campos.lng = r.opciones[0].lng; }
        else avisos.push("No encontramos la dirección exacta en el mapa: falta marcar el punto.");
      }
    }
    try { await api("mi/ficha", { method: "POST", admin: true, body: { id, campos } }); } catch { avisos.push("La tienda se creó, pero no se guardaron el WhatsApp ni la dirección."); }
    syncDirectorio(true);
    onCreada({ id, nombre: name, nueva: true, sinContacto: !campos.whatsapp, aviso: avisos.join(" ") });
  };

  return (
    <form onSubmit={crear} className="w-full rounded-2xl border-2 border-celeste-600 p-4 grid sm:grid-cols-2 gap-3">
      <h3 className="font-extrabold sm:col-span-2">{servicio ? "Lugar nuevo" : "Tienda nueva"}</h3>
      <L t="Nombre"><input autoFocus required maxLength={190} value={d.name} onChange={(e) => set({ name: e.target.value })} placeholder="Ej: Óptica Andes" className={inp} /></L>
      <L t="¿Qué es?"><select value={tipo} onChange={(e) => set({ tipo: e.target.value })} className={inp}>{OPCIONES.map((t) => <option key={claveTipo(t)} value={claveTipo(t)}>{t[2]}</option>)}</select></L>
      {repetidas.map((e) => (
        <div key={e.id} className="sm:col-span-2 text-sm bg-amber-50 text-amber-900 rounded-xl p-3 flex flex-wrap items-center gap-2">
          <span className="flex-[1_1_200px]"><b>Puede que ya esté cargada:</b> {e.name}{e.zone ? ` (${e.zone})` : ""}</span>
          <button type="button" onClick={() => onCreada({ id: Number(e.id), nombre: e.name })} className="min-h-10 px-3 rounded-xl bg-noche text-white font-bold">Usar esta</button>
        </div>
      ))}
      <L t="WhatsApp (opcional)"><input type="tel" value={d.whatsapp} maxLength={40} onChange={(e) => set({ whatsapp: e.target.value })} placeholder="Ej: 261 555 1234" className={inp} /></L>
      <L t="¿Dónde vende?"><select value={d.local ? "local" : "online"} onChange={(e) => set({ local: e.target.value === "local" })} className={inp}><option value="local">Tiene un local</option><option value="online">Solo por internet, envía a todo el país</option></select></L>
      {d.local && <>
        <L t="Dirección (opcional)"><input value={d.address} maxLength={200} onChange={(e) => set({ address: e.target.value })} placeholder="Ej: San Martín 1234" className={inp} /></L>
        <L t="Zona"><select value={d.zone} onChange={(e) => set({ zone: e.target.value })} className={inp}><option value="">Elegí la zona</option>{DEPARTAMENTOS.map((z) => <option key={z}>{z}</option>)}</select></L>
      </>}
      {msg && <p role="alert" className="sm:col-span-2 text-sm font-bold text-red-700 dark:text-red-400">{msg}</p>}
      <div className="sm:col-span-2 flex flex-wrap gap-2">
        <button disabled={ocupado || !d.name.trim()} className="min-h-11 px-5 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold disabled:opacity-60">{ocupado ? "Creando..." : servicio ? "Crear" : "Crear tienda"}</button>
        <button type="button" disabled={ocupado} onClick={onCancelar} className="min-h-11 px-4 font-bold">Cancelar</button>
      </div>
    </form>
  );
}
