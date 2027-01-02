"use client";

import { useEffect, useState } from "react";
import { getPerfil, setDato, PREGUNTAS } from "../lib/perfil";
import { trasGuia } from "../lib/guia";

// Primera visita: pregunta el nombre. Después, cada 3 días, una pregunta opcional más.
export default function PedirNombre({ onNombre }) {
  const [paso, setPaso] = useState(null);
  const [val, setVal] = useState("");
  useEffect(() => {
    const p = getPerfil();
    if (p.nombre) onNombre && onNombre(p.nombre);
    return trasGuia(() => {
      if (!p.nombre && !p.nombreOmitido) return setPaso({ k: "nombre", q: "¡Hola! ¿Cómo te llamás?", tipo: "texto", ph: "Tu nombre" });
      const ultima = Number(p.ultimaPregunta || 0);
      if (!p.nombre || Date.now() - ultima < 3 * 864e5 || p.noPreguntar) return;
      const sig = PREGUNTAS.find((x) => p[x.k] === undefined && !(p.omitidas || []).includes(x.k));
      if (sig) setPaso(sig);
    });
  }, []);
  if (!paso) return null;
  const cerrar = (omitir) => {
    const p = getPerfil();
    if (omitir) setDato(paso.k === "nombre" ? "nombreOmitido" : "omitidas", paso.k === "nombre" ? true : [...(p.omitidas || []), paso.k]);
    setDato("ultimaPregunta", Date.now()); setPaso(null);
  };
  const guardar = (v) => { if (v === "" || v == null) return; setDato(paso.k, v); if (paso.k === "nombre") onNombre && onNombre(v); cerrar(false); };
  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:w-96 z-50 bg-white dark:bg-noche-2 text-noche dark:text-white rounded-2xl shadow-2xl border border-slate-200 dark:border-noche-3 p-4 grid gap-3">
      <b>{paso.q}</b>
      {paso.tipo === "opciones" ? (
        <div className="flex flex-wrap gap-1.5">{paso.ops.map((o) => <button key={o} onClick={() => guardar(o)} className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-noche-3 text-sm font-bold">{o}</button>)}</div>
      ) : paso.tipo === "hijos" ? (
        <div className="flex gap-2">
          <button onClick={() => guardar([])} className="flex-1 h-10 rounded-xl border border-slate-300 dark:border-noche-3 font-bold text-sm">No</button>
          <a href="/panel/paciente/perfil#familia" onClick={() => cerrar(false)} className="flex-1 h-10 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold text-sm grid place-items-center">Sí, cargarlos</a>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); guardar(paso.tipo === "numero" ? Number(val) : val.trim()); }} className="flex gap-2">
          <input autoFocus type={paso.tipo === "fecha" ? "date" : paso.tipo === "numero" ? "number" : "text"} value={val} onChange={(e) => setVal(e.target.value)} placeholder={paso.ph}
            className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-slate-300 dark:border-noche-3 bg-transparent" />
          <button className="h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold text-sm">Listo</button>
        </form>
      )}
      <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-slate-500">
        <button onClick={() => cerrar(true)} className="font-bold underline">Prefiero no decir</button>
        <span>Opcional · solo en este dispositivo · lo borrás cuando quieras</span>
      </div>
    </div>
  );
}
