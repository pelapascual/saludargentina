"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken, pedirIngreso } from "../../../../lib/api";
import { listaCategorias, listaSubcategorias, esDelSitio, separarCategoria, cargarCategorias } from "../../../../lib/categorias";

const TIPOS = [["producto", "Productos"], ["servicio", "Servicios"], ["profesional", "Especialidades"], ["comerciante", "Rubros de negocios"], ["centro", "Instituciones"]];
const campo = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";
const btn = "h-10 px-4 rounded-xl text-sm font-bold";

// Categorías y subcategorías: las que vienen con el sitio más las que se crean o importan acá.
export default function Categorias() {
  const [tipo, setTipo] = useState("producto");
  const [, setV] = useState(0);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [cat, setCat] = useState("");
  const [sub, setSub] = useState("");
  const [texto, setTexto] = useState("");
  const [enUso, setEnUso] = useState(null);
  const refrescar = async () => { await cargarCategorias(true); setV((v) => v + 1); };
  useEffect(() => { if (!hasAdminToken()) setError(pedirIngreso()); refrescar(); }, []);

  const sumar = async (filas) => {
    setMsg(""); setError("");
    try { const r = await api("admin/categorias", { method: "POST", admin: true, body: { filas } }); setMsg(r.agregadas ? `Listo: ${r.agregadas} nuevas.` : "Ya estaban todas."); await refrescar(); }
    catch (x) { setError(x.message); }
  };
  const borrar = async (c, s = "") => {
    try { await api("admin/categoria-borrar", { method: "POST", admin: true, body: { tipo, cat: c, sub: s } }); await refrescar(); } catch (x) { setError(x.message); }
  };
  const crear = (e) => { e.preventDefault(); if (!cat.trim()) return; sumar([{ tipo, cat: cat.trim(), sub: sub.trim() }]); setSub(""); };
  // Pegar una por línea: "Categoría / Subcategoría" o solo "Categoría"
  const importarTexto = () => {
    const filas = texto.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const { cat: c, sub: s } = separarCategoria(l.replace(/\s*[>|]\s*/g, " / ")); return { tipo, cat: c.trim(), sub: (s || "").trim() }; });
    if (filas.length) { sumar(filas); setTexto(""); }
  };
  const buscarEnUso = async () => {
    try { const r = await api("admin/categorias-en-uso", { admin: true }); setEnUso(r.filas.filter((f) => { const { cat: c, sub: s } = separarCategoria(f.valor); return !listaCategorias(f.tipo).includes(c) || (s && !listaSubcategorias(f.tipo, c).includes(s)); })); }
    catch (x) { setError(x.message); }
  };
  const importarEnUso = () => { sumar(enUso.map((f) => ({ tipo: f.tipo, ...separarCategoria(f.valor) }))); setEnUso(null); };

  const cats = listaCategorias(tipo);
  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Categorías">
      <p className="text-sm text-slate-500 -mt-2">Las listas que aparecen al cargar productos, servicios, especialidades y rubros. Las que vienen con el sitio no se borran; las que sumás acá, sí.</p>
      <div className="flex flex-wrap gap-2">
        {TIPOS.map(([k, l]) => <button key={k} onClick={() => setTipo(k)} className={`${btn} ${tipo === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{l}</button>)}
      </div>
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      {msg && <p className="text-sm font-bold text-menta-700 dark:text-menta">{msg}</p>}

      <div className="grid lg:grid-cols-2 gap-5 items-start">
        <Card title="Crear">
          <form onSubmit={crear} className="grid gap-2">
            <input list="cats-existentes" value={cat} onChange={(e) => setCat(e.target.value)} placeholder="Categoría (nueva o una que ya existe)" className={campo} required />
            <datalist id="cats-existentes">{cats.map((c) => <option key={c} value={c} />)}</datalist>
            <input value={sub} onChange={(e) => setSub(e.target.value)} placeholder="Subcategoría (opcional)" className={campo} />
            <button className={`${btn} bg-noche text-white dark:bg-menta dark:text-noche`}>+ Agregar</button>
          </form>
        </Card>
        <Card title="Importar">
          {tipo === "producto" || tipo === "servicio" ? (
            <div className="grid gap-2">
              <p className="text-sm text-slate-500">Suma las categorías que ya usan los productos y servicios cargados y que todavía no están en la lista.</p>
              {!enUso && <button onClick={buscarEnUso} className={`${btn} border border-slate-300 dark:border-slate-700 justify-self-start`}>Buscar en los productos</button>}
              {enUso && !enUso.length && <p className="text-sm">No hay ninguna nueva: todas ya están en la lista.</p>}
              {enUso && enUso.length > 0 && <>
                <ul className="text-sm list-disc pl-5 max-h-40 overflow-auto">{enUso.map((f) => <li key={f.tipo + f.valor}>{f.valor} <span className="text-slate-500">({f.tipo})</span></li>)}</ul>
                <button onClick={importarEnUso} className={`${btn} bg-noche text-white dark:bg-menta dark:text-noche justify-self-start`}>Importar {enUso.length}</button>
              </>}
            </div>
          ) : null}
          <p className="text-sm text-slate-500">O pegá una por línea, así: <b>Categoría / Subcategoría</b> (o solo la categoría).</p>
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={4} placeholder={"Ortopedia y movilidad / Bastones\nNutrición / Suplementos"} className={`${campo} h-auto py-2`} />
          <button onClick={importarTexto} disabled={!texto.trim()} className={`${btn} border border-slate-300 dark:border-slate-700 justify-self-start disabled:opacity-50`}>Importar lista</button>
        </Card>
      </div>

      <Card title={`${TIPOS.find((t) => t[0] === tipo)[1]} (${cats.length})`}>
        {!cats.length && <p className="text-sm">Todavía no hay ninguna.</p>}
        <div className="grid sm:grid-cols-2 gap-3">
          {cats.map((c) => (
            <div key={c} className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <b className="text-sm">{c}</b>
                {esDelSitio(tipo, c) ? <Tag tone="celeste">del sitio</Tag> : <button onClick={() => borrar(c)} className="text-xs font-bold text-red-700">Borrar</button>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {listaSubcategorias(tipo, c).map((s) => (
                  <span key={s} className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center gap-1">{s}
                    {!esDelSitio(tipo, c, s) && <button onClick={() => borrar(c, s)} aria-label={`Borrar ${s}`} className="font-bold text-red-700">×</button>}
                  </span>
                ))}
                <button onClick={() => { setCat(c); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-xs px-2 py-1 rounded-full border border-dashed border-slate-400 font-bold">+ sub</button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </PanelLayout>
  );
}
