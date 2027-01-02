"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";
import SiteHeader from "../../../components/SiteHeader";
import { Card, Tag } from "../../../components/PanelLayout";
import { api, logueado } from "../../../lib/api";
import { linkLlamar, linkWhatsapp } from "../../../lib/contacto";
import { diaLargo, estadoTurno, horaDe } from "../../../lib/agenda";

const btn = "min-h-[48px] px-5 rounded-xl text-base font-bold inline-flex items-center justify-center disabled:opacity-60";
const lleno = `${btn} bg-noche text-white dark:bg-menta dark:text-noche`;
const borde = `${btn} border border-slate-300 dark:border-slate-700`;
const inp = "h-12 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base font-normal";

// Agenda del profesional: contesta los pedidos, ve lo confirmado y elige cómo recibe turnos.
export default function Turnos() {
  const [fichas, setFichas] = useState(null);
  const [id, setId] = useState(0);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [aviso, setAviso] = useState("");
  const cargar = (fid = id) => api(`mi/agenda&id=${fid}`).then((r) => { setD(r); setErr(""); }).catch((x) => setErr(x.message));
  useEffect(() => {
    if (!logueado()) { window.location.replace(`/registro/?modo=ingresar&volver=${encodeURIComponent(window.location.pathname + window.location.search)}`); return; }
    const pedida = Number(new URLSearchParams(window.location.search).get("id"));
    api("mi/fichas").then((r) => {
      const l = r.fichas.filter((x) => x.tipo === "profesional"); setFichas(l);
      if (l.length) setId(+(l.find((x) => +x.id === pedida) || l[0]).id);
    }).catch((x) => setErr(x.message));
  }, []);
  useEffect(() => { if (id) { setD(null); cargar(id); } }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const cambio = async (texto) => { setAviso(texto || ""); await cargar(); };
  const turnos = (d?.turnos || []).map((t) => ({ ...t, e: estadoTurno(t, d.ahora) }));
  const de = (...k) => turnos.filter((t) => k.includes(t.e.k));
  const pendientes = de("pendiente"), confirmados = de("confirmado"), resto = turnos.filter((t) => !pendientes.includes(t) && !confirmados.includes(t)).reverse();
  const dias = [...new Set(confirmados.map((t) => t.inicio.slice(0, 10)))];

  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100 pb-28">
      <SiteHeader subtitle="Turnos" />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        <a href={`/panel/mi-ficha/${id ? `?id=${id}` : ""}`} className={`${borde} bg-white dark:bg-slate-900 gap-2 w-fit`}><ArrowLeft className="w-4 h-4" /> Mi ficha</a>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-2xl sm:text-3xl font-extrabold">Turnos</h1>{d && <p className="text-slate-600 dark:text-slate-300">{d.nombre}</p>}</div>
          {fichas?.length > 1 && <select aria-label="Ficha" value={id} onChange={(e) => { setAviso(""); setId(+e.target.value); }} className={inp}>{fichas.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select>}
        </div>
        {err && <p role="alert" className="font-bold text-red-700 dark:text-red-400">{err}</p>}
        {aviso && <p role="status" className="font-bold text-menta-700 dark:text-menta">{aviso}</p>}
        {fichas && !fichas.length && <Card title="Todavía no administrás la ficha de un profesional"><p>Los turnos se activan desde tu ficha.</p><a href="/sumate/" className={`${lleno} w-fit`}>Crear mi ficha</a></Card>}
        {d && !d.mail_ok && <ConfirmarMail mail={d.mail} onListo={() => cargar()} />}
        {d?.mail_ok && (
          <>
            {!d.config.activo && <Config key={id} id={id} d={d} onGuardado={cambio} />}
            {(d.config.activo || turnos.length > 0) && <>
              <Card title={`Para confirmar${pendientes.length ? ` (${pendientes.length})` : ""}`}>
                {pendientes.length ? pendientes.map((t) => <Turno key={t.id} t={t} ficha={id} onCambio={cambio} conFecha />) : <p>No tenés pedidos sin contestar.</p>}
              </Card>
              <Card title="Confirmados">
                {dias.length ? dias.map((x) => (
                  <div key={x} className="flex flex-col"><h3 className="font-extrabold text-menta-700 dark:text-menta mt-1">{diaLargo(x)}</h3>{confirmados.filter((t) => t.inicio.startsWith(x)).map((t) => <Turno key={t.id} t={t} ficha={id} onCambio={cambio} />)}</div>
                )) : <p>No tenés turnos confirmados.</p>}
              </Card>
            </>}
            {d.config.activo && <Config key={id} id={id} d={d} onGuardado={cambio} />}
            {resto.length > 0 && <Card><details><summary className="cursor-pointer font-extrabold min-h-[44px] flex items-center">Rechazados, cancelados y del último mes ({resto.length})</summary>{resto.map((t) => <Turno key={t.id} t={t} ficha={id} conFecha />)}</details></Card>}
          </>
        )}
        {!d && !err && !(fichas && !fichas.length) && <p>Cargando…</p>}
      </main>
    </div>
  );
}

function Turno({ t, ficha, onCambio, conFecha }) {
  const [no, setNo] = useState(false); // está por rechazar o cancelar: puede dejar un mensaje
  const [mensaje, setMensaje] = useState("");
  const [err, setErr] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const pend = t.e.k === "pendiente", vivo = pend || t.e.k === "confirmado";
  const hacer = async (accion) => {
    setOcupado(true); setErr("");
    try {
      const r = await api("mi/agenda-turno", { method: "POST", body: { ficha, id: t.id, accion, mensaje } });
      const que = { confirmar: "Turno confirmado.", rechazar: "Turno rechazado.", cancelar: "Turno cancelado." }[accion];
      await onCambio(`${que} ${r.mail ? `Le avisamos por mail a quien lo pidió.` : `No pudimos mandarle el mail a ${t.paciente}: avisale por teléfono.`}`);
    } catch (x) { setErr(x.message); setOcupado(false); }
  };
  const wa = linkWhatsapp(t.telefono, ""), tel = linkLlamar(t.telefono);
  return (
    <div className="flex flex-col gap-2 py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
      <div className="flex flex-wrap items-center gap-2"><b className="text-lg">{conFecha ? `${diaLargo(t.inicio)}, ` : ""}{horaDe(t.inicio)} a {horaDe(t.fin)}</b>{!vivo && <Tag tone={t.e.tono}>{t.e.texto}</Tag>}</div>
      <div className="text-base"><b>{t.paciente}</b> · {t.telefono}<span className="block text-slate-600 dark:text-slate-300">{[t.obra, t.primera ? "Primera consulta" : "Ya se atendió antes", t.lugar].filter(Boolean).join(" · ")}</span></div>
      {t.mensaje && <p className="text-sm">Le escribiste: «{t.mensaje}»</p>}
      {err && <p role="alert" className="font-bold text-red-700 dark:text-red-400">{err}</p>}
      {vivo && onCambio && (no ? (
        <div className="flex flex-col gap-2">
          <label className="grid gap-1 text-sm font-bold">Mensaje para el paciente (opcional)<textarea rows={2} maxLength={300} value={mensaje} onChange={(e) => setMensaje(e.target.value)} placeholder="Ej: ese día no atiendo, ¿podés el jueves?" className={`${inp} h-auto py-2`} /></label>
          <div className="flex flex-wrap gap-2"><button disabled={ocupado} onClick={() => hacer(pend ? "rechazar" : "cancelar")} className={`${btn} bg-red-700 text-white`}>{pend ? "Rechazar y avisarle" : "Cancelar y avisarle"}</button><button disabled={ocupado} onClick={() => { setNo(false); setMensaje(""); }} className={borde}>Volver</button></div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {pend && <button disabled={ocupado} onClick={() => hacer("confirmar")} className={`${btn} bg-menta text-noche`}>Confirmar</button>}
          <button disabled={ocupado} onClick={() => setNo(true)} className={borde}>{pend ? "Rechazar" : "Cancelar turno"}</button>
          {tel && <a href={tel} className={borde}>Llamar</a>}
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={borde}>WhatsApp</a>}
        </div>
      ))}
    </div>
  );
}

function Config({ id, d, onGuardado }) {
  const [c, setC] = useState(d.config);
  const [err, setErr] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const guardar = async (activo) => {
    setOcupado(true); setErr("");
    try { const r = await api("mi/agenda-config", { method: "POST", body: { ficha: id, ...c, activo } }); setC(r.config); await onGuardado(activo ? "Guardado. Ya te pueden pedir turnos desde tu ficha." : "Listo. Tu ficha ya no recibe pedidos nuevos."); window.scrollTo({ top: 0 }); }
    catch (x) { setErr(x.message); }
    setOcupado(false);
  };
  const upd = (i, k, v) => setC({ ...c, bloqueos: c.bloqueos.map((b, j) => (j === i ? { ...b, [k]: v } : b)) });
  const donde = `/panel/mi-ficha/?id=${id}#donde`;
  return (
    <Card title={d.config.activo ? "Cómo recibís turnos" : "Recibí turnos desde tu ficha"}>
      {!d.config.activo && <p className="text-base">Los pacientes eligen un día y una hora, y vos los confirmás. Te avisamos por mail cada vez que te piden uno.</p>}
      {!d.con_horarios ? (
        <><p className="text-base font-bold text-amber-800 bg-amber-50 rounded-xl p-3">Primero cargá los días y horarios de cada lugar donde atendés.</p><a href={donde} className={`${lleno} w-fit`}>Cargar mis horarios</a>
          {d.config.activo && <button disabled={ocupado} onClick={() => guardar(false)} className={`${borde} w-fit`}>Dejar de recibir turnos</button>}</>
      ) : (
        <>
          <p className="text-base">Se ofrecen las horas de <a href={donde} className="font-bold underline">«Dónde atendés»</a>, desde mañana y hasta 30 días para adelante.</p>
          <label className="grid gap-1 text-sm font-bold w-fit">¿Cuánto dura cada turno?<select value={c.duracion} onChange={(e) => setC({ ...c, duracion: +e.target.value })} className={inp}>{d.duraciones.map((n) => <option key={n} value={n}>{n} minutos</option>)}</select></label>
          <div className="flex flex-col gap-2">
            <b className="text-sm">Días en que no atendés (vacaciones, feriados)</b>
            {c.bloqueos.map((b, i) => (
              <div key={i} className="flex flex-wrap items-end gap-2">
                <label className="grid gap-1 text-sm">Desde<input type="date" value={b.desde} onChange={(e) => upd(i, "desde", e.target.value)} className={inp} /></label>
                <label className="grid gap-1 text-sm">Hasta<input type="date" value={b.hasta} min={b.desde} onChange={(e) => upd(i, "hasta", e.target.value)} className={inp} /></label>
                <button type="button" aria-label="Quitar fechas" onClick={() => setC({ ...c, bloqueos: c.bloqueos.filter((_, j) => j !== i) })} className="h-12 w-12 grid place-items-center"><Trash2 className="w-5 h-5" /></button>
              </div>
            ))}
            <button type="button" onClick={() => setC({ ...c, bloqueos: [...c.bloqueos, { desde: "", hasta: "" }] })} className={`${borde} w-fit`}>+ Sumar fechas</button>
            <p className="text-sm text-slate-600 dark:text-slate-300">Los turnos que ya confirmaste en esas fechas no se cancelan solos.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button disabled={ocupado} onClick={() => guardar(true)} className={lleno}>{ocupado ? "Guardando…" : d.config.activo ? "Guardar cambios" : "Empezar a recibir turnos"}</button>
            {d.config.activo && <button disabled={ocupado} onClick={() => guardar(false)} className={borde}>Dejar de recibir turnos</button>}
          </div>
        </>
      )}
      {err && <p role="alert" className="font-bold text-red-700 dark:text-red-400">{err}</p>}
    </Card>
  );
}

// Una sola vez por cuenta: acá se ven datos de pacientes, así que la casilla tiene que ser de quien entró
function ConfirmarMail({ mail, onListo }) {
  const [enviado, setEnviado] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [err, setErr] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const correr = async (fn) => { setOcupado(true); setErr(""); try { await fn(); } catch (x) { setErr(x.message); } setOcupado(false); };
  const mandar = () => correr(async () => { await api("mi/agenda-codigo", { method: "POST" }); setEnviado(true); });
  const confirmar = (e) => { e.preventDefault(); correr(async () => { await api("mi/agenda-confirmar-mail", { method: "POST", body: { codigo } }); await onListo(); }); };
  return (
    <Card title="Primero, confirmá tu mail">
      <p className="text-base">Acá vas a ver datos de tus pacientes, y los pedidos de turno te llegan a <b>{mail}</b>. Te mandamos un código para confirmar que es tuyo. Es por única vez.</p>
      {!enviado ? <button disabled={ocupado} onClick={mandar} className={`${lleno} w-fit`}>{ocupado ? "Enviando…" : "Mandarme el código"}</button> : (
        <form onSubmit={confirmar} className="flex flex-col gap-3">
          <label className="grid gap-1 text-sm font-bold w-fit">Código de 6 números<input required inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={codigo} onChange={(e) => setCodigo(e.target.value)} className={`${inp} w-44 text-xl tracking-widest`} /></label>
          <p className="text-sm">Si no lo ves, mirá en correo no deseado.</p>
          <div className="flex flex-wrap gap-2"><button disabled={ocupado} className={lleno}>Confirmar</button><button type="button" disabled={ocupado} onClick={mandar} className={borde}>Mandar otro</button></div>
        </form>
      )}
      {err && <p role="alert" className="font-bold text-red-700 dark:text-red-400">{err}</p>}
    </Card>
  );
}
