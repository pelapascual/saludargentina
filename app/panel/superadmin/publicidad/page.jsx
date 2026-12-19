"use client";
import Deslizar from "../../../../components/Deslizar";

import { useState } from "react";
import PanelLayout, { Card, Btn, Stat, Tag } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { ESPACIOS, CAMPANIAS, NOTIFICACIONES, RUBROS, ZONAS, ROLES } from "../../../../lib/publicidad";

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
  const [rubros, setRubros] = useState(["Ortopedia"]);
  const [zonas, setZonas] = useState(["Gran Mendoza"]);
  const [roles, setRoles] = useState(["Pacientes"]);
  const [nZonas, setNZonas] = useState(["Todas"]);
  const activas = CAMPANIAS.filter((c) => c.estado === "activa");
  const lista = filtro === "todas" ? CAMPANIAS : CAMPANIAS.filter((c) => c.estado === filtro);
  const esp = (id) => ESPACIOS.find((e) => e.id === id)?.nombre || id;

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Publicidad" action={<Btn>+ Nueva campaña</Btn>}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat label="Campañas activas" value={activas.length} note={`${CAMPANIAS.filter((c) => c.estado === "revision").length} esperando revisión`} />
        <Stat label="Ingresos del mes" value={$(activas.reduce((a, c) => a + c.cobrado, 0))} />
        <Stat label="Impresiones" value={activas.reduce((a, c) => a + c.impresiones, 0).toLocaleString("es-AR")} />
        <Stat label="Clics (CTR)" value={activas.reduce((a, c) => a + c.clics, 0)} note={`${((activas.reduce((a, c) => a + c.clics, 0) / Math.max(1, activas.reduce((a, c) => a + c.impresiones, 0))) * 100).toFixed(1)}% de las vistas`} />
      </div>

      <Card title="Campañas">
        <div className="flex flex-wrap gap-1.5 mb-2">
          {["todas", "activa", "revision", "pausada", "terminada"].map((f) => (
            <button key={f} onClick={() => setFiltro(f)} className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize ${filtro === f ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>{f === "revision" ? "En revisión" : f}</button>
          ))}
        </div>
        <Deslizar>
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500"><tr><th className="py-2">Anunciante</th><th>Espacio</th><th>Segmento</th><th>Fechas</th><th>Vistas / clics</th><th>Estado</th></tr></thead>
            <tbody>
              {lista.map((c) => (
                <tr key={c.id} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-2.5"><b>{c.anunciante}</b><div className="text-xs text-slate-500">{c.titulo}</div></td>
                  <td>{esp(c.espacioId)}</td>
                  <td className="text-xs">{c.segmento.rubros.join(", ")} · {c.segmento.zonas.join(", ")}</td>
                  <td className="text-xs whitespace-nowrap">{c.desde} → {c.hasta}</td>
                  <td>{c.impresiones.toLocaleString("es-AR")} / {c.clics}</td>
                  <td><Tag tone={TONO[c.estado]}>{c.estado === "revision" ? "En revisión" : c.estado}</Tag></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Deslizar>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card title="Nueva campaña o banner">
          <div className="grid gap-3 text-sm">
            <label className="grid gap-1">Anunciante<input className={input} placeholder="Buscá un negocio o profesional del directorio" /></label>
            <label className="grid gap-1">Espacio
              <select className={input}>{ESPACIOS.map((e) => <option key={e.id}>{e.nombre} · {$(e.precioMes)}/mes</option>)}</select>
            </label>
            <label className="grid gap-1">Imagen del banner
              <div className="h-24 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 grid place-items-center text-slate-500 text-xs">Arrastrá la imagen o tocá para subirla</div>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1">Desde<input type="date" className={input} /></label>
              <label className="grid gap-1">Hasta<input type="date" className={input} /></label>
            </div>
            <label className="grid gap-1">Link al tocar<input className={input} placeholder="Su ficha, su tienda o una web" /></label>
            <div className="grid gap-1">Rubros donde aparece<Chips items={RUBROS} value={rubros} onChange={setRubros} /></div>
            <div className="grid gap-1">Zonas<Chips items={ZONAS} value={zonas} onChange={setZonas} /></div>
            <div className="flex gap-2 pt-1"><Btn>Guardar y activar</Btn><Btn ghost>Guardar borrador</Btn></div>
            <p className="text-xs text-slate-500">Maqueta: guardar y cobrar se conectan cuando esté la base de datos.</p>
          </div>
        </Card>

        <Card title="Espacios a la venta">
          {ESPACIOS.map((e) => {
            const usados = CAMPANIAS.filter((c) => c.espacioId === e.id && c.estado === "activa").length;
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
