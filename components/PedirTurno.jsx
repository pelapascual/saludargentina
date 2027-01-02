"use client";

import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { api, logueado } from "../lib/api";
import { getSessionUser } from "../lib/store";
import { diaCorto, diaLargo, diaMes } from "../lib/agenda";

const inp = "h-12 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base font-normal w-full";
const chip = (on) => `min-h-[44px] px-4 rounded-xl text-base font-bold ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"}`;
const principal = "min-h-[52px] px-5 rounded-xl bg-menta text-noche text-base font-extrabold inline-flex items-center justify-center disabled:opacity-60";

// Pedir un turno desde la ficha de un profesional: lugar, día, hora y datos de quien se atiende. Lo elegido se guarda
// en esta pestaña, así no se pierde si hay que ingresar o crear la cuenta en el medio.
export default function PedirTurno({ item, className }) {
  const clave = `sa_turno_${item.id}`;
  const [d, setD] = useState(null);
  const [el, setEl] = useState({ sede: "", fecha: "", hora: "" });
  const [f, setF] = useState({ paciente: "", telefono: "", obra: "", primera: true });
  const [conSesion, setConSesion] = useState(false);
  const [masDias, setMasDias] = useState(false);
  const [err, setErr] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(false);

  const elegir = (x) => { setErr(""); setEl(x); try { sessionStorage.setItem(clave, JSON.stringify(x)); } catch {} };
  const cargar = () => api(`turnos&id=${item.id}`).then((r) => { setD(r); return r; });
  useEffect(() => {
    setConSesion(logueado());
    setF((x) => ({ ...x, paciente: getSessionUser()?.name || "" }));
    cargar().then((r) => {
      let g = {}; try { g = JSON.parse(sessionStorage.getItem(clave) || "{}") || {}; } catch {}
      const sede = (r.sedes || []).find((s) => s.clave === g.sede);
      if (sede?.dias[g.fecha]?.includes(g.hora)) {
        setEl(g); setMasDias(Object.keys(sede.dias).indexOf(g.fecha) >= 6);
        if (window.location.hash === "#turno") setTimeout(() => document.getElementById("turno")?.scrollIntoView(), 0);
      } else {
        setEl({ sede: (r.sedes || []).find((s) => Object.keys(s.dias).length)?.clave || "", fecha: "", hora: "" });
        if (g.hora) setErr("El horario que habías elegido ya no está libre. Elegí otro.");
      }
    }).catch((x) => setErr(x.message));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (d && !d.activo) return null;
  const sede = d?.sedes.find((s) => s.clave === el.sede);
  const dias = Object.keys(sede?.dias || {});
  const volver = encodeURIComponent(`/ficha/e${item.id}/#turno`);
  const obras = [...new Set([...(sede?.obras || []), "Particular"])];

  const pedir = async (e) => {
    e.preventDefault(); setErr(""); setEnviando(true);
    try {
      await api("turno", { method: "POST", body: { id: item.id, ...el, ...f } });
      try { sessionStorage.removeItem(clave); } catch {}
      setListo(true);
    } catch (x) {
      // Puede que lo haya pedido otra persona recién: se traen de nuevo las horas libres
      const r = await cargar().catch(() => null);
      if (r && !r.sedes?.find((s) => s.clave === el.sede)?.dias[el.fecha]?.includes(el.hora)) elegir({ ...el, hora: "" });
      setErr(x.message);
    }
    setEnviando(false);
  };

  return (
    <div id="turno" className={`${className} scroll-mt-4`}>
      <h2 className="font-extrabold text-lg flex items-center gap-2"><CalendarDays className="w-5 h-5 text-menta-700 dark:text-menta" /> Pedir turno</h2>
      {listo ? (
        <div role="status" className="flex flex-col gap-3">
          <p className="text-base"><b>Pedido enviado.</b> {diaLargo(el.fecha)} a las {el.hora}, en {sede?.nombre}.</p>
          <p className="text-base">Todavía falta que {item.name} lo confirme. Te avisamos por mail cuando responda.</p>
          <a href="/panel/paciente/turnos/" className={`${principal} self-start`}>Ver mis turnos</a>
        </div>
      ) : !d ? <p className="text-slate-500">{err || "Buscando horarios libres…"}</p> : !d.sedes.some((s) => Object.keys(s.dias).length) ? (
        <p>No quedan horarios libres en los próximos 30 días.</p>
      ) : (
        <>
          {d.sedes.length > 1 && <Paso t="¿Dónde?">{d.sedes.map((s) => <button key={s.clave} type="button" aria-pressed={s.clave === el.sede} onClick={() => elegir({ sede: s.clave, fecha: "", hora: "" })} className={`${chip(s.clave === el.sede)} py-2 text-left`}>{s.nombre}</button>)}</Paso>}
          {sede && <p className="text-sm text-slate-600 dark:text-slate-300">📍 {[d.sedes.length === 1 && sede.nombre, sede.direccion, sede.piso].filter(Boolean).join(" · ")}</p>}
          {dias.length ? <Paso t="¿Qué día?">
            {(masDias ? dias : dias.slice(0, 6)).map((x) => (
              <button key={x} type="button" aria-pressed={x === el.fecha} aria-label={diaLargo(x)} onClick={() => elegir({ ...el, fecha: x, hora: "" })} className={`${chip(x === el.fecha)} py-1.5 flex flex-col items-center leading-tight`}>
                <span className="text-sm font-semibold capitalize">{diaCorto(x)}</span>{diaMes(x)}
              </button>
            ))}
            {!masDias && dias.length > 6 && <button type="button" onClick={() => setMasDias(true)} className="min-h-[44px] px-2 font-bold underline">Ver más días</button>}
          </Paso> : <p>No quedan horarios libres en este lugar.</p>}
          {el.fecha && <Paso t="¿A qué hora?">{(sede?.dias[el.fecha] || []).map((h) => <button key={h} type="button" aria-pressed={h === el.hora} onClick={() => elegir({ ...el, hora: h })} className={chip(h === el.hora)}>{h}</button>)}</Paso>}
          {err && <p role="alert" className="font-bold text-red-700 dark:text-red-400">{err}</p>}
          {el.hora && (!conSesion ? (
            <div className="flex flex-col gap-3 border-t border-slate-200 dark:border-slate-700 pt-3">
              <p className="text-base"><b>{diaLargo(el.fecha)} a las {el.hora}.</b> Para pedirlo necesitás una cuenta, así te avisamos cuando lo confirmen.</p>
              <div className="flex flex-wrap gap-2">
                <a href={`/registro/?modo=ingresar&volver=${volver}`} className={principal}>Ingresar</a>
                <a href={`/registro/?volver=${volver}`} className="min-h-[52px] px-5 rounded-xl border-2 border-slate-300 dark:border-slate-700 font-bold inline-flex items-center">Crear cuenta gratis</a>
              </div>
            </div>
          ) : (
            <form onSubmit={pedir} className="grid sm:grid-cols-2 gap-3 border-t border-slate-200 dark:border-slate-700 pt-3">
              <label className="grid gap-1 text-sm font-bold">Nombre de quien se atiende<input required maxLength={120} value={f.paciente} onChange={(e) => setF({ ...f, paciente: e.target.value })} className={inp} /></label>
              <label className="grid gap-1 text-sm font-bold">Teléfono<input required type="tel" autoComplete="tel" maxLength={60} value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} placeholder="Ej: 261 555 0000" className={inp} /></label>
              <label className="grid gap-1 text-sm font-bold">Obra social<select required value={f.obra} onChange={(e) => setF({ ...f, obra: e.target.value })} className={inp}>
                <option value="">Elegí</option>{obras.map((o) => <option key={o}>{o}</option>)}<option value="Otra">Otra</option>
              </select></label>
              <fieldset className="grid gap-1 text-sm font-bold"><legend className="mb-1">¿Es la primera consulta?</legend>
                <div className="flex gap-2">{[["Sí", true], ["No", false]].map(([l, v]) => <button key={l} type="button" aria-pressed={f.primera === v} onClick={() => setF({ ...f, primera: v })} className={`${chip(f.primera === v)} flex-1`}>{l}</button>)}</div>
              </fieldset>
              <p className="sm:col-span-2 text-sm text-slate-600 dark:text-slate-300">Estos datos los ve solo quien administra esta ficha. <a href="/privacidad/" target="_blank" className="underline font-bold">Cómo cuidamos tus datos</a></p>
              <button disabled={enviando} className={`${principal} sm:col-span-2`}>{enviando ? "Enviando…" : `Pedir turno: ${diaLargo(el.fecha).toLowerCase()}, ${el.hora}`}</button>
            </form>
          ))}
        </>
      )}
    </div>
  );
}

const Paso = ({ t, children }) => <div role="group" aria-label={t} className="flex flex-col gap-2"><b>{t}</b><div className="flex flex-wrap gap-2">{children}</div></div>;
