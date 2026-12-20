"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { api } from "../lib/api";

const TK = "salud_argentina_token_v1";
const Estrellas = ({ n, size = "w-4 h-4" }) => (
  <span className="inline-flex" aria-label={`${n} de 5`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`${size} ${i <= Math.round(n) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />)}</span>
);

// Reseñas de una ficha: promedio, las aprobadas y el formulario para dejar la tuya (con cuenta).
export default function Resenas({ ficha, demo, className = "" }) {
  const [d, setD] = useState(null);
  const [rate, setRate] = useState(0);
  const [texto, setTexto] = useState("");
  const [msg, setMsg] = useState("");
  const [logueado, setLogueado] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const cargar = () => api(`resenas&ficha=${ficha}`).then((r) => { setD(r); if (r.mia) { setRate(r.mia.puntaje); setTexto(r.mia.texto || ""); } }).catch(() => setD({ cantidad: 0, lista: [] }));
  useEffect(() => { setLogueado(!!localStorage.getItem(TK)); if (!demo) cargar(); }, [ficha]); // eslint-disable-line react-hooks/exhaustive-deps

  const enviar = async (e) => {
    e.preventDefault(); if (!rate) { setMsg("Elegí de 1 a 5 estrellas."); return; }
    setOcupado(true); setMsg("");
    try { const r = await api("resena", { method: "POST", body: { ficha, puntaje: rate, texto } }); setMsg(r.pendiente ? "¡Gracias! Tu puntaje ya cuenta y el comentario se publica cuando lo revisemos." : "¡Gracias! Tu puntaje ya cuenta."); cargar(); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-extrabold">Reseñas</h2>
        {d?.cantidad > 0 ? <span className="text-sm flex items-center gap-1.5"><Estrellas n={d.promedio} /> <b>{d.promedio}</b> <span className="text-slate-500">({d.cantidad})</span></span> : <span className="text-sm text-slate-500">Sin puntaje todavía</span>}
      </div>
      {demo ? <p className="text-sm text-slate-500">Es una ficha de prueba: no se puede puntuar.</p> : logueado ? (
        <form onSubmit={enviar} className="flex flex-col gap-2">
          <div className="flex items-center gap-1">
            <span className="text-sm mr-1">{d?.mia ? "Tu puntaje:" : "Dejá tu puntaje:"}</span>
            {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setRate(n)} aria-label={`Puntuar ${n} de 5`} className="p-0.5"><Star className={`w-7 h-7 ${n <= rate ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} /></button>)}
          </div>
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={2} maxLength={1500} placeholder="Contá tu experiencia (opcional)" className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm" />
          <button disabled={ocupado} className="self-start h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60">{d?.mia ? "Actualizar reseña" : "Publicar reseña"}</button>
          {d?.mia?.estado === "pendiente" && !msg && <p className="text-xs text-slate-500">Tu comentario está esperando revisión.</p>}
          {msg && <p className="text-sm font-bold">{msg}</p>}
        </form>
      ) : <a href="/registro/" className="self-start text-sm font-bold underline">Ingresá o creá tu cuenta para puntuar</a>}
      {(d?.lista || []).map((r) => (
        <div key={r.id} className="border-t border-slate-100 dark:border-slate-800 pt-2 text-sm flex flex-col gap-1">
          <div className="flex items-center gap-2"><Estrellas n={r.puntaje} /><b>{r.nombre || "Paciente"}</b><span className="text-xs text-slate-500">{new Date(String(r.creado).replace(" ", "T")).toLocaleDateString("es-AR")}</span></div>
          <p>{r.texto}</p>
          {r.respuesta && <p className="ml-3 pl-3 border-l-2 border-menta text-slate-600 dark:text-slate-300"><b>Respuesta:</b> {r.respuesta}</p>}
        </div>
      ))}
    </div>
  );
}
