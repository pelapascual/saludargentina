"use client";

import { useEffect, useState } from "react";
import { Card } from "./PanelLayout";
import { api, hasAdminToken, syncDirectorio } from "../lib/api";

// Lugares del REFES cargados más de una vez: deja uno solo de cada uno.
export default function RepetidosCard() {
  const [n, setN] = useState(null);
  const [seguro, setSeguro] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState("");
  const [admin, setAdmin] = useState(false);
  // Revisa cada tanto si ya ingresaste como superadmin (la tarjeta de Base de datos guarda el permiso)
  useEffect(() => {
    const ver = () => setAdmin(hasAdminToken());
    ver(); const t = setInterval(ver, 1500); return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!admin) return;
    setMsg("Contando lugares repetidos...");
    api("admin/repetidos", { admin: true }).then((r) => { setN(r.repetidos); setMsg(""); }).catch((x) => setMsg(`No se pudo contar: ${x.message}`));
  }, [admin]);
  if (!admin) return null;
  if (n === null) return <Card title="Lugares repetidos"><p className="text-sm font-bold">{msg}</p></Card>;
  const borrar = async () => {
    setOcupado(true); setSeguro(false);
    try { const r = await api("admin/repetidos", { method: "POST", admin: true }); setMsg(`Listo: se borraron ${r.borrados} repetidos.`); setN(0); syncDirectorio(); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  return (
    <Card title="Lugares repetidos">
      <p className="text-sm">{n ? <>Hay <b>{n.toLocaleString("es-AR")}</b> lugares cargados más de una vez. Se deja uno de cada uno.</> : "No hay lugares repetidos."}</p>
      {n > 0 && (seguro ? (
        <div className="flex flex-wrap gap-2">
          <button disabled={ocupado} onClick={borrar} className="h-10 px-4 rounded-xl bg-red-600 text-white text-sm font-bold disabled:opacity-60">Sí, borrar {n.toLocaleString("es-AR")} repetidos</button>
          <button onClick={() => setSeguro(false)} className="h-10 px-3 text-sm font-bold text-slate-500">Cancelar</button>
        </div>
      ) : (
        <button disabled={ocupado} onClick={() => setSeguro(true)} className="self-start h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60">{ocupado ? "Borrando..." : "Borrar repetidos"}</button>
      ))}
      {msg && <p className="text-sm font-bold">{msg}</p>}
    </Card>
  );
}
