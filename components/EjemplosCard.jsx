"use client";

import { useEffect, useState } from "react";
import { Card } from "./PanelLayout";
import { api } from "../lib/api";

// Fichas inventadas que quedaron en la base: el sitio ya no las muestra. Acá se ven una por una y se borran.
export default function EjemplosCard() {
  const [lista, setLista] = useState(null);
  const [seguro, setSeguro] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState("");
  const cargar = () => api("admin/ejemplos", { admin: true }).then((r) => setLista(r.ejemplos)).catch((x) => setMsg(x.message));
  useEffect(() => { cargar(); }, []);
  const borrar = async () => {
    setOcupado(true); setSeguro(false);
    try {
      const r = await api("admin/ejemplos-borrar", { method: "POST", admin: true, body: { claves: lista.map((x) => x.clave) } });
      setMsg(`Listo: se borraron ${r.borrados}.`); await cargar();
    } catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  return (
    <Card title="Datos de ejemplo">
      {lista && !lista.length && <p className="text-sm">No quedan datos de ejemplo en la base.</p>}
      {lista?.length > 0 && (
        <>
          <p className="text-sm">Quedan <b>{lista.length}</b> en la base. El sitio no los muestra. Si alguno es real, cambiale el teléfono en su ficha y vuelve a verse.</p>
          <ul className="text-sm grid gap-1">
            {lista.map((x) => <li key={x.clave}><b>{x.nombre}</b> <span className="text-slate-500">· {x.que}{x.detalle ? ` · ${x.detalle}` : ""}</span></li>)}
          </ul>
          {seguro ? (
            <div className="flex flex-wrap gap-2">
              <button disabled={ocupado} onClick={borrar} className="h-10 px-4 rounded-xl bg-red-600 text-white text-sm font-bold disabled:opacity-60">Sí, borrar los {lista.length} para siempre</button>
              <button onClick={() => setSeguro(false)} className="h-10 px-3 text-sm font-bold text-slate-500">Cancelar</button>
            </div>
          ) : <button disabled={ocupado} onClick={() => setSeguro(true)} className="self-start h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60">{ocupado ? "Borrando..." : "Borrar de la base"}</button>}
        </>
      )}
      {msg && <p className="text-sm font-bold">{msg}</p>}
    </Card>
  );
}
