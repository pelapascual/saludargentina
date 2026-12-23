"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { api } from "../lib/api";

// "¿Es tu lugar?": el dueño, profesional o encargado pide administrar la ficha.
// El equipo lo revisa en Superadmin → Pedidos para administrar.
export default function PedirAdministrar({ ficha, nombre }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ nombre: "", email: "", telefono: "", rol: "Dueño/a o responsable", mensaje: "" });
  const [enviando, setEnviando] = useState(false);
  const [estado, setEstado] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const enviar = async (e) => {
    e.preventDefault(); setEnviando(true); setEstado("");
    try { await api("reclamo", { method: "POST", body: { ficha, ...f } }); setEstado("ok"); }
    catch (x) { setEstado(x.message || "No se pudo enviar. Probá de nuevo en un rato."); }
    setEnviando(false);
  };
  const campo = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";

  return (
    <section className="bg-celeste-50 dark:bg-slate-900 border border-celeste-600/30 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 shrink-0 rounded-xl bg-celeste text-noche grid place-items-center"><KeyRound className="w-5 h-5" /></span>
        <div className="flex-1">
          <h2 className="font-extrabold">¿Es tu lugar o tu consultorio?</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">Pedí administrar esta ficha gratis: actualizá horarios, teléfono, fotos y obras sociales, y recibí turnos y consultas.</p>
        </div>
      </div>
      {estado === "ok" ? (
        <p className="text-sm font-bold text-menta-700 dark:text-menta">¡Listo! Recibimos tu pedido para administrar {nombre}. Te escribimos por email para verificar que sos vos.</p>
      ) : !open ? (
        <button onClick={() => setOpen(true)} className="self-start h-11 px-5 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold text-sm">Pedir administrar esta ficha</button>
      ) : (
        <form onSubmit={enviar} className="grid sm:grid-cols-2 gap-2">
          <input required value={f.nombre} onChange={set("nombre")} placeholder="Tu nombre y apellido" className={campo} />
          <input required type="email" value={f.email} onChange={set("email")} placeholder="Tu email" className={campo} />
          <input value={f.telefono} onChange={set("telefono")} placeholder="Teléfono (opcional)" className={campo} />
          <select value={f.rol} onChange={set("rol")} className={campo}>
            {["Dueño/a o responsable", "Profesional que atiende ahí", "Encargado/a o administración", "Otro"].map((r) => <option key={r}>{r}</option>)}
          </select>
          <textarea value={f.mensaje} onChange={set("mensaje")} placeholder="¿Algo que quieras contarnos? (opcional)" rows={2} className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm" />
          <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
            <button disabled={enviando} className="h-11 px-5 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold text-sm disabled:opacity-60">{enviando ? "Enviando..." : "Enviar pedido"}</button>
            <button type="button" onClick={() => setOpen(false)} className="h-11 px-3 text-sm font-bold text-slate-500">Cancelar</button>
            <span className="text-xs text-slate-500">Usamos tus datos solo para verificar que sos responsable de este lugar. <a href="/privacidad/" target="_blank" className="underline">Política de privacidad</a>.</span>
          </div>
          {estado && <p className="sm:col-span-2 text-sm font-bold text-red-600">{estado}</p>}
        </form>
      )}
    </section>
  );
}
