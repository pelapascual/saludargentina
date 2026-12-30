"use client";

import { useEffect, useRef, useState } from "react";
import { Upload, Download, Crop, Plus, Store } from "lucide-react";
import { Card } from "../../../../components/PanelLayout";
import CargaRapida from "../../../../components/CargaRapida";
import NuevaTienda from "../../../../components/NuevaTienda";
import CategoriaSelect from "../../../../components/CategoriaSelect";
import ListaMarcas, { ID_MARCAS } from "../../../../components/ListaMarcas";
import { api, hasAdminToken, subirFotoProducto } from "../../../../lib/api";
import { CAMPOS, filasAProductos, leerPlanilla } from "../../../../lib/leerProductos";
import { abrirPDF, leerPagina, recortar } from "../../../../lib/leerPDF";

const campo = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";
const chico = "h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm min-w-0";
const btn = "h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5";
const lleno = "h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60";
const clave = (n) => String(n || "").trim().toLowerCase();
const VISIBLES = 200;

// Los productos que no son de ningún negocio van a la tienda de Salud Argentina.
export function BotonTienda({ onElegir }) {
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const elegir = async () => {
    setOcupado(true); setMsg("");
    try { onElegir((await api("admin/tienda-propia", { method: "POST", admin: true, body: {} })).ficha); } catch (x) { setMsg(x.message); setOcupado(false); }
  };
  return (
    <>
      <button type="button" disabled={ocupado} onClick={elegir} className={`${btn} disabled:opacity-60`}><Store className="w-4 h-4" /> Tienda de Salud Argentina</button>
      {msg && <p role="status" className="text-sm font-bold">{msg}</p>}
    </>
  );
}

// Las tiendas que ya tienen productos y la última que se usó, para elegirlas con un toque
const ULTIMA = "sa_ultima_tienda";
const PROPIA = "Tienda Salud Argentina"; // tiene su propio botón
const recordar = (f) => { try { localStorage.setItem(ULTIMA, JSON.stringify({ id: f.id, nombre: f.nombre })); } catch {} };
function useTiendas() {
  const [tiendas, setTiendas] = useState([]);
  useEffect(() => {
    let ultima = null; try { ultima = JSON.parse(localStorage.getItem(ULTIMA)); } catch {}
    const armar = (xs) => setTiendas([...new Map([...(ultima ? [ultima] : []), ...xs].filter((x) => x?.id && x.nombre && x.nombre !== PROPIA).map((x) => [String(x.id), x])).values()].slice(0, 12));
    armar([]);
    if (hasAdminToken()) api("admin/productos", { method: "POST", admin: true, body: {} }).then((r) => armar([...r.negocios].sort((a, b) => b.n - a.n))).catch(() => {});
  }, []);
  return tiendas;
}

// Elegir a qué ficha van los productos: una tienda que ya está, la propia, o una nueva que se crea ahí mismo.
export function ElegirFicha({ value, onChange }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState(null); // null: todavía no se buscó
  const [creando, setCreando] = useState(false);
  const tiendas = useTiendas();
  useEffect(() => {
    setRes(null);
    if (q.trim().length < 2 || !hasAdminToken()) return;
    let vigente = true;
    const t = setTimeout(() => api("admin/entidades", { method: "POST", admin: true, body: { lista: "", q: q.trim() } }).then((x) => vigente && setRes(x.filas.slice(0, 6))).catch(() => {}), 300);
    return () => { vigente = false; clearTimeout(t); };
  }, [q]);
  const elegir = (f) => { recordar(f); setQ(""); setCreando(false); onChange(f); };
  if (value) return (
    <div className="text-sm">
      <p className="flex flex-wrap items-center gap-2"><span className="text-base">{value.nueva ? "Tienda creada: " : "Tienda: "}<b>{value.nombre}</b></span> <button type="button" onClick={() => onChange(null)} className={btn}>Cambiar</button></p>
      {value.aviso && <p className="mt-1 font-bold text-amber-800 dark:text-amber-300">{value.aviso}</p>}
      {(value.sinContacto || value.aviso) && <p className="mt-1">{value.sinContacto && "La tienda todavía no tiene WhatsApp ni teléfono, así que nadie puede consultar por los productos. "}<a href={`/panel/mi-ficha/?id=${value.id}`} target="_blank" rel="noopener noreferrer" className="font-bold text-celeste-600 hover:underline">Completar los datos de la tienda</a></p>}
    </div>
  );
  if (creando) return <NuevaTienda nombre={q.trim()} onCreada={elegir} onCancelar={() => setCreando(false)} />;
  return (
    <div className="grid gap-2 w-full">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setCreando(true)} className={`${btn} !border-celeste-600 text-celeste-600`}><Plus className="w-4 h-4" /> Crear tienda nueva</button>
        <BotonTienda onElegir={onChange} />
        {tiendas.map((x) => <button key={x.id} type="button" onClick={() => elegir({ id: Number(x.id), nombre: x.nombre })} className={`${btn} max-w-full`}><span className="truncate">{x.nombre}</span></button>)}
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar la tienda" placeholder="O buscá otra por nombre" className={`${campo} w-full`} />
      {res?.length > 0 && <div className="w-full grid gap-1">{res.map((f) => <button key={f.id} type="button" onClick={() => elegir(f)} className="text-left px-3 py-2 min-h-11 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-celeste-600 text-sm truncate"><b>{f.nombre}</b> <span className="text-slate-500">· {f.zona || f.provincia || "sin zona"}</span></button>)}</div>}
      {res?.length === 0 && <p className="text-sm">No hay ninguna tienda con ese nombre. <button type="button" onClick={() => setCreando(true)} className="font-bold text-celeste-600 underline">Crear «{q.trim()}»</button></p>}
    </div>
  );
}

// Uno o varios productos con foto, nombre y precio, y a qué tienda van
export function CargarProductos({ inicial, onListo }) {
  const [ficha, setFicha] = useState(null);
  const tocada = useRef(false);
  useEffect(() => { if (inicial && !tocada.current) setFicha(inicial); }, [inicial?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const elegir = (f) => { tocada.current = true; setFicha(f); };
  return (
    <Card>
      <h2 id="cargar" className="font-extrabold text-lg scroll-mt-24">Cargar productos</h2>
      <CargaRapida admin ficha={ficha} onListo={onListo} lugar={<div className="grid gap-2"><b className="text-sm">¿De qué tienda son?</b><ElegirFicha value={ficha} onChange={elegir} /></div>} />
    </Card>
  );
}

// La página del PDF para marcar una foto: se arrastra un cuadro alrededor del producto.
function MarcarFoto({ hojas, inicial, onListo, onCerrar }) {
  const [n, setN] = useState(inicial || hojas[0].n);
  const [r, setR] = useState(null);
  const img = useRef(null), desde = useRef(null);
  const hoja = hojas.find((h) => h.n === n) || hojas[0];
  const punto = (e) => { const b = img.current.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height].map((v) => Math.min(1, Math.max(0, v))); };
  const mover = (e) => { if (!desde.current) return; const [x, y] = punto(e), [a, b] = desde.current; setR({ x0: Math.min(a, x), x1: Math.max(a, x), y0: Math.min(b, y), y1: Math.max(b, y) }); };
  const usar = async () => {
    const w = img.current.naturalWidth, h = img.current.naturalHeight;
    onListo(await recortar(img.current, { x0: r.x0 * w, x1: r.x1 * w, y0: r.y0 * h, y1: r.y1 * h }));
  };
  const sirve = r && r.x1 - r.x0 > 0.02 && r.y1 - r.y0 > 0.01;
  return (
    <div className="mt-2 grid gap-2">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <b className="flex-[1_1_200px]">Arrastrá un cuadro alrededor del producto.</b>
        {hojas.length > 1 && <select value={n} onChange={(e) => { setN(Number(e.target.value)); setR(null); }} aria-label="Página" className={chico}>{hojas.map((h) => <option key={h.n} value={h.n}>Página {h.n}</option>)}</select>}
        <button type="button" disabled={!sirve} onClick={usar} className={lleno}>Usar esta foto</button>
        <button type="button" onClick={onCerrar} className={btn}>Cancelar</button>
      </div>
      <div className="relative touch-none select-none cursor-crosshair w-full max-w-2xl" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); desde.current = punto(e); setR(null); }} onPointerMove={mover} onPointerUp={() => { desde.current = null; }} onPointerCancel={() => { desde.current = null; }}>
        <img ref={img} src={hoja.url} alt={`Página ${hoja.n} del PDF`} draggable={false} className="w-full rounded-lg border border-slate-300" />
        {r && <span className="absolute border-2 border-celeste-600 bg-celeste/20 pointer-events-none" style={{ left: `${r.x0 * 100}%`, top: `${r.y0 * 100}%`, width: `${(r.x1 - r.x0) * 100}%`, height: `${(r.y1 - r.y0) * 100}%` }} />}
      </div>
    </div>
  );
}

// La lista para revisar antes de cargar: a qué negocio van, cuáles, con qué precio y stock.
// Cada fila: los datos del producto + usar (tildada) y ya (la ficha ya lo tiene). Con «editable» se corrigen nombre, categoría y demás.
function Revisar({ filas, setFilas, onListo, editable = false, hojas = [] }) {
  const [ficha, setFicha] = useState(null);
  const [stock, setStock] = useState("");
  const [marca, setMarca] = useState(""); // marca y categoría para las filas que no tienen
  const [categoria, setCategoria] = useState("");
  const [marcando, setMarcando] = useState(null); // la fila a la que se le está eligiendo la foto
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState("");
  const [listo, setListo] = useState(false); // ya se sabe qué productos tiene la ficha
  const stockDe = (f) => f.stock ?? stock; // el de todos, salvo que se le haya escrito uno propio
  const suFicha = (f) => f.ficha || (ficha ? String(ficha.id) : "");
  // Lo que la ficha ya tiene se destilda, para no cargarlo dos veces
  useEffect(() => {
    if (!ficha) return;
    let vigente = true; setListo(false);
    (async () => {
      const ya = new Set();
      for (let pagina = 1, paginas = 1; pagina <= paginas; pagina++) {
        const x = await api("admin/productos", { method: "POST", admin: true, body: { ficha: ficha.id, pagina } });
        x.filas.forEach((f) => ya.add(clave(f.nombre))); paginas = Math.ceil(x.total / x.por_pagina);
      }
      if (!vigente) return;
      setFilas((fs) => fs.map((f) => {
        if (f.ficha && f.ficha !== String(ficha.id)) return f;
        const esta = ya.has(clave(f.nombre)); return { ...f, ya: esta, usar: esta ? false : f.ya ? true : f.usar };
      }));
      setListo(true);
    })().catch((x) => vigente && setMsg(x.message));
    return () => { vigente = false; };
  }, [ficha, setFilas]);
  const cambiar = (i, cambios) => setFilas((fs) => fs.map((f, j) => (j === i ? { ...f, ...cambios } : f)));
  // La foto marcada sirve también para las otras presentaciones del mismo producto que no tienen
  const ponerFoto = (i, recorte) => { if (recorte) setFilas((fs) => fs.map((f, j) => (j === i || (f.grupo && f.grupo === fs[i].grupo && !f.recorte && !f.ya) ? { ...f, recorte } : f))); setMarcando(null); };
  const agregar = () => { setFilas((fs) => [{ nombre: "", tipo: "producto", usar: true, ya: false }, ...fs]); setMarcando(null); };
  const elegidas = filas.filter((f) => f.usar && !f.ya && f.nombre.trim());
  const sinStock = elegidas.filter((f) => f.tipo !== "servicio" && !f.link && !(Number(stockDe(f)) > 0)).length;
  const faltaFicha = elegidas.some((f) => !suFicha(f)), verificando = !!ficha && !listo;
  const guardar = async () => {
    setMsg(""); let cargados = 0; const errores = [], subidas = new Map();
    try {
      for (let d = 0; d < elegidas.length; d += 50) {
        const grupo = elegidas.slice(d, d + 50), envio = [];
        for (const f of grupo) {
          setOcupado(`Cargando ${d + envio.length + 1} de ${elegidas.length}...`);
          const { usar, ya, recorte, duda, hoja, grupo, ...p } = f, id = suFicha(f), k = recorte && `${id} ${recorte.vista}`;
          if (recorte && !subidas.has(k)) subidas.set(k, await subirFotoProducto(id, recorte.blob).catch((x) => { errores.push(`${f.nombre}: sin foto (${x.message})`); return ""; }));
          envio.push({ ...p, marca: f.marca || marca, categoria: f.categoria || categoria, ficha: id, stock: stockDe(f), foto: recorte ? subidas.get(k) : f.foto?.startsWith("/") ? window.location.origin + f.foto : f.foto || "" });
        }
        const x = await api("admin/productos-importar", { method: "POST", admin: true, body: { filas: envio } });
        // La API responde «Fila N: ...», donde la 2 es la primera del grupo
        const mal = new Set(x.errores.map((e) => { const m = e.match(/^Fila (\d+): (.*)/), f = m && grupo[m[1] - 2]; errores.push(f ? `${f.nombre}: ${m[2]}` : e); return f; }));
        cargados += x.cargados;
        const bien = new Set(grupo.filter((f) => !mal.has(f)));
        setFilas((fs) => fs.map((f) => (bien.has(f) ? { ...f, ya: true, usar: false } : f)));
      }
      setMsg(`Cargamos ${cargados} de ${elegidas.length}.${errores.length ? " Revisá: " + errores.join(" · ") : ""}`);
    } catch (x) { setMsg(`${x.message}${cargados ? ` Antes del error se cargaron ${cargados}.` : ""}`); }
    setOcupado(""); if (cargados) onListo();
  };
  const elegirFicha = <ElegirFicha value={ficha} onChange={(f) => { setFicha(f); setMsg(""); }} />;
  return (
    <>
      <div className="grid gap-2 mt-3">
        <b className="text-sm">¿Dónde los cargamos?</b>
        {elegirFicha}
        <label className="flex items-center gap-2 text-sm font-bold mt-1">El mismo stock para todos <input type="number" min="0" inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Ej: 10" className={`${chico} w-24`} /></label>
        <p className="text-xs text-slate-500">Después podés cambiar el de alguno en la lista. También se puede dejar vacío.</p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setFilas((fs) => fs.map((f) => ({ ...f, usar: !f.ya })))} className={btn}>Tildar todos</button>
          <button type="button" onClick={() => setFilas((fs) => fs.map((f) => ({ ...f, usar: false })))} className={btn}>Destildar todos</button>
          {editable && <button type="button" onClick={agregar} className={btn}><Plus className="w-4 h-4" /> Agregar un producto</button>}
        </div>
        {editable && <ListaMarcas />}
        {editable && (
          <div className="grid sm:grid-cols-3 gap-2 items-end">
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-500">Marca de los que no tienen<input list={ID_MARCAS} value={marca} onChange={(e) => setMarca(e.target.value)} className={chico} /></label>
            <CategoriaSelect tipo="producto" valor={categoria} onChange={setCategoria} className={chico} />
          </div>
        )}
      </div>
      <ul className="mt-3 grid gap-2 max-h-[60vh] overflow-y-auto pr-1">
        {filas.slice(0, VISIBLES).map((f, i) => {
          const img = f.recorte?.vista || f.foto, abierto = editable && !f.ya;
          return (
            <li key={i} className={`p-2 rounded-xl border border-slate-200 dark:border-slate-700 ${f.usar ? "" : "opacity-60"}`}>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3 flex-[1_1_240px] min-w-0">
                  <input id={`usar-${i}`} type="checkbox" checked={f.usar} disabled={f.ya} onChange={(e) => cambiar(i, { usar: e.target.checked })} aria-label={`Cargar ${f.nombre}`} />
                  {img ? <img src={img} alt="" loading="lazy" className="w-14 h-14 rounded-lg object-cover shrink-0 bg-slate-100" /> : editable ? null : <span className="w-14" />}
                  {abierto ? <input value={f.nombre} onChange={(e) => cambiar(i, { nombre: e.target.value })} placeholder="Nombre del producto" aria-label="Nombre" className={`${chico} flex-1 font-bold`} />
                    : <label htmlFor={`usar-${i}`} className="min-w-0"><b className="block text-sm leading-snug">{f.nombre}</b><span className="text-xs text-slate-500">{f.ya ? "Ya está cargado" : f.categoria}</span></label>}
                </div>
                {!f.ya && <span className="flex gap-1.5">
                  <input value={f.precio || ""} onChange={(e) => cambiar(i, { precio: e.target.value })} inputMode="decimal" placeholder="Precio $" aria-label={`Precio de ${f.nombre}`} className={`${chico} w-24`} />
                  {f.tipo !== "servicio" && <input type="number" min="0" value={stockDe(f)} onChange={(e) => cambiar(i, { stock: e.target.value })} placeholder="Stock" aria-label={`Stock de ${f.nombre}`} className={`${chico} w-24`} />}
                </span>}
              </div>
              {abierto && hojas.length > 0 && (marcando === i ? <MarcarFoto hojas={hojas} inicial={f.hoja} onListo={(x) => ponerFoto(i, x)} onCerrar={() => setMarcando(null)} />
                : <button type="button" onClick={() => setMarcando(i)} className={`${btn} mt-1.5`}><Crop className="w-4 h-4" /> {f.recorte ? "Cambiar la foto" : "Marcar la foto"}</button>)}
              {abierto && f.duda && <p className="text-xs font-bold text-amber-800 dark:text-amber-300 mt-1.5">Revisá: {f.duda}</p>}
              {abierto && (
                <details className="mt-1.5 text-sm">
                  <summary className="cursor-pointer text-xs text-slate-500">{f.categoria || categoria || "Sin categoría"}{f.ficha ? ` · ficha ${f.ficha}` : ""} · <b className="text-celeste-600">Editar más datos</b></summary>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <CategoriaSelect tipo={f.tipo === "servicio" ? "servicio" : "producto"} valor={f.categoria || ""} onChange={(v) => cambiar(i, { categoria: v })} className={chico} />
                    {["marca", "presentacion", "talle", "codigo"].map((k) => <input key={k} list={k === "marca" ? ID_MARCAS : undefined} value={f[k] || ""} onChange={(e) => cambiar(i, { [k]: e.target.value })} placeholder={CAMPOS[k][0]} aria-label={CAMPOS[k][0]} className={chico} />)}
                    <textarea value={f.descripcion || ""} onChange={(e) => cambiar(i, { descripcion: e.target.value })} rows={2} placeholder="Descripción" aria-label="Descripción" className={`${chico} h-auto py-1.5 col-span-2`} />
                    {f.recorte && <button type="button" onClick={() => cambiar(i, { recorte: null })} className={`${btn} justify-self-start`}>Quitar la foto</button>}
                  </div>
                </details>
              )}
            </li>
          );
        })}
      </ul>
      {filas.length > VISIBLES && <p className="text-xs text-slate-500 mt-2">Se ven los primeros {VISIBLES} de {filas.length}. Se cargan todos los tildados.</p>}
      {sinStock > 0 && <p className="text-xs font-bold text-amber-800 dark:text-amber-300 mt-2">{sinStock === elegidas.length ? "Todavía no pusiste stock" : `Hay ${sinStock} sin stock`}: en el Market van a decir «Sin stock».</p>}
      {faltaFicha && !ocupado ? <div className="mt-3 grid gap-2 p-3 rounded-xl border-2 border-celeste-600"><b className="text-sm">Para cargarlos, falta elegir dónde van:</b>{elegirFicha}</div>
        : <button disabled={!!ocupado || verificando || !elegidas.length} onClick={guardar} className={`mt-3 ${lleno}`}>{ocupado || (verificando ? "Un momento..." : `Cargar ${elegidas.length} ${elegidas.length === 1 ? "producto" : "productos"}`)}</button>}
      {msg && <p role="status" className="text-sm font-bold mt-2">{msg}</p>}
    </>
  );
}

// Catálogos de marcas ya preparados (data/catalogos.js): se elige el negocio que los vende, se tildan y se cargan.
export function ImportarCatalogo({ onListo }) {
  const [catalogos, setCatalogos] = useState([]);
  const [cual, setCual] = useState(0);
  const [filas, setFilas] = useState([]);
  useEffect(() => { import("../../../../data/catalogos").then((m) => setCatalogos(m.CATALOGOS)); }, []);
  const catalogo = catalogos[cual];
  useEffect(() => { if (catalogo) setFilas(catalogo.productos.map((p) => ({ ...p, precio: "", usar: true, ya: false }))); }, [catalogo]);
  if (!catalogo) return <Card><p className="text-sm">Cargando...</p></Card>;
  return (
    <Card>
      <h2 className="font-extrabold">Cargar desde un catálogo</h2>
      <p className="text-sm text-slate-500 mt-1">Elegí la tienda de Salud Argentina o el negocio que los vende, y tildá los que tiene. Sin precio, el producto dice «Consultar precio».</p>
      <select value={cual} onChange={(e) => setCual(Number(e.target.value))} aria-label="Catálogo" className={`${campo} w-full mt-3`}>{catalogos.map((c, i) => <option key={c.nombre} value={i}>{c.nombre} ({c.productos.length} productos)</option>)}</select>
      {catalogo.nota && <p className="text-xs text-slate-500 mt-2">{catalogo.nota}</p>}
      <Revisar key={cual} filas={filas} setFilas={setFilas} onListo={onListo} />
    </Card>
  );
}

// Subir un PDF, un Excel o un CSV: se leen los productos, se revisan y recién ahí se cargan.
export function ImportarArchivo({ onListo }) {
  const [filas, setFilas] = useState([]);
  const [vuelta, setVuelta] = useState(0); // cada archivo empieza una revisión nueva
  const [tabla, setTabla] = useState(null);
  const [pdf, setPdf] = useState(null);
  const [hojas, setHojas] = useState([]);
  const [rango, setRango] = useState([1, 1]);
  const [archivo, setArchivo] = useState("");
  const [msg, setMsg] = useState("");
  const [leyendo, setLeyendo] = useState("");
  const nuevas = (ps) => ps.map((p) => ({ ...p, stock: p.stock === "" ? undefined : p.stock, usar: true, ya: false }));
  const armar = (t) => { setTabla(t); setFilas(nuevas(filasAProductos(t))); setVuelta((v) => v + 1); };
  const elegir = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
    setArchivo(f.name); setMsg(""); setTabla(null); setPdf(null); setHojas([]); setFilas([]); setLeyendo("Abriendo el archivo...");
    try {
      if (/\.pdf$/i.test(f.name)) {
        const d = await abrirPDF(f); setPdf(d); setRango([1, d.numPages]);
      } else armar(await leerPlanilla(f));
    } catch (x) { setMsg(x.message || "No pudimos leer el archivo."); }
    setLeyendo("");
  };
  const [desde, hasta] = rango, paginas = Math.max(0, hasta - desde + 1);
  const leerPdf = async () => {
    setMsg(""); const todos = [], leidas = [], fallas = [];
    for (let n = desde; n <= hasta; n++) {
      const cual = `Leyendo la página ${n}${paginas > 1 ? ` (${n - desde + 1} de ${paginas})` : ""}`;
      setLeyendo(`${cual}...`);
      try { const r = await leerPagina(pdf, n, (t) => setLeyendo(`${cual}: ${t}. La primera vez tarda un poco más...`)); todos.push(...r.productos); leidas.push(r.hoja); }
      catch (x) { console.error(x); fallas.push(`No pudimos leer la página ${n}.`); }
    }
    // Volver a leer una página reemplaza lo que había de ella y no estaba cargado
    const otra = (n) => !leidas.some((h) => h.n === n);
    setHojas((hs) => [...hs.filter((h) => otra(h.n)), ...leidas].sort((x, y) => x.n - y.n));
    setFilas((fs) => [...fs.filter((f) => f.ya || !f.hoja || otra(f.hoja)), ...nuevas(todos)]); setVuelta((v) => v + 1); setLeyendo("");
    setMsg([todos.length ? `Encontramos ${todos.length} productos. Revisalos y agregá los que falten.` : leidas.length ? "No pudimos separar los productos solos. Tocá «Agregar un producto» y marcá la foto en la página." : "", ...fallas].filter(Boolean).join(" "));
  };
  const plantilla = async () => {
    const XLSX = await import("xlsx"), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Nombre", "Precio", "Stock", "Categoría", "Marca", "Presentación", "Descripción", "Código"],
      ["Tensiómetro digital de brazo", 45000, 10, "Aparatos de control / Tensiómetros", "Omron", "Caja x 1", "Con brazalete universal", ""]]), "Productos");
    XLSX.writeFile(wb, "plantilla-productos.xlsx");
  };
  const n = (v) => Math.min(pdf.numPages, Math.max(1, Number(v) || 1));
  return (
    <Card>
      <h2 className="font-extrabold">Cargar desde un PDF o un Excel</h2>
      <p className="text-sm text-slate-500 mt-1">Subí el catálogo o la lista de precios. Te mostramos los productos que encontramos para que los corrijas, y se cargan recién cuando tocás «Cargar». También sirve un CSV.</p>
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <label className={`${btn} cursor-pointer ${leyendo ? "opacity-60 pointer-events-none" : ""}`}><Upload className="w-4 h-4" /> Elegir archivo<input type="file" accept=".pdf,.xlsx,.xls,.csv" disabled={!!leyendo} onChange={elegir} className="hidden" /></label>
        <button type="button" onClick={plantilla} className={btn}><Download className="w-4 h-4" /> Bajar Excel de ejemplo</button>
        {archivo && <span className="text-sm text-slate-500 min-w-0 break-words">{archivo}</span>}
      </div>
      {pdf && !leyendo && (
        <div className="mt-3 grid gap-2">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
            {pdf.numPages > 1 && <><label>De la página <input type="number" min="1" max={pdf.numPages} value={desde} onChange={(e) => setRango([n(e.target.value), hasta])} className={`${chico} w-16 ml-1`} /></label><label>a la <input type="number" min="1" max={pdf.numPages} value={hasta} onChange={(e) => setRango([desde, n(e.target.value)])} className={`${chico} w-16 ml-1`} /></label></>}
            <button type="button" disabled={!paginas} onClick={leerPdf} className={lleno}>Leer {paginas} {paginas === 1 ? "página" : "páginas"}</button>
          </div>
          <p className="text-xs text-slate-500">Se lee gratis en tu computadora. Las listas con precios salen mejor que los folletos con muchas fotos.</p>
        </div>
      )}
      {tabla && (
        <details className="mt-3 text-sm" open={tabla.mapa.nombre == null}>
          <summary className="cursor-pointer font-bold">{tabla.mapa.nombre == null ? "¿Qué columna tiene el nombre del producto?" : "Revisar qué es cada columna"}</summary>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
            {Object.entries(CAMPOS).map(([k, [l]]) => (
              <label key={k} className="flex flex-col gap-1 text-xs font-bold text-slate-500">{l}
                <select value={tabla.mapa[k] ?? ""} className={chico} onChange={(e) => { const mapa = { ...tabla.mapa }; if (e.target.value === "") delete mapa[k]; else mapa[k] = Number(e.target.value); armar({ ...tabla, mapa }); }}>
                  <option value="">No está</option>
                  {tabla.filas[tabla.cab].map((c, i) => <option key={i} value={i}>{String(c || `Columna ${i + 1}`)}</option>)}
                </select>
              </label>
            ))}
          </div>
        </details>
      )}
      {leyendo && <p role="status" className="text-sm font-bold mt-3">{leyendo}</p>}
      {msg && <p role="status" className="text-sm font-bold mt-3">{msg}</p>}
      {(filas.length > 0 || hojas.length > 0) && !leyendo && <Revisar key={vuelta} filas={filas} setFilas={setFilas} onListo={onListo} editable hojas={hojas} />}
    </Card>
  );
}
