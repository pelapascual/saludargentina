"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Images, Plus, X } from "lucide-react";
import CategoriaSelect from "./CategoriaSelect";
import ListaMarcas from "./ListaMarcas";
import DatosProducto, { deOtros } from "./DatosProducto";
import FotosProducto, { MAX_FOTOS, alFrente } from "./FotosProducto";
import { api, subirFotoProducto, syncDirectorio } from "../lib/api";
import { sugerirCategoria } from "../lib/categorias";
import { achicarFoto } from "../lib/foto";
import { ATRIBUTOS, POR_RUBRO } from "../lib/producto";
import { grupoDe } from "../lib/productoCampos";

const inp = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base w-full min-w-0 font-normal text-noche dark:text-slate-100";
const btn = "min-h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-60";
const L = ({ t, children, className = "" }) => <label className={`flex flex-col gap-1 text-sm font-bold text-slate-600 dark:text-slate-300 min-w-0 ${className}`}>{t}{children}</label>;
let clave = 0;
const nuevo = (base = {}) => ({ k: ++clave, nombre: "", precio: "", stock: "1", categoria: "", fotos: [], ...base });
const vacio = (p) => !p.nombre.trim() && !p.fotos.length && !p.precio;

// «45.000», «45.000,50» o «45000» a número. Vacío es 0 («Consultar precio»); si no se entiende, null.
export function leerPrecio(t) {
  let x = String(t).replace(/[$\s]/g, ""); if (!x) return 0;
  if (x.includes(",")) x = x.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, "");
  return /^\d+(\.\d+)?$/.test(x) ? Number(x) : null;
}

// Cargar uno o varios productos en una sola pantalla. La usan el superadmin y el panel de cada negocio.
//   ficha: { id, nombre } a donde van · lugar: lo que se muestra arriba para elegirla · cupo: cuántos más entran en el plan
export default function CargaRapida({ ficha, lugar, admin = false, servicios = false, cupo = Infinity, onListo }) {
  const [tipo, setTipo] = useState(servicios ? "servicio" : "producto");
  const [items, setItems] = useState(() => [nuevo()]);
  const [ocupado, setOcupado] = useState("");
  const [msg, setMsg] = useState("");
  const [listos, setListos] = useState([]);
  const lista = useRef(null);
  const serv = tipo === "servicio";
  const cambiar = (k, c) => setItems((xs) => xs.map((p) => (p.k === k ? { ...p, ...c } : p)));
  const llenos = items.filter((p) => !vacio(p));

  // Avisa antes de cerrar la página con productos sin publicar
  const hay = llenos.length > 0;
  useEffect(() => {
    if (!hay) return;
    const f = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", f); return () => window.removeEventListener("beforeunload", f);
  }, [hay]);

  const nombrar = (p, nombre) => cambiar(p.k, { nombre, error: "", ...(p.catAMano ? {} : { categoria: sugerirCategoria(tipo, nombre) || p.catBase || "" }) });
  // El que sigue suele ser de la misma categoría
  const base = () => { const u = llenos[llenos.length - 1]; return u?.categoria ? { categoria: u.categoria, catBase: u.categoria } : {}; };
  const sumar = (p) => { setItems((xs) => [...xs, p]); setTimeout(() => lista.current?.querySelector("li:last-child input[data-nombre]")?.focus(), 50); };
  const cambiarFotos = (k, f) => setItems((xs) => xs.map((p) => (p.k === k ? { ...p, fotos: f(p.fotos) } : p)));
  const ponerFotos = async (k, files) => {
    setMsg(""); const mal = [];
    for (const f of files) try { const foto = await achicarFoto(f); cambiarFotos(k, (xs) => [...xs, foto].slice(0, MAX_FOTOS)); } catch (x) { mal.push(x.message); }
    if ((items.find((p) => p.k === k)?.fotos.length || 0) + files.length - mal.length > MAX_FOTOS) mal.push(`Entran hasta ${MAX_FOTOS} fotos por producto: las demás quedaron afuera`);
    if (mal.length) setMsg(mal.join(". "));
  };
  // Cada foto elegida es un producto
  const variasFotos = async (files) => {
    setMsg(""); setOcupado("Preparando las fotos..."); const b = base(), mal = [], nuevos = [];
    for (const f of files) try { nuevos.push(nuevo({ ...b, fotos: [await achicarFoto(f)] })); } catch (x) { mal.push(x.message); }
    setItems((xs) => [...xs.filter((p) => !vacio(p)), ...nuevos]); setOcupado(""); if (mal.length) setMsg(mal.join(". "));
  };

  const publicar = async () => {
    setMsg("");
    const mal = new Map();
    llenos.forEach((p) => { if (!p.nombre.trim()) mal.set(p.k, "Falta el nombre."); else if (leerPrecio(p.precio) === null) mal.set(p.k, "Revisá el precio. Ejemplo: 45000"); });
    setItems((xs) => xs.map((p) => ({ ...p, error: mal.get(p.k) || "" })));
    if (mal.size) { setMsg("Falta completar algo: está marcado en rojo."); return; }
    const ok = []; let fallas = 0;
    for (const [i, p] of llenos.entries()) {
      setOcupado(llenos.length > 1 ? `Publicando ${i + 1} de ${llenos.length}...` : "Publicando...");
      try {
        const fotos = [];
        for (const f of p.fotos) {
          // Si algo falla y se reintenta, lo ya subido no se sube otra vez
          const url = f.subida?.ficha === ficha.id ? f.subida.url : await subirFotoProducto(ficha.id, f.blob, admin);
          fotos.push(url); cambiarFotos(p.k, (xs) => xs.map((x) => (x.vista === f.vista ? { ...x, subida: { ficha: ficha.id, url } } : x)));
        }
        // Solo los datos que se ven en el formulario: si cambió la categoría, los del rubro anterior no van
        const campos = ["descripcion", ...(serv ? [] : [...ATRIBUTOS, ...(p.categoria ? POR_RUBRO[grupoDe({ category: p.categoria })] || [] : [])].map(([k]) => k))];
        const datos = Object.fromEntries(campos.filter((k) => p[k]).map((k) => [k, p[k]]));
        const r = await api("mi/producto", { method: "POST", admin, body: { id: ficha.id, producto: { ...datos, tipo, name: p.nombre.trim(), category: p.categoria, price: leerPrecio(p.precio), stock: serv ? 0 : Number(p.stock) || 0, fotos, atributos: deOtros(p.otros) } } });
        ok.push({ id: r.id, nombre: p.nombre.trim() });
        setItems((xs) => xs.filter((x) => x.k !== p.k)); // lo publicado sale de la lista: reintentar no lo repite
      } catch (x) { fallas++; cambiar(p.k, { error: x.message }); }
    }
    setItems((xs) => (xs.some((p) => !vacio(p)) ? xs : [nuevo()]));
    setListos(ok); setOcupado("");
    if (fallas) setMsg(`No se ${fallas === 1 ? "pudo publicar 1" : `pudieron publicar ${fallas}`}. ${fallas === 1 ? "Quedó" : "Quedaron"} acá abajo con el motivo.`);
    if (ok.length) { syncDirectorio(true); onListo?.(); }
  };

  const que = serv ? "servicio" : "producto";
  const lleno = llenos.length > cupo;
  return (
    <div className="flex flex-col gap-4">
      {lugar}
      <div className="flex gap-2" role="group" aria-label="Qué vas a cargar">
        {[["producto", "Productos"], ["servicio", "Servicios"]].map(([k, l]) => (
          <button key={k} type="button" aria-pressed={tipo === k} disabled={!!ocupado} onClick={() => { if (k === tipo) return; setTipo(k); setItems((xs) => xs.map((p) => ({ ...p, categoria: sugerirCategoria(k, p.nombre), catAMano: false, catBase: "" }))); }}
            className={`${btn} ${tipo === k ? "!bg-noche !text-white dark:!bg-menta dark:!text-noche" : ""}`}>{l}</button>
        ))}
      </div>
      {listos.length > 0 && (
        <div role="status" className="text-sm bg-menta-50 text-menta-700 rounded-xl p-3">
          <b>¡Listo! {listos.length === 1 ? `Ya está publicado en ${ficha?.nombre || "tu ficha"}` : `Publicamos ${listos.length} en ${ficha?.nombre || "tu ficha"}`}:</b>{" "}
          {listos.map((p, i) => <span key={p.id}>{i > 0 && ", "}<a href={`/mercado/producto?id=${p.id}`} target="_blank" rel="noopener noreferrer" className="underline font-bold">{p.nombre}</a></span>)}
        </div>
      )}
      <ListaMarcas />
      <ul ref={lista} className="flex flex-col gap-3">
        {items.map((p, i) => (
          <li key={p.k} className={`rounded-2xl border p-3 sm:p-4 flex flex-col gap-3 ${p.error ? "border-red-500" : "border-slate-200 dark:border-slate-700"}`}>
            <FotosProducto fotos={p.fotos.map((f) => f.vista)} ocupado={!!ocupado} onAgregar={(fs) => ponerFotos(p.k, fs)} onQuitar={(n) => cambiarFotos(p.k, (xs) => xs.filter((_, m) => m !== n))} onPortada={(n) => cambiarFotos(p.k, (xs) => alFrente(xs, n))} />
            <div className="min-w-0 grid grid-cols-2 gap-3">
              <L t="Nombre" className="col-span-2"><input data-nombre value={p.nombre} maxLength={190} onChange={(e) => nombrar(p, e.target.value)} placeholder={serv ? "Ej: Examen visual" : "Ej: Anteojos de sol negros"} className={inp} /></L>
              <L t="Precio" className={serv ? "col-span-2" : ""}><input value={p.precio} inputMode="decimal" onChange={(e) => cambiar(p.k, { precio: e.target.value, error: "" })} placeholder="A consultar" className={inp} /></L>
              {!serv && <L t="¿Cuántos hay?"><input type="number" min="0" inputMode="numeric" value={p.stock} onChange={(e) => cambiar(p.k, { stock: e.target.value })} className={inp} /></L>}
              <CategoriaSelect tipo={tipo} valor={p.categoria} onChange={(v) => cambiar(p.k, { categoria: v, catAMano: true })} className={inp} />
              <div className="col-span-2 flex flex-col gap-3"><DatosProducto p={p} categoria={p.categoria} servicio={serv} onChange={(c) => cambiar(p.k, c)} /></div>
              {p.error && <p role="alert" className="col-span-2 text-sm font-bold text-red-700 dark:text-red-400">{p.error}</p>}
              <div className="col-span-2 flex flex-wrap gap-2">
                {p.nombre.trim() && <button type="button" disabled={!!ocupado} onClick={() => { const { k, fotos, error, ...d } = p; sumar(nuevo(d)); }} className={btn}><Copy className="w-4 h-4" aria-hidden="true" /> Repetir con otras fotos</button>}
                {(items.length > 1 || !vacio(p)) && <button type="button" disabled={!!ocupado} aria-label={`Quitar ${p.nombre || `${que} ${i + 1}`}`} onClick={() => setItems((xs) => { const r = xs.filter((x) => x.k !== p.k); return r.length ? r : [nuevo()]; })} className={btn}><X className="w-4 h-4" aria-hidden="true" /> Quitar</button>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!!ocupado} onClick={() => sumar(nuevo(base()))} className={btn}><Plus className="w-4 h-4" aria-hidden="true" /> Otro {que}</button>
        <label className={`${btn} cursor-pointer ${ocupado ? "opacity-60 pointer-events-none" : ""}`}><Images className="w-4 h-4" aria-hidden="true" /> Varios productos: una foto de cada uno
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { const f = [...(e.target.files || [])]; e.target.value = ""; if (f.length) variasFotos(f); }} /></label>
      </div>
      {msg && <p role="alert" className="text-sm font-bold text-red-700 dark:text-red-400">{msg}</p>}
      {lleno && <p className="text-sm font-bold text-amber-800 dark:text-amber-300">En tu plan {cupo === 1 ? "entra 1 más" : `entran ${cupo} más`}. Quitá alguno para publicar.</p>}
      <button type="button" disabled={!!ocupado || !ficha || !llenos.length || lleno} onClick={publicar} className="min-h-12 px-6 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-base font-extrabold disabled:opacity-50 sm:self-start">
        {ocupado || (!ficha ? "Elegí arriba de qué tienda es" : llenos.length > 1 ? `Publicar ${llenos.length} ${que}s` : `Publicar ${que}`)}
      </button>
    </div>
  );
}
