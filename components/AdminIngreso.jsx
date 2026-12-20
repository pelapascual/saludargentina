"use client";

import { useState } from "react";
import { api, setAdminToken } from "../lib/api";

const campo = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900";
const boton = "h-11 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold disabled:opacity-60";

// Ingreso de superadmin en cualquier pantalla del superadmin: la contraseña se pide ahí mismo.
// "Olvidé la contraseña" manda un código al mail del dueño y permite poner una nueva.
export default function AdminIngreso({ onOk, texto = "Ingresá con la contraseña de superadmin para ver y editar esta sección." }) {
  const [paso, setPaso] = useState("entrar"); // entrar | mail | codigo
  const [pw, setPw] = useState("");
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const correr = async (e, fn) => {
    e.preventDefault(); setMsg(""); setOcupado(true);
    try { await fn(); } catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  const ingresar = (e) => correr(e, async () => { const r = await api("admin/ingresar", { method: "POST", body: { password: pw } }); setAdminToken(r.token); setPw(""); onOk && onOk(); });
  const pedir = (e) => correr(e, async () => { const r = await api("admin/olvide", { method: "POST", body: { email } }); setPaso("codigo"); setMsg(r.mensaje); });
  const cambiar = (e) => correr(e, async () => { const r = await api("admin/clave-nueva", { method: "POST", body: { email, codigo, password: pw } }); setAdminToken(r.token); setPw(""); onOk && onOk(); });

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-3 max-w-md">
      {paso === "entrar" && (
        <form onSubmit={ingresar} className="flex flex-col gap-3">
          <p className="font-bold">{texto}</p>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Contraseña" autoComplete="current-password" required className={campo} />
          <button disabled={ocupado} className={boton}>{ocupado ? "Entrando..." : "Entrar"}</button>
          <button type="button" onClick={() => { setPaso("mail"); setMsg(""); }} className="text-sm font-bold underline self-start">Olvidé la contraseña</button>
        </form>
      )}
      {paso === "mail" && (
        <form onSubmit={pedir} className="flex flex-col gap-3">
          <p className="font-bold">Escribí el mail del superadmin y te mandamos un código.</p>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Tu mail" autoComplete="email" required className={campo} />
          <button disabled={ocupado} className={boton}>{ocupado ? "Enviando..." : "Mandarme el código"}</button>
          <button type="button" onClick={() => { setPaso("entrar"); setMsg(""); }} className="text-sm font-bold underline self-start">Volver</button>
        </form>
      )}
      {paso === "codigo" && (
        <form onSubmit={cambiar} className="flex flex-col gap-3">
          <p className="font-bold">Escribí el código del mail y tu contraseña nueva.</p>
          <input inputMode="numeric" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Código de 6 números" required className={campo} />
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Contraseña nueva (mínimo 10 caracteres)" autoComplete="new-password" minLength={10} required className={campo} />
          <button disabled={ocupado} className={boton}>{ocupado ? "Guardando..." : "Guardar y entrar"}</button>
          <button type="button" onClick={() => { setPaso("mail"); setMsg(""); }} className="text-sm font-bold underline self-start">Pedir otro código</button>
        </form>
      )}
      {msg && <p className={`text-sm font-bold ${paso === "codigo" && msg.startsWith("Si ese") ? "text-slate-600 dark:text-slate-300" : "text-red-700"}`}>{msg}</p>}
    </div>
  );
}
