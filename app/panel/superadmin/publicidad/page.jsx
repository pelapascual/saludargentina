"use client";
import Deslizar from "../../../../components/Deslizar";

import { useEffect, useState } from "react";
import CreadorBanner from "../../../../components/CreadorBanner";
import { api, hasAdminToken } from "../../../../lib/api";
import PanelLayout, { Card, Btn, Stat, Tag } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { ESPACIOS, NOTIFICACIONES, ZONAS, ROLES } from "../../../../lib/publicidad";

const $ = (n) => "$" + Number(n).toLocaleString("es-AR");
const TONO = { activa: "menta", revision: "amber", borrador: "celeste", pausada: "celeste", terminada: "red", programada: "celeste", enviada: "menta" };
const input = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm w-full";

function Chips({ items, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((x) => (
        <button key={x} type="button" onClick={() => onChange(value.includes(x) ? value.filter((v) => v !== x) : [...value, x])}
          className={`px-3 py-1.5 rounded-full text-xs font-bold ${value.includes(x) ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>{x}</button>
      ))}
    </div>
  );
}

export default function Publicidad() {
  const [filtro, setFiltro] = useState("todas");
  const [roles, setRoles] = useState(["Pacientes"]);
  const [nZonas, setNZonas] = useState(["Todas"]);
  const [lista, setLista] = useState([]);
  const [error, setError] = useState("");
  const cargar = () => {
    if (!hasAdminToken()) { setError("Ingresá como superadmin en Inicio → Sistema → Base de datos para crear y ver banners."); return; }
    api("admin/anuncios", { admin: true }).then((r) => setLista(r.anuncios)).catch((x) => setError(x.message));
  };
  useEffect(cargar, []);
  const activas = lista.filter((c) => c.estado === "activa");
  const vista = filtro === "todas" ? lista : lista.filter((c) => c.estado === filtro);
  const esp = (id) => ESPACIOS.find((e) => e.id === id)?.nombre || id;
  const sum = (k) => activas.reduce((a, c) => a + Number(c[k] || 0), 0);
  const cambiar = async (c, estado) => { await api("admin/anuncio", { method: "POST", admin: true, body: { ...c, estado } }).catch((x) => setError(x.message)); cargar(); };
  const borrar = async (c) => { if (c._seguro) { await api("admin/anuncio-borrar", { method: "POST", admin: true, body: { id: c.id } }).catch((x) => setError(x.message)); cargar(); } else setLista((l) => l.map((x) => (x.id === c.id ? { ...x, _seguro: true } : x))); };

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Publicidad">
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat label="Banners activos" value={activas.length} note={`${lista.filter((c) => c.estado === "borrador").length} en borrador`} />
        <Stat label="Vistas" value={sum("impresiones").toLocaleString("es-AR")} />
        <Stat label="Clics" value={sum("clics").toLocaleString("es-AR")} />
        <Stat label="CTR" value={`${((sum("clics") / Math.max(1, sum("impresiones"))) * 100).toFixed(1)}%`} note="Clics sobre vistas" />
      </div>

      <div className="grid lg:grid-cols-2 gap-5 items-start">
        <Card title="Crear banner">
          <CreadorBanner onGuardado={cargar} />
        </Card>
        <Card title="Banners">
          <div className="flex flex-wrap gap-1.5 mb-2">
            {["todas", "activa", "pausada", "borrador"].map((f) => (
              <button key={f} onClick={() => setFiltro(f)} className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize ${filtro === f ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>{f}</button>
            ))}
          </div>
          {!vista.length && <p className="text-sm text-slate-500">Todavía no hay banners. Creá el primero acá al lado.</p>}
          {vista.map((c) => (
            <div key={c.id} className="py-3 border-b border-slate-100 dark:border-slate-800 last:border-0 grid gap-2">
              <img src={c.imagen} alt={c.titulo || c.anunciante} className="w-full rounded-lg border border-slate-200 dark:border-slate-700" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><b className="text-sm">{c.anunciante}</b><div className="text-xs text-slate-500">{esp(c.espacio)}{c.desde || c.hasta ? ` · ${c.desde || "hoy"} → ${c.hasta || "sin fin"}` : ""}{c.zonas ? ` · ${c.zonas}` : ""}</div>
                  <div className="text-xs text-slate-500">{Number(c.impresiones).toLocaleString("es-AR")} vistas · {c.clics} clics</div></div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Tag tone={TONO[c.estado]}>{c.estado}</Tag>
                  <button onClick={() => cambiar(c, c.estado === "activa" ? "pausada" : "activa")} className="h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold">{c.estado === "activa" ? "Pausar" : "Activar"}</button>
                  <button onClick={() => borrar(c)} className={`h-8 px-3 rounded-lg text-xs font-bold ${c._seguro ? "bg-red-600 text-white" : "border border-slate-300 dark:border-slate-700"}`}>{c._seguro ? "Sí, borrar" : "Borrar"}</button>
                </div>
              </div>
            </div>
          ))}
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card title="Espacios a la venta">
          {ESPACIOS.map((e) => {
            const usados = lista.filter((c) => c.espacio === e.id && c.estado === "activa").length;
            return (
              <div key={e.id} className="py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0 flex justify-between gap-3">
                <div><b className="text-sm">{e.nombre}</b><div className="text-xs text-slate-500">{e.ubicacion} · {e.medidas}</div></div>
                <div className="text-right shrink-0"><div className="text-sm font-bold">{$(e.precioMes)}/mes</div><div className="text-xs text-slate-500">{e.cupos - usados} de {e.cupos} libres</div></div>
              </div>
            );
          })}
          <p className="text-xs text-slate-500 pt-2">Los negocios también pueden comprarlos solos desde su panel, en "Publicitar".</p>
        </Card>
      </div>

      <div id="notificaciones" className="grid lg:grid-cols-2 gap-5">
        <Card title="Enviar notificación">
          <div className="grid gap-3 text-sm">
            <label className="grid gap-1">Título<input className={input} placeholder="Ej: Farmacias de turno hoy" /></label>
            <label className="grid gap-1">Texto<textarea className={input + " h-20 py-2"} placeholder="Mensaje corto, se ve en el celular" /></label>
            <label className="grid gap-1">Al tocar, abre<input className={input} placeholder="/mapa, una ficha o una campaña" /></label>
            <div className="grid gap-1">Para quién<Chips items={ROLES} value={roles} onChange={setRoles} /></div>
            <div className="grid gap-1">Zonas<Chips items={ZONAS} value={nZonas} onChange={setNZonas} /></div>
            <label className="grid gap-1">Cuándo<input type="datetime-local" className={input} /></label>
            <div className="flex gap-2 pt-1"><Btn>Enviar ahora</Btn><Btn ghost>Programar</Btn></div>
            <p className="text-xs text-slate-500">Llega como notificación de la app (PWA) y como aviso dentro del sitio.</p>
          </div>
        </Card>
        <Card title="Notificaciones enviadas y programadas">
          {NOTIFICACIONES.map((n) => (
            <div key={n.id} className="py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0 flex justify-between gap-3">
              <div><b className="text-sm">{n.titulo}</b><div className="text-xs text-slate-500">{n.segmento.roles.join(", ")} · {n.segmento.zonas.join(", ")} · {n.programada || "enviada"}</div></div>
              <div className="text-right shrink-0"><Tag tone={TONO[n.estado]}>{n.estado}</Tag>{n.enviadas > 0 && <div className="text-xs text-slate-500 mt-1">{n.abiertas} de {n.enviadas} abiertas</div>}</div>
            </div>
          ))}
        </Card>
      </div>
    </PanelLayout>
  );
}
