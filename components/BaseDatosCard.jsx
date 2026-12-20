"use client";

import { useEffect, useState } from "react";
import { Card } from "./PanelLayout";
import { api, setAdminToken, hasAdminToken, syncDirectorio } from "../lib/api";
import { DEFAULT_SALUD_DATA } from "../data/seedData";
import Clave from "./Clave";

// Conecta el superadmin con la base: ingresar con la contraseña de admin e instalar/actualizar tablas.
export default function BaseDatosCard() {
  const [estado, setEstado] = useState("revisando");
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    setAdmin(hasAdminToken());
    api("salud").then(() => setEstado("conectada")).catch((e) => setEstado(e.message));
  }, []);
  const ingresar = async (e) => {
    e.preventDefault(); setMsg("");
    try { const r = await api("admin/ingresar", { method: "POST", body: { password: pw } }); setAdminToken(r.token); setAdmin(true); setPw(""); }
    catch (x) { setMsg(x.message); }
  };
  const instalar = async () => {
    setMsg("Instalando...");
    try {
      const r = await api("admin/instalar", { method: "POST", admin: true, body: { ...DEFAULT_SALUD_DATA, entities: DEFAULT_SALUD_DATA.entities.filter((x) => !x.demo), pharmacies: DEFAULT_SALUD_DATA.pharmacies.filter((x) => !x.demo), products: DEFAULT_SALUD_DATA.products.filter((x) => !x.demo) } });
      setMsg(r.cargados ? `Listo. Tablas creadas y ${r.cargados} registros de ejemplo cargados.` : "Listo. Tablas al día (no se tocaron los datos).");
      syncDirectorio();
    } catch (x) { setMsg(x.message); }
  };
  const ok = estado === "conectada";
  return (
    <Card title="Base de datos">
      <p className="text-sm">Estado: <b className={ok ? "text-menta-700" : "text-amber-700"}>{ok ? "Conectada" : estado === "revisando" ? "Revisando..." : estado}</b></p>
      {ok && !admin && (
        <form onSubmit={ingresar} className="flex gap-2">
          <Clave wrap="flex-1" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Contraseña de superadmin" className="flex-1 h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          <button className="h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold">Ingresar</button>
        </form>
      )}
      {ok && admin && (
        <div className="flex flex-wrap gap-2">
          <button onClick={instalar} className="h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold">Instalar o actualizar tablas</button>
          <a href="/panel/superadmin/importar" className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold grid place-items-center">Importar datos</a>
          <button onClick={() => { setAdminToken(null); setAdmin(false); }} className="h-10 px-3 text-sm font-bold text-slate-500">Salir</button>
        </div>
      )}
      {msg && <p className="text-sm font-bold">{msg}</p>}
    </Card>
  );
}
