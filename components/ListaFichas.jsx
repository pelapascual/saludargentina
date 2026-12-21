"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "./PanelLayout";
import { SUPERADMIN_NAV } from "../lib/superadminNav";
import { api, hasAdminToken, pedirIngreso } from "../lib/api";
import { PLANES } from "../lib/planes";

const SUBTIPOS = { hospital: "Hospital", clinica: "Clínica", salita: "Salita / CAPS", centro: "Centro médico", vacunatorio: "Vacunatorio", geriatrico: "Geriátrico", maternidad: "Maternidad", consultorio: "Consultorio", guardia: "Guardia", laboratorio: "Laboratorio", farmacia: "Farmacia", optica: "Óptica", ortopedia: "Ortopedia", insumos: "Insumos médicos" };
// Qué se puede crear desde cada lista: [tipo en la base, subtipo, etiqueta]
const NUEVAS = {
  profesionales: [["profesional", "", "Profesional"]],
  instituciones: [["centro", "hospital", "Hospital"], ["centro", "clinica", "Clínica o sanatorio"], ["centro", "centro", "Centro médico"], ["centro", "salita", "Salita / CAPS"], ["centro", "vacunatorio", "Vacunatorio"], ["centro", "geriatrico", "Geriátrico / residencia"], ["centro", "maternidad", "Maternidad"], ["centro", "laboratorio", "Laboratorio"], ["centro", "consultorio", "Consultorio"], ["centro", "guardia", "Guardia"]],
  comercios: [["comerciante", "farmacia", "Farmacia"], ["comerciante", "optica", "Óptica"], ["comerciante", "ortopedia", "Ortopedia"], ["comerciante", "insumos", "Insumos médicos"], ["servicio", "", "Otro comercio o servicio"]],
};

// Crear una ficha nueva y abrir el editor completo (ubicación, contactos, web, horarios, fotos, productos).
function NuevaFicha({ lista }) {
  const ops = NUEVAS[lista] || [];
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [op, setOp] = useState(0);
  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get("nuevo"); if (!n) return;
    const i = ops.findIndex(([t, sub]) => sub === n || (n === "otro" && t === "servicio") || (n === "profesional" && t === "profesional"));
    setOp(Math.max(0, i)); setAbierto(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [err, setErr] = useState("");
  const [ocupado, setOcupado] = useState(false);
  if (!ops.length) return null;
  const crear = async (e) => {
    e.preventDefault(); setOcupado(true); setErr("");
    const [tipo, subtipo, etiqueta] = ops[op];
    try { const x = await api("admin/entidad-nueva", { method: "POST", admin: true, body: { nombre, tipo, subtipo, categoria: tipo === "profesional" ? "" : etiqueta } }); window.location.href = `/panel/mi-ficha/?id=${x.id}`; }
    catch (x) { setErr(x.message); setOcupado(false); }
  };
  if (!abierto) return <button onClick={() => setAbierto(true)} className="self-start h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold">+ Cargar {lista === "profesionales" ? "profesional" : lista === "instituciones" ? "institución" : "comercio o farmacia"}</button>;
  return (
    <Card>
      <form onSubmit={crear} className="flex flex-wrap gap-2 items-center">
        {ops.length > 1 && <select value={op} onChange={(e) => setOp(Number(e.target.value))} className={sel} aria-label="Qué es">{ops.map((o, i) => <option key={i} value={i}>{o[2]}</option>)}</select>}
        <input autoFocus value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder={lista === "profesionales" ? "Nombre y apellido" : "Nombre del lugar"} className={`${sel} flex-[1_1_220px]`} required />
        <button disabled={ocupado} className="h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60">{ocupado ? "Creando..." : "Crear y completar datos"}</button>
        <button type="button" onClick={() => setAbierto(false)} className="h-10 px-3 text-sm font-bold">Cancelar</button>
      </form>
      <p className="text-xs text-slate-500">Después cargás ubicación en el mapa, teléfono, WhatsApp, mail, web, horarios, fotos y productos o servicios.</p>
      {err && <p className="text-sm font-bold text-red-700">{err}</p>}
    </Card>
  );
}
const sel = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";

// Lista de fichas de la base para el superadmin: buscar, filtrar, verificar, cambiar plan y editar.
export default function ListaFichas({ lista, titulo, texto }) {
  const [q, setQ] = useState("");
  const [zona, setZona] = useState("");
  const [subtipo, setSubtipo] = useState("");
  const [verif, setVerif] = useState("");
  const [pagina, setPagina] = useState(1);
  const [r, setR] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const cargar = async (p = pagina) => {
    if (!hasAdminToken()) { setError(pedirIngreso()); return; }
    setCargando(true);
    try { setR(await api("admin/entidades", { method: "POST", admin: true, body: { lista, q, zona, subtipo, verificado: verif, pagina: p } })); setError(""); }
    catch (x) { setError(x.message); }
    setCargando(false);
  };
  // ?verificado=0 (desde "Para hacer" del inicio) abre la lista ya filtrada
  useEffect(() => { const v = new URLSearchParams(window.location.search).get("verificado"); if (v === "0" || v === "1") setVerif(v); }, []);
  useEffect(() => { const t = setTimeout(() => { setPagina(1); cargar(1); }, 300); return () => clearTimeout(t); }, [q, zona, subtipo, verif]); // eslint-disable-line react-hooks/exhaustive-deps
  const ir = (p) => { setPagina(p); cargar(p); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const cambiar = async (id, cambios) => {
    setR((x) => ({ ...x, filas: x.filas.map((f) => (f.id === id ? { ...f, ...cambios } : f)) }));
    try { await api("admin/entidad", { method: "POST", admin: true, body: { id, ...cambios } }); } catch (x) { setError(x.message); cargar(); }
  };
  const paginas = r ? Math.max(1, Math.ceil(r.total / r.por_pagina)) : 1;

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title={titulo}>
      <p className="text-sm text-slate-500 -mt-2">{texto}</p>
      <NuevaFicha lista={lista} />
      <Card>
        <div className="flex flex-wrap gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, especialidad, dirección o matrícula" className={`${sel} flex-[1_1_260px]`} />
          <select value={zona} onChange={(e) => setZona(e.target.value)} className={sel} aria-label="Zona">
            <option value="">Todas las zonas</option>
            {(r?.zonas || []).map((z) => <option key={z.zona} value={z.zona}>{z.zona} ({z.n})</option>)}
          </select>
          {lista !== "profesionales" && (
            <select value={subtipo} onChange={(e) => setSubtipo(e.target.value)} className={sel} aria-label="Tipo">
              <option value="">Todos los tipos</option>
              {Object.entries(SUBTIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          )}
          <select value={verif} onChange={(e) => setVerif(e.target.value)} className={sel} aria-label="Verificación">
            <option value="">Verificados y no</option><option value="1">Solo verificados</option><option value="0">Sin verificar</option>
          </select>
        </div>
        {r && <p className="text-sm text-slate-500">{cargando ? "Buscando..." : `${r.total.toLocaleString("es-AR")} fichas`}{paginas > 1 && ` · página ${pagina} de ${paginas}`}</p>}
      </Card>
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      {r && r.filas.map((f) => (
        <Card key={f.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <a href={`/ficha/e${f.id}/`} target="_blank" rel="noopener noreferrer" className="font-extrabold hover:underline">{f.nombre} ↗</a>
              <p className="text-sm text-slate-500">{[SUBTIPOS[f.subtipo] || (f.tipo === "profesional" ? "Profesional" : ""), f.categoria, f.matricula].filter(Boolean).join(" · ")}</p>
              <p className="text-sm text-slate-500">{[f.direccion, f.zona, f.provincia].filter(Boolean).join(", ") || "Sin dirección"}{f.telefono ? ` · ${f.telefono}` : " · sin teléfono"}</p>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {Number(f.verificado) ? <Tag tone="menta">✓ Verificado</Tag> : <Tag tone="amber">Sin verificar</Tag>}
                {!Number(f.en_mapa) && <Tag tone="red">Sin ubicación en el mapa</Tag>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={f.plan} onChange={(e) => cambiar(f.id, { plan: e.target.value })} className={`${sel} h-9`} aria-label="Plan">
                {Object.keys(PLANES).map((p) => <option key={p}>{p}</option>)}
              </select>
              <button onClick={() => cambiar(f.id, { verificado: Number(f.verificado) ? 0 : 1 })} className="h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold">
                {Number(f.verificado) ? "Quitar verificado" : "Verificar"}
              </button>
              <a href={`/panel/superadmin/productos/?ficha=${f.id}`} className="h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center">Productos ({Number(f.productos) || 0})</a>
              <a href={`/panel/mi-ficha/?id=${f.id}`} className="h-9 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold flex items-center">Editar</a>
            </div>
          </div>
        </Card>
      ))}
      {r && !r.filas.length && <Card><p className="text-sm">No hay fichas con esos filtros.</p></Card>}
      {paginas > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button disabled={pagina <= 1} onClick={() => ir(pagina - 1)} className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold disabled:opacity-40">← Anterior</button>
          <span className="text-sm font-bold">{pagina} / {paginas}</span>
          <button disabled={pagina >= paginas} onClick={() => ir(pagina + 1)} className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold disabled:opacity-40">Siguiente →</button>
        </div>
      )}
    </PanelLayout>
  );
}
