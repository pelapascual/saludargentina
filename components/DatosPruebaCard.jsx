"use client";

import { useEffect, useState } from "react";
import { Card } from "./PanelLayout";
import { DEMO_DATA } from "../data/demoData";
import { demoOculto, setDemoOculto, loadAppData } from "../lib/store";
import { api, hasAdminToken, syncDirectorio } from "../lib/api";

// Borra (oculta) de una vez todos los datos de prueba: profesionales, lugares, farmacias y productos.
export default function DatosPruebaCard() {
  const [oculto, setOculto] = useState(false);
  const [seguro, setSeguro] = useState(false);
  const [msg, setMsg] = useState("");
  const [enBase, setEnBase] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [borrarBase, setBorrarBase] = useState(false);
  useEffect(() => { setOculto(demoOculto()); setEnBase(!!loadAppData().config?.demoEnBase); }, []);
  const refrescar = async () => { localStorage.removeItem("salud_argentina_data_v2"); await syncDirectorio(); setEnBase(!!loadAppData().config?.demoEnBase); };
  const pasar = async () => {
    setOcupado(true); setMsg("");
    try { const r = await api("admin/demo-a-base", { method: "POST", admin: true, body: DEMO_DATA }); await refrescar(); setMsg(`Listo: ${r.fichas} fichas y ${r.productos} productos de prueba ya están en la base. Ahora los editás como cualquier ficha (Directorio → Comercios, Instituciones, Profesionales o Productos y servicios).`); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  const quitarDeBase = async () => {
    setOcupado(true); setMsg(""); setBorrarBase(false);
    try { const r = await api("admin/demo-borrar", { method: "POST", admin: true }); await refrescar(); setMsg(`Listo: se borraron ${r.borradas} fichas de prueba de la base, con sus productos.`); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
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
      {hasAdminToken() && (
        <div className="border-t border-slate-100 dark:border-slate-800 pt-3 grid gap-2">
          {!enBase ? (
            <>
              <p className="text-sm">Para <b>editar</b> los datos de prueba (nombres, descripciones, fotos, productos), pasalos a la base. Se hace una sola vez.</p>
              <button disabled={ocupado} onClick={pasar} className="self-start h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold disabled:opacity-60">{ocupado ? "Pasando..." : "Pasar a la base para editarlos"}</button>
            </>
          ) : (
            <>
              <p className="text-sm">Los datos de prueba están en la base y se editan como cualquier ficha. Siguen marcados como Demo.</p>
              {borrarBase ? (
                <div className="flex flex-wrap gap-2"><button disabled={ocupado} onClick={quitarDeBase} className="h-10 px-4 rounded-xl bg-red-600 text-white text-sm font-bold">Sí, borrarlos de la base</button><button onClick={() => setBorrarBase(false)} className="h-10 px-3 text-sm font-bold text-slate-500">Cancelar</button></div>
              ) : <button onClick={() => setBorrarBase(true)} className="self-start h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold">Borrar de la base los datos de prueba</button>}
              <p className="text-xs text-slate-500">Esto borra para siempre las fichas y productos marcados como Demo (no toca nada real).</p>
            </>
          )}
        </div>
      )}
      {msg && <p className="text-sm font-bold">{msg}</p>}
    </Card>
  );
}
