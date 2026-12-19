"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag, Store, MapPin, ArrowLeft, AlertTriangle } from "lucide-react";
import useAppData from "../../../lib/useAppData";
import SiteHeader from "../../../components/SiteHeader";
import Avisarme from "../../../components/Avisarme";
import Compartir from "../../../components/Compartir";
import { DEFAULT_SALUD_DATA } from "../../../data/seedData";
import { hasAdminToken } from "../../../lib/api";
import { vendedorDe, caracteristicas, grupoDe, GRUPOS, necesitaReceta } from "../../../lib/productoCampos";

// Ficha de un producto: /mercado/producto?id=1001
const pesos = (n) => "$" + Number(n || 0).toLocaleString("es-AR");

export default function Producto() {
  const [data] = useAppData();
  const [id, setId] = useState(null);
  useEffect(() => { setId(new URLSearchParams(window.location.search).get("id")); }, []);

  const guardado = (data.products || []).find((p) => String(p.id) === String(id));
  const base = (DEFAULT_SALUD_DATA.products || []).find((p) => String(p.id) === String(id));
  const p = guardado || base ? { ...(base || {}), ...(guardado || {}) } : null; // completa con los datos de ejemplo si faltan
  const c = vendedorDe(p, data);
  const sin = p && p.tipo !== "servicio" && Number(p.stock) <= 0;
  const filas = p ? caracteristicas(p) : [];
  const mismo = (x) => (p.farmaciaId != null ? x.farmaciaId === p.farmaciaId : p.comercioId != null && x.comercioId === p.comercioId);
  const delMismo = p ? (data.products || []).filter((x) => x.id !== p.id && mismo(x)) : [];
  const otros = p ? (data.products || []).filter((x) => x.id !== p.id && !mismo(x) && x.category === p.category).slice(0, 4) : [];
  const quien = c ? (p.farmaciaId != null ? "Farmacia" : c.type === "profesional" ? "Profesional" : c.type === "centro" ? "Institución" : "Negocio") : "";
  const tarjeta = (o) => (
    <Link key={o.id} href={`/mercado/producto?id=${o.id}`} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 hover:border-celeste-600">
      <div className="text-xs font-bold text-celeste-600 dark:text-celeste">{o.tipo === "servicio" ? "Servicio" : o.category}</div>
      <div className="font-bold text-sm leading-snug">{o.name}</div>
      <div className="font-extrabold mt-1">{pesos(o.price)}</div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white pb-24">
      <SiteHeader subtitle="Producto" />
      <main className="max-w-5xl mx-auto px-4 sm:px-8 py-5 sm:py-8 flex flex-col gap-6">
        {hasAdminToken() && c && c.id && <a href={`/panel/mi-ficha/?id=${c.id}#productos`} className="self-start h-10 px-4 rounded-xl bg-menta text-noche font-extrabold text-sm flex items-center">Editar producto y su ficha (superadmin)</a>}
        <Link href="/mercado" className="self-start text-sm font-bold text-celeste-600 dark:text-celeste flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Volver al Market</Link>
        {!p ? (
          <p className="text-slate-500">{id ? "No encontramos ese producto." : "Cargando…"}</p>
        ) : (
          <>
            <div className="grid md:grid-cols-[1fr_1.2fr] gap-6">
              <div className="aspect-square rounded-3xl bg-celeste-50 dark:bg-slate-800 flex items-center justify-center text-celeste-600 dark:text-celeste overflow-hidden">
                {p.foto ? <img src={p.foto} alt={p.name} className="w-full h-full object-cover" /> : <ShoppingBag className="w-20 h-20" />}
              </div>
              <div className="flex flex-col gap-3">
                <p className="text-sm font-bold text-celeste-600 dark:text-celeste">{p.category} · {GRUPOS[grupoDe(p)].nombre}</p>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">{p.name}</h1>
                {p.demo && <span className="self-start text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Demo</span>}
                <div className="flex items-baseline gap-3 flex-wrap">
                  {Number(p.precioAnterior) > Number(p.price) && <span className="text-lg text-slate-400 line-through">{pesos(p.precioAnterior)}</span>}
                  <span className="text-3xl font-extrabold">{pesos(p.price)}</span>{p.condicion === "alquiler" && p.alquilerPeriodo && <span className="text-sm font-bold text-slate-500">por {p.alquilerPeriodo}</span>}
                  <span className={`text-sm font-bold ${sin ? "text-slate-400" : "text-menta-700 dark:text-menta"}`}>{p.tipo === "servicio" ? "Servicio" : sin ? "Sin stock" : `Hay stock${Number(p.stock) ? ` (${p.stock})` : ""}`}</span>
                  {(p.envio || p.retiro) && <span className="text-xs font-bold text-celeste-600 dark:text-celeste">{[p.envio && "Envío a domicilio", p.retiro && "Retiro en el local"].filter(Boolean).join(" · ")}</span>}
                  {p.tag && <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-menta-50 text-menta-700">{p.tag}</span>}
                </div>
                {necesitaReceta(p) && <p className="text-sm font-bold flex items-start gap-2 bg-amber-50 text-amber-800 rounded-xl p-3"><AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> Se vende con receta. Consultalo en la farmacia.</p>}
                {p.descripcion && <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">{p.descripcion}</p>}
                {c && (
                  <Link href={c.href} className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 hover:border-celeste-600">
                    <Store className="w-5 h-5 shrink-0 text-celeste-600 dark:text-celeste" />
                    <div className="min-w-0 flex-1"><div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Publicado por · {quien}</div><div className="font-bold">{c.name}</div><div className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> {[c.address, c.zone].filter(Boolean).join(" · ")}</div></div>
                    <span className="shrink-0 text-sm font-bold text-celeste-600 dark:text-celeste">Ver {quien === "Profesional" ? "perfil" : "ficha"} →</span>
                  </Link>
                )}
                <div className="flex gap-2 flex-wrap">
                  <Compartir titulo={p.name} url={`/mercado/producto?id=${p.id}`} conTexto className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm flex items-center" />
                  <Avisarme objetoTipo="producto" objetoId={`p${p.id}`} nombre={p.name} link={`/mercado/producto?id=${p.id}`} precio={p.price} className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm flex items-center gap-1.5" />
                  {c?.lat && c?.lng && <a href={`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`} target="_blank" rel="noreferrer" className="h-11 px-4 rounded-xl bg-celeste text-[#0B1A30] font-bold text-sm flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Cómo llegar</a>}
                </div>
              </div>
            </div>

            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6">
              <h2 className="text-xl font-extrabold mb-3">Características</h2>
              {filas.length ? (
                <dl className="grid sm:grid-cols-2 gap-x-8">
                  {filas.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5 border-b border-slate-100 dark:border-slate-800 text-sm">
                      <dt className="text-slate-500 dark:text-slate-400">{k}</dt><dd className="font-bold text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : <p className="text-sm text-slate-500">El comercio todavía no cargó las características de este producto.</p>}
            </section>

            {c && delMismo.length > 0 && (
              <section className="flex flex-col gap-3">
                <div className="flex items-baseline justify-between gap-3 flex-wrap">
                  <h2 className="text-xl font-extrabold">Más {delMismo.every((o) => o.tipo === "servicio") ? "servicios" : "productos y servicios"} de {c.name}</h2>
                  <Link href={c.href} className="text-sm font-bold text-celeste-600 dark:text-celeste">Ver {quien === "Profesional" ? "su perfil" : "el negocio"} →</Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{delMismo.slice(0, 8).map(tarjeta)}</div>
              </section>
            )}
            {otros.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="text-xl font-extrabold">También te puede servir</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{otros.map(tarjeta)}</div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
