"use client";

import { useState } from "react";
import SiteHeader from "./SiteHeader";
import { api, setAdminToken } from "../lib/api";
import Clave from "./Clave";
import { olvidarTodas } from "../lib/huella";

const inp = "h-11 px-3 rounded-xl border border-slate-300 dark:border-noche-3 bg-transparent font-normal";

// Recuperar la contraseña: se pide un código de 6 dígitos por mail (vence en 10 minutos, un solo uso).
export default function OlvideClave({ onVolver }) {
  const [paso, setPaso] = useState("mail");
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nueva, setNueva] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [cargando, setCargando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault(); setErr(""); setMsg(""); setCargando(true);
    try {
      if (paso === "mail") {
        const r = await api("olvide", { method: "POST", body: { email } });
        setMsg(r.mensaje || "Si el mail está registrado, te enviamos un código.");
        setPaso("codigo");
      } else {
        const r = await api("clave-nueva", { method: "POST", body: { email, codigo, password: nueva } });
        olvidarTodas(!!r.token); // al cambiar la contraseña, el servidor quita las huellas
        if (r.token) { // era la contraseña del superadmin: entra directo
          setAdminToken(r.token); setMsg("Listo. Cambiaste la contraseña del superadmin. Si usabas la huella, activala de nuevo en el panel. Te llevamos...");
          setTimeout(() => window.location.assign("/panel/superadmin/"), 3000);
        } else {
          setMsg("Listo. Ya podés ingresar con tu contraseña nueva. Si usabas la huella, activala de nuevo en tu cuenta.");
          setTimeout(() => onVolver(), 3000);
        }
      }
    } catch (x) { setErr(x.message); }
    setCargando(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white">
      <SiteHeader />
      <main className="max-w-md mx-auto px-4 py-10">
        <h1 className="text-2xl font-extrabold mb-4">Recuperar contraseña</h1>
        <form onSubmit={enviar} className="grid gap-3 bg-white dark:bg-noche-2 rounded-2xl p-6 border border-slate-200 dark:border-noche-3">
          <label className="grid gap-1 text-sm font-bold">Mail
            <input required type="email" name="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} readOnly={paso === "codigo"} className={`${inp} read-only:opacity-60`} />
          </label>
          {paso === "codigo" && (
            <>
              <label className="grid gap-1 text-sm font-bold">Código de 6 dígitos
                <input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))} className={inp} />
              </label>
              <label className="grid gap-1 text-sm font-bold">Contraseña nueva
                <Clave required minLength={8} autoComplete="new-password" value={nueva} onChange={(e) => setNueva(e.target.value)} className={inp} />
                <span className="text-xs font-normal text-slate-500">Mínimo 8 caracteres. El código vence en 10 minutos.</span>
              </label>
            </>
          )}
          {msg && <p className="text-sm font-bold text-menta-700">{msg}</p>}
          {err && <p className="text-sm font-bold text-red-700">{err}</p>}
          <button disabled={cargando} className="h-12 rounded-xl bg-menta text-noche font-extrabold disabled:opacity-60">
            {cargando ? "Un momento..." : paso === "mail" ? "Enviarme el código" : "Cambiar contraseña"}
          </button>
          <button type="button" onClick={onVolver} className="text-sm font-bold text-slate-500 hover:underline">Volver a ingresar</button>
        </form>
      </main>
    </div>
  );
}
