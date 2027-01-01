"use client";

import { useEffect, useState } from "react";
import { Fingerprint } from "lucide-react";
import { Card } from "./PanelLayout";
import Clave from "./Clave";
import { api } from "../lib/api";
import { activarHuella, hayHuella, huellasDeAca, olvidarHuella } from "../lib/huella";

const btn = "min-h-[48px] px-5 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold inline-flex items-center justify-center gap-2 w-fit disabled:opacity-60";
const fecha = (t) => new Date(t.replace(" ", "T")).toLocaleDateString("es-AR");

// Activar o quitar el ingreso con huella, cara o PIN del dispositivo. Es opcional: la contraseña sigue sirviendo.
export default function HuellaCard({ admin = false }) {
  const [lista, setLista] = useState(null);
  const [hay, setHay] = useState(false);
  const [aca, setAca] = useState(false);
  const [clave, setClave] = useState(null); // null: no hace falta
  const [msg, setMsg] = useState(null); // { ok, t }
  const [ocupado, setOcupado] = useState(false);
  const cargar = () => api("huella/mias", { admin }).then((r) => {
    const aca = huellasDeAca(admin);
    setLista(r.huellas); setAca(r.huellas.some((h) => aca.includes(h.id)));
  });
  useEffect(() => { hayHuella().then(setHay); cargar().catch(() => {}); }, [admin]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!lista || (!hay && !lista.length)) return null; // sesión vencida, o un dispositivo que no puede

  const correr = async (fn) => { setMsg(null); setOcupado(true); try { await fn(); } catch (x) { setMsg({ t: x.message }); } setOcupado(false); };
  const activar = (e) => { e?.preventDefault(); correr(async () => {
    const r = await activarHuella({ admin, password: clave || "" });
    if (r.pideClave) { setClave(""); return; }
    setClave(null); setMsg({ ok: true, t: "Listo. La próxima vez entrás con tu huella, tu cara o tu PIN." }); await cargar();
  }); };
  const quitar = (h) => correr(async () => {
    await api("huella/quitar", { method: "POST", admin, body: { id: h.id } });
    olvidarHuella(h.id, admin); await cargar(); setMsg({ ok: true, t: "Quitado. Seguís entrando con tu contraseña." });
  });

  return (
    <Card title="Entrar con huella, cara o PIN" id="huella">
      <p className="text-sm">Es opcional. Usa el mismo desbloqueo de tu celular o computadora. Tu huella, tu cara y tu PIN no salen del dispositivo, y tu contraseña sigue sirviendo.</p>
      {lista.map((h) => (
        <div key={h.id} className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-2 text-sm">
          <Fingerprint className="w-5 h-5 shrink-0" />
          <span className="flex-1"><b>{h.dispositivo}</b><span className="block text-xs text-slate-500 dark:text-slate-400">{h.usado ? `Último ingreso: ${fecha(h.usado)}` : `Activado: ${fecha(h.creado)}`}</span></span>
          <button onClick={() => quitar(h)} disabled={ocupado} aria-label={`Quitar ${h.dispositivo}`} className="min-h-[44px] px-3 text-sm font-bold text-red-700 dark:text-red-400">Quitar</button>
        </div>
      ))}
      {hay && !aca && clave === null && <button onClick={activar} disabled={ocupado} className={btn}><Fingerprint className="w-5 h-5" /> {ocupado ? "Un momento..." : "Activar en este dispositivo"}</button>}
      {clave !== null && (
        <form onSubmit={activar} className="grid gap-2 max-w-sm">
          <label className="grid gap-1 text-sm font-bold">Para activarlo, escribí tu contraseña
            <Clave required value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" className="h-12 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
          </label>
          <button disabled={ocupado} className={btn}>{ocupado ? "Un momento..." : "Continuar"}</button>
        </form>
      )}
      {msg && <p role="status" className={`text-sm font-bold ${msg.ok ? "text-menta-700 dark:text-menta" : "text-red-700 dark:text-red-400"}`}>{msg.t}</p>}
    </Card>
  );
}
