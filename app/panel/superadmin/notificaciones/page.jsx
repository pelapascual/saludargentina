"use client";

import { useState } from "react";
import PanelLayout, { Card, Btn, Tag } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { NOTIFICACIONES, ZONAS, ROLES } from "../../../../lib/publicidad";

const TONO = { programada: "celeste", enviada: "menta", borrador: "celeste" };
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

// Avisos: notificaciones push a pacientes, profesionales y negocios, por zona.
export default function Notificaciones() {
  const [roles, setRoles] = useState(["Pacientes"]);
  const [nZonas, setNZonas] = useState(["Todas"]);
  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Notificaciones push">
      <div className="grid lg:grid-cols-2 gap-5">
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
