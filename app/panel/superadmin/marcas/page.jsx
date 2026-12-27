"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import PanelLayout, { Card } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken, pedirIngreso } from "../../../../lib/api";
import { agruparMarcas, claveMarca } from "../../../../lib/marcas";
import { norm } from "../../../../lib/busqueda";

const campo = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm min-w-0";
const btn = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center disabled:opacity-50";
const lleno = "h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-50";
const cuantos = (n) => (n === 1 ? "1 producto" : `${n} productos`);

// Superadmin: las marcas de los productos. Cambiarle el nombre a una lo cambia en todos sus productos.
export default function Marcas() {
  const [marcas, setMarcas] = useState(null);
  const [nueva, setNueva] = useState("");
  const [q, setQ] = useState("");
  const [editando, setEditando] = useState(null); // { clave, nombre }
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const cargar = async () => setMarcas(agruparMarcas(await api("admin/marcas", { admin: true })));
  useEffect(() => { if (!hasAdminToken()) setError(pedirIngreso()); else cargar().catch((x) => setError(x.message)); }, []);

  const hacer = async (ruta, body, listo) => {
    setOcupado(true); setError(""); setMsg("");
    try { const r = await api(ruta, { method: "POST", admin: true, body }); await cargar(); setMsg(listo(r)); return true; }
    catch (x) { setError(x.message); return false; }
    finally { setOcupado(false); }
  };
  const agregar = async (e) => {
    e.preventDefault(); const nombre = nueva.trim(); if (!nombre) return;
    const ya = marcas.find((m) => m.clave === claveMarca(nombre));
    if (ya) { setMsg(""); setError(`Ya está en la lista: ${ya.nombre}.`); return; }
    if (await hacer("admin/marca", { nombre }, () => `Agregamos ${nombre}.`)) setNueva("");
  };
  const guardar = async (e, m) => {
    e.preventDefault(); const escrito = editando.nombre.trim(); if (!escrito) return;
    // Si el nombre es el de otra marca, las dos pasan a ser una sola
    const otra = marcas.find((x) => x.clave !== m.clave && x.clave === claveMarca(escrito));
    if (otra && !window.confirm(`${otra.nombre} ya existe. ¿Juntar las dos? Los productos de ${m.nombre} van a quedar como ${otra.nombre} y después no se pueden separar.`)) return;
    const nombre = otra ? otra.nombre : escrito;
    const ok = await hacer("admin/marca", { nombre, formas: [...m.formas, ...(otra?.formas || [])] },
      () => (otra ? `Listo: ${m.nombre} ahora es parte de ${nombre}.` : `Listo: la marca quedó como ${nombre}${m.n ? ` en ${cuantos(m.n)}` : ""}.`));
    if (ok) setEditando(null);
  };
  const borrar = (m) => { if (window.confirm(`¿Borrar la marca ${m.nombre}?`)) hacer("admin/marca-borrar", { formas: m.formas }, () => `Borramos ${m.nombre}.`); };

  const visibles = (marcas || []).filter((m) => norm(m.formas.join(" ")).includes(norm(q.trim())));
  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Marcas">
      <p className="text-sm text-slate-500 -mt-2">Al cambiarle el nombre a una marca, se cambia en todos sus productos. Las que agregás acá se sugieren al cargar un producto, y aparecen en el filtro del Market cuando tienen alguno.</p>
      <Card title="Agregar una marca">
        <form onSubmit={agregar} className="flex gap-2">
          <input value={nueva} onChange={(e) => setNueva(e.target.value)} maxLength={80} placeholder="Nombre de la marca" aria-label="Nombre de la marca nueva" className={`${campo} flex-1`} />
          <button disabled={ocupado || !marcas || !nueva.trim()} className={lleno}>Agregar</button>
        </form>
      </Card>
      {error && <p role="alert" className="text-sm font-bold text-red-700 dark:text-red-400">{error}</p>}
      {msg && <p role="status" className="text-sm font-bold text-menta-700 dark:text-menta">{msg}</p>}
      {marcas && (
        <Card title={`Todas las marcas (${marcas.length})`}>
          {marcas.length > 8 && <label className="relative block"><Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar una marca" aria-label="Buscar una marca" className={`${campo} w-full pl-9`} /></label>}
          {!visibles.length && <p className="text-sm">{marcas.length ? "Ninguna marca coincide." : "Todavía no hay ninguna."}</p>}
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {visibles.map((m) => (
              <li key={m.clave} className="py-3 flex flex-wrap items-center gap-2">
                {editando?.clave === m.clave ? (
                  <form onSubmit={(e) => guardar(e, m)} className="flex flex-wrap gap-2 w-full">
                    <input autoFocus value={editando.nombre} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} maxLength={80} aria-label={`Nombre nuevo de ${m.nombre}`} className={`${campo} flex-[1_1_200px]`} />
                    <button disabled={ocupado || !editando.nombre.trim() || (editando.nombre.trim() === m.nombre && m.formas.length === 1)} className={lleno}>{ocupado ? "Guardando..." : "Guardar"}</button>
                    <button type="button" disabled={ocupado} onClick={() => setEditando(null)} className={btn}>Cancelar</button>
                  </form>
                ) : (
                  <>
                    <div className="flex-1 min-w-0">
                      <b className="block break-words">{m.nombre}</b>
                      {m.n ? <a href={`/panel/superadmin/productos/?marca=${encodeURIComponent(m.nombre)}`} className="text-sm text-celeste-600 dark:text-celeste underline underline-offset-2">{cuantos(m.n)}</a> : <span className="text-sm text-slate-500">Sin productos</span>}
                      {m.formas.length > 1 && <span className="block text-xs text-slate-500 break-words">También escrita: {m.formas.filter((f) => f !== m.nombre).join(", ")}. Editá y guardá para dejarla igual en todos.</span>}
                    </div>
                    {!m.n && <button type="button" disabled={ocupado} onClick={() => borrar(m)} aria-label={`Borrar ${m.nombre}`} className={`${btn} text-red-700 dark:text-red-400`}>Borrar</button>}
                    <button type="button" disabled={ocupado} onClick={() => { setMsg(""); setError(""); setEditando({ clave: m.clave, nombre: m.nombre }); }} aria-label={`Editar ${m.nombre}`} className={btn}>Editar</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </PanelLayout>
  );
}
