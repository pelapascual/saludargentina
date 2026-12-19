"use client";

import { useEffect, useState } from "react";
import { Card } from "./PanelLayout";
import { DEMO_DATA } from "../data/demoData";
import { demoOculto, setDemoOculto } from "../lib/store";
import { api, hasAdminToken } from "../lib/api";

// Borra (oculta) de una vez todos los datos de prueba: profesionales, lugares, farmacias y productos.
export default function DatosPruebaCard() {
  const [oculto, setOculto] = useState(false);
  const [seguro, setSeguro] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => setOculto(demoOculto()), []);
  const total = DEMO_DATA.entities.length + DEMO_DATA.pharmacies.length + DEMO_DATA.products.length;

  const cambiar = async (ocultar) => {
    setSeguro(false); setMsg("");
    let paraTodos = false;
    if (hasAdminToken()) {
      try { await api("admin/demo", { method: "POST", admin: true, body: { mostrar: !ocultar } }); paraTodos = true; }
      catch (x) { setMsg(`No se pudo guardar en la base (${x.message}). Se aplicó solo en este dispositivo.`); }
    }
    setDemoOculto(ocultar); setOculto(ocultar);
    if (paraTodos) setMsg(ocultar ? "Listo: los datos de prueba ya no se ven para nadie." : "Listo: los datos de prueba se ven de nuevo.");
    else if (!hasAdminToken()) setMsg("Se aplicó en este dispositivo. Cuando la base esté conectada e ingreses como superadmin, va a aplicar para todos.");
  };

  return (
    <Card title="Datos de prueba">
      <p className="text-sm">
        {oculto ? "Los datos de prueba están ocultos." : <>Se están mostrando <b>{total}</b> datos de prueba ({DEMO_DATA.entities.length} profesionales y lugares, {DEMO_DATA.pharmacies.length} farmacias y {DEMO_DATA.products.length} productos).</>}
      </p>
      <div className="flex flex-wrap gap-2">
        {oculto ? (
          <button onClick={() => cambiar(false)} className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold">Volver a mostrarlos</button>
        ) : seguro ? (
          <>
            <button onClick={() => cambiar(true)} className="h-10 px-4 rounded-xl bg-red-600 text-white text-sm font-bold">Sí, borrar los {total}</button>
            <button onClick={() => setSeguro(false)} className="h-10 px-3 text-sm font-bold text-slate-500">Cancelar</button>
          </>
        ) : (
          <button onClick={() => setSeguro(true)} className="h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold">Borrar datos de prueba</button>
        )}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">Se pueden volver a mostrar cuando quieras. No toca los datos reales.</p>
      {msg && <p className="text-sm font-bold">{msg}</p>}
    </Card>
  );
}
