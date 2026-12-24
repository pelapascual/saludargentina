"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken, pedirIngreso } from "../../../../lib/api";
import { separarCategoria } from "../../../../lib/categorias";
import { REFEPS_URL } from "../../../../lib/matricula";

// Fichas que mandaron los profesionales desde /sumate/. No se ven en el sitio hasta que se aprueban acá.
const b1 = "h-11 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60";
const b2 = "h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold disabled:opacity-60 inline-flex items-center";
const TONO = { pendiente: "amber", aprobada: "menta", rechazada: "red" };

export default function Altas() {
  const [lista, setLista] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const cargar = () => api("admin/altas", { admin: true }).then((r) => setLista(r.altas)).catch((x) => setError(x.message));
  useEffect(() => { if (hasAdminToken()) cargar(); else setError(pedirIngreso()); }, []);
  const resolver = async (a, cuerpo) => {
    setError(""); setMsg("");
    try {
      const r = await api("admin/alta", { method: "POST", admin: true, body: { id: a.id, revision: a.revision, ...cuerpo } });
      setMsg(`${cuerpo.accion === "aprobar" ? `La ficha de ${a.datos.nombre} ya está publicada.` : `Le devolvimos la ficha a ${a.datos.nombre} para que la corrija.`} ${r.mail ? "Le avisamos por mail." : `No pudimos mandarle el mail: avisale a ${a.email}.`}`);
    } catch (x) { setError(x.message); }
    await cargar();
  };
  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Altas de profesionales">
      <p className="text-sm text-slate-500 -mt-2">Nada de esto se ve en el sitio hasta que lo aprobás. Antes, fijate que la matrícula exista y sea de esa persona, y escribile o llamala para confirmar que la mandó ella.</p>
      {error && <Card><p role="alert" className="text-sm font-bold">{error}</p></Card>}
      {msg && <Card><p role="status" className="text-sm font-bold">{msg}</p></Card>}
      {lista && !lista.length && <Card><p className="text-sm">Todavía no se sumó nadie.</p></Card>}
      {lista && lista.map((a) => <Ficha key={`${a.id}-${a.revision}-${a.estado}`} a={a} onResolver={(c) => resolver(a, c)} />)}
    </PanelLayout>
  );
}

function Ficha({ a, onResolver }) {
  const d = a.datos;
  const { cat, sub } = separarCategoria(d.categoria);
  const [ocupado, setOcupado] = useState(false);
  const [ok, setOk] = useState(false);
  const [corregir, setCorregir] = useState(false);
  const [motivo, setMotivo] = useState("");
  const mandar = async (c) => { setOcupado(true); await onResolver(c); setOcupado(false); };
  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0"><h2 className="font-extrabold text-lg break-words">{d.nombre}</h2><p className="text-sm">{sub || cat} · <b>{d.matricula}</b></p></div>
        <Tag tone={TONO[a.estado]}>{a.estado}</Tag>
      </div>
      <div className="text-sm grid gap-1 break-words">
        <p><a href={`tel:${d.telefono}`} className="underline">{d.telefono}</a> · {d.wa_publico ? "acepta mostrar su WhatsApp" : "no muestra WhatsApp"} · <a href={`mailto:${a.email}`} className="underline">{a.email}</a></p>
        <p>{[d.lugar, d.direccion, d.zona].filter(Boolean).join(", ")}{d.lat && <> · <a href={`https://www.openstreetmap.org/?mlat=${d.lat}&mlon=${d.lng}#map=17/${d.lat}/${d.lng}`} target="_blank" rel="noopener noreferrer" className="underline">ver el punto que marcó ↗</a></>}</p>
        {d.obras?.length > 0 && <p className="text-slate-500">{d.obras.join(", ")}</p>}
        {a.estado === "rechazada" && a.motivo && <p>Le pediste: “{a.motivo}”</p>}
      </div>
      {a.estado === "aprobada" && a.entidad_id && <a href={`/ficha/e${a.entidad_id}/`} target="_blank" rel="noopener noreferrer" className={`${b2} self-start`}>Ver la ficha ↗</a>}
      {a.estado === "pendiente" && (
        <>
          <label className="flex items-start gap-3 text-sm font-bold cursor-pointer"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="w-5 h-5 shrink-0 accent-[#0E7A55]" /><span>Revisé la matrícula y es de esta persona. <a href={REFEPS_URL} target="_blank" rel="noopener noreferrer" className="underline font-normal">Buscarla en el registro nacional ↗</a></span></label>
          {a.parecidas.length > 0 && (
            <div className="rounded-xl bg-amber-50 text-amber-800 p-3 text-sm grid gap-2">
              <b>Puede que ya esté en la guía</b>
              {a.parecidas.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-2">
                  <a href={`/ficha/e${p.id}/`} target="_blank" rel="noopener noreferrer" className="underline">{p.nombre}{p.matricula ? ` · ${p.matricula}` : ""} ↗</a>
                  {Number(p.administrada) ? <span>Ya la administra alguien</span> : <button disabled={ocupado || !ok} onClick={() => mandar({ accion: "aprobar", entidad_id: p.id })} className="h-10 px-3 rounded-lg border border-amber-800 font-bold disabled:opacity-60">Es la misma: actualizarla</button>}
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button disabled={ocupado || !ok} onClick={() => mandar({ accion: "aprobar" })} className={b1}>{a.parecidas.length ? "Es otra persona: publicar" : "Aprobar y publicar"}</button>
            <button disabled={ocupado} onClick={() => setCorregir(!corregir)} className={b2}>Pedir que corrija algo</button>
          </div>
          {corregir && (
            <form onSubmit={(e) => { e.preventDefault(); mandar({ accion: "rechazar", motivo }); }} className="grid gap-2">
              <label className="grid gap-1 text-sm font-bold">¿Qué tiene que corregir? Se lo mandamos por mail.<textarea required maxLength={500} rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-normal" /></label>
              <button disabled={ocupado} className={`${b1} justify-self-start`}>Enviar</button>
            </form>
          )}
        </>
      )}
    </Card>
  );
}
