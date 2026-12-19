"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken } from "../../../../lib/api";

// Pedidos de dueños y profesionales para administrar una ficha.
export default function Reclamos() {
  const [lista, setLista] = useState(null);
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(null);
  const cargar = () => api("admin/reclamos", { admin: true }).then((r) => setLista(r.reclamos)).catch((x) => setError(x.message));
  useEffect(() => { if (hasAdminToken()) cargar(); else setError("Ingresá como superadmin en Inicio → Base de datos para ver los pedidos."); }, []);
  const cambiar = async (id, estado) => {
    setOcupado(id);
    try { await api("admin/reclamo", { method: "POST", admin: true, body: { id, estado } }); await cargar(); } catch (x) { setError(x.message); }
    setOcupado(null);
  };
  const tono = { pendiente: "amber", aprobado: "menta", rechazado: "red" };
  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Pedidos para administrar">
      <p className="text-sm text-slate-500 -mt-2">Personas que tocaron "Pedir administrar esta ficha". Verificá por email o teléfono que sean responsables del lugar antes de aprobar. Al aprobar, esa persona crea su cuenta (o entra) con ese mismo email y edita la ficha desde <b>/panel/mi-ficha</b>.</p>
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      {lista && !lista.length && <Card><p className="text-sm">Todavía no hay pedidos.</p></Card>}
      {lista && lista.map((r) => (
        <Card key={r.id}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <a href={`/ficha/${r.ficha}`} target="_blank" rel="noopener noreferrer" className="font-extrabold hover:underline">{r.lugar || `Ficha ${r.ficha}`} ↗</a>
              <p className="text-sm">{r.nombre} · {r.rol}</p>
              <p className="text-sm text-slate-500"><a href={`mailto:${r.email}`} className="underline">{r.email}</a>{r.telefono ? ` · ${r.telefono}` : ""} · {new Date(r.creado.replace(" ", "T")).toLocaleDateString("es-AR")}</p>
              {r.mensaje && <p className="text-sm mt-1">“{r.mensaje}”</p>}
            </div>
            <Tag tone={tono[r.estado]}>{r.estado}</Tag>
          </div>
          <div className="flex flex-wrap gap-2">
            {r.estado !== "aprobado" && <button disabled={ocupado === r.id} onClick={() => cambiar(r.id, "aprobado")} className="h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60">Aprobar</button>}
            {r.ficha.startsWith("e") && <a href={`/panel/mi-ficha/?id=${r.entidad_id}`} className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center">Editar la ficha</a>}
            {r.estado !== "rechazado" && <button disabled={ocupado === r.id} onClick={() => cambiar(r.id, "rechazado")} className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold disabled:opacity-60">Rechazar</button>}
          </div>
        </Card>
      ))}
    </PanelLayout>
  );
}
