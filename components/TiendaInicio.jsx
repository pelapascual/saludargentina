"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import Compartir from "./Compartir";
import DibujoCategoria from "./DibujoCategoria";
import { categoriaFiltro } from "../lib/categorias";
import { ordenar, precioDe } from "../lib/cerca";
import { estadoStock, vendedorDe } from "../lib/productoCampos";
import { whatsappProducto } from "../lib/venta";
import { useT } from "../lib/i18n";

// La vidriera del inicio muestra los productos reales con foto, tengan o no stock cargado (los que no, lo dicen en la tarjeta)
const enVidriera = (data) => (data.products || []).filter((p) => p.foto && !p.demo && p.tipo !== "servicio");

const urlCategoria = (c) => `/mercado/?categoria=${encodeURIComponent(c)}`;
// «Adultos mayores / Apósitos» → «Apósitos»
const corta = (c) => c.split("/").pop().trim();

// Categorías con más productos
export function categoriasVidriera(data, max = 6) {
  const m = new Map();
  enVidriera(data).forEach((p) => { const c = categoriaFiltro(p.category); if (c) m.set(c, (m.get(c) || 0) + 1); });
  return [...m].sort((a, b) => b[1] - a[1]).slice(0, max).map(([c]) => c);
}

// «Apósitos x 10» y «Apósitos x 20», o dos con la misma foto, son el mismo producto en otro tamaño: va uno solo
const sinTamano = (p) => p.name.replace(/ x \d.*$/i, "").toLowerCase();
function unoPorProducto(lista, yaEstan = []) {
  const vistos = new Set(yaEstan.flatMap((p) => [p.foto, sinTamano(p)]));
  return lista.filter((p) => {
    const repetido = vistos.has(p.foto) || vistos.has(sinTamano(p));
    vistos.add(p.foto).add(sinTamano(p));
    return !repetido;
  });
}

// Uno de cada categoría por vuelta, respetando el orden de la lista, para que no salgan todos parecidos
function variados(lista, max) {
  const grupos = new Map();
  lista.forEach((p) => { const c = categoriaFiltro(p.category); grupos.set(c, [...(grupos.get(c) || []), p]); });
  const colas = [...grupos.values()], elegidos = [];
  while (elegidos.length < max && colas.some((c) => c.length)) colas.forEach((c) => { if (c.length && elegidos.length < max) elegidos.push(c.shift()); });
  return elegidos;
}

// Lo último cargado: variado entre los 30 más nuevos, un solo tamaño de cada producto
export function productosNuevos(data, max = 4) {
  return variados(unoPorProducto(ordenar(enVidriera(data), "nuevo")).slice(0, 30), max);
}

// Número al azar de cada producto para esta visita: no cambia cuando se actualizan los datos con la página abierta
const azar = (semilla, id) => { const x = Math.sin(semilla * 1e4 + Number(id) * 78.233) * 43758.5453; return x - Math.floor(x); };

// Primero los destacados y después productos al azar, distintos en cada visita
export function productosVidriera(data, semilla, max = 8) {
  const mezcla = enVidriera(data).sort((a, b) => !!b.destacado - !!a.destacado || azar(semilla, a.id) - azar(semilla, b.id));
  // Lo que ya sale en «Lo nuevo» no se repite acá
  const lista = unoPorProducto(mezcla, productosNuevos(data));
  const destacados = lista.filter((p) => p.destacado).slice(0, max);
  return [...destacados, ...variados(lista.filter((p) => !p.destacado), max - destacados.length)];
}

const FONDOS = ["bg-menta-50", "bg-celeste-50", "bg-amber-50"];

export function CategoriasTienda({ data }) {
  const { t } = useT();
  const cats = categoriasVidriera(data);
  if (!cats.length) return null;
  return (
    <div className="min-w-0 flex flex-col gap-2.5 lg:bg-noche-2 lg:border lg:border-noche-3 lg:rounded-3xl lg:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg sm:text-2xl font-extrabold">{t("Comprá por categoría")}</h2>
        <Link href="/mercado/" className="shrink-0 text-sm font-bold text-menta">{t("Ver todos")} →</Link>
      </div>
      <div className="flex lg:grid lg:grid-cols-3 gap-2.5 overflow-x-auto snap-x scroll-px-4 sm:scroll-px-8 -mx-4 px-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0 pb-1">
        {cats.map((c, i) => (
          <Link key={c} href={urlCategoria(c)} className="snap-start shrink-0 w-[128px] sm:w-[150px] lg:w-auto rounded-2xl bg-white text-noche overflow-hidden flex flex-col hover:ring-2 hover:ring-menta">
            <span className={`flex justify-center py-3 ${FONDOS[i % 3]}`}><DibujoCategoria categoria={c} className="w-[72px] h-[72px] lg:w-20 lg:h-20" /></span>
            <span className="px-2 py-2.5 text-sm font-extrabold leading-tight text-center flex-1 flex items-center justify-center">{corta(c)}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Tarjeta({ p, data, nuevo }) {
  const { t, locale } = useT();
  const url = `/mercado/producto/?id=${p.id}`, precio = precioDe(p), v = vendedorDe(p, data), wa = v && whatsappProducto(p, v);
  const boton = "relative z-10 mt-2 min-h-11 px-2 py-2 rounded-xl text-sm sm:text-base font-extrabold leading-tight flex items-center justify-center gap-1.5 text-center bg-menta text-[#0B1A30]";
  return (
    <article className="relative min-w-0 h-full rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 overflow-hidden flex flex-col hover:border-menta-700 hover:shadow-lg transition">
      <img src={p.foto} alt="" loading="lazy" className="w-full aspect-square object-contain bg-white p-2 sm:p-4" />
      {nuevo && <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-noche text-white text-xs font-extrabold">{t("Nuevo")}</span>}
      <span className="absolute z-10 top-2 right-2"><Compartir titulo={p.name} url={url} /></span>
      <div className="p-3 sm:p-4 flex flex-col gap-1 flex-1">
        <h3 className="font-extrabold text-sm sm:text-base leading-snug"><Link href={url} className="after:absolute after:inset-0">{p.name}</Link></h3>
        <p className="mt-auto pt-1.5 flex flex-wrap items-baseline gap-x-2">
          <span className={precio ? "text-xl font-extrabold" : "text-sm font-bold"}>{precio ? `$${precio.toLocaleString(locale)}` : t("Consultar precio")}</span>
          {estadoStock(p) === "hay" && <span className="text-xs font-bold text-menta-700 dark:text-menta">{t("En stock")}</span>}
          {estadoStock(p) === "sin" && <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("Sin stock")}</span>}
        </p>
        {wa
          ? <a href={wa} target="_blank" rel="noopener noreferrer" className={boton}><MessageCircle className="w-4 h-4 shrink-0" />{t("Consultar")}</a>
          : <Link href={url} className={boton}>{t("Ver producto")}</Link>}
      </div>
    </article>
  );
}

function Seccion({ fondo, titulo, titulo2, verTodos, children }) {
  const { t } = useT();
  return (
    <section className={`${fondo} text-noche dark:text-slate-100`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 flex flex-col gap-5">
        <h2 className="text-[28px] sm:text-4xl font-extrabold tracking-tight leading-tight">{t(titulo)} <em className="font-serif font-medium text-menta-700 dark:text-menta">{t(titulo2)}</em></h2>
        {children}
        <Link href={verTodos} className="self-stretch sm:self-center min-h-14 px-10 py-3 rounded-2xl bg-noche text-white dark:bg-menta dark:text-noche text-base sm:text-lg font-extrabold flex items-center justify-center gap-2">{t("Ver todos")} <ArrowRight className="w-5 h-5" /></Link>
      </div>
    </section>
  );
}

export default function ProductosTienda({ data }) {
  const [semilla] = useState(Math.random);
  const productos = productosVidriera(data, semilla);
  if (!productos.length) return null;
  return (
    <Seccion fondo="bg-white dark:bg-slate-900" titulo="Lo que necesitás" titulo2="para cuidarte" verTodos="/mercado/">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">{productos.map((p) => <Tarjeta key={p.id} p={p} data={data} />)}</div>
    </Seccion>
  );
}

export function LoNuevo({ data }) {
  const productos = productosNuevos(data);
  if (!productos.length) return null;
  return (
    <Seccion fondo="bg-menta-50 dark:bg-slate-950" titulo="Lo" titulo2="nuevo" verTodos="/mercado/?orden=nuevo">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">{productos.map((p) => <Tarjeta key={p.id} p={p} data={data} nuevo />)}</div>
    </Seccion>
  );
}
