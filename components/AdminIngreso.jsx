"use client";

import { useState } from "react";
import { api, setAdminToken } from "../lib/api";
import Clave from "./Clave";
import BotonHuella from "./BotonHuella";
import { olvidarTodas } from "../lib/huella";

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
    e?.preventDefault(); setMsg(""); setOcupado(true);
    try { await fn(); } catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  const ingresar = (e) => correr(e, async () => { const r = await api("admin/ingresar", { method: "POST", body: { password: pw } }); setAdminToken(r.token); setPw(""); onOk && onOk(); });
  const pedir = (e) => correr(e, async () => { const r = await api("admin/olvide", { method: "POST", body: { email } }); setPaso("codigo"); setMsg(r.mensaje); });
  const cambiar = (e) => correr(e, async () => { const r = await api("admin/clave-nueva", { method: "POST", body: { email, codigo, password: pw } }); olvidarTodas(true); setAdminToken(r.token); setPw(""); onOk && onOk(); });

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-3 max-w-md">
      {paso === "entrar" && (
        <form onSubmit={ingresar} className="flex flex-col gap-3">
          {/* Para que el navegador ofrezca guardar la contraseña */}
          <input type="text" name="usuario" autoComplete="username" value="Superadmin" readOnly hidden />
          <p className="font-bold">{texto}</p>
          <Clave value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Contraseña" autoComplete="current-password" required className={campo} />
          <button disabled={ocupado} className={boton}>{ocupado ? "Entrando..." : "Entrar"}</button>
          <BotonHuella admin disabled={ocupado} entrar={(pedir) => correr(null, async () => { const r = await pedir(); setAdminToken(r.token); setPw(""); onOk && onOk(); })} />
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
          <input type="text" name="usuario" autoComplete="username" value="Superadmin" readOnly hidden />
          <p className="font-bold">Escribí el código del mail y tu contraseña nueva.</p>
          <input inputMode="numeric" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Código de 6 números" required className={campo} />
          <Clave value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Contraseña nueva (mínimo 10 caracteres)" autoComplete="new-password" minLength={10} required className={campo} />
          <button disabled={ocupado} className={boton}>{ocupado ? "Guardando..." : "Guardar y entrar"}</button>
          <button type="button" onClick={() => { setPaso("mail"); setMsg(""); }} className="text-sm font-bold underline self-start">Pedir otro código</button>
        </form>
      )}
      <Estado />
      {msg && <p className={`text-sm font-bold ${paso === "codigo" && msg.startsWith("Si ese") ? "text-slate-600 dark:text-slate-300" : "text-red-700"}`}>{msg}</p>}
    </div>
  );
}

// Revisa qué falla sin poder entrar: solo dice sí o no, nunca muestra claves.
function Estado() {
  const [e, setE] = useState(null);
  const [err, setErr] = useState("");
  const ver = async () => { setErr(""); try { setE(await api("admin/estado")); } catch (x) { setErr(x.message); } };
  if (!e) return (<>
    <button type="button" onClick={ver} className="text-xs text-slate-500 underline self-start">¿No podés entrar? Revisar el estado</button>
    {err && <p className="text-xs text-red-700">{err}</p>}
  </>);
  const fila = (ok, t) => <li key={t}>{ok ? "✅" : "⚠️"} {t}</li>;
  return (
    <ul className="text-xs flex flex-col gap-1 bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
      {fila(e.secreto_cargado, e.secreto_cargado ? "El código de la contraseña (secreto de GitHub) está cargado en el sitio." : "El sitio no tiene cargado el código de la contraseña (secreto de GitHub).")}
      {e.secreto_cargado && fila(e.secreto_formato_ok, e.secreto_formato_ok ? "El código tiene el formato correcto (64 letras y números)." : "El código cargado no tiene el formato correcto: copialo de nuevo desde /clave, completo.")}
      {e.secreto_tenia_espacios && fila(false, "El código tenía espacios o un salto de línea de más (ya se ignoran).")}
      {fila(e.clave_por_mail_guardada, e.clave_por_mail_guardada ? "Hay una contraseña puesta con \"Olvidé la contraseña\": sirve esa o la del secreto." : "Todavía no se puso una contraseña con \"Olvidé la contraseña\".")}
      {fila(e.mail_disponible, e.mail_disponible ? "El servidor puede mandar mails." : "El servidor tiene deshabilitado el envío de mails.")}
      {e.ultimo_mail && fila(e.ultimo_mail.endsWith("enviado"), `Último código pedido: ${e.ultimo_mail}.`)}
    </ul>
  );
}
