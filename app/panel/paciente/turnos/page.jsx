"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { api, logueado } from "../../../../lib/api";
import { linkLlamar } from "../../../../lib/contacto";
import { NAV_PACIENTE } from "../../../../lib/navPaciente";
import { diaLargo, estadoTurno, horaDe } from "../../../../lib/agenda";

const btn = "min-h-[48px] px-5 rounded-xl text-base font-bold inline-flex items-center justify-center disabled:opacity-60";
const borde = `${btn} border border-slate-300 dark:border-slate-700`;

export default function MisTurnos() {
  const [d, setD] = useState(null);
  const [sinSesion, setSinSesion] = useState(false);
  const [err, setErr] = useState("");
  const [cancelando, setCancelando] = useState(0); // el turno que está por cancelar
  const [ocupado, setOcupado] = useState(false);
  const cargar = () => api("mi/turnos").then(setD).catch((x) => setErr(x.message));
  useEffect(() => { if (logueado()) cargar(); else setSinSesion(true); }, []);
  const cancelar = async (id) => {
    setOcupado(true); setErr("");
    try { await api("mi/turno-cancelar", { method: "POST", body: { id } }); setCancelando(0); } catch (x) { setErr(x.message); }
    await cargar(); setOcupado(false);
  };

  const todos = (d?.turnos || []).map((t) => ({ ...t, e: estadoTurno(t, d.ahora) }));
  const proximos = todos.filter((t) => ["pendiente", "confirmado"].includes(t.e.k)).reverse();
  const resto = todos.filter((t) => !proximos.includes(t));
  const fila = (t) => {
    const tel = linkLlamar(t.tel_profesional), vivo = proximos.includes(t);
    return (
      <div key={t.id} className="flex flex-col gap-2 py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
        <div className="flex flex-wrap items-center gap-2"><b className="text-lg">{diaLargo(t.inicio)}, {horaDe(t.inicio)}</b><Tag tone={t.e.tono}>{t.e.texto}</Tag></div>
        <div className="text-base"><a href={`/ficha/e${t.entidad_id}/`} className="font-bold underline">{t.profesional || "Profesional"}</a>{t.categoria && ` · ${t.categoria}`}
          <span className="block text-slate-600 dark:text-slate-300">{[t.lugar, t.direccion].filter(Boolean).join(", ")}</span>
          <span className="block text-slate-600 dark:text-slate-300">Para {t.paciente}</span></div>
        {t.mensaje && <p className="text-base bg-slate-100 dark:bg-slate-800 rounded-xl p-3">«{t.mensaje}»</p>}
        {vivo && (cancelando === t.id ? (
          <div className="flex flex-wrap items-center gap-2"><b>¿Cancelar este turno?</b>
            <button disabled={ocupado} onClick={() => cancelar(t.id)} className={`${btn} bg-red-700 text-white`}>Sí, cancelar</button>
            <button disabled={ocupado} onClick={() => setCancelando(0)} className={borde}>No</button></div>
        ) : <div className="flex flex-wrap gap-2">{tel && <a href={tel} className={borde}>Llamar</a>}<button onClick={() => setCancelando(t.id)} className={borde}>Cancelar turno</button></div>)}
        {["rechazado", "cancelado", "vencido"].includes(t.e.k) && <a href={`/ficha/e${t.entidad_id}/#turno`} className="font-bold underline w-fit">Pedir otro horario</a>}
      </div>
    );
  };

  return (
    <PanelLayout role="Paciente" who="Tu perfil" nav={NAV_PACIENTE} title="Mis turnos">
      {err && <p role="alert" className="font-bold text-red-700 dark:text-red-400">{err}</p>}
      {sinSesion ? (
        <Card title="Ingresá para ver tus turnos"><a href={`/registro/?modo=ingresar&volver=${encodeURIComponent("/panel/paciente/turnos/")}`} className={`${btn} bg-menta text-noche w-fit`}>Ingresar</a></Card>
      ) : !d ? !err && <p>Cargando…</p> : (
        <>
          <Card title="Próximos">
            {proximos.length ? proximos.map(fila) : <><p className="text-base">No tenés turnos pedidos.</p><a href="/profesionales/" className={`${btn} bg-noche text-white dark:bg-menta dark:text-noche w-fit`}>Buscar un profesional</a></>}
          </Card>
          {resto.length > 0 && <Card title="Anteriores">{resto.map(fila)}</Card>}
        </>
      )}
    </PanelLayout>
  );
}
