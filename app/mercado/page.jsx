"use client";

import Link from "next/link";
import Banner from "../../components/Banner";
import Marca from "../../components/Marca";
import { claveMarca, unificarMarcas } from "../../lib/marcas";
import { useEffect, useMemo, useState } from "react";
import { Search, Store, X } from "lucide-react";
import useAppData from "../../lib/useAppData";
import SiteHeader from "../../components/SiteHeader";
import Avisarme from "../../components/Avisarme";
import Compartir from "../../components/Compartir";
import { km, distanciaTexto, ordenar, precioDe, useOrden } from "../../lib/cerca";
import { entregaOk, localidadCercana, localidadesVenta, porCercania, seConsigueEn, segunLoEscrito } from "../../lib/venta";
import Envio from "../../components/Envio";
import BarraOrden, { claseChip, claseSelect } from "../../components/BarraOrden";
import { useT } from "../../lib/i18n";
import { estadoStock, vendedorDe } from "../../lib/productoCampos";
import { cargarCategorias, categoriaMarket, enCategoria, listaCategorias, separarCategoria } from "../../lib/categorias";
import Deslizar from "../../components/Deslizar";
import DibujoCategoria from "../../components/DibujoCategoria";
import { estadoAhora } from "../../lib/horarios";
import { entender, ordenados } from "../../lib/busqueda";
import Columnas, { useColumnas, gridCols } from "../../components/Columnas";

// Mercado: productos de los comercios de salud, con filtros y "Avisarme" por precio o stock.
const pesos = (n) => "$" + Number(n || 0).toLocaleString("es-AR");
const campo = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";

const categoriasMarket = () => [...new Set(listaCategorias("producto").map(categoriaMarket))];

const ORDENES = [["relevancia", "Más relevantes"], ["nuevo", "Lo más nuevo"], ["negocio", "Por negocio (A-Z)"], ["zona", "Por localidad"], ["az", "Por nombre (A-Z)"]];

export default function Mercado() {
  const { t } = useT();
  const [datos] = useAppData();
  const data = useMemo(() => ({ ...datos, products: unificarMarcas(datos.products) }), [datos]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  // Todas las categorías de producto, tengan o no algo cargado (y las sumadas desde el superadmin)
  const [todas, setTodas] = useState(() => categoriasMarket());
  useEffect(() => { cargarCategorias().then(() => setTodas(categoriasMarket())); }, []);
  const [max, setMax] = useState("");
  const [stock, setStock] = useState(false);
  const [negocio, setNegocio] = useState("");
  const [abiertos, setAbiertos] = useState(false);
  const [zona, setZona] = useState("");
  const [marcaElegida, setMarca] = useState("");
  const [entrega, setEntrega] = useState("");
  const { orden, cambiarOrden, cercaSiYaPuede, yo, aviso } = useOrden();
  const [cols, setCols, colsOk] = useColumnas("mercado", 3);
  useEffect(() => { const sp = new URLSearchParams(window.location.search); setQ(sp.get("q") || ""); setCat(categoriaMarket(sp.get("categoria"))); if (/^[ef]\d+$/.test(sp.get("negocio") || "")) setNegocio(`/ficha/${sp.get("negocio")}`); if (["envio", "local"].includes(sp.get("entrega"))) setEntrega(sp.get("entrega")); if (sp.get("orden") === "nuevo") cambiarOrden("nuevo"); else if (!sp.get("q")) cercaSiYaPuede(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const productos = data.products || [];
  const categorias = useMemo(() => [...new Set([...todas, ...productos.map((p) => categoriaMarket(p.category)).filter(Boolean)])].sort((a, b) => a.localeCompare(b, "es")), [productos, todas]);
  const catVacia = !!cat && !productos.some((p) => enCategoria(p.category, cat));
  const tiendas = useMemo(() => { const m = new Map(); productos.forEach((p) => { const v = vendedorDe(p, data); if (v) m.set(v.href, v); }); return [...m.values()].sort((a, b) => a.name.localeCompare(b.name)); }, [productos, data]);
  const marcas = useMemo(() => [...new Set(productos.map((p) => p.marca).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [productos]);
  const marca = marcaElegida && (marcas.find((m) => claveMarca(m) === claveMarca(marcaElegida)) || marcaElegida);
  // Con una categoría elegida, solo las marcas que tienen algo ahí
  const marcasVisibles = cat ? marcas.filter((m) => productos.some((p) => p.marca === m && enCategoria(p.category, cat))) : marcas;
  // La marca va en la dirección (/mercado/?marca=…), así se puede compartir y «atrás» funciona
  useEffect(() => {
    const leer = () => setMarca(new URLSearchParams(window.location.search).get("marca") || "");
    leer(); window.addEventListener("popstate", leer);
    return () => window.removeEventListener("popstate", leer);
  }, []);
  const elegirMarca = (m) => { setMarca(m); const u = new URL(window.location.href); if (m) u.searchParams.set("marca", m); else u.searchParams.delete("marca"); window.history.replaceState(null, "", u); };
  // Al tocar la marca de un producto se ven todos los de esa marca, sin los otros filtros
  const verMarca = (m) => { setMarca(m); setQ(""); setCat(""); setMax(""); setStock(false); setNegocio(""); setAbiertos(false); setZona(""); setEntrega(""); window.scrollTo(0, 0); };
  const zonas = useMemo(() => localidadesVenta(tiendas), [tiendas]);
  const lista = useMemo(() => {
    const b = entender(q, data);
    const encontrados = ordenados(productos, (p) => (b.vacia ? 1 : b.puntos(p, "producto", vendedorDe(p, data)?.name)));
    const r = (zona ? encontrados : segunLoEscrito(encontrados, b, (p) => vendedorDe(p, data))).filter((p) =>
      (!cat || enCategoria(p.category, cat)) && (!negocio || vendedorDe(p, data)?.href === negocio) && seConsigueEn(p, vendedorDe(p, data), zona) && entregaOk(p, vendedorDe(p, data), entrega) && (!marca || p.marca === marca) && (!abiertos || estadoAhora(vendedorDe(p, data))?.abierto) && (!max || (precioDe(p) && precioDe(p) <= Number(max))) && (!stock || ["servicio", "hay"].includes(estadoStock(p))));
    // Sin nada escrito, primero lo que tiene foto
    if (orden === "relevancia" && b.vacia) return [...r].sort((x, y) => !!y.foto - !!x.foto);
    return ordenar(r, orden, yo, (p) => vendedorDe(p, data));
  }, [productos, q, cat, max, stock, orden, negocio, zona, entrega, yo, abiertos, marca, data]);
  // «Más cerca»: los locales por distancia y, aparte, lo que llega a domicilio a la zona de la persona
  const miZona = useMemo(() => zona || localidadCercana(yo, data), [zona, yo, data]);
  const g = orden === "cerca" && yo ? porCercania(lista, yo, miZona, (p) => vendedorDe(p, data)) : null;
  const grupos = g ? [["En un local, por cercanía", g.cerca], [miZona ? t("Envío a domicilio en {d}", { d: miZona }) : "Envío a domicilio", g.envio], ["Otros productos", g.resto]].filter(([, l]) => l.length) : [["", lista]];

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white pb-24">
      <SiteHeader subtitle="Market" />
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-5 sm:py-8 flex flex-col gap-5">
        <div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Market <span className="font-serif italic font-medium text-menta-700 dark:text-menta">de salud</span></h1>
          {marca ? (
            <div className="flex items-center gap-3 flex-wrap mt-3">
              <h2 className="text-xl font-extrabold">{t("Productos de {m}", { m: marca })}</h2>
              <button type="button" onClick={() => elegirMarca("")} className={claseChip(false)}><X className="w-4 h-4" aria-hidden="true" /> {t("Ver todas las marcas")}</button>
            </div>
          ) : <p className="text-sm text-slate-500 dark:text-slate-300 mt-1">Ortopedia, insumos y bienestar en comercios cerca tuyo o con envío a tu casa. Activá "Avisarme" y te contamos cuando baje el precio o vuelva el stock.</p>}
        </div>
        {!marca && <Banner espacio="mercado" className="max-w-xs" />}
        <div className="flex flex-wrap gap-2">
          <label className="relative flex-[1_1_240px]">
            <Search className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
            <input data-medir-busqueda value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto o comercio" className={`${campo} w-full pl-9`} />
          </label>
        </div>
        <Deslizar className="flex lg:flex-wrap gap-2 pb-1" role="group" aria-label={t("Categorías")}>
          {todas.map((c) => {
            const elegida = separarCategoria(cat).cat === c;
            return (
              <button key={c} type="button" aria-pressed={elegida} onClick={() => setCat(elegida ? "" : c)} className={`shrink-0 w-[126px] rounded-2xl p-2 flex flex-col items-center gap-1 bg-white text-noche border-2 ${elegida ? "border-celeste-600" : "border-slate-200"}`}>
                <DibujoCategoria categoria={c} className="w-12 h-12 shrink-0" />
                <span className="flex-1 flex items-center text-center text-[13px] font-bold leading-tight">{c}</span>
              </button>
            );
          })}
        </Deslizar>
        <BarraOrden orden={orden} cambiarOrden={cambiarOrden} conPrecio localidad={zona} setLocalidad={setZona} localidades={zonas} rubro={cat} setRubro={setCat} rubros={categorias} marca={marca} setMarca={elegirMarca} marcas={marcasVisibles} entrega={entrega} setEntrega={setEntrega} aviso={aviso} otros={ORDENES} activos={[negocio, max, abiertos, stock].filter(Boolean).length}>
          <select value={negocio} onChange={(e) => setNegocio(e.target.value)} aria-label="Negocio" className={claseSelect}>
            <option value="">Todos los negocios</option>
            {tiendas.map((c) => <option key={c.href} value={c.href}>{c.name}</option>)}
          </select>
          <select value={max} onChange={(e) => setMax(e.target.value)} aria-label="Precio máximo" className={claseSelect}>
            <option value="">Cualquier precio</option>
            {[10000, 25000, 50000, 100000, 300000].map((n) => <option key={n} value={n}>Hasta {pesos(n)}</option>)}
          </select>
          <button type="button" onClick={() => setAbiertos(!abiertos)} aria-pressed={abiertos} className={claseChip(abiertos)}>{abiertos ? "✓ " : ""}Abierto ahora</button>
          <button type="button" onClick={() => setStock(!stock)} aria-pressed={stock} className={claseChip(stock)}>{stock ? "✓ " : ""}Con stock</button>
        </BarraOrden>
        <div className="flex items-center justify-between gap-3 flex-wrap"><p className="text-sm font-bold text-slate-500">{lista.length} {lista.length === 1 ? "producto" : "productos"}</p><Columnas value={cols} onChange={setCols} opciones={[1, 2, 3, 4]} /></div>
        {lista.length === 0 && <p className="text-sm">{t(catVacia ? "Todavía no hay productos en esta categoría." : "No encontramos productos con esos filtros.")}</p>}
        {lista.length === 0 && productos.length > 0 && <button type="button" onClick={() => { verMarca(""); elegirMarca(""); }} className={`${claseChip(false)} self-start`}>{t("Ver todos los productos")}</button>}
        {grupos.map(([titulo, l]) => (
          <section key={titulo} className="flex flex-col gap-3">
            {titulo && <h2 className="text-xl font-extrabold">{t(titulo)} <span className="text-slate-400 font-medium">({l.length})</span></h2>}
          <div className={`${gridCols(cols, "grid-cols-1 sm:grid-cols-2", colsOk)} gap-3`}>
            {l.map((p) => {
              const c = vendedorDe(p, data), d = km(yo, c);
              const est = estadoStock(p), sin = est === "sin";
              return (
                <div key={p.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col gap-2">
                  <Link href={`/mercado/producto?id=${p.id}`} className="block aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                    {p.foto ? <img src={p.foto} alt={p.name} loading="lazy" className="w-full h-full object-cover" /> : <span className="w-full h-full grid place-items-center text-slate-400 text-xs font-bold">Sin foto</span>}
                  </Link>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500">{p.category}{d != null && <span className="text-celeste-600 dark:text-celeste">{p.category && " · "}{distanciaTexto(t, c, d)}</span>}</span>
                    <div className="flex gap-1">
                      {p.demo && <span className="text-xs font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Demo</span>}
                      {p.tag && !sin && <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-menta-50 text-menta-700">{p.tag}</span>}
                    </div>
                  </div>
                  <Link href={`/mercado/producto?id=${p.id}`} className="font-bold leading-snug hover:underline">{p.name}</Link>
                  <Marca marca={p.marca} onClick={() => verMarca(p.marca)} />
                  {p.descripcion && <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{p.descripcion}</p>}
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={precioDe(p) ? "text-xl font-extrabold" : "text-sm font-bold text-slate-500"}>{precioDe(p) ? pesos(p.price) : t("Consultar precio")}</span>
                    <span className={`text-xs font-bold ${sin ? "text-red-600" : "text-menta-700 dark:text-menta"}`}>{est === "servicio" ? "Servicio" : sin ? "Sin stock" : est === "web" ? "Stock en su web" : `${p.stock} disponibles`}</span>
                  </div>
                  {c && <Link href={c.href} className="text-sm text-slate-500 hover:underline flex items-center gap-1"><Store className="w-4 h-4" /> {c.name}{c.zone ? ` · ${c.zone}` : ""}{estadoAhora(c) && <span className={estadoAhora(c).abierto ? "text-menta-700 dark:text-menta font-bold" : "text-slate-400"}>· {estadoAhora(c).abierto ? "Abierto" : "Cerrado"}</span>}</Link>}
                  <Envio p={p} v={c} />
                  <div className="flex flex-wrap gap-2 mt-auto pt-1">
                    <Link href={`/mercado/producto?id=${p.id}`} className="grow basis-[7.5rem] justify-center whitespace-nowrap h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold flex items-center">Ver producto</Link>
                    <Compartir titulo={p.name} url={`/mercado/producto?id=${p.id}`} className="h-10 w-10 shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:border-celeste-600" />
                    <Avisarme objetoTipo="producto" objetoId={`p${p.id}`} nombre={p.name} link={`/mercado/producto?id=${p.id}`} precio={p.price} wrapClass="grow" className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap" />
                  </div>
                </div>
              );
            })}
          </div>
          </section>
        ))}
      </main>
    </div>
  );
}
