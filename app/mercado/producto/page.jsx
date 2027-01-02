"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ShoppingBag, Store, MapPin, ArrowLeft, AlertTriangle, ChevronLeft, ChevronRight, ExternalLink, MessageCircle, Phone, Truck } from "lucide-react";
import useAppData from "../../../lib/useAppData";
import SiteHeader from "../../../components/SiteHeader";
import Avisarme from "../../../components/Avisarme";
import Compartir from "../../../components/Compartir";
import { useT } from "../../../lib/i18n";
import { km, distanciaTexto, precioDe, ordenar, useOrden } from "../../../lib/cerca";
import { linkLlamar } from "../../../lib/contacto";
import { dentroDe, textoDentro } from "../../../lib/dentro";
import { linkCompra, localidadCercana, mismoProducto, porCercania, soloOnline, textoEnvio, ventaDe, whatsappProducto } from "../../../lib/venta";
import Envio from "../../../components/Envio";
import Marca from "../../../components/Marca";
import { estadoStock, vendedorDe, caracteristicas, grupoDe, GRUPOS, necesitaReceta } from "../../../lib/productoCampos";

// Ficha de un producto: /mercado/producto?id=1001
const pesos = (n) => "$" + Number(n || 0).toLocaleString("es-AR");

// La foto grande y, si hay más de una, las chicas para elegir. En el celular también se pasa con el dedo.
function Galeria({ p }) {
  const fotos = p.fotos?.length ? p.fotos : p.foto ? [p.foto] : [];
  const [n, setN] = useState(0);
  const tira = useRef(null);
  const ir = (i) => { setN(i); tira.current?.scrollTo({ left: i * tira.current.clientWidth, behavior: "smooth" }); };
  const flecha = "absolute top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-noche shadow grid place-items-center disabled:hidden";
  return (
    <div className="flex flex-col gap-2 min-w-0">
      <div className="relative aspect-square rounded-3xl bg-celeste-50 dark:bg-slate-800 flex items-center justify-center text-celeste-600 dark:text-celeste overflow-hidden">
        {!fotos.length ? <ShoppingBag className="w-20 h-20" /> : (
          <div ref={tira} onScroll={(e) => setN(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="w-full h-full flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {fotos.map((u, i) => <img key={u} src={u} alt={fotos.length > 1 ? `${p.name}, foto ${i + 1} de ${fotos.length}` : p.name} loading={i ? "lazy" : undefined} className={`w-full h-full shrink-0 snap-center ${fotos.length > 1 ? "object-contain bg-white" : "object-cover"}`} />)}
          </div>
        )}
        {fotos.length > 1 && <>
          <button type="button" disabled={n === 0} onClick={() => ir(n - 1)} aria-label="Foto anterior" className={`${flecha} left-2`}><ChevronLeft className="w-6 h-6" /></button>
          <button type="button" disabled={n === fotos.length - 1} onClick={() => ir(n + 1)} aria-label="Foto siguiente" className={`${flecha} right-2`}><ChevronRight className="w-6 h-6" /></button>
        </>}
      </div>
      {fotos.length > 1 && <div className="flex flex-wrap gap-2">{fotos.map((u, i) => (
        <button key={u} type="button" onClick={() => ir(i)} aria-label={`Ver la foto ${i + 1}`} aria-current={i === n || undefined} className={`w-16 h-16 rounded-xl overflow-hidden bg-white border-2 ${i === n ? "border-celeste-600" : "border-slate-200 dark:border-slate-700"}`}><img src={u} alt="" className="w-full h-full object-contain" /></button>
      ))}</div>}
    </div>
  );
}

export default function Producto() {
  const [data] = useAppData();
  const [id, setId] = useState(null);
  const { t } = useT();
  const { cambiarOrden, cercaSiYaPuede, yo, aviso } = useOrden();
  useEffect(() => { setId(new URLSearchParams(window.location.search).get("id")); cercaSiYaPuede(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (id) window.dispatchEvent(new CustomEvent("sa:producto", { detail: id })); }, [id]); // para el «Editar» del superadmin

  const p = (data.products || []).find((x) => String(x.id) === String(id)) || null;
  const c = vendedorDe(p, data);
  const est = estadoStock(p), sin = est === "sin";
  const filas = p ? caracteristicas(p) : [];
  const mismo = (x) => (p.farmaciaId != null ? x.farmaciaId === p.farmaciaId : p.comercioId != null && x.comercioId === p.comercioId);
  const delMismo = p ? (data.products || []).filter((x) => x.id !== p.id && mismo(x)) : [];
  // El mismo producto en otros negocios: primero los que quedan cerca, después los que lo mandan
  const lugarDe = (x) => vendedorDe(x, data);
  const iguales = p ? (data.products || []).filter((x) => x.id !== p.id && !mismo(x) && lugarDe(x) && mismoProducto(p, x)) : [];
  const g = porCercania(ordenar(iguales, yo ? "cerca" : "menor", yo, lugarDe), yo, localidadCercana(yo, data), lugarDe);
  const ofertas = yo ? [...g.cerca, ...g.envio, ...g.resto] : ordenar(iguales, "menor");
  const compra = p && linkCompra(p, c), wa = p && c && whatsappProducto(p, c), tel = linkLlamar(c?.phone), envio = p ? textoEnvio(t, p, c) : "", dist = km(yo, c);
  const boton = "h-11 px-4 rounded-xl font-bold text-sm flex items-center gap-1.5";
  const otros = p ? (data.products || []).filter((x) => x.id !== p.id && !mismo(x) && !iguales.includes(x) && x.category === p.category).slice(0, 4) : [];
  const quien = c ? (p.farmaciaId != null ? "Farmacia" : c.type === "profesional" ? "Profesional" : c.type === "centro" ? "Institución" : c.tiendaPropia ? "Tienda" : "Negocio") : "";
  const tarjeta = (o) => (
    <Link key={o.id} href={`/mercado/producto?id=${o.id}`} onClick={() => { setId(String(o.id)); window.scrollTo(0, 0); }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 hover:border-celeste-600">
      {o.foto && <img src={o.foto} alt="" loading="lazy" className="w-full h-28 object-contain bg-white rounded-xl mb-2" />}
      <div className="text-xs font-bold text-celeste-600 dark:text-celeste">{o.tipo === "servicio" ? "Servicio" : o.category}</div>
      <div className="font-bold text-sm leading-snug">{o.name}</div>
      <div className="font-extrabold mt-1">{precioDe(o) ? pesos(o.price) : t("Consultar precio")}</div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white pb-24">
      <SiteHeader subtitle="Producto" />
      <main className="max-w-5xl mx-auto px-4 sm:px-8 py-5 sm:py-8 flex flex-col gap-6">
        <Link href="/mercado" className="self-start text-sm font-bold text-celeste-600 dark:text-celeste flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Volver al Market</Link>
        {!p ? (
          <p className="text-slate-500">{id ? "No encontramos ese producto." : "Cargando…"}</p>
        ) : (
          <>
            <div className="grid md:grid-cols-[1fr_1.2fr] gap-6">
              <Galeria key={p.id} p={p} />
              <div className="flex flex-col gap-3">
                <p className="text-sm font-bold text-celeste-600 dark:text-celeste">{p.category} · {GRUPOS[grupoDe(p)].nombre}</p>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">{p.name}</h1>
                <Marca marca={p.marca} className="text-base py-1">{t("Ver más productos de {m}", { m: p.marca })}</Marca>
                {p.demo && <span className="self-start text-xs font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Demo</span>}
                <div className="flex items-baseline gap-3 flex-wrap">
                  {Number(p.precioAnterior) > Number(p.price) && <span className="text-lg text-slate-400 line-through">{pesos(p.precioAnterior)}</span>}
                  <span className={precioDe(p) ? "text-3xl font-extrabold" : "text-xl font-extrabold"}>{precioDe(p) ? pesos(p.price) : t("Consultar precio")}</span>{p.condicion === "alquiler" && p.alquilerPeriodo && <span className="text-sm font-bold text-slate-500">por {p.alquilerPeriodo}</span>}
                  <span className={`text-sm font-bold ${sin ? "text-slate-400" : "text-menta-700 dark:text-menta"}`}>{est === "servicio" ? "Servicio" : sin ? "Sin stock" : est === "web" ? "Stock en su web" : `Hay stock (${p.stock})`}</span>
                  {p.tag && <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-menta-50 text-menta-700">{p.tag}</span>}
                </div>
                {c && (envio || !soloOnline(c)) && (
                  <ul className="grid gap-1.5 text-sm">
                    {!soloOnline(c) && <li className="flex items-start gap-2"><MapPin className="w-4 h-4 shrink-0 mt-0.5 text-celeste-600 dark:text-celeste" /><span><b>{c.type === "profesional" ? "Dónde atiende" : "En el local"}</b>{[textoDentro(dentroDe(c, data.entities)), c.address, c.zone].filter(Boolean).map((x, i) => (i ? `, ${x}` : ` · ${x}`)).join("")}{dist != null && ` · ${distanciaTexto(t, c, dist)}`}</span></li>}
                    {envio && <li className="flex items-start gap-2"><Truck className="w-4 h-4 shrink-0 mt-0.5 text-celeste-600 dark:text-celeste" /><span><b>{envio}</b>{ventaDe(c).costo && ` · ${ventaDe(c).costo}`}</span></li>}
                  </ul>
                )}
                {necesitaReceta(p) && <p className="text-sm font-bold flex items-start gap-2 bg-amber-50 text-amber-800 rounded-xl p-3"><AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> Se vende con receta. Consultalo en la farmacia.</p>}
                {p.descripcion && <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">{p.descripcion}</p>}
                {c && (
                  <Link href={c.href} className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 hover:border-celeste-600">
                    <Store className="w-5 h-5 shrink-0 text-celeste-600 dark:text-celeste" />
                    <div className="min-w-0 flex-1"><div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Publicado por · {quien}</div><div className="font-bold">{c.name}</div><div className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> {soloOnline(c) ? "Tienda online" : [c.address, c.zone].filter(Boolean).join(" · ")}</div></div>
                    <span className="shrink-0 text-sm font-bold text-celeste-600 dark:text-celeste">Ver {quien === "Profesional" ? "perfil" : "ficha"} →</span>
                  </Link>
                )}
                {(compra || wa || tel || (c?.lat && c?.lng)) && <div className="flex gap-2 flex-wrap">
                  {compra && <a href={compra} target="_blank" rel="noopener noreferrer nofollow" className={`${boton} bg-noche text-white dark:bg-menta dark:text-noche`}><ExternalLink className="w-4 h-4" /> Comprar online</a>}
                  {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={`${boton} bg-menta text-[#0B1A30]`}><MessageCircle className="w-4 h-4" /> Consultar por WhatsApp</a>}
                  {tel && <a href={tel} className={`${boton} border border-slate-300 dark:border-slate-700`}><Phone className="w-4 h-4" /> Llamar</a>}
                  {c?.lat && c?.lng && <a href={`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`} target="_blank" rel="noreferrer" className="h-11 px-4 rounded-xl bg-celeste text-[#0B1A30] font-bold text-sm flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Cómo llegar</a>}
                </div>}
                <div className="flex gap-2 flex-wrap">
                  <Compartir titulo={p.name} url={`/mercado/producto?id=${p.id}`} conTexto className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm flex items-center" />
                  <Avisarme objetoTipo="producto" objetoId={`p${p.id}`} nombre={p.name} link={`/mercado/producto?id=${p.id}`} precio={p.price} className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm flex items-center gap-1.5" />
                </div>
              </div>
            </div>

            {ofertas.length > 0 && (
              <section className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h2 className="text-xl font-extrabold">También lo venden <span className="text-slate-400 font-medium">({ofertas.length})</span></h2>
                  {!yo && <button type="button" onClick={() => cambiarOrden("cerca")} className={`${boton} border border-celeste-600 text-celeste-600 dark:text-celeste`}><MapPin className="w-4 h-4" /> Ver el más cercano</button>}
                </div>
                {aviso && <p role="status" className="text-sm font-bold text-celeste-600 dark:text-celeste">{t(aviso)}</p>}
                <div className="grid gap-2">{ofertas.map((o) => { const v = lugarDe(o), d = km(yo, v); return (
                  <Link key={o.id} href={`/mercado/producto?id=${o.id}`} onClick={() => { setId(String(o.id)); window.scrollTo(0, 0); }} className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-celeste-600">
                    <span className="min-w-0 grid gap-0.5"><b>{v.name}</b>{!soloOnline(v) && <span className="text-xs text-slate-500">{[v.zone, d != null && distanciaTexto(t, v, d)].filter(Boolean).join(" · ")}</span>}<Envio p={o} v={v} /></span>
                    <span className="shrink-0 text-right"><b className="block">{precioDe(o) ? pesos(o.price) : t("Consultar precio")}</b>{estadoStock(o) === "sin" && <span className="text-xs font-bold text-slate-400">Sin stock</span>}</span>
                  </Link>
                ); })}</div>
              </section>
            )}

            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6">
              <h2 className="text-xl font-extrabold mb-3">Características</h2>
              {filas.length ? (
                <dl className="grid sm:grid-cols-2 gap-x-8">
                  {filas.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5 border-b border-slate-100 dark:border-slate-800 text-sm">
                      <dt className="text-slate-500 dark:text-slate-400">{k}</dt><dd className="font-bold text-right">{k === "Marca" ? <Marca marca={v} /> : v}</dd>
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
