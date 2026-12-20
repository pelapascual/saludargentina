"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken, pedirIngreso } from "../../../../lib/api";

const ESTADOS = [["pendiente", "Para revisar"], ["aprobada", "Publicadas"], ["oculta", "Ocultas"]];
const btn = "h-9 px-3 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700";

// Reseñas de pacientes: aprobar el comentario, ocultarla o responder.
export default function Resenas() {
  const [estado, setEstado] = useState("pendiente");
  const [r, setR] = useState(null);
  const [error, setError] = useState("");
  const [resp, setResp] = useState({});
  const cargar = (e = estado) => api(`admin/resenas&estado=${e}`, { admin: true }).then(setR).catch((x) => setError(x.message));
  useEffect(() => { if (hasAdminToken()) cargar(estado); else setError(pedirIngreso()); }, [estado]); // eslint-disable-line react-hooks/exhaustive-deps
  const cambiar = async (id, cambios) => { try { await api("admin/resena", { method: "POST", admin: true, body: { id, ...cambios } }); cargar(); } catch (x) { setError(x.message); } };

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Reseñas">
      <p className="text-sm text-slate-500 -mt-2">El puntaje cuenta apenas lo dejan. El comentario se ve en la ficha cuando lo aprobás. Si ocultás una reseña, tampoco cuenta su puntaje.</p>
      <div className="flex flex-wrap gap-2">
        {ESTADOS.map(([k, l]) => (
          <button key={k} onClick={() => setEstado(k)} className={`h-10 px-4 rounded-xl text-sm font-bold ${estado === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>
            {l}{r?.cuentas?.[k] ? ` (${r.cuentas[k]})` : ""}
          </button>
        ))}
      </div>
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      {r && !r.filas.length && <Card><p className="text-sm">No hay reseñas acá.</p></Card>}
      {r && r.filas.map((x) => (
        <Card key={x.id}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <a href={`/ficha/${x.ficha}/`} target="_blank" rel="noopener noreferrer" className="font-extrabold hover:underline">{x.lugar || `Ficha ${x.ficha}`} ↗</a>
              <p className="text-sm flex items-center gap-1.5"><span className="inline-flex">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`w-4 h-4 ${i <= x.puntaje ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />)}</span> {x.nombre} · <span className="text-slate-500">{x.email}</span></p>
              {x.texto ? <p className="text-sm mt-1">“{x.texto}”</p> : <p className="text-sm text-slate-500 mt-1">Solo puntaje, sin comentario.</p>}
            </div>
            <Tag tone={{ pendiente: "amber", aprobada: "menta", oculta: "red" }[x.estado]}>{x.estado}</Tag>
          </div>
          <div className="flex flex-wrap gap-2">
            {x.estado !== "aprobada" && <button onClick={() => cambiar(x.id, { estado: "aprobada" })} className="h-9 px-4 rounded-xl text-sm font-bold bg-noche text-white dark:bg-menta dark:text-noche">Aprobar</button>}
            {x.estado !== "oculta" && <button onClick={() => cambiar(x.id, { estado: "oculta" })} className={btn}>Ocultar</button>}
          </div>
          <div className="flex gap-2">
            <input value={resp[x.id] ?? x.respuesta ?? ""} onChange={(e) => setResp({ ...resp, [x.id]: e.target.value })} placeholder="Responder (se ve debajo de la reseña)" className="flex-1 h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm" />
            <button onClick={() => cambiar(x.id, { respuesta: resp[x.id] ?? x.respuesta ?? "" })} className={btn}>Guardar</button>
          </div>
        </Card>
      ))}
    </PanelLayout>
  );
}
