"use client";

import useAppData from "../../lib/useAppData";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Mic, MapPin } from "lucide-react";
import SiteHeader from "../../components/SiteHeader";
import HealthSearchBot from "../../components/HealthSearchBot";
import Avisarme from "../../components/Avisarme";
import Compartir from "../../components/Compartir";
import FarmaciasDeTurno from "../../components/FarmaciasDeTurno";
import { useOrden, ordenar, km, distanciaTexto, precioDe } from "../../lib/cerca";
import { localidad, enLocalidad, listaLocalidades } from "../../lib/zonas";
import { dentroDe } from "../../lib/dentro";
import { rubrosDe } from "../../lib/rubros";
import { categoriaFiltro } from "../../lib/categorias";
import BarraOrden, { claseChip, claseSelect } from "../../components/BarraOrden";
import Deslizar from "../../components/Deslizar";
import { estadoStock, vendedorDe } from "../../lib/productoCampos";
import { entregaOk, localidadCercana, porCercania, seConsigueEn, segunLoEscrito } from "../../lib/venta";
import Envio from "../../components/Envio";
import Marca from "../../components/Marca";
import { unificarMarcas } from "../../lib/marcas";
import Columnas, { useColumnas, gridCols } from "../../components/Columnas";
import { capaDe, CAPAS } from "../../components/InteractiveMapSection";
import { loadAppData } from "../../lib/store";
import { estadoAhora } from "../../lib/horarios";
import { DEFAULT_SALUD_DATA } from "../../data/seedData";
import { useT } from "../../lib/i18n";
import { esChicosOMaternidad, esMaternidad } from "../../lib/infantil";
import { entender, ordenados } from "../../lib/busqueda";

// Resultados de la guía: especialistas y lugares por separado, porque un consultorio
// puede ofrecer una especialidad sin tener a sus profesionales cargados (y al revés).
const dentroTexto = (e, data) => { const d = dentroDe(e, data.entities); return d && `En ${d.nombre}`; };
const capaLabel = (k) => (CAPAS.find((c) => c[0] === k) || [])[1];

const TIPOS = [["todo", "Todo"], ["profesionales", "Profesionales y especialidades"], ["lugares", "Clínicas y centros"], ["hospitales", "Hospitales"], ["maternidades", "Maternidades"], ["farmacias", "Farmacias"], ["servicios", "Comercios y servicios"], ["productos", "Productos"]];

export default function Buscar() {
  const [datos] = useAppData();
  const data = useMemo(() => ({ ...datos, products: unificarMarcas(datos.products) }), [datos]);
  const [q, setQ] = useState("");
  const [donde, setDonde] = useState("");
  const localidades = useMemo(() => listaLocalidades([...(data.entities || []), ...(data.pharmacies || [])]), [data]);
  const [cols, setCols, colsOk] = useColumnas("buscar", 2);
  const [abiertos, setAbiertos] = useState(false);
  const [rubro, setRubro] = useState("");
  const [tipo, setTipo] = useState("todo");
  const [turnoSel, setDeTurno] = useState(false);
  const [conStock, setConStock] = useState(false);
  const [chicos, setChicos] = useState(false);
  const [marcaSel, setMarcaSel] = useState("");
  const [entrega, setEntrega] = useState("");
  const marcas = [...new Set((data.products || []).map((p) => p.marca).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const { orden, cambiarOrden, cercaSiYaPuede, yo, aviso } = useOrden();
  const activos = [abiertos, turnoSel, chicos, conStock, marcaSel].filter(Boolean).length;
  const { t, locale } = useT();
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setQ(sp.get("q") || ""); setDonde(localidad(sp.get("donde"))); if (TIPOS.some(([k]) => k === sp.get("tipo"))) setTipo(sp.get("tipo")); if (sp.get("turno")) setDeTurno(true); if (sp.get("chicos")) setChicos(true);
    // Sin nada escrito no hay «más relevante»: lo más útil es lo más cercano
    if (!sp.get("q")) cercaSiYaPuede();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Qué quiso buscar la persona: sinónimos, errores de tipeo, zona escrita en la frase (ver lib/busqueda.js)
  const b = useMemo(() => entender(q, data), [q, data]);
  const hayTexto = !b.vacia;
  // Lo escrito («farmacia de turno») vale en «Todo» y «Farmacias»; las otras pestañas muestran lo suyo
  const turnoEscrito = b.turno && (tipo === "todo" || tipo === "farmacias");
  const deTurno = turnoSel || turnoEscrito;
  const abiertoOk = (x) => (abiertos ? estadoAhora(x)?.abierto : !b.abierto || estadoAhora(x)?.abierto !== false);
  const buscarEn = (sinZona) => ({
    ents0: ordenados((data.entities || []).filter((e) => (sinZona || enLocalidad(e, donde)) && abiertoOk(e) && (!chicos || esChicosOMaternidad(e)) && (tipo !== "maternidades" || esMaternidad(e))), (e) => b.puntos(e, "ficha", "", { sinZona })),
    farm0: ordenados((data.pharmacies || []).filter((p) => (sinZona || enLocalidad(p, donde)) && abiertoOk(p)), (p) => b.puntos(p, "farmacia", "", { sinZona }))
  });
  const prods0 = hayTexto || tipo === "productos" ? ordenados(data.products || [], (p) => b.puntos(p, "producto", vendedorDe(p, data)?.name)).map((p) => ({ ...p, _v: vendedorDe(p, data) })) : [];
  // Si en esa zona no hay nada, se amplía a toda la provincia y se avisa
  const enEsaZona = buscarEn(false);
  const amplio = hayTexto && !!(donde || b.hayZona) && !enEsaZona.ents0.length && !enEsaZona.farm0.length && !prods0.some((p) => seConsigueEn(p, p._v, donde));
  const { ents0, farm0 } = amplio ? buscarEn(true) : enEsaZona;
  const prodsZona = amplio ? prods0 : donde ? prods0.filter((p) => seConsigueEn(p, p._v, donde)) : segunLoEscrito(prods0, b, (p) => p._v);
  const esComercio = (e) => e.type === "comerciante" || e.type === "servicio";
  // Lo que entra en cada pestaña; de ahí salen los rubros para elegir
  const enPestana = (e) => {
    if (tipo === "todo") return true;
    if (tipo === "farmacias" || tipo === "productos") return false;
    if (tipo === "profesionales") return e.type === "profesional";
    if (tipo === "servicios") return esComercio(e);
    return e.type !== "profesional" && !esComercio(e) && (tipo === "maternidades" || (capaDe(e) === "hospital") === (tipo === "hospitales"));
  };
  const entsTipo = ents0.filter(enPestana);
  const rubros = [...new Set([...entsTipo.flatMap(rubrosDe), ...(tipo === "todo" || tipo === "productos" ? prodsZona.map((p) => categoriaFiltro(p.category)) : []), ...(tipo === "todo" && farm0.length ? ["Farmacias"] : [])].filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const conPrecio = [...entsTipo, ...(tipo === "todo" || tipo === "productos" ? prodsZona : [])].some(precioDe);
  const ents = ordenar(entsTipo.filter((e) => !rubro || rubrosDe(e).includes(rubro)), orden, yo);
  // Filtro de farmacias de turno (o tipo farmacias): solo farmacias, sin las secciones vacías de profesionales, clínicas, comercios y productos
  const soloFarm = tipo === "farmacias" || turnoEscrito || (deTurno && !hayTexto);
  const ver = (k) => !soloFarm && (tipo === "todo" || tipo === k);
  const especialistas = ver("profesionales") ? ents.filter((e) => e.type === "profesional") : [];
  const conGuardia = (e) => e.guardia === true || /guardia|24\s*h/i.test(`${e.hours || ""} ${e.category || ""} ${(e.tags || []).join(" ")}`);
  const lugaresTodos = ents.filter((e) => e.type !== "profesional" && !esComercio(e) && (!deTurno || conGuardia(e)));
  const lugares = ver("lugares") ? lugaresTodos.filter((e) => capaDe(e) !== "hospital" || tipo === "todo") : [];
  const hospitales = tipo === "hospitales" ? lugaresTodos.filter((e) => capaDe(e) === "hospital") : [];
  const maternidades = tipo === "maternidades" ? lugaresTodos : [];
  const servicios = ver("servicios") ? ents.filter(esComercio) : [];
  const productos = tipo === "productos" || (tipo === "todo" && hayTexto) ? ordenar(prodsZona.filter((p) => (!conStock || Number(p.stock) > 0) && entregaOk(p, p._v, entrega) && (!marcaSel || p.marca === marcaSel) && (!rubro || categoriaFiltro(p.category) === rubro) && (!abiertos || estadoAhora(p._v)?.abierto)), orden, yo, (p) => p._v) : [];
  // «Más cerca»: los locales por distancia y, aparte, lo que llega a domicilio a la zona de la persona
  const miZona = useMemo(() => donde || localidadCercana(yo, data), [donde, yo, data]);
  const pc = orden === "cerca" && yo && productos.length ? porCercania(productos, yo, miZona, (p) => p._v) : null;
  const gruposProd = pc
    ? [[t("Productos en un local, por cercanía"), pc.cerca], [miZona ? t("Envío a domicilio en {d}", { d: miZona }) : t("Envío a domicilio"), pc.envio], [t("Otros productos"), pc.resto]].filter(([, l]) => l.length)
    : [[conStock ? t("Productos con stock") : t("Productos"), productos]];
  // Un medicamento que nadie publicó: se ofrecen las farmacias para consultar
  const consultar = b.remedio && !productos.length && (tipo === "todo" || tipo === "farmacias" || tipo === "productos");
  const farmacias = ordenar(consultar ? (data.pharmacies || []).filter((p) => (amplio || enLocalidad(p, donde)) && abiertoOk(p)) : farm0, orden, yo).filter(() => !rubro || rubro === "Farmacias");
  const verFarmacias = consultar || (!chicos && tipo !== "maternidades" && (tipo === "farmacias" || (tipo === "todo" && (deTurno || !hayTexto || farmacias.length > 0))));
  // Quien busca «farmacia de turno» ve directo el listado por fecha, sin los filtros que ahí no sirven
  const soloTurnos = verFarmacias && deTurno && soloFarm;
  const nada = !(productos.length || especialistas.length || lugares.length || hospitales.length || maternidades.length || servicios.length || (verFarmacias && (deTurno || farmacias.length)));
  // Al buscar en «Todo» no se muestran los grupos sin resultados
  const sinVacios = hayTexto && tipo === "todo";

  const Estado = ({ x }) => { const e = estadoAhora(x); return e ? <div className={`text-xs font-bold mt-1 ${e.abierto ? "text-menta-700 dark:text-menta" : "text-slate-400"}`}>● {e.texto}</div> : null; };
  // En el celular con 3 o 4 columnas no entra «Avisarme» con texto al lado de compartir: queda el ícono (con 4, encima)
  const angosta = colsOk && cols > 2;
  const Tarjeta = ({ href, titulo, sub, extra, item, conAviso }) => { const demo = item.demo, dist = km(yo, item); return (
    <Link href={href} className={`relative block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 pb-12 hover:border-celeste-600 max-sm:h-full max-sm:break-words ${angosta ? "max-sm:px-2 max-sm:pt-3 max-sm:text-sm" : "max-sm:px-3"} ${conAviso && angosta && cols > 3 ? "max-sm:pb-24" : ""}`}>
      <b>{titulo}</b>{demo && <span className="sm:hidden"> </span>}{demo && <span className="ml-2 max-sm:ml-0 max-sm:inline-block max-sm:whitespace-nowrap text-xs font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Demo</span>}<div className="text-sm text-slate-500">{sub}{dist != null && <span className="text-celeste-600 dark:text-celeste font-semibold"> · {distanciaTexto(t, item, dist)}</span>}{yo && dist == null && orden === "cerca" && <span> · {t("sin ubicación cargada")}</span>}</div>{item.precio && <div className="text-sm font-extrabold mt-1">{item.precio}</div>}{extra}
      <span className="absolute bottom-3 right-3"><Compartir titulo={titulo} url={href} /></span>
    </Link>
  ); };
  // En «Lista» la foto va al costado; en columnas, grande arriba y los datos abajo
  const TarjetaProducto = ({ p }) => {
    const enLista = colsOk && cols === 1;
    const url = `/mercado/producto?id=${p.id}`, v = p._v, est = v && estadoAhora(v), dist = km(yo, v), hay = Number(p.stock) > 0;
    const precio = precioDe(p) ? <b className="text-noche dark:text-white">${Number(p.price).toLocaleString(locale)}</b> : t("Consultar precio");
    const stock = <span className={hay ? "text-menta-700 dark:text-menta" : "text-slate-400"}>{t({ servicio: "Servicio", hay: "Hay stock", web: "Stock en su web", sin: "Sin stock" }[estadoStock(p)])}</span>;
    const vendedor = <>{v && <Link href={v.href} className="text-celeste-600 dark:text-celeste hover:underline">{v.name}</Link>}{est && <span className={est.abierto ? "text-menta-700 dark:text-menta" : "text-slate-400"}> · {est.abierto ? t("Abierto") : t("Cerrado")}</span>}{dist != null && <span className="text-slate-500"> · {distanciaTexto(t, v, dist)}</span>}</>;
    // Con 3 o 4 columnas en el celular solo entran los íconos
    const chico = angosta ? "max-sm:h-8" : "";
    const botones = (
      <div className={`flex gap-1.5 min-w-0 max-w-full ${enLista ? "grow sm:grow-0" : "mt-auto pt-2"}`}>
        <Compartir titulo={p.name} url={url} className={`h-9 w-9 shrink-0 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center ${chico} ${angosta ? "max-sm:w-auto max-sm:flex-1 max-sm:min-w-0" : ""}`} />
        <Avisarme objetoTipo="producto" objetoId={`p${p.id}`} nombre={p.name} link={url} precio={p.price} wrapClass={angosta ? "grow min-w-0 max-sm:flex-1" : "grow min-w-0"} className={`w-full min-w-0 h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1 overflow-hidden ${chico} ${angosta ? "max-sm:px-0 max-sm:gap-0 max-sm:text-[0px]" : ""}`} />
      </div>
    );
    if (enLista) return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-3 min-w-0 basis-[10rem] grow">
          {p.foto && <img src={p.foto} alt="" loading="lazy" className="w-14 h-14 rounded-xl object-cover shrink-0" />}
          <div className="min-w-0"><Link href={url} className="font-bold hover:underline">{p.name}</Link><div className="text-sm text-slate-500">{p.category}{p.marca && <> · <Marca marca={p.marca} /></>} · {precio}</div><div className="text-xs font-bold mt-1">{vendedor} · {stock}</div><Envio p={p} v={v} className="text-xs mt-1" /></div>
        </div>
        {botones}
      </div>
    );
    return (
      <div className="h-full min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col">
        <Link href={url} tabIndex={-1} aria-hidden="true" className="block aspect-square sm:aspect-[4/3] rounded-t-2xl overflow-hidden bg-white border-b border-slate-100 dark:border-slate-800">
          {p.foto ? <img src={p.foto} alt="" loading="lazy" className={`w-full h-full object-contain ${angosta ? "p-1 sm:p-3" : "p-2 sm:p-3"}`} /> : <span className="w-full h-full grid place-items-center text-center text-slate-400 text-xs font-bold bg-slate-100 dark:bg-slate-800">{t("Sin foto")}</span>}
        </Link>
        <div className={`flex-1 min-w-0 flex flex-col gap-1 break-words ${angosta ? "p-2 sm:p-4" : "p-3 sm:p-4"}`}>
          <Link href={url} className={`font-bold leading-snug hover:underline ${angosta ? "max-sm:text-xs" : "max-sm:text-sm"}`}>{p.name}</Link>
          <Marca marca={p.marca} className="text-xs max-w-full break-words" />
          <div className={`text-xs text-slate-500 ${angosta ? "max-sm:hidden" : ""}`}>{p.category}</div>
          <div className={precioDe(p) ? `font-extrabold ${angosta ? "text-sm sm:text-lg" : "text-lg"}` : `font-bold ${angosta ? "text-xs sm:text-sm" : "text-sm"}`}>{precio}</div>
          <div className="text-xs font-bold">{stock}</div>
          {v && <div className={`text-xs font-bold ${angosta ? "max-sm:hidden" : ""}`}>{vendedor}</div>}
          <Envio p={p} v={v} className={`text-xs ${angosta ? "max-sm:hidden" : ""}`} />
          {botones}
        </div>
      </div>
    );
  };
  const Grupo = ({ titulo, vacio, children, n, base = "grid-cols-[minmax(0,1fr)] sm:grid-cols-[repeat(2,minmax(0,1fr))]" }) => (!n && sinVacios ? null :
    <section className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex items-center justify-between gap-3 flex-wrap"><h2 className="text-xl font-extrabold">{titulo} <span className="text-slate-400 font-medium">({n})</span></h2>{n > 1 && <Columnas value={cols} onChange={setCols} opciones={[1, 2, 3, 4]} />}</div>
      {n ? <div className={`${gridCols(cols, base, colsOk)} gap-3`}>{children}</div> : <p className="text-sm text-slate-500">{vacio}</p>}
    </section>
  );

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white">
      <SiteHeader />
      {/* minmax(0,1fr): sin esto, un contenido ancho estira toda la página y en el celular se corta a la derecha */}
      <main className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-[minmax(0,1fr)] gap-7">
        <form onSubmit={(e) => { e.preventDefault(); window.history.replaceState(null, "", `/buscar?q=${encodeURIComponent(q)}${donde ? "&donde=" + encodeURIComponent(donde) : ""}`); }} className="flex flex-wrap gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Profesional, especialidad, clínica, farmacia o producto")} className="flex-[1_1_260px] h-12 px-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
          <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("drsal:open", { detail: { query: q } }))} className="h-12 px-4 rounded-2xl border border-menta-700 text-menta-700 dark:text-menta font-bold flex items-center gap-2"><Mic className="w-4 h-4" /> {t("Buscalo por mí")}</button>
          <Link href={`/mapa/?${new URLSearchParams({ ...(q && { q }), ...(donde && { zona: donde }) })}`} className="h-12 px-4 rounded-2xl bg-celeste text-noche font-bold flex items-center gap-2"><MapPin className="w-4 h-4" /> {q ? t("Ver en el mapa") : t("Mapa")}</Link>
        </form>
        <Deslizar className="flex gap-2 -mt-2 pb-1" role="tablist" aria-label={t("Qué buscás")}>
          {TIPOS.map(([k, l]) => <button key={k} role="tab" aria-selected={tipo === k} onClick={() => { setTipo(k); setRubro(""); setEntrega(""); if (soloTurnos) setDeTurno(false); }} className={`shrink-0 h-10 px-4 rounded-full text-sm font-bold ${tipo === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"}`}>{t(l)}</button>)}
        </Deslizar>
        {!soloTurnos && (
          <BarraOrden orden={orden} cambiarOrden={cambiarOrden} conPrecio={conPrecio} localidad={donde} setLocalidad={setDonde} localidades={localidades} rubro={rubro} setRubro={setRubro} rubros={rubros} entrega={entrega} setEntrega={tipo === "productos" ? setEntrega : undefined} aviso={aviso} activos={activos}>
            {[[t("Abierto ahora"), abiertos, () => setAbiertos(!abiertos)], [t("De turno / guardia"), deTurno, () => setDeTurno(!deTurno)], [t("Para chicos y maternidad"), chicos, () => setChicos(!chicos)], [t("Con stock"), conStock, () => { setConStock(!conStock); if (!conStock && tipo !== "productos") { setTipo("productos"); setRubro(""); } }]].map(([l, on, fn]) => (
              <button key={l} type="button" onClick={fn} aria-pressed={on} className={claseChip(on)}>{on ? "✓ " : ""}{l}</button>
            ))}
            {marcas.length > 0 && <select value={marcaSel} onChange={(e) => setMarcaSel(e.target.value)} aria-label={t("Marca")} className={claseSelect}><option value="">{t("Todas las marcas")}</option>{marcas.map((m) => <option key={m} value={m}>{m}</option>)}</select>}
          </BarraOrden>
        )}
        {!soloTurnos && <h1 className="text-3xl font-extrabold tracking-tight -mb-3">{q ? <>{t("Resultados para")} <span className="font-serif italic font-medium text-menta-700 dark:text-menta">{q}</span></> : chicos ? t("Para chicos y maternidad") : t("Toda la guía")}{donde && t(" en {d}", { d: donde })}</h1>}

        {hayTexto && !nada && !soloTurnos && (b.corregida || b.sinEso.length > 0 || amplio || consultar) && (
          <div role="status" className="rounded-2xl border border-celeste-600 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-bold grid gap-1">
            {b.corregida && <p>{t("Te mostramos resultados para «{q}».", { q: b.corregida })}</p>}
            {b.sinEso.length > 0 && <p>{t("No encontramos «{q}». Te mostramos lo más parecido.", { q: b.sinEso.join(" ") })}</p>}
            {amplio && <p>{t("No hay resultados en esa zona. Te mostramos los de toda la provincia.")}</p>}
            {consultar && <p>{t("Todavía ninguna farmacia publicó ese medicamento. Podés consultar en estas:")}</p>}
          </div>
        )}

        {verFarmacias && deTurno && <FarmaciasDeTurno zonaInicial={donde || b.zona} principal={soloTurnos} />}
        {verFarmacias && !deTurno && (
          <Grupo titulo={t("Farmacias")} n={farmacias.length} vacio={t("No encontramos farmacias con esos filtros.")}>
            {farmacias.map((p) => <Tarjeta key={p.id} item={p} href={`/ficha/f${p.id}`} titulo={p.name} sub={[p.hours, p.area].filter(Boolean).join(" · ")} extra={<Estado x={p} />} />)}
          </Grupo>
        )}
        {ver("profesionales") && <Grupo titulo={t("Profesionales")} n={especialistas.length} vacio={t("No hay especialistas cargados con eso todavía. Mirá los lugares de abajo.")}>
          {especialistas.map((e) => (
            <div key={e.id} className="relative">
              <Tarjeta conAviso item={e} href={`/ficha/e${e.id}`} titulo={e.name} sub={`${e.category} · ${e.zone}`} extra={<><Estado x={e} /></>} />
              <div className={`absolute bottom-3 left-3 ${angosta ? (cols > 3 ? "max-sm:left-auto max-sm:right-3 max-sm:bottom-14" : "max-sm:left-2") : "max-sm:left-2 max-sm:right-14"}`}><Avisarme objetoTipo="profesional" objetoId={`e${e.id}`} nombre={e.name} link={`/ficha/e${e.id}`} className={`h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center gap-1 ${angosta ? "max-sm:w-8 max-sm:px-0 max-sm:justify-center max-sm:gap-0 max-sm:text-[0px]" : "max-sm:max-w-full max-sm:px-2 max-sm:[.font-xlarge_&]:px-1.5 max-sm:[.font-xlarge_&]:text-[13px] max-sm:overflow-hidden max-sm:whitespace-nowrap max-sm:[&_svg]:hidden"}`} wrapClass={angosta ? "" : "max-sm:max-w-full"} /></div>
            </div>
          ))}
        </Grupo>}
        {tipo === "hospitales" && <Grupo titulo={deTurno ? t("Hospitales con guardia") : t("Hospitales")} n={hospitales.length} vacio={t("No encontramos hospitales con eso.")}>
          {hospitales.map((e) => <Tarjeta key={e.id} item={e} href={`/ficha/e${e.id}`} titulo={e.name} sub={[e.category, e.zone].filter(Boolean).join(" · ")} extra={<Estado x={e} />} />)}
        </Grupo>}
        {tipo === "maternidades" && <Grupo titulo={t("Maternidades")} n={maternidades.length} vacio={t("Todavía no hay maternidades marcadas en esta zona. Las clínicas pueden marcarlo en su ficha.")}>
          {maternidades.map((e) => <Tarjeta key={e.id} item={e} href={`/ficha/e${e.id}`} titulo={e.name} sub={[capaLabel(capaDe(e)), e.category, e.zone].filter(Boolean).join(" · ")} extra={<Estado x={e} />} />)}
        </Grupo>}
        {ver("lugares") && <Grupo titulo={deTurno ? t("Clínicas y centros con guardia") : tipo === "todo" ? t("Clínicas, hospitales y centros") : t("Clínicas y centros")} n={lugares.length} vacio={t("No encontramos lugares con eso.")}>
          {lugares.map((e) => <Tarjeta key={e.id} item={e} href={`/ficha/e${e.id}`} titulo={e.name} sub={[capaLabel(capaDe(e)), e.category, dentroTexto(e, data), e.zone].filter(Boolean).join(" · ")} extra={<Estado x={e} />} />)}
        </Grupo>}
        {ver("servicios") && (servicios.length > 0 || tipo === "servicios") && <Grupo titulo={t("Comercios y servicios")} n={servicios.length} vacio={t("No encontramos negocios con esos filtros.")}>
          {servicios.map((e) => <Tarjeta key={e.id} item={e} href={`/ficha/e${e.id}`} titulo={e.name} sub={[e.category, dentroTexto(e, data), e.zone].filter(Boolean).join(" · ")} extra={<Estado x={e} />} />)}
        </Grupo>}
        {!soloFarm && (productos.length > 0 || tipo === "productos") && gruposProd.map(([titulo, l]) => (
          <Grupo key={titulo} titulo={titulo} n={l.length} base="grid-cols-[repeat(2,minmax(0,1fr))]" vacio={t(donde || rubro || entrega ? "No encontramos productos con esos filtros." : "No encontramos productos con eso. Probá en el Market.")}>
            {l.map((p) => <TarjetaProducto key={p.id} p={p} />)}
          </Grupo>
        ))}
        {hayTexto && nada && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid gap-3">
            <p className="font-bold">{t("Todavía no tenemos «{q}» en la guía. Probá con otra palabra o mirá estos lugares, que pueden orientarte:", { q })}</p>
            <div className="flex flex-wrap gap-2">
              {[["Centros médicos", "centro médico", "todo"], ["Hospitales", "", "hospitales"], ["Farmacias", "", "farmacias"]].map(([l, texto, k]) => <button key={l} type="button" onClick={() => { setQ(texto); setTipo(k); setDonde(""); setRubro(""); setAbiertos(false); }} className="h-10 px-4 rounded-full border border-celeste-600 text-celeste-600 dark:text-celeste text-sm font-bold">{t(l)}</button>)}
            </div>
          </div>
        )}
      </main>
      {/* En el celular tapaba las tarjetas: acá se abre con «Buscalo por mí» */}
      <HealthSearchBot data={data} lang="es" ocultarBotonEnCelular />
    </div>
  );
}
