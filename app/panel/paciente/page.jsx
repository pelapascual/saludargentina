"use client";
import { useEffect, useState } from "react";
import { hasAdminToken, logueado, salir } from "../../../lib/api";
import { getRemedios, tomasDeHoy, diasRestantes } from "../../../lib/remedios";
import { CalendarDays, Pill, Search, MapPin, Bell, Baby, User, Watch } from "lucide-react";
import HuellaCard from "../../../components/HuellaCard";
import { NAV_PACIENTE } from "../../../lib/navPaciente";

import PanelLayout, { Card, Tag } from "../../../components/PanelLayout";

export default function PanelPaciente() {
  const [meds, setMeds] = useState([]);
  useEffect(() => { const c = () => setMeds(getRemedios()); c(); window.addEventListener("perfil:cambio", c); return () => window.removeEventListener("perfil:cambio", c); }, []);
  const [conSesion, setConSesion] = useState(null); // null: todavía no se sabe
  useEffect(() => setConSesion(logueado()), []);
  const [admin, setAdmin] = useState(false); // entró como superadmin, sin cuenta de paciente
  useEffect(() => setAdmin(hasAdminToken()), []);
  const proximas = tomasDeHoy(meds).filter((t) => !t.tomada);
  return (
    <PanelLayout role="Paciente" who="Tu perfil"
      nav={NAV_PACIENTE}
      title="Tu cuenta"
      action={conSesion && <button onClick={salir} className="lg:hidden min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-base font-bold">Cerrar sesión</button>}>
      {conSesion === false && admin && <a href="/panel/superadmin/" className="min-h-[52px] rounded-2xl bg-menta text-noche text-lg font-extrabold flex items-center justify-center">Entraste como superadmin. Ir al panel →</a>}
      {conSesion === false && !admin && (
        <div className="flex gap-2">
          <a href="/registro/?modo=ingresar" className="flex-1 min-h-[52px] rounded-2xl bg-menta text-noche text-lg font-extrabold flex items-center justify-center">Ingresar</a>
          <a href="/registro/" className="flex-1 min-h-[52px] rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-lg font-bold flex items-center justify-center">Crear cuenta</a>
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[["Mis turnos", "/panel/paciente/turnos", CalendarDays], ["Mis remedios", "/panel/paciente/remedios", Pill], ["Mis hijos: vacunas, peso y talla", "/panel/paciente/hijos", Baby], ["Buscar un médico", "/buscar", Search], ["Farmacias cerca", "/mapa/?capa=farmacia", MapPin], ["Mi reloj", "/panel/paciente/reloj", Watch], ["Mis alertas", "/panel/alertas", Bell], ["Mi perfil y hábitos", "/panel/paciente/perfil", User]].map(([l, h, I]) => (
          <a key={h} href={h} className="min-h-[96px] rounded-2xl bg-noche text-white dark:bg-menta dark:text-noche p-4 flex flex-col justify-between gap-2 text-lg font-extrabold leading-tight">
            <I className="w-7 h-7" />{l}
          </a>
        ))}
      </div>
      <Card title="Mis remedios">
        {!meds.length && <p className="text-sm text-slate-500">Cargá los remedios que tomás y te avisamos a cada hora.</p>}
        {proximas.slice(0, 4).map(({ m, h }) => (
          <div key={m.id + h} className="flex items-center gap-3 text-sm py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
            <b className="w-14">{h}</b><span className="flex-1">{m.nombre}{m.dosis && <span className="text-slate-500"> · {m.dosis}</span>}</span>
            {(() => { const r = diasRestantes(m); return r !== null && r <= 5 ? <Tag tone="amber">{r <= 0 ? "Reponer" : `Quedan ${r} días`}</Tag> : null; })()}
          </div>
        ))}
        {meds.length > 0 && !proximas.length && <p className="text-sm"><Tag tone="menta">✓</Tag> No te quedan tomas pendientes hoy.</p>}
        <a href="/panel/paciente/remedios" className="h-10 px-4 rounded-xl text-sm font-bold bg-noche text-white dark:bg-menta dark:text-noche inline-flex items-center w-fit">{meds.length ? "Ver y editar mis remedios" : "Cargar mis remedios"}</a>
      </Card>
      {conSesion ? <HuellaCard /> : admin && <HuellaCard admin />}
    </PanelLayout>
  );
}
