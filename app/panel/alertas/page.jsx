"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../components/PanelLayout";
import { NAV_PACIENTE } from "../../../lib/navPaciente";
import { getAlertas, saveAlertas, TIPOS, CANALES } from "../../../lib/alertas";

const NOMBRE_TIPO = Object.fromEntries(Object.values(TIPOS).flat());
const NOMBRE_CANAL = Object.fromEntries(CANALES);
const GRUPO = { profesional: "Profesionales", producto: "Productos", lugar: "Farmacias y lugares" };
export default function MisAlertas() {
  const [alertas, setAlertas] = useState([]);
  useEffect(() => setAlertas(getAlertas()), []);
  const borrar = (id) => { const a = alertas.filter((x) => x.id !== id); saveAlertas(a); setAlertas(a); };

  return (
    <PanelLayout role="Paciente" who="Cualquier usuario"
      nav={[...NAV_PACIENTE, "# Cómo funciona", "~ Tocá «Avisarme» en una ficha, un producto o una farmacia"]}
      title="Mis alertas">
      <p className="text-sm text-slate-500 -mt-2">Elegí de qué querés enterarte: cuando un profesional tenga turno, un producto baje de precio o vuelva a tener stock, o una farmacia esté de turno.</p>
      {!alertas.length && <Card><p className="text-sm">Todavía no creaste ninguna alerta. Buscá un profesional, un producto o una farmacia y tocá «Avisarme».</p><a href="/buscar/" className="self-start h-10 px-4 rounded-xl text-sm font-bold inline-flex items-center bg-noche text-white dark:bg-menta dark:text-noche">Ir a buscar</a></Card>}
      {Object.keys(GRUPO).map((g) => {
        const items = alertas.filter((a) => a.objetoTipo === g);
        if (!items.length) return null;
        return (
          <Card key={g} title={GRUPO[g]}>
            {items.map((a) => (
              <div key={a.id} className="py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0 flex flex-wrap justify-between gap-3">
                <div>
                  {a.link ? <a href={a.link} className="font-bold text-base underline">{a.nombre}</a> : <b className="text-base">{a.nombre}</b>}
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {a.tipos.map((t) => <Tag key={t}>{NOMBRE_TIPO[t]}{t === "precio" && a.precioMax ? ` (menos de $${a.precioMax.toLocaleString("es-AR")})` : ""}</Tag>)}
                    {a.canales.map((c) => <Tag key={c} tone="celeste">{NOMBRE_CANAL[c]}</Tag>)}
                  </div>
                </div>
                <button onClick={() => borrar(a.id)} className="text-xs font-bold text-red-700">Quitar</button>
              </div>
            ))}
          </Card>
        );
      })}
      <p className="text-xs text-slate-500">Las alertas se guardan en este dispositivo. Todavía no enviamos estos avisos.</p>
    </PanelLayout>
  );
}
