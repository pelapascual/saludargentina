"use client";

import { useEffect, useState } from "react";
import { Download, Upload, Search } from "lucide-react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import Columnas, { useColumnas, gridCols } from "../../../../components/Columnas";
import Compartir from "../../../../components/Compartir";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken } from "../../../../lib/api";

const campo = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";
const btn = "h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5";
const pesos = (n) => `$ ${Number(n || 0).toLocaleString("es-AR")}`;
const COLUMNAS = ["ficha", "nombre", "tipo", "categoria", "precio", "stock", "descripcion", "marca", "presentacion", "foto"];

// Lee un CSV (separado por coma o punto y coma, con comillas) y devuelve objetos por encabezado.
function leerCSV(texto) {
  const sep = (texto.split("\n")[0].match(/;/g) || []).length > (texto.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
  const filas = []; let f = [], c = "", q = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (q) { if (ch === '"' && texto[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === sep) { f.push(c); c = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && texto[i + 1] === "\n") i++; f.push(c); filas.push(f); f = []; c = ""; }
    else c += ch;
  }
  if (c !== "" || f.length) { f.push(c); filas.push(f); }
  const [cab, ...resto] = filas.filter((x) => x.some((v) => v.trim() !== ""));
  if (!cab) return [];
  const k = cab.map((h) => h.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  return resto.map((r) => Object.fromEntries(k.map((h, i) => [h, (r[i] || "").trim()])));
}

// Superadmin: todos los productos y servicios publicados por cada ficha, con carga y planilla.
export default function Page() {
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("");
  const [ficha, setFicha] = useState("");
  const [pagina, setPagina] = useState(1);
  const [r, setR] = useState(null);
  const [error, setError] = useState("");
  const [cols, setCols, colsOk] = useColumnas("sa_productos", 3);

  useEffect(() => { const f = new URLSearchParams(window.location.search).get("ficha"); if (f) setFicha(f); }, []);
  const cargar = async (p = pagina) => {
    if (!hasAdminToken()) { setError("Ingresá como superadmin en Inicio → Sistema → Base de datos para ver esta lista."); return; }
    try { setR(await api("admin/productos", { method: "POST", admin: true, body: { q, tipo, ficha, pagina: p } })); setError(""); } catch (x) { setError(x.message); }
  };
  useEffect(() => { const t = setTimeout(() => { setPagina(1); cargar(1); }, 300); return () => clearTimeout(t); }, [q, tipo, ficha]); // eslint-disable-line react-hooks/exhaustive-deps
  const ir = (p) => { setPagina(p); cargar(p); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const paginas = r ? Math.max(1, Math.ceil(r.total / r.por_pagina)) : 1;

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Productos y servicios">
      <p className="text-sm text-slate-500 -mt-2">Todo lo que publicó cada negocio, profesional o institución. Desde acá podés cargarles productos y servicios, uno por uno o con una planilla.</p>
      <CargarA />
      <Importar onListo={() => cargar(1)} />
      <div className="flex flex-wrap gap-2">
        <label className="relative flex-[1_1_240px]"><Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto, rubro o negocio" className={`${campo} w-full pl-9`} /></label>
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={campo} aria-label="Tipo"><option value="">Productos y servicios</option><option value="producto">Solo productos</option><option value="servicio">Solo servicios</option></select>
        {ficha && <button onClick={() => setFicha("")} className={btn}>Ficha {ficha} ✕</button>}
      </div>
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      {r && <div className="flex items-center justify-between gap-3 flex-wrap"><p className="text-sm font-bold text-slate-500">{r.total} {r.total === 1 ? "resultado" : "resultados"}</p><Columnas value={cols} onChange={setCols} opciones={[1, 2, 3, 4]} /></div>}
      {r && !r.filas.length && <Card><p className="text-sm">No hay productos ni servicios con esos filtros.</p></Card>}
      <div className={`${gridCols(cols, "grid-cols-1 sm:grid-cols-2", colsOk)} gap-3`}>
        {r && r.filas.map((p) => (
          <Card key={p.id}>
            <div className="flex flex-col gap-1.5 min-w-0">
              <div className="flex flex-wrap gap-1.5"><Tag tone={p.datos.tipo === "servicio" ? "celeste" : "menta"}>{p.datos.tipo === "servicio" ? "Servicio" : "Producto"}</Tag>{p.categoria && <Tag>{p.categoria}</Tag>}</div>
              <a href={`/mercado/producto?id=${p.id}`} target="_blank" rel="noopener noreferrer" className="font-extrabold leading-snug hover:underline break-words">{p.nombre}</a>
              <p className="text-sm text-slate-500 break-words">{p.ficha ? <button onClick={() => setFicha(String(p.comercio_id))} className="hover:underline text-left">{p.ficha}</button> : "Sin ficha"}{p.zona ? ` · ${p.zona}` : ""}{p.plan ? ` · plan ${p.plan}` : ""}</p>
              <p className="text-sm"><b>{pesos(p.precio)}</b>{p.datos.tipo !== "servicio" && <span className="text-slate-500"> · stock {p.stock}</span>}</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {p.comercio_id && <a href={`/panel/mi-ficha/?id=${p.comercio_id}#productos`} className="flex-1 basis-24 h-9 px-3 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold flex items-center justify-center">Editar</a>}
                <Compartir titulo={p.nombre} url={`/mercado/producto?id=${p.id}`} className="h-9 w-9 shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center" />
              </div>
            </div>
          </Card>
        ))}
      </div>
      {paginas > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button disabled={pagina <= 1} onClick={() => ir(pagina - 1)} className={`${btn} disabled:opacity-40`}>← Anterior</button>
          <span className="text-sm font-bold">{pagina} / {paginas}</span>
          <button disabled={pagina >= paginas} onClick={() => ir(pagina + 1)} className={`${btn} disabled:opacity-40`}>Siguiente →</button>
        </div>
      )}
    </PanelLayout>
  );
}

// Buscar una ficha y abrir su editor para cargarle productos o servicios.
function CargarA() {
  const [q, setQ] = useState("");
  const [res, setRes] = useState([]);
  useEffect(() => {
    if (q.trim().length < 2 || !hasAdminToken()) { setRes([]); return; }
    const t = setTimeout(() => api("admin/entidades", { method: "POST", admin: true, body: { lista: "", q } }).then((x) => setRes(x.filas.slice(0, 8))).catch(() => setRes([])), 300);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <Card>
      <h2 className="font-extrabold">Cargar a un negocio o profesional</h2>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Escribí el nombre del negocio, profesional o institución" className={`${campo} w-full mt-2`} />
      {res.length > 0 && <div className="mt-2 grid gap-1.5">{res.map((f) => (
        <a key={f.id} href={`/panel/mi-ficha/?id=${f.id}#productos`} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-celeste-600 text-sm flex justify-between gap-2">
          <span className="min-w-0 truncate"><b>{f.nombre}</b> <span className="text-slate-500">· {f.zona || f.provincia || "sin zona"} · ficha {f.id}</span></span><span className="shrink-0 font-bold text-celeste-600">Cargar →</span>
        </a>))}</div>}
    </Card>
  );
}

// Importar muchos productos o servicios desde una planilla CSV (Excel → Guardar como CSV).
function Importar({ onListo }) {
  const [filas, setFilas] = useState(null);
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const plantilla = () => {
    const ej = [COLUMNAS.join(","), '123,Tensiómetro digital de brazo,producto,Tensiómetros,45000,10,"Con brazalete universal",Omron,Caja x 1,', "123,Control de presión,servicio,Enfermería,3000,,,,,"].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + ej], { type: "text/csv" })); a.download = "plantilla-productos.csv"; a.click();
  };
  const leer = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const x = leerCSV(await f.text()); setFilas(x); setMsg(x.length ? "" : "No encontramos filas en el archivo.");
    e.target.value = "";
  };
  const subir = async () => {
    setOcupado(true);
    try { const x = await api("admin/productos-importar", { method: "POST", admin: true, body: { filas } }); setMsg(`Cargamos ${x.cargados} de ${filas.length}.${x.errores.length ? " Revisá: " + x.errores.join(" · ") : ""}`); setFilas(null); onListo(); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  return (
    <Card>
      <h2 className="font-extrabold">Importar desde planilla</h2>
      <p className="text-sm text-slate-500 mt-1">Una fila por producto o servicio. La columna <b>ficha</b> es el número de ficha del negocio (lo ves en el buscador de arriba). En Excel: Archivo → Guardar como → CSV.</p>
      <div className="flex flex-wrap gap-2 mt-3">
        <button onClick={plantilla} className={btn}><Download className="w-4 h-4" /> Bajar plantilla</button>
        <label className={`${btn} cursor-pointer`}><Upload className="w-4 h-4" /> Elegir archivo CSV<input type="file" accept=".csv,text/csv" onChange={leer} className="hidden" /></label>
        {filas?.length > 0 && <button disabled={ocupado} onClick={subir} className="h-9 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60">{ocupado ? "Cargando..." : `Cargar ${filas.length} ${filas.length === 1 ? "fila" : "filas"}`}</button>}
      </div>
      {filas?.length > 0 && <p className="text-xs text-slate-500 mt-2">Vista previa: {filas.slice(0, 3).map((f) => f.nombre || "(sin nombre)").join(" · ")}{filas.length > 3 ? " ..." : ""}</p>}
      {msg && <p role="status" className="text-sm font-bold mt-2">{msg}</p>}
    </Card>
  );
}
