"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SUPERADMIN_NAV as NAV } from "../../../lib/superadminNav";
import BaseDatosCard from "../../../components/BaseDatosCard";
import DatosPruebaCard from "../../../components/DatosPruebaCard";
import RepetidosCard from "../../../components/RepetidosCard";
import PanelLayout, { Card, Btn, Stat } from "../../../components/PanelLayout";

// Visitas a fichas por día (datos de ejemplo, últimos 30 días)
const VISITAS = [0, 0, 1, 0, 2, 1, 0, 3, 2, 4, 3, 5, 2, 6, 4, 8, 7, 5, 9, 12, 10, 8, 14, 11, 16, 13, 18, 22, 19, 25];
const PLANES = [["Básico", 64], ["Intermedio", 18], ["Pro", 9], ["Full", 5], ["Tienda", 3]];
const REVISAR = [["3", "profesionales para verificar matrícula"], ["5", "reseñas para aprobar"], ["2", "publicaciones del Market en moderación"], ["1", "comprobante de pago"]];

const KEY = "salud_argentina_dash_v1";
const DEFAULT_ORDER = ["metricas", "revisar", "visitas", "planes", "plata", "crm"];

export default function PanelSuperadmin() {
  const [order, setOrder] = useState(DEFAULT_ORDER);
  const [dragging, setDragging] = useState(null);
  useEffect(() => {
    try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (Array.isArray(o)) setOrder(DEFAULT_ORDER.filter((k) => o.includes(k)).sort((a, b) => o.indexOf(a) - o.indexOf(b))); } catch {}
  }, []);
  const save = (o) => { setOrder(o); localStorage.setItem(KEY, JSON.stringify(o)); };
  const dropOn = (target) => {
    if (!dragging || dragging === target) return;
    const o = order.filter((k) => k !== dragging);
    o.splice(o.indexOf(target), 0, dragging);
    save(o);
  };

  const max = Math.max(...VISITAS);
  const maxPlan = Math.max(...PLANES.map((p) => p[1]));
  const W = {
    metricas: { wide: true, node: (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat label="Fichas activas" value="248" note="+31 este mes" />
        <Stat label="Profesionales verificados" value="162" note="12 pendientes" />
        <Stat label="Consultas (30 días)" value="1.204" note="WhatsApp, llamadas y turnos" />
        <Stat label="Personas en el sitio (30 días)" value="8.930" />
      </div>) },
    revisar: { wide: true, node: (
      <Card title="Para revisar hoy">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {REVISAR.map(([n, t]) => (
            <div key={t} className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm"><b className="text-lg">{n}</b> {t}</div>
          ))}
        </div>
      </Card>) },
    visitas: { node: (
      <Card title="Visitas a fichas por día">
        <p className="text-sm text-slate-500 -mt-2">Últimos 30 días · datos de ejemplo</p>
        <div className="h-48 flex items-end gap-1" role="img" aria-label="Visitas a fichas por día, en aumento durante los últimos 30 días">
          {VISITAS.map((v, i) => (
            <div key={i} className="flex-1 rounded-t bg-menta-700" style={{ height: `${Math.max(2, (v / max) * 100)}%` }} title={`${v} visitas`} />
          ))}
        </div>
        <div className="flex justify-between text-xs text-slate-500"><span>Hace 30 días</span><span>Hoy</span></div>
      </Card>) },
    planes: { node: (
      <Card title="Negocios por plan">
        {PLANES.map(([n, c]) => (
          <div key={n} className="flex items-center gap-3 text-sm">
            <span className="w-24">{n}</span>
            <div className="flex-1 h-2.5 rounded bg-slate-100 dark:bg-slate-800"><div className="h-2.5 rounded bg-celeste-600" style={{ width: `${(c / maxPlan) * 100}%` }} /></div>
            <b className="w-8 text-right">{c}</b>
          </div>
        ))}
      </Card>) },
    plata: { node: (
      <div className="grid grid-cols-2 gap-5">
        <Stat label="Ingreso mensual de planes" value="$ [MONTO]" note="Antes de promociones" />
        <Stat label="Cobrado en 30 días" value="$ [MONTO]" />
      </div>) },
    crm: { node: (
      <Card title="CRM: personas que usan el sitio">
        <p className="text-sm text-slate-500">Pacientes, profesionales, instituciones y comercios en una sola lista, con filtros por tipo, zona, plan, especialidad, obra social y última actividad. Llega con la base de datos (fase 2).</p>
      </Card>) }
  };

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={NAV} title="Inicio"
      action={<div className="flex gap-2 flex-wrap"><button onClick={() => save(DEFAULT_ORDER)} className="h-10 px-4 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700">Restablecer orden</button><Link href="/panel/superadmin/comercios/" className="h-10 px-4 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 flex items-center">Fichas y productos</Link><Btn>Actualizar sitio</Btn></div>}>
      <p className="text-sm text-slate-500 -mt-2">Tip: arrastrá cualquier bloque desde su manija ⠿ para armar tu tablero. Queda guardado en este navegador.</p>
      <div className="grid lg:grid-cols-2 gap-5">
        {order.map((k) => (
          <div key={k} draggable onDragStart={() => setDragging(k)} onDragEnd={() => setDragging(null)}
            onDragOver={(e) => e.preventDefault()} onDrop={() => dropOn(k)}
            className={`relative ${W[k].wide ? "lg:col-span-2" : ""} ${dragging === k ? "opacity-40" : ""} ${dragging && dragging !== k ? "outline-dashed outline-2 outline-celeste-600 rounded-2xl" : ""}`}>
            <span className="absolute -left-1 top-3 z-10 cursor-grab text-slate-400 select-none" aria-hidden="true">⠿</span>
            {W[k].node}
          </div>
        ))}
      </div>
      <h2 className="text-xs font-extrabold tracking-wider uppercase text-slate-500 mt-2 -mb-2">Sistema</h2>
      <div className="grid lg:grid-cols-2 gap-5 items-start">
        <BaseDatosCard />
        <DatosPruebaCard />
        <RepetidosCard />
      </div>
    </PanelLayout>
  );
}
