"use client";

import { useEffect, useState } from "react";
import { SUPERADMIN_NAV as NAV } from "../../../lib/superadminNav";
import { api, hasAdminToken } from "../../../lib/api";
import AdminIngreso from "../../../components/AdminIngreso";
import BaseDatosCard from "../../../components/BaseDatosCard";
import HuellaCard from "../../../components/HuellaCard";
import EjemplosCard from "../../../components/EjemplosCard";
import RepetidosCard from "../../../components/RepetidosCard";
import PanelLayout, { Card } from "../../../components/PanelLayout";

const B = "/panel/superadmin";
const fmt = (n) => Number(n || 0).toLocaleString("es-AR");

// Inicio simple: números reales de la base, qué hay para hacer y nada más.
export default function PanelSuperadmin() {
  const [admin, setAdmin] = useState(null);
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { setAdmin(hasAdminToken()); }, []);
  useEffect(() => {
    if (!admin) return;
    api("admin/resumen", { admin: true }).then(setD).catch((x) => setError(x.message));
  }, [admin]);

  if (admin === null) return null;
  if (!admin) return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={NAV} title="Inicio">
      <div className="max-w-md"><AdminIngreso onOk={() => setAdmin(true)} texto="Ingresá con la contraseña de superadmin para ver el panel." /></div>
    </PanelLayout>
  );

  const pendientes = d ? [
    d.altas > 0 && { n: d.altas, t: "profesionales que quieren sumarse", href: `${B}/altas/`, accion: "Revisar" },
    d.pedidos > 0 && { n: d.pedidos, t: "pedidos para administrar una ficha", href: `${B}/reclamos/`, accion: "Revisar" },
    d.resenas > 0 && { n: d.resenas, t: "reseñas con comentario para revisar", href: `${B}/resenas/`, accion: "Revisar" },
    d.sin_verificar > 0 && { n: d.sin_verificar, t: "profesionales sin verificar la matrícula", href: `${B}/profesionales/?verificado=0`, accion: "Verificar" },
    d.repetidos > 0 && { n: d.repetidos, t: "lugares cargados más de una vez", href: "#mantenimiento", accion: "Limpiar" }
  ].filter(Boolean) : [];

  const totales = d ? [
    ["Profesionales", d.profesionales, `${B}/profesionales/`, "🩺"],
    ["Instituciones", d.instituciones, `${B}/instituciones/`, "🏥"],
    ["Comercios", d.comercios, `${B}/comercios/`, "🏪"],
    ["Productos y servicios", d.productos, `${B}/productos/`, "📦"],
    ["Usuarios registrados", d.usuarios, null, "👥"]
  ] : [];

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={NAV} title="Inicio">
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      {!d && !error && <Card><p className="text-sm">Cargando...</p></Card>}

      {d && (
        <Card title="Para hacer">
          {pendientes.length ? pendientes.map((p) => (
            <a key={p.t} href={p.href} className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 p-3 hover:border-menta-700">
              <b className="text-2xl min-w-[3ch] text-right">{fmt(p.n)}</b>
              <span className="flex-1 text-sm">{p.t}</span>
              <span className="h-9 px-3 rounded-lg bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold flex items-center">{p.accion} →</span>
            </a>
          )) : <p className="text-sm">Todo al día. No hay nada pendiente. ✅</p>}
        </Card>
      )}

      {d && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {totales.map(([l, n, href, ic]) => {
            const inner = (<><span className="text-sm text-slate-500 dark:text-slate-400">{ic} {l}</span><span className="text-3xl font-extrabold">{fmt(n)}</span></>);
            const cls = "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-1";
            return href ? <a key={l} href={href} className={`${cls} hover:border-menta-700`}>{inner}</a> : <div key={l} className={cls}>{inner}</div>;
          })}
        </div>
      )}
      {d && d.sin_mapa > 0 && <p className="text-sm text-slate-500 -mt-1">{fmt(d.sin_mapa)} fichas todavía no tienen ubicación en el mapa.</p>}

      <HuellaCard admin />

      <details id="mantenimiento" className="scroll-mt-20" open={!!d && d.repetidos > 0}>
        <summary className="cursor-pointer text-xs font-extrabold tracking-wider uppercase text-slate-500">Sistema y mantenimiento</summary>
        <div className="grid lg:grid-cols-2 gap-5 items-start mt-4">
          <RepetidosCard />
          <EjemplosCard />
          <BaseDatosCard />
        </div>
      </details>
    </PanelLayout>
  );
}
