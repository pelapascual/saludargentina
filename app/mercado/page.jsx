"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, Store } from "lucide-react";
import useAppData from "../../lib/useAppData";
import SiteHeader from "../../components/SiteHeader";
import Avisarme from "../../components/Avisarme";
import Compartir from "../../components/Compartir";
import { km as kmLib, kmTexto } from "../../lib/cerca";
import Columnas, { useColumnas, gridCols } from "../../components/Columnas";

// Mercado: productos de los comercios de salud, con filtros y "Avisarme" por precio o stock.
const norm = (t) => (t || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const pesos = (n) => "$" + Number(n || 0).toLocaleString("es-AR");
const campo = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";

export default function Mercado() {
  const [data] = useAppData();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [max, setMax] = useState("");
  const [stock, setStock] = useState(false);
  const [orden, setOrden] = useState("relevancia");
  const [negocio, setNegocio] = useState("");
  const [rubro, setRubro] = useState("");
  const [zona, setZona] = useState("");
  const [yo, setYo] = useState(null);
  const [ubicando, setUbicando] = useState("");
  const pedirUbicacion = () => {
    if (!navigator.geolocation) { setUbicando("Tu navegador no comparte ubicación."); return; }
    setUbicando("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition((p) => { setYo({ lat: p.coords.latitude, lng: p.coords.longitude }); setUbicando(""); }, () => { setUbicando("No pudimos ver tu ubicación. Revisá el permiso."); setOrden("relevancia"); });
  };
  const cambiarOrden = (v) => { setOrden(v); if (v === "cerca" && !yo) pedirUbicacion(); };
  const [cols, setCols, colsOk] = useColumnas("mercado", 3);
  useEffect(() => { const sp = new URLSearchParams(window.location.search); setQ(sp.get("q") || ""); setCat(sp.get("categoria") || ""); }, []);

  const productos = data.products || [];
  const comercios = useMemo(() => Object.fromEntries((data.entities || []).filter((e) => e.type === "comerciante").map((e) => [e.id, e])), [data.entities]);
  const categorias = useMemo(() => [...new Set(productos.map((p) => p.category).filter(Boolean))].sort(), [productos]);
  const tiendas = useMemo(() => Object.values(comercios).filter((c) => productos.some((p) => p.comercioId === c.id)), [comercios, productos]);
  const rubros = useMemo(() => [...new Set(tiendas.map((c) => c.category).filter(Boolean))].sort(), [tiendas]);
  const zonas = useMemo(() => [...new Set(tiendas.map((c) => c.zone).filter(Boolean))].sort(), [tiendas]);
  const dist = (p) => { const c = comercios[p.comercioId]; return yo && c && c.lat && c.lng ? kmLib(yo, c) : null; };
  const lista = useMemo(() => {
    const ws = norm(q).split(/\s+/).filter(Boolean);
    const r = productos.filter((p) =>
      (!ws.length || ws.every((w) => norm(`${p.name} ${p.category} ${comercios[p.comercioId]?.name || ""}`).includes(w))) &&
      (!cat || p.category === cat) && (!negocio || String(p.comercioId) === negocio) && (!rubro || comercios[p.comercioId]?.category === rubro) && (!zona || comercios[p.comercioId]?.zone === zona) && (!max || Number(p.price) <= Number(max)) && (!stock || Number(p.stock) > 0));
    if (orden === "menor") r.sort((a, b) => a.price - b.price);
    if (orden === "mayor") r.sort((a, b) => b.price - a.price);
    if (orden === "negocio") r.sort((a, b) => (comercios[a.comercioId]?.name || "").localeCompare(comercios[b.comercioId]?.name || "") || a.price - b.price);
    if (orden === "cerca" && yo) r.sort((a, b) => (dist(a) ?? 1e9) - (dist(b) ?? 1e9));
    return r;
  }, [productos, comercios, q, cat, max, stock, orden, negocio, rubro, zona, yo]);

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white pb-24">
      <SiteHeader subtitle="Mercado" />
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-5 sm:py-8 flex flex-col gap-5">
        <div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Mercado <span className="font-serif italic font-medium text-menta-700 dark:text-menta">de salud</span></h1>
          <p className="text-sm text-slate-500 dark:text-slate-300 mt-1">Ortopedia, insumos y bienestar de comercios cerca tuyo. Activá "Avisarme" y te contamos cuando baje el precio o vuelva el stock.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="relative flex-[1_1_240px]">
            <Search className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto o comercio" className={`${campo} w-full pl-9`} />
          </label>
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoría" className={campo}>
            <option value="">Todas las categorías</option>
            {categorias.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={negocio} onChange={(e) => setNegocio(e.target.value)} aria-label="Negocio" className={campo}>
            <option value="">Todos los negocios</option>
            {tiendas.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
          </select>
          {rubros.length > 0 && <select value={rubro} onChange={(e) => setRubro(e.target.value)} aria-label="Rubro" className={campo}>
            <option value="">Todos los rubros</option>
            {rubros.map((c) => <option key={c}>{c}</option>)}
          </select>}
          {zonas.length > 0 && <select value={zona} onChange={(e) => setZona(e.target.value)} aria-label="Zona" className={campo}>
            <option value="">Todas las zonas</option>
            {zonas.map((c) => <option key={c}>{c}</option>)}
          </select>}
          <select value={max} onChange={(e) => setMax(e.target.value)} aria-label="Precio máximo" className={campo}>
            <option value="">Cualquier precio</option>
            {[10000, 25000, 50000, 100000, 300000].map((n) => <option key={n} value={n}>Hasta {pesos(n)}</option>)}
          </select>
          <select value={orden} onChange={(e) => cambiarOrden(e.target.value)} aria-label="Ordenar" className={campo}>
            <option value="relevancia">Más relevantes</option>
            <option value="menor">Menor precio</option>
            <option value="mayor">Mayor precio</option>
            <option value="cerca">Más cerca primero</option>
            <option value="negocio">Por negocio (A-Z)</option>
          </select>
          <label className="h-11 px-3 inline-flex items-center gap-2 text-sm font-bold cursor-pointer"><input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} className="w-4 h-4 accent-emerald-500" /> Solo con stock</label>
        </div>
        {ubicando && <p role="status" className="text-sm font-bold text-celeste-600 dark:text-celeste">{ubicando}</p>}
        <div className="flex items-center justify-between gap-3 flex-wrap"><p className="text-sm font-bold text-slate-500">{lista.length} {lista.length === 1 ? "producto" : "productos"}</p><Columnas value={cols} onChange={setCols} opciones={[1, 2, 3, 4]} /></div>
        {lista.length === 0 && <p className="text-sm">No encontramos productos con esos filtros.</p>}
        <div className={`${gridCols(cols, "grid-cols-1 sm:grid-cols-2", colsOk)} gap-3`}>
          {lista.map((p) => {
            const c = comercios[p.comercioId];
            const sin = Number(p.stock) <= 0;
            return (
              <div key={p.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500">{p.category}{dist(p) != null && <span className="text-celeste-600 dark:text-celeste"> · a {kmTexto(dist(p))}</span>}</span>
                  <div className="flex gap-1">
                    {p.demo && <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">De prueba</span>}
                    {p.tag && !sin && <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-menta-50 text-menta-700">{p.tag}</span>}
                  </div>
                </div>
                <b className="leading-snug">{p.name}</b>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xl font-extrabold">{pesos(p.price)}</span>
                  <span className={`text-xs font-bold ${sin ? "text-red-600" : "text-menta-700 dark:text-menta"}`}>{sin ? "Sin stock" : `${p.stock} disponibles`}</span>
                </div>
                {c && <Link href={`/ficha/e${c.id}`} className="text-sm text-slate-500 hover:underline flex items-center gap-1"><Store className="w-4 h-4" /> {c.name}{c.zone ? ` · ${c.zone}` : ""}</Link>}
                <div className="flex gap-2 mt-auto pt-1">
                  {c && <Link href={`/ficha/e${c.id}`} className="h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold flex items-center">Consultar</Link>}
                  <Compartir titulo={p.name} url={`/mercado?q=${encodeURIComponent(p.name)}`} className="h-10 w-10 shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:border-celeste-600" />
                  <Avisarme objetoTipo="producto" objetoId={`p${p.id}`} nombre={p.name} link="/mercado/" precio={p.price} className="h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5" />
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
