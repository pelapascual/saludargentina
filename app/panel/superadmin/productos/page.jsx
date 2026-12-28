"use client";

import { useEffect, useState } from "react";
import { Search, Link2, Tags } from "lucide-react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import Columnas, { useColumnas, gridCols } from "../../../../components/Columnas";
import Compartir from "../../../../components/Compartir";
import { BotonTienda, ElegirFicha, ImportarArchivo, ImportarCatalogo } from "./Cargar";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken, pedirIngreso } from "../../../../lib/api";

const campo = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";
const btn = "h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5";
const pesos = (n) => `$ ${Number(n || 0).toLocaleString("es-AR")}`;

// Las categorías se guardan como «Adultos mayores / Apósitos»: cada una general suma las suyas
function opcionesCategoria(lista) {
  const total = new Map(), sub = new Map();
  lista.forEach(({ categoria, n }) => {
    const madre = categoria.split(" / ")[0];
    total.set(madre, (total.get(madre) || 0) + Number(n));
    if (madre !== categoria) sub.set(madre, [...(sub.get(madre) || []), [categoria, `— ${categoria.slice(madre.length + 3)}`, n]]);
  });
  return [...total].flatMap(([c, n]) => [[c || "-", c || "Sin categoría", n], ...(sub.get(c) || [])]);
}

function Filtro({ valor, onChange, nombre, todos, opciones }) {
  return (
    <select value={valor} onChange={(e) => onChange(e.target.value)} aria-label={nombre} className={`${campo} max-w-full`}>
      <option value="">{todos}</option>
      {valor && !opciones.some(([v]) => v === valor) && <option value={valor}>{nombre === "Negocio" ? `Ficha ${valor}` : valor} (0)</option>}
      {opciones.map(([v, texto, n]) => <option key={v} value={v}>{texto} ({n})</option>)}
    </select>
  );
}

// Superadmin: todos los productos y servicios publicados por cada ficha, con carga y planilla.
export default function Page() {
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("");
  const [ficha, setFicha] = useState("");
  const [estado, setEstado] = useState("");
  const [quien, setQuien] = useState("");
  // En ficha, marca y categoría, "-" es «sin ese dato»
  const [marca, setMarca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [destacados, setDestacados] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [r, setR] = useState(null);
  const [error, setError] = useState("");
  const [cols, setCols, colsOk] = useColumnas("sa_productos", 3);

  useEffect(() => { const u = new URLSearchParams(window.location.search); const f = u.get("ficha"); if (f) setFicha(f); if (u.get("marca")) setMarca(u.get("marca")); if (u.get("destacados") === "1") setDestacados(true); }, []);
  const cargar = async (p = pagina) => {
    if (!hasAdminToken()) { setError(pedirIngreso()); return; }
    try { setR(await api("admin/productos", { method: "POST", admin: true, body: { q, tipo, ficha, estado, quien, marca, categoria, destacados, pagina: p } })); setError(""); } catch (x) { setError(x.message); }
  };
  useEffect(() => { const t = setTimeout(() => { setPagina(1); cargar(1); }, 300); return () => clearTimeout(t); }, [q, tipo, ficha, estado, quien, marca, categoria, destacados]); // eslint-disable-line react-hooks/exhaustive-deps
  const ir = (p) => { setPagina(p); cargar(p); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const paginas = r ? Math.max(1, Math.ceil(r.total / r.por_pagina)) : 1;
  const borrar = async (p) => {
    if (!window.confirm(`¿Borrar "${p.nombre}"? No se puede deshacer.`)) return;
    try { await api("admin/producto-borrar", { method: "POST", admin: true, body: { id: p.id } }); setR((x) => ({ ...x, filas: x.filas.filter((f) => f.id !== p.id), total: x.total - 1 })); }
    catch (x) { setError(x.message); }
  };
  const cambiar = async (p, cambios) => {
    setR((x) => ({ ...x, filas: x.filas.map((f) => (f.id === p.id ? { ...f, ...(cambios.estado ? { estado: cambios.estado } : {}), datos: { ...f.datos, ...("destacado" in cambios ? { destacado: cambios.destacado } : {}) } } : f)) }));
    try { await api("admin/producto-estado", { method: "POST", admin: true, body: { id: p.id, ...cambios } }); } catch (x) { setError(x.message); cargar(); }
  };

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Productos y servicios">
      <p className="text-sm text-slate-500 -mt-2">Todo lo que publicó cada negocio, profesional o institución. Desde acá podés cargarles productos y servicios, uno por uno o con un PDF o un Excel.</p>
      <Herramientas onListo={() => cargar(1)} />
      <div className="flex flex-wrap gap-2">
        <label className="relative flex-[1_1_240px]"><Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto, marca, rubro o negocio" className={`${campo} w-full pl-9`} /></label>
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={campo} aria-label="Tipo"><option value="">Productos y servicios</option><option value="producto">Solo productos</option><option value="servicio">Solo servicios</option></select>
        <select value={quien} onChange={(e) => setQuien(e.target.value)} className={campo} aria-label="Quién lo publicó"><option value="">Publicado por cualquiera</option><option value="comerciante">Negocios y farmacias</option><option value="centro">Hospitales, clínicas, centros, salitas...</option><option value="profesional">Profesionales</option><option value="servicio">Otros servicios</option></select>
        <Filtro valor={ficha} onChange={setFicha} nombre="Negocio" todos="Todos los negocios" opciones={(r?.negocios || []).map((x) => [String(x.id || "-"), x.nombre || "Sin negocio", x.n])} />
        <Filtro valor={categoria} onChange={setCategoria} nombre="Categoría" todos="Todas las categorías" opciones={opcionesCategoria(r?.categorias || [])} />
        <Filtro valor={marca} onChange={setMarca} nombre="Marca" todos="Todas las marcas" opciones={(r?.marcas || []).map((x) => [x.marca || "-", x.marca || "Sin marca", x.n])} />
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className={campo} aria-label="Estado"><option value="">Activos y pausados</option><option value="activo">Solo activos</option><option value="pausado">Solo pausados</option></select>
        <button type="button" onClick={() => setDestacados(!destacados)} aria-pressed={destacados} className={`${btn} ${destacados ? "bg-amber-100 border-amber-300 text-amber-900" : ""}`}>★ Destacados</button>
        {(ficha || categoria || marca) && <button type="button" onClick={() => { setFicha(""); setCategoria(""); setMarca(""); }} className={btn}>Quitar filtros ✕</button>}
      </div>
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      {r && <div className="flex items-center justify-between gap-3 flex-wrap"><p className="text-sm font-bold text-slate-500">{r.total} {r.total === 1 ? "resultado" : "resultados"}</p><Columnas value={cols} onChange={setCols} opciones={[1, 2, 3, 4]} /></div>}
      {r && !r.filas.length && <Card><p className="text-sm">No hay productos ni servicios con esos filtros.</p></Card>}
      <div className={`${gridCols(cols, "grid-cols-1 sm:grid-cols-2", colsOk)} gap-3`}>
        {r && r.filas.map((p) => (
          <Card key={p.id}>
            <div className="flex flex-col gap-1.5 min-w-0">
              <div className="flex flex-wrap gap-1.5"><Tag tone={p.datos.tipo === "servicio" ? "celeste" : "menta"}>{p.datos.tipo === "servicio" ? "Servicio" : "Producto"}</Tag>{p.datos.marca && <Tag>{p.datos.marca}</Tag>}{p.categoria && <Tag>{p.categoria}</Tag>}{p.estado === "pausado" && <Tag tone="red">Pausado</Tag>}{p.datos.destacado && <Tag tone="amber">★ Destacado</Tag>}{p.datos.demo && <Tag tone="amber">Demo</Tag>}</div>
              <a href={`/mercado/producto?id=${p.id}`} target="_blank" rel="noopener noreferrer" className="font-extrabold leading-snug hover:underline break-words">{p.nombre}</a>
              <p className="text-sm text-slate-500 break-words"><span>Publicado por <b>{({ profesional: "profesional", centro: "institución", comerciante: "negocio o farmacia", servicio: "comercio" })[p.ficha_tipo] || "—"}</b>: </span>{p.ficha ? <button onClick={() => setFicha(String(p.comercio_id))} className="hover:underline text-left font-bold">{p.ficha}</button> : "Sin ficha"}{p.zona ? ` · ${p.zona}` : ""}{p.plan ? ` · plan ${p.plan}` : ""}</p>
              <p className="text-sm"><b>{pesos(p.precio)}</b>{p.datos.tipo !== "servicio" && <span className="text-slate-500"> · stock {p.stock}</span>}</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {p.comercio_id && <a href={`/panel/mi-ficha/?id=${p.comercio_id}#productos`} className="flex-1 basis-24 h-9 px-3 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold flex items-center justify-center">Editar</a>}
                <button onClick={() => cambiar(p, { estado: p.estado === "pausado" ? "activo" : "pausado" })} className={btn}>{p.estado === "pausado" ? "Activar" : "Pausar"}</button>
                <button onClick={() => borrar(p)} className={`${btn} text-red-700`}>Borrar</button>
                <button onClick={() => cambiar(p, { destacado: !p.datos.destacado })} aria-pressed={!!p.datos.destacado} className={`${btn} ${p.datos.destacado ? "bg-amber-100 border-amber-300 text-amber-900" : ""}`}>★</button>
                <Compartir titulo={p.nombre} url={`/mercado/producto?id=${p.id}`} className="h-9 w-9 shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center" />
              </div>
            </div>
          </Card>
        ))}
      </div>
      {paginas > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button disabled={pagina <= 1} onClick={() => ir(pagina - 1)} className={`${btn} disabled:opacity-40`}>← Anterior</button>
          <span className="text-sm font-bold">{pagina} / {paginas}</span>
          <button disabled={pagina >= paginas} onClick={() => ir(pagina + 1)} className={`${btn} disabled:opacity-40`}>Siguiente →</button>
        </div>
      )}
    </PanelLayout>
  );
}

// Las formas de cargar, en pestañas: se ve una sola por vez y la lista queda a mano.
function Herramientas({ onListo }) {
  const [t, setT] = useState(null);
  useEffect(() => {
    const ver = () => window.location.hash === "#cargar" && setT("uno");
    ver(); window.addEventListener("hashchange", ver); return () => window.removeEventListener("hashchange", ver);
  }, []);
  const tabs = [["uno", "+ Agregar uno"], ["archivo", "Desde un PDF o Excel"], ["link", "Desde un link"], ["catalogo", "Desde un catálogo"]];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Cargar productos o servicios">
          {tabs.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={t === k} onClick={() => setT(t === k ? null : k)}
              className={`h-10 px-4 rounded-xl text-sm font-bold ${t === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{l}</button>
          ))}
        </div>
        <a href="/panel/superadmin/marcas/" className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5"><Tags className="w-4 h-4" aria-hidden="true" /> Marcas</a>
      </div>
      {t === "uno" && <CargarA />}
      {t === "archivo" && <ImportarArchivo onListo={onListo} />}
      {t === "link" && <ImportarLink onListo={onListo} />}
      {t === "catalogo" && <ImportarCatalogo onListo={onListo} />}
    </div>
  );
}

// Buscar una ficha y abrir su editor para cargarle productos o servicios.
function CargarA() {
  const [q, setQ] = useState("");
  const [res, setRes] = useState([]);
  useEffect(() => {
    if (q.trim().length < 2 || !hasAdminToken()) { setRes([]); return; }
    const t = setTimeout(() => api("admin/entidades", { method: "POST", admin: true, body: { lista: "", q } }).then((x) => setRes(x.filas.slice(0, 8))).catch(() => setRes([])), 300);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <Card>
      <h2 id="cargar" className="font-extrabold scroll-mt-24">Publicar un producto o servicio: ¿de quién es?</h2>
      <div className="mt-2"><BotonTienda onElegir={(f) => { window.location.href = `/panel/mi-ficha/?id=${f.id}#productos`; }} /></div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="O escribí el nombre del negocio, profesional o institución" className={`${campo} w-full mt-2`} />
      {res.length > 0 && <div className="mt-2 grid gap-1.5">{res.map((f) => (
        <a key={f.id} href={`/panel/mi-ficha/?id=${f.id}#productos`} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-celeste-600 text-sm flex justify-between gap-2">
          <span className="min-w-0 truncate"><b>{f.nombre}</b> <span className="text-slate-500">· {f.zona || f.provincia || "sin zona"} · ficha {f.id}</span></span><span className="shrink-0 font-bold text-celeste-600">Cargar →</span>
        </a>))}</div>}
    </Card>
  );
}

// Importar por link: pegás uno o varios links de páginas de producto, revisás la vista previa y guardás.
function ImportarLink({ onListo }) {
  const [texto, setTexto] = useState("");
  const [ficha, setFicha] = useState(null);
  const [items, setItems] = useState(null);
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const leer = async () => {
    const urls = texto.split(/\s+/).filter((u) => /^https?:\/\//i.test(u)).slice(0, 20);
    if (!urls.length) { setMsg("Pegá al menos un link que empiece con http."); return; }
    setOcupado(true); setMsg("");
    try { const x = await api("admin/producto-link", { method: "POST", admin: true, body: { urls } }); setItems(x.items.map((i) => ({ ...i, tipo: "producto", stock: "", usar: !i.error }))); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  const cambiar = (i, k, v) => setItems((xs) => xs.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const guardar = async () => {
    const filas = items.filter((x) => x.usar && !x.error).map(({ url, error, usar, ...x }) => ({ ...x, link: url, ficha: ficha.id }));
    if (!filas.length) { setMsg("Elegí al menos uno."); return; }
    setOcupado(true);
    try { const x = await api("admin/productos-importar", { method: "POST", admin: true, body: { filas } }); setMsg(`Guardamos ${x.cargados} en ${ficha.nombre}.${x.errores.length ? " Revisá: " + x.errores.join(" · ") : ""}`); setItems(null); setTexto(""); onListo(); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  const t = "h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm min-w-0";
  return (
    <Card>
      <h2 className="font-extrabold flex items-center gap-2"><Link2 className="w-4 h-4 text-celeste-600" /> Importar por link</h2>
      <p className="text-sm text-slate-500 mt-1">Pegá uno o varios links de páginas de producto (uno por línea, hasta 20). Leemos el nombre, el precio, la foto y la descripción que la página muestra en público, y antes de guardar podés corregirlos. El link queda en el producto, con el botón «Comprar online». Usalo con webs del negocio o con su permiso.</p>
      <div className="grid gap-2 mt-3">
        <ElegirFicha value={ficha} onChange={setFicha} />
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} placeholder={"https://tienda-del-negocio.com.ar/producto-1\nhttps://tienda-del-negocio.com.ar/producto-2"} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm" />
        <div><button disabled={ocupado} onClick={leer} className={`${btn} disabled:opacity-60`}>{ocupado && !items ? "Leyendo..." : "Leer links"}</button></div>
      </div>
      {items && (
        <div className="mt-3 grid gap-2">
          {items.map((x, i) => (
            <div key={i} className={`p-3 rounded-xl border ${x.error ? "border-red-200 bg-red-50/50 dark:bg-red-950/20" : "border-slate-200 dark:border-slate-700"}`}>
              <p className="text-xs text-slate-500 truncate">{x.url}</p>
              {x.error ? <p className="text-sm font-bold text-red-700">{x.error}</p> : (
                <div className="flex gap-3 mt-1.5">
                  {x.foto && <img src={x.foto} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0 bg-slate-100" />}
                  <div className="grid gap-1.5 flex-1 min-w-0">
                    <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={x.usar} onChange={(e) => cambiar(i, "usar", e.target.checked)} /> Guardar</label>
                    <input value={x.nombre} onChange={(e) => cambiar(i, "nombre", e.target.value)} aria-label="Nombre" className={t} />
                    <div className="flex flex-wrap gap-1.5">
                      <select value={x.tipo} onChange={(e) => cambiar(i, "tipo", e.target.value)} aria-label="Tipo" className={t}><option value="producto">Producto</option><option value="servicio">Servicio</option></select>
                      <input value={x.precio} onChange={(e) => cambiar(i, "precio", e.target.value)} placeholder="Precio" aria-label="Precio" className={`${t} w-28`} />
                      {x.tipo === "producto" && <input value={x.stock} onChange={(e) => cambiar(i, "stock", e.target.value)} placeholder="Stock" aria-label="Stock" className={`${t} w-20`} />}
                      <input value={x.categoria} onChange={(e) => cambiar(i, "categoria", e.target.value)} placeholder="Rubro" aria-label="Rubro" className={`${t} w-32`} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <button disabled={ocupado || !ficha} onClick={guardar} className="h-9 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60">{ficha ? "Guardar elegidos" : "Elegí primero dónde van"}</button>
            <button onClick={() => setItems(null)} className={btn}>Descartar</button>
          </div>
        </div>
      )}
      {msg && <p role="status" className="text-sm font-bold mt-2">{msg}</p>}
    </Card>
  );
}
