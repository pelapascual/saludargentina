"use client";

import { useEffect, useState } from "react";
import { Download, Upload, Search, Link2 } from "lucide-react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import Columnas, { useColumnas, gridCols } from "../../../../components/Columnas";
import Compartir from "../../../../components/Compartir";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken, pedirIngreso } from "../../../../lib/api";

const campo = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";
const btn = "h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5";
const pesos = (n) => `$ ${Number(n || 0).toLocaleString("es-AR")}`;
const COLUMNAS = ["ficha", "nombre", "tipo", "categoria", "precio", "stock", "descripcion", "marca", "presentacion", "foto", "envio", "link"];

// Lee un CSV (separado por coma o punto y coma, con comillas) y devuelve objetos por encabezado.
function leerCSV(texto) {
  const sep = (texto.split("\n")[0].match(/;/g) || []).length > (texto.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
  const filas = []; let f = [], c = "", q = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (q) { if (ch === '"' && texto[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === sep) { f.push(c); c = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && texto[i + 1] === "\n") i++; f.push(c); filas.push(f); f = []; c = ""; }
    else c += ch;
  }
  if (c !== "" || f.length) { f.push(c); filas.push(f); }
  const [cab, ...resto] = filas.filter((x) => x.some((v) => v.trim() !== ""));
  if (!cab) return [];
  const k = cab.map((h) => h.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  return resto.map((r) => Object.fromEntries(k.map((h, i) => [h, (r[i] || "").trim()])));
}

// Superadmin: todos los productos y servicios publicados por cada ficha, con carga y planilla.
export default function Page() {
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("");
  const [ficha, setFicha] = useState("");
  const [estado, setEstado] = useState("");
  const [quien, setQuien] = useState("");
  const [destacados, setDestacados] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [r, setR] = useState(null);
  const [error, setError] = useState("");
  const [cols, setCols, colsOk] = useColumnas("sa_productos", 3);

  useEffect(() => { const u = new URLSearchParams(window.location.search); const f = u.get("ficha"); if (f) setFicha(f); if (u.get("destacados") === "1") setDestacados(true); }, []);
  const cargar = async (p = pagina) => {
    if (!hasAdminToken()) { setError(pedirIngreso()); return; }
    try { setR(await api("admin/productos", { method: "POST", admin: true, body: { q, tipo, ficha, estado, quien, destacados, pagina: p } })); setError(""); } catch (x) { setError(x.message); }
  };
  useEffect(() => { const t = setTimeout(() => { setPagina(1); cargar(1); }, 300); return () => clearTimeout(t); }, [q, tipo, ficha, estado, quien, destacados]); // eslint-disable-line react-hooks/exhaustive-deps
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
      <p className="text-sm text-slate-500 -mt-2">Todo lo que publicó cada negocio, profesional o institución. Desde acá podés cargarles productos y servicios, uno por uno o con una planilla.</p>
      <Herramientas onListo={() => cargar(1)} />
      <div className="flex flex-wrap gap-2">
        <label className="relative flex-[1_1_240px]"><Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto, rubro o negocio" className={`${campo} w-full pl-9`} /></label>
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={campo} aria-label="Tipo"><option value="">Productos y servicios</option><option value="producto">Solo productos</option><option value="servicio">Solo servicios</option></select>
        <select value={quien} onChange={(e) => setQuien(e.target.value)} className={campo} aria-label="Quién lo publicó"><option value="">Publicado por cualquiera</option><option value="comerciante">Negocios y farmacias</option><option value="centro">Hospitales, clínicas, centros, salitas...</option><option value="profesional">Profesionales</option><option value="servicio">Otros servicios</option></select>
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className={campo} aria-label="Estado"><option value="">Activos y pausados</option><option value="activo">Solo activos</option><option value="pausado">Solo pausados</option></select>
        <button type="button" onClick={() => setDestacados(!destacados)} aria-pressed={destacados} className={`${btn} ${destacados ? "bg-amber-100 border-amber-300 text-amber-900" : ""}`}>★ Destacados</button>
        {ficha && <button onClick={() => setFicha("")} className={btn}>Ficha {ficha} ✕</button>}
      </div>
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      {r && <div className="flex items-center justify-between gap-3 flex-wrap"><p className="text-sm font-bold text-slate-500">{r.total} {r.total === 1 ? "resultado" : "resultados"}</p><Columnas value={cols} onChange={setCols} opciones={[1, 2, 3, 4]} /></div>}
      {r && !r.filas.length && <Card><p className="text-sm">No hay productos ni servicios con esos filtros.</p></Card>}
      <div className={`${gridCols(cols, "grid-cols-1 sm:grid-cols-2", colsOk)} gap-3`}>
        {r && r.filas.map((p) => (
          <Card key={p.id}>
            <div className="flex flex-col gap-1.5 min-w-0">
              <div className="flex flex-wrap gap-1.5"><Tag tone={p.datos.tipo === "servicio" ? "celeste" : "menta"}>{p.datos.tipo === "servicio" ? "Servicio" : "Producto"}</Tag>{p.categoria && <Tag>{p.categoria}</Tag>}{p.estado === "pausado" && <Tag tone="red">Pausado</Tag>}{p.datos.destacado && <Tag tone="amber">★ Destacado</Tag>}{p.datos.demo && <Tag tone="amber">Demo</Tag>}</div>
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
  const tabs = [["uno", "+ Agregar uno"], ["planilla", "Desde planilla"], ["link", "Desde un link"], ["catalogo", "Desde un catálogo"]];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Cargar productos o servicios">
        {tabs.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={t === k} onClick={() => setT(t === k ? null : k)}
            className={`h-10 px-4 rounded-xl text-sm font-bold ${t === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{l}</button>
        ))}
      </div>
      {t === "uno" && <CargarA />}
      {t === "planilla" && <Importar onListo={onListo} />}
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
      <h2 id="cargar" className="font-extrabold scroll-mt-24">Publicar un producto o servicio: ¿de qué negocio o profesional es?</h2>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Escribí el nombre del negocio, profesional o institución" className={`${campo} w-full mt-2`} />
      {res.length > 0 && <div className="mt-2 grid gap-1.5">{res.map((f) => (
        <a key={f.id} href={`/panel/mi-ficha/?id=${f.id}#productos`} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-celeste-600 text-sm flex justify-between gap-2">
          <span className="min-w-0 truncate"><b>{f.nombre}</b> <span className="text-slate-500">· {f.zona || f.provincia || "sin zona"} · ficha {f.id}</span></span><span className="shrink-0 font-bold text-celeste-600">Cargar →</span>
        </a>))}</div>}
    </Card>
  );
}

// Importar muchos productos o servicios desde una planilla CSV (Excel → Guardar como CSV).
function Importar({ onListo }) {
  const [filas, setFilas] = useState(null);
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const plantilla = () => {
    const ej = [COLUMNAS.join(","), '123,Tensiómetro digital de brazo,producto,Tensiómetros,45000,10,"Con brazalete universal",Omron,Caja x 1,,si,https://tienda.com.ar/tensiometro', "123,Control de presión,servicio,Enfermería,3000,,,,,,,"].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + ej], { type: "text/csv" })); a.download = "plantilla-productos.csv"; a.click();
  };
  const leer = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const x = leerCSV(await f.text()); setFilas(x); setMsg(x.length ? "" : "No encontramos filas en el archivo.");
    e.target.value = "";
  };
  const subir = async () => {
    setOcupado(true);
    try { const x = await api("admin/productos-importar", { method: "POST", admin: true, body: { filas } }); setMsg(`Cargamos ${x.cargados} de ${filas.length}.${x.errores.length ? " Revisá: " + x.errores.join(" · ") : ""}`); setFilas(null); onListo(); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  return (
    <Card>
      <h2 className="font-extrabold">Importar desde planilla</h2>
      <p className="text-sm text-slate-500 mt-1">Una fila por producto o servicio. La columna <b>ficha</b> es el número de ficha del negocio (lo ves en el buscador de arriba). En Excel: Archivo → Guardar como → CSV.</p>
      <div className="flex flex-wrap gap-2 mt-3">
        <button onClick={plantilla} className={btn}><Download className="w-4 h-4" /> Bajar plantilla</button>
        <label className={`${btn} cursor-pointer`}><Upload className="w-4 h-4" /> Elegir archivo CSV<input type="file" accept=".csv,text/csv" onChange={leer} className="hidden" /></label>
        {filas?.length > 0 && <button disabled={ocupado} onClick={subir} className="h-9 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60">{ocupado ? "Cargando..." : `Cargar ${filas.length} ${filas.length === 1 ? "fila" : "filas"}`}</button>}
      </div>
      {filas?.length > 0 && <p className="text-xs text-slate-500 mt-2">Vista previa: {filas.slice(0, 3).map((f) => f.nombre || "(sin nombre)").join(" · ")}{filas.length > 3 ? " ..." : ""}</p>}
      {msg && <p role="status" className="text-sm font-bold mt-2">{msg}</p>}
    </Card>
  );
}

// Elegir a qué ficha van los productos: buscar por nombre o poner el número.
function ElegirFicha({ value, onChange }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState([]);
  useEffect(() => {
    if (q.trim().length < 2 || !hasAdminToken()) { setRes([]); return; }
    const t = setTimeout(() => api("admin/entidades", { method: "POST", admin: true, body: { lista: "", q } }).then((x) => setRes(x.filas.slice(0, 6))).catch(() => setRes([])), 300);
    return () => clearTimeout(t);
  }, [q]);
  if (value) return <p className="text-sm">Van a la ficha <b>{value.nombre}</b> (nº {value.id}) <button onClick={() => onChange(null)} className="ml-2 font-bold text-celeste-600 hover:underline">Cambiar</button></p>;
  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="¿A qué negocio o profesional van? Escribí el nombre" className={`${campo} w-full`} />
      {res.length > 0 && <div className="mt-1.5 grid gap-1">{res.map((f) => <button key={f.id} onClick={() => { onChange(f); setQ(""); }} className="text-left px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-celeste-600 text-sm truncate"><b>{f.nombre}</b> <span className="text-slate-500">· {f.zona || f.provincia || "sin zona"} · nº {f.id}</span></button>)}</div>}
    </div>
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
            <button disabled={ocupado || !ficha} onClick={guardar} className="h-9 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60">{ficha ? "Guardar elegidos" : "Elegí primero la ficha"}</button>
            <button onClick={() => setItems(null)} className={btn}>Descartar</button>
          </div>
        </div>
      )}
      {msg && <p role="status" className="text-sm font-bold mt-2">{msg}</p>}
    </Card>
  );
}

// Catálogos de marcas ya preparados (data/catalogos.js): se elige el negocio que los vende, se tildan y se cargan.
function ImportarCatalogo({ onListo }) {
  const [catalogos, setCatalogos] = useState([]);
  const [cual, setCual] = useState(0);
  const [ficha, setFicha] = useState(null);
  const [filas, setFilas] = useState([]);
  const [stock, setStock] = useState("");
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [listo, setListo] = useState(false); // ya se sabe qué productos tiene la ficha
  const [vuelta, setVuelta] = useState(0);
  const clave = (n) => String(n || "").trim().toLowerCase();
  useEffect(() => { import("../../../../data/catalogos").then((m) => setCatalogos(m.CATALOGOS)); }, []);
  const catalogo = catalogos[cual];
  useEffect(() => { if (catalogo) setFilas(catalogo.productos.map((p) => ({ ...p, precio: "", stock: "", usar: true, ya: false }))); }, [catalogo]);
  // Lo que la ficha ya tiene se destilda, para no cargarlo dos veces
  useEffect(() => {
    if (!ficha || !catalogo) return;
    let vigente = true; setListo(false);
    (async () => {
      const ya = new Set();
      for (let pagina = 1, paginas = 1; pagina <= paginas; pagina++) {
        const x = await api("admin/productos", { method: "POST", admin: true, body: { ficha: ficha.id, pagina } });
        x.filas.forEach((f) => ya.add(clave(f.nombre))); paginas = Math.ceil(x.total / x.por_pagina);
      }
      if (!vigente) return;
      setFilas((fs) => fs.map((f) => { const esta = ya.has(clave(f.nombre)); return { ...f, ya: esta, usar: esta ? false : f.ya ? true : f.usar }; }));
      setListo(true);
    })().catch((x) => vigente && setMsg(x.message));
    return () => { vigente = false; };
  }, [ficha, catalogo, vuelta]);
  const cambiar = (i, k, v) => setFilas((fs) => fs.map((f, j) => (j === i ? { ...f, [k]: v } : f)));
  const elegidas = filas.filter((f) => f.usar && !f.ya);
  const sinStock = elegidas.filter((f) => !(Number(f.stock || stock) > 0)).length;
  const guardar = async () => {
    setOcupado(true); setMsg("");
    try {
      const x = await api("admin/productos-importar", { method: "POST", admin: true, body: { filas: elegidas.map(({ usar, ya, ...f }) => ({ ...f, stock: f.stock || stock, foto: window.location.origin + f.foto, ficha: ficha.id })) } });
      setMsg(`Cargamos ${x.cargados} en ${ficha.nombre}.${x.errores.length ? " Revisá: " + x.errores.join(" · ") : ""}`); setListo(false); setVuelta((v) => v + 1); onListo();
    } catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  const t = "h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm min-w-0 w-24";
  if (!catalogo) return <Card><p className="text-sm">Cargando...</p></Card>;
  return (
    <Card>
      <h2 className="font-extrabold">Cargar desde un catálogo</h2>
      <p className="text-sm text-slate-500 mt-1">Elegí el negocio que los vende y tildá los que tiene. Sin precio, el producto dice «Consultar precio».</p>
      <div className="grid gap-2 mt-3">
        <select value={cual} onChange={(e) => setCual(Number(e.target.value))} aria-label="Catálogo" className={`${campo} w-full`}>{catalogos.map((c, i) => <option key={c.nombre} value={i}>{c.nombre} ({c.productos.length} productos)</option>)}</select>
        {catalogo.nota && <p className="text-xs text-slate-500">{catalogo.nota}</p>}
        <ElegirFicha value={ficha} onChange={(f) => { setFicha(f); setMsg(""); }} />
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm font-bold">Stock de cada uno <input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} className={t} /></label>
          <button type="button" onClick={() => setFilas((fs) => fs.map((f) => ({ ...f, usar: !f.ya })))} className={btn}>Tildar todos</button>
          <button type="button" onClick={() => setFilas((fs) => fs.map((f) => ({ ...f, usar: false })))} className={btn}>Destildar todos</button>
        </div>
      </div>
      <ul className="mt-3 grid gap-2 max-h-[60vh] overflow-y-auto pr-1">
        {filas.map((f, i) => (
          <li key={f.nombre} className={`flex flex-wrap items-center gap-3 p-2 rounded-xl border border-slate-200 dark:border-slate-700 ${f.usar ? "" : "opacity-60"}`}>
            <label className="flex items-center gap-3 flex-[1_1_240px] min-w-0">
              <input type="checkbox" checked={f.usar} disabled={f.ya} onChange={(e) => cambiar(i, "usar", e.target.checked)} />
              <img src={f.foto} alt="" loading="lazy" className="w-14 h-14 rounded-lg object-cover shrink-0" />
              <span className="min-w-0"><b className="block text-sm leading-snug">{f.nombre}</b><span className="text-xs text-slate-500">{f.ya ? "Ya está cargado en esta ficha" : f.categoria}</span></span>
            </label>
            {!f.ya && <span className="flex gap-1.5">
              <input value={f.precio} onChange={(e) => cambiar(i, "precio", e.target.value)} inputMode="decimal" placeholder="Precio $" aria-label={`Precio de ${f.nombre}`} className={t} />
              <input type="number" min="0" value={f.stock} onChange={(e) => cambiar(i, "stock", e.target.value)} placeholder={stock ? `Stock ${stock}` : "Stock"} aria-label={`Stock de ${f.nombre}`} className={t} />
            </span>}
          </li>
        ))}
      </ul>
      {elegidas.length > 0 && sinStock > 0 && <p className="text-xs font-bold text-amber-800 dark:text-amber-300 mt-2">{sinStock === elegidas.length ? "Todavía no pusiste stock" : `Hay ${sinStock} sin stock`}: en el Market van a decir «Sin stock».</p>}
      <button disabled={ocupado || !ficha || !listo || !elegidas.length} onClick={guardar} className="mt-3 h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60">{ocupado ? "Cargando..." : !ficha ? "Elegí primero el negocio" : `Cargar ${elegidas.length} ${elegidas.length === 1 ? "producto" : "productos"}`}</button>
      {msg && <p role="status" className="text-sm font-bold mt-2">{msg}</p>}
    </Card>
  );
}
