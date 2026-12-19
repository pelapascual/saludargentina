"use client";

import { useState } from "react";
import { api, setAdminToken } from "../lib/api";

// Ingreso de superadmin en cualquier pantalla del superadmin: la contraseña se pide ahí mismo.
export default function AdminIngreso({ onOk, texto = "Ingresá con la contraseña de superadmin para ver y editar esta sección." }) {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const ingresar = async (e) => {
    e.preventDefault(); setMsg(""); setOcupado(true);
    try { const r = await api("admin/ingresar", { method: "POST", body: { password: pw } }); setAdminToken(r.token); setPw(""); onOk && onOk(); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  return (
    <form onSubmit={ingresar} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-3 max-w-md">
      <p className="font-bold">{texto}</p>
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Contraseña" autoComplete="current-password" required className="h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
      <button disabled={ocupado} className="h-11 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold disabled:opacity-60">{ocupado ? "Entrando..." : "Entrar"}</button>
      {msg && <p className="text-sm font-bold text-red-700">{msg}</p>}
    </form>
  );
}
