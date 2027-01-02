"use client";

import { useEffect, useState } from "react";
import SiteHeader from "../../components/SiteHeader";
import OlvideClave from "../../components/OlvideClave";
import { setSessionUser } from "../../lib/store";
import { api, setAdminToken, setToken } from "../../lib/api";
import { setDato } from "../../lib/perfil";
import Clave from "../../components/Clave";
import BotonHuella from "../../components/BotonHuella";

const ROLES = [["paciente", "Paciente"], ["profesional", "Profesional"], ["institucion", "Institución"], ["comercio", "Comercio"]];
const inp = "h-12 px-4 rounded-xl border border-slate-300 dark:border-noche-3 bg-white dark:bg-noche-2 w-full";

// ?volver=/ficha/e5/: página del sitio a la que se vuelve después de entrar (nunca a otro sitio)
const destino = () => {
  const v = new URLSearchParams(window.location.search).get("volver") || "";
  try { const u = new URL(v, window.location.origin); return v.startsWith("/") && u.origin === window.location.origin ? u.pathname + u.search + u.hash : ""; } catch { return ""; }
};

export default function Registro() {
  const [modo, setModo] = useState("crear");
  const [f, setF] = useState({ nombre: "", email: "", password: "", rol: "paciente" });
  const [err, setErr] = useState("");
  const [cargando, setCargando] = useState(false);
  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    if (u.get("modo") === "ingresar") setModo("ingresar");
    else if (u.get("rol") === "profesional") { window.location.replace("/sumate/"); return; } // los profesionales tienen su propio formulario
    if (ROLES.some(([k]) => k === u.get("rol"))) setF((x) => ({ ...x, rol: u.get("rol") }));
  }, []);

  const entrar = async (pedir) => {
    setErr(""); setCargando(true);
    try {
      const r = await pedir();
      if (r.superadmin) { setAdminToken(r.token); window.location.href = "/panel/superadmin/"; return; }
      setToken(r.token);
      setSessionUser({ name: r.usuario.nombre, email: r.usuario.email, role: r.usuario.rol });
      setDato("nombre", r.usuario.nombre.split(" ")[0]);
      const volver = destino(); if (volver) { window.location.href = volver; return; }
      // Si administra alguna ficha, va directo a editarla
      const mias = await api("mi/fichas").then((x) => x.fichas || []).catch(() => []);
      window.location.href = mias.length ? "/panel/mi-ficha/" : r.usuario.rol === "profesional" ? "/sumate/" : `/panel/${r.usuario.rol === "superadmin" ? "superadmin" : r.usuario.rol}`;
    } catch (x) { setErr(x.message); setCargando(false); }
  };
  const enviar = (e) => { e.preventDefault(); entrar(() => api(modo === "crear" ? "registro" : "ingresar", { method: "POST", body: f })); };

  if (modo === "olvide") return <OlvideClave onVolver={() => setModo("ingresar")} />;
  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white">
      <SiteHeader />
      <main className="max-w-md mx-auto px-4 py-10">
        <div className="flex gap-2 mb-6">
          {[["crear", "Crear cuenta"], ["ingresar", "Ingresar"]].map(([k, l]) => (
            <button key={k} onClick={() => { setModo(k); setErr(""); }} className={`flex-1 h-11 rounded-xl font-bold ${modo === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-noche-3"}`}>{l}</button>
          ))}
        </div>
        <form onSubmit={enviar} className="grid gap-3 bg-white dark:bg-noche-2 rounded-2xl p-6 border border-slate-200 dark:border-noche-3">
          {modo === "crear" && (
            <>
              <label className="grid gap-1 text-sm font-bold">¿Cómo te llamás?<input required value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} className={inp} /></label>
              <div className="grid gap-1 text-sm font-bold">Uso Salud Argentina como
                <div className="grid grid-cols-2 gap-2">
                  {ROLES.map(([k, l]) => <button type="button" key={k} onClick={() => (k === "profesional" ? (window.location.href = "/sumate/") : setF({ ...f, rol: k }))} className={`h-10 rounded-xl text-sm ${f.rol === k ? "bg-menta-50 border-2 border-menta-700 text-menta-700" : "border border-slate-300 dark:border-noche-3"}`}>{l}</button>)}
                </div>
                <span className="text-xs font-normal text-slate-500">Después podés sumar otros modos en la misma cuenta.</span>
              </div>
            </>
          )}
          <label className="grid gap-1 text-sm font-bold">Mail<input required type="email" name="email" autoComplete={modo === "crear" ? "email" : "username"} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={inp} /></label>
          <label className="grid gap-1 text-sm font-bold">Contraseña<Clave required minLength={8} autoComplete={modo === "crear" ? "new-password" : "current-password"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className={inp} />
            {modo === "crear" && <span className="text-xs font-normal text-slate-500">Mínimo 8 caracteres.</span>}
          </label>
          {err && <p className="text-sm font-bold text-red-700">{err}</p>}
          {modo === "ingresar" && <button type="button" onClick={() => setModo("olvide")} className="text-sm font-bold text-celeste-600 dark:text-celeste hover:underline justify-self-start">¿No recordás tu contraseña?</button>}
          {modo === "crear" && <p className="text-xs text-slate-500">Al crear tu cuenta aceptás los <a href="/terminos/" target="_blank" className="underline font-bold">términos de uso</a> y la <a href="/privacidad/" target="_blank" className="underline font-bold">política de privacidad</a>.</p>}
          <button disabled={cargando} className="h-12 rounded-xl bg-menta text-noche font-extrabold disabled:opacity-60">{cargando ? "Un momento..." : modo === "crear" ? "Crear mi cuenta" : "Ingresar"}</button>
          {modo === "ingresar" && <BotonHuella entrar={entrar} disabled={cargando} />}
        </form>
      </main>
    </div>
  );
}
