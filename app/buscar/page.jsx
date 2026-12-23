"use client";

import useAppData from "../../lib/useAppData";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Mic, MapPin, SlidersHorizontal } from "lucide-react";
import SiteHeader from "../../components/SiteHeader";
import HealthSearchBot from "../../components/HealthSearchBot";
import Avisarme from "../../components/Avisarme";
import Compartir from "../../components/Compartir";
import FarmaciasDeTurno from "../../components/FarmaciasDeTurno";
import { useUbicacion, ordenar, km, kmTexto } from "../../lib/cerca";
import Deslizar from "../../components/Deslizar";
import { vendedorDe } from "../../lib/productoCampos";
import Columnas, { useColumnas, gridCols } from "../../components/Columnas";
import { capaDe, CAPAS } from "../../components/InteractiveMapSection";
import { loadAppData } from "../../lib/store";
import { estadoAhora } from "../../lib/horarios";
import { DEFAULT_SALUD_DATA } from "../../data/seedData";
import { useT } from "../../lib/i18n";
import { esChicosOMaternidad, esMaternidad } from "../../lib/infantil";
import { entender, enZona, ordenados } from "../../lib/busqueda";

// Resultados de la guía: especialistas y lugares por separado, porque un consultorio
// puede ofrecer una especialidad sin tener a sus profesionales cargados (y al revés).
const capaLabel = (k) => (CAPAS.find((c) => c[0] === k) || [])[1];

const TIPOS = [["todo", "Todo"], ["profesionales", "Profesionales y especialidades"], ["lugares", "Clínicas y centros"], ["hospitales", "Hospitales"], ["maternidades", "Maternidades"], ["farmacias", "Farmacias"], ["servicios", "Comercios y servicios"], ["productos", "Productos"]];

export default function Buscar() {
  const [data] = useAppData();
  const [q, setQ] = useState("");
  const [donde, setDonde] = useState("");
  const zonasTodas = [...new Set((data.entities || []).map((e) => e.zone).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const [cols, setCols, colsOk] = useColumnas("buscar", 2);
  const [abiertos, setAbiertos] = useState(false);
  const [orden, setOrden] = useState("relevancia");
  const [rubro, setRubro] = useState("");
  const [tipo, setTipo] = useState("todo");
  const [turnoSel, setDeTurno] = useState(false);
  const [conStock, setConStock] = useState(false);
  const [chicos, setChicos] = useState(false);
  const [zonaSel, setZonaSel] = useState("");
  const [marcaSel, setMarcaSel] = useState("");
  const marcas = [...new Set((data.products || []).map((p) => p.marca).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const ubic = useUbicacion();
  // En el celular los filtros se abren con un botón, para que los resultados se vean sin bajar
  const [verFiltros, setVerFiltros] = useState(false);
  const activos = [orden !== "relevancia", abiertos, turnoSel, chicos, conStock, rubro, marcaSel, zonaSel].filter(Boolean).length;
  const { t, locale } = useT();
  const cambiarOrden = (v) => { setOrden(v); if (v === "cerca") ubic.pedir(() => setOrden("relevancia")); };
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setQ(sp.get("q") || ""); setDonde(sp.get("donde") || ""); if (TIPOS.some(([k]) => k === sp.get("tipo"))) setTipo(sp.get("tipo")); if (sp.get("turno")) setDeTurno(true); if (sp.get("chicos")) setChicos(true);
  }, []);

  // Qué quiso buscar la persona: sinónimos, errores de tipeo, zona escrita en la frase (ver lib/busqueda.js)
  const b = useMemo(() => entender(q, data), [q, data]);
  const hayTexto = !b.vacia;
  // Lo escrito («farmacia de turno») vale en «Todo» y «Farmacias»; las otras pestañas muestran lo suyo
  const turnoEscrito = b.turno && (tipo === "todo" || tipo === "farmacias");
  const deTurno = turnoSel || turnoEscrito;
  const abiertoOk = (x) => (abiertos ? estadoAhora(x)?.abierto : !b.abierto || estadoAhora(x)?.abierto !== false);
  const buscarEn = (sinZona) => ({
    ents0: ordenados((data.entities || []).filter((e) => (sinZona || enZona(e, donde)) && abiertoOk(e) && (!chicos || esChicosOMaternidad(e)) && (tipo !== "maternidades" || esMaternidad(e))), (e) => b.puntos(e, "ficha", "", { sinZona })),
    farm0: ordenados((data.pharmacies || []).filter((p) => (sinZona || enZona(p, donde, "farmacia")) && abiertoOk(p)), (p) => b.puntos(p, "farmacia", "", { sinZona }))
  });
  const prods0 = hayTexto || tipo === "productos" ? ordenados(data.products || [], (p) => b.puntos(p, "producto", vendedorDe(p, data)?.name)) : [];
  // Si en esa zona no hay nada, se amplía a toda la provincia y se avisa
  const enEsaZona = buscarEn(false);
  const amplio = hayTexto && !!(donde || b.hayZona) && !enEsaZona.ents0.length && !enEsaZona.farm0.length;
  const { ents0, farm0 } = amplio ? buscarEn(true) : enEsaZona;
  const rubros = [...new Set(ents0.map((e) => e.category).filter(Boolean))].sort();
  const zonasLista = [...new Set(ents0.map((e) => e.zone).filter(Boolean))].sort();
  const ents = ordenar(ents0.filter((e) => (!rubro || e.category === rubro) && (!zonaSel || e.zone === zonaSel)), orden, ubic.yo);
  // Filtro de farmacias de turno (o tipo farmacias): solo farmacias, sin las secciones vacías de profesionales, clínicas, comercios y productos
  const soloFarm = tipo === "farmacias" || turnoEscrito || (deTurno && !hayTexto);
  const ver = (k) => !soloFarm && (tipo === "todo" || tipo === k);
  const esComercio = (e) => e.type === "comerciante" || e.type === "servicio";
  const especialistas = ver("profesionales") ? ents.filter((e) => e.type === "profesional") : [];
  const conGuardia = (e) => e.guardia === true || /guardia|24\s*h/i.test(`${e.hours || ""} ${e.category || ""} ${(e.tags || []).join(" ")}`);
  const lugaresTodos = ents.filter((e) => e.type !== "profesional" && !esComercio(e) && (!deTurno || conGuardia(e)));
  const lugares = ver("lugares") ? lugaresTodos.filter((e) => capaDe(e) !== "hospital" || tipo === "todo") : [];
  const hospitales = tipo === "hospitales" ? lugaresTodos.filter((e) => capaDe(e) === "hospital") : [];
  const maternidades = tipo === "maternidades" ? lugaresTodos : [];
  const servicios = ver("servicios") ? ents.filter(esComercio) : [];
  const comercioDe = Object.fromEntries((data.entities || []).filter((e) => e.type === "comerciante").map((e) => [e.id, e]));
  const productos = (tipo === "productos" || (tipo === "todo" && hayTexto) ? prods0.filter((p) => (!conStock || Number(p.stock) > 0) && (!marcaSel || p.marca === marcaSel) && (!zonaSel || vendedorDe(p, data)?.zone === zonaSel) && (!abiertos || estadoAhora(vendedorDe(p, data))?.abierto)) : [])
    .map((p) => { const v = vendedorDe(p, data); return { ...p, _v: v, _d: km(ubic.yo, v) }; })
    .sort((a, b) => (orden === "cerca" && ubic.yo ? (a._d ?? 1e9) - (b._d ?? 1e9) : 0) || (orden === "menor" ? a.price - b.price : orden === "mayor" ? b.price - a.price : 0));
  // Un medicamento que nadie publicó: se ofrecen las farmacias para consultar
  const consultar = b.remedio && !productos.length && (tipo === "todo" || tipo === "farmacias" || tipo === "productos");
  const farmacias = ordenar(consultar ? (data.pharmacies || []).filter((p) => (amplio || enZona(p, donde, "farmacia")) && abiertoOk(p)) : farm0, orden, ubic.yo);
  const verFarmacias = consultar || (!chicos && tipo !== "maternidades" && (tipo === "farmacias" || (tipo === "todo" && (deTurno || !hayTexto || farmacias.length > 0))));
  // Quien busca «farmacia de turno» ve directo el listado por fecha, sin los filtros que ahí no sirven
  const soloTurnos = verFarmacias && deTurno && soloFarm;
  const nada = !(productos.length || especialistas.length || lugares.length || hospitales.length || maternidades.length || servicios.length || (verFarmacias && (deTurno || farmacias.length)));
  // Al buscar en «Todo» no se muestran los grupos sin resultados
  const sinVacios = hayTexto && tipo === "todo";

  const Estado = ({ x }) => { const e = estadoAhora(x); return e ? <div className={`text-xs font-bold mt-1 ${e.abierto ? "text-menta-700 dark:text-menta" : "text-slate-400"}`}>● {e.texto}</div> : null; };
  // En el celular con 3 o 4 columnas no entra «Avisarme» con texto al lado de compartir: queda el ícono (con 4, encima)
  const angosta = colsOk && cols > 2;
  const Tarjeta = ({ href, titulo, sub, extra, demo, dist, conAviso }) => (
    <Link href={href} className={`relative block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 pb-12 hover:border-celeste-600 max-sm:h-full max-sm:break-words ${angosta ? "max-sm:px-2 max-sm:pt-3 max-sm:text-sm" : "max-sm:px-3"} ${conAviso && angosta && cols > 3 ? "max-sm:pb-24" : ""}`}>
      <b>{titulo}</b>{demo && <span className="sm:hidden"> </span>}{demo && <span className="ml-2 max-sm:ml-0 max-sm:inline-block max-sm:whitespace-nowrap text-xs font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Demo</span>}<div className="text-sm text-slate-500">{sub}{dist != null && <span className="text-celeste-600 dark:text-celeste font-semibold"> · {t("a {k}", { k: kmTexto(dist) })}</span>}</div>{extra}
      <span className="absolute bottom-3 right-3"><Compartir titulo={titulo} url={href} /></span>
    </Link>
  );
  const Grupo = ({ titulo, vacio, children, n }) => (!n && sinVacios ? null :
    <section className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex items-center justify-between gap-3 flex-wrap"><h2 className="text-xl font-extrabold">{titulo} <span className="text-slate-400 font-medium">({n})</span></h2>{n > 1 && <Columnas value={cols} onChange={setCols} opciones={[1, 2, 3, 4]} />}</div>
      {n ? <div className={`${gridCols(cols, "grid-cols-[minmax(0,1fr)] sm:grid-cols-[repeat(2,minmax(0,1fr))]", colsOk)} gap-3`}>{children}</div> : <p className="text-sm text-slate-500">{vacio}</p>}
    </section>
  );

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white">
      <SiteHeader />
      {/* minmax(0,1fr): sin esto, un contenido ancho estira toda la página y en el celular se corta a la derecha */}
      <main className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-[minmax(0,1fr)] gap-7">
        <form onSubmit={(e) => { e.preventDefault(); window.history.replaceState(null, "", `/buscar?q=${encodeURIComponent(q)}${donde ? "&donde=" + encodeURIComponent(donde) : ""}`); }} className="flex flex-wrap gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Profesional, especialidad, clínica, farmacia o producto")} className="flex-[1_1_260px] h-12 px-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
          <select value={donde} onChange={(e) => setDonde(e.target.value)} aria-label={t("¿Dónde?")} className="flex-[0_1_180px] h-12 px-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold"><option value="">{t("Dónde: cualquier zona")}</option>{donde && !zonasTodas.includes(donde) && <option value={donde}>{donde}</option>}{zonasTodas.map((z) => <option key={z} value={z}>{z}</option>)}</select>
          <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("drsal:open", { detail: { query: q } }))} className="h-12 px-4 rounded-2xl border border-menta-700 text-menta-700 dark:text-menta font-bold flex items-center gap-2"><Mic className="w-4 h-4" /> {t("Buscalo por mí")}</button>
          <Link href={`/mapa/${q ? "?q=" + encodeURIComponent(q) : ""}`} className="h-12 px-4 rounded-2xl bg-celeste text-noche font-bold flex items-center gap-2"><MapPin className="w-4 h-4" /> {q ? t("Ver en el mapa") : t("Mapa")}</Link>
        </form>
        <Deslizar className="flex gap-2 -mt-2 pb-1" role="tablist" aria-label={t("Qué buscás")}>
          {TIPOS.map(([k, l]) => <button key={k} role="tab" aria-selected={tipo === k} onClick={() => { setTipo(k); if (soloTurnos) setDeTurno(false); }} className={`shrink-0 h-10 px-4 rounded-full text-sm font-bold ${tipo === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"}`}>{t(l)}</button>)}
        </Deslizar>
        {!soloTurnos && <>
        <button type="button" onClick={() => setVerFiltros(!verFiltros)} aria-expanded={verFiltros} aria-controls="filtros" className="sm:hidden justify-self-start -mt-3 h-10 px-4 rounded-full border border-celeste-600 text-celeste-600 dark:text-celeste text-sm font-bold flex items-center gap-2"><SlidersHorizontal className="w-4 h-4" /> {verFiltros ? t("Ocultar filtros") : t("Filtros y orden")}{activos > 0 && ` (${activos})`}</button>
        <div id="filtros" className={`flex flex-wrap items-center gap-2 -mt-2 ${verFiltros ? "" : "max-sm:hidden"}`}>
          {[[t("Más cerca"), orden === "cerca", () => cambiarOrden(orden === "cerca" ? "relevancia" : "cerca")], [t("Abierto ahora"), abiertos, () => setAbiertos(!abiertos)], [t("De turno / guardia"), deTurno, () => setDeTurno(!deTurno)], [t("Para chicos y maternidad"), chicos, () => setChicos(!chicos)], [t("Con stock"), conStock, () => { setConStock(!conStock); if (!conStock && tipo !== "productos") setTipo("productos"); }]].map(([l, on, fn]) => (
            <button key={l} type="button" onClick={fn} aria-pressed={on} className={`h-10 px-3.5 rounded-full text-sm font-bold border ${on ? "bg-celeste border-celeste text-[#0B1A30]" : "border-celeste-600 text-celeste-600 dark:text-celeste"}`}>{on ? "✓ " : ""}{l}</button>
          ))}
          <select value={rubro} onChange={(e) => setRubro(e.target.value)} aria-label={t("Rubro")} className="h-10 px-2 max-w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold"><option value="">{t("Todos los rubros")}</option>{rubros.map((r) => <option key={r}>{r}</option>)}</select>
          {marcas.length > 0 && <select value={marcaSel} onChange={(e) => setMarcaSel(e.target.value)} aria-label={t("Marca")} className="h-10 px-2 max-w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"><option value="">{t("Todas las marcas")}</option>{marcas.map((m) => <option key={m} value={m}>{m}</option>)}</select>}
          <select value={zonaSel} onChange={(e) => setZonaSel(e.target.value)} aria-label={t("Zona")} className="h-10 px-2 max-w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold"><option value="">{t("Todas las zonas")}</option>{zonasLista.map((r) => <option key={r}>{r}</option>)}</select>
          <select value={orden} onChange={(e) => cambiarOrden(e.target.value)} aria-label={t("Ordenar")} className="h-10 px-2 max-w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold"><option value="relevancia">{t("Más relevantes")}</option><option value="cerca">{t("Más cerca primero")}</option><option value="puntuacion">{t("Mejor puntuados")}</option><option value="menor">{t("Menor precio")}</option><option value="mayor">{t("Mayor precio")}</option><option value="zona">{t("Por zona")}</option><option value="az">{t("Por nombre (A-Z)")}</option></select>
        </div></>}
        {ubic.aviso && <p role="status" className="text-sm font-bold text-celeste-600 dark:text-celeste -mt-4">{ubic.aviso}</p>}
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
            {farmacias.map((p) => <Tarjeta key={p.id} dist={km(ubic.yo, p)} demo={p.demo} href={`/ficha/f${p.id}`} titulo={p.name} sub={[p.hours, p.area].filter(Boolean).join(" · ")} extra={<Estado x={p} />} />)}
          </Grupo>
        )}
        {ver("profesionales") && <Grupo titulo={t("Profesionales")} n={especialistas.length} vacio={t("No hay especialistas cargados con eso todavía. Mirá los lugares de abajo.")}>
          {especialistas.map((e) => (
            <div key={e.id} className="relative">
              <Tarjeta conAviso dist={km(ubic.yo, e)} demo={e.demo} href={`/ficha/e${e.id}`} titulo={e.name} sub={`${e.category} · ${e.zone}`} extra={<><Estado x={e} /></>} />
              <div className={`absolute bottom-3 left-3 ${angosta ? (cols > 3 ? "max-sm:left-auto max-sm:right-3 max-sm:bottom-14" : "max-sm:left-2") : "max-sm:left-2 max-sm:right-14"}`}><Avisarme objetoTipo="profesional" objetoId={`e${e.id}`} nombre={e.name} link={`/ficha/e${e.id}`} className={`h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center gap-1 ${angosta ? "max-sm:w-8 max-sm:px-0 max-sm:justify-center max-sm:gap-0 max-sm:text-[0px]" : "max-sm:max-w-full max-sm:px-2 max-sm:[.font-xlarge_&]:px-1.5 max-sm:[.font-xlarge_&]:text-[13px] max-sm:overflow-hidden max-sm:whitespace-nowrap max-sm:[&_svg]:hidden"}`} wrapClass={angosta ? "" : "max-sm:max-w-full"} /></div>
            </div>
          ))}
        </Grupo>}
        {tipo === "hospitales" && <Grupo titulo={deTurno ? t("Hospitales con guardia") : t("Hospitales")} n={hospitales.length} vacio={t("No encontramos hospitales con eso.")}>
          {hospitales.map((e) => <Tarjeta key={e.id} dist={km(ubic.yo, e)} demo={e.demo} href={`/ficha/e${e.id}`} titulo={e.name} sub={[e.category, e.zone].filter(Boolean).join(" · ")} extra={<Estado x={e} />} />)}
        </Grupo>}
        {tipo === "maternidades" && <Grupo titulo={t("Maternidades")} n={maternidades.length} vacio={t("Todavía no hay maternidades marcadas en esta zona. Las clínicas pueden marcarlo en su ficha.")}>
          {maternidades.map((e) => <Tarjeta key={e.id} dist={km(ubic.yo, e)} demo={e.demo} href={`/ficha/e${e.id}`} titulo={e.name} sub={[capaLabel(capaDe(e)), e.category, e.zone].filter(Boolean).join(" · ")} extra={<Estado x={e} />} />)}
        </Grupo>}
        {ver("lugares") && <Grupo titulo={deTurno ? t("Clínicas y centros con guardia") : tipo === "todo" ? t("Clínicas, hospitales y centros") : t("Clínicas y centros")} n={lugares.length} vacio={t("No encontramos lugares con eso.")}>
          {lugares.map((e) => <Tarjeta key={e.id} dist={km(ubic.yo, e)} demo={e.demo} href={`/ficha/e${e.id}`} titulo={e.name} sub={[capaLabel(capaDe(e)), e.category, e.zone].filter(Boolean).join(" · ")} extra={<Estado x={e} />} />)}
        </Grupo>}
        {ver("servicios") && servicios.length > 0 && <Grupo titulo={t("Comercios y servicios")} n={servicios.length}>
          {servicios.map((e) => <Tarjeta key={e.id} dist={km(ubic.yo, e)} demo={e.demo} href={`/ficha/e${e.id}`} titulo={e.name} sub={[e.category, e.zone].filter(Boolean).join(" · ")} extra={<Estado x={e} />} />)}
        </Grupo>}
        {!soloFarm && (productos.length > 0 || tipo === "productos") && (
          <Grupo titulo={conStock ? t("Productos con stock") : t("Productos")} n={productos.length} vacio={t("No encontramos productos con eso. Probá en el Market.")}>
            {productos.map((p) => (
              <div key={p.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-3 min-w-0 basis-[10rem] grow">{p.foto && <img src={p.foto} alt="" loading="lazy" className="w-14 h-14 rounded-xl object-cover shrink-0" />}<div className="min-w-0"><Link href={`/mercado/producto?id=${p.id}`} className="font-bold hover:underline">{p.name}</Link><div className="text-sm text-slate-500">{p.category} · ${Number(p.price).toLocaleString(locale)}</div>
                  <div className="text-xs font-bold mt-1">{p._v && <Link href={p._v.href} className="text-celeste-600 dark:text-celeste hover:underline">{p._v.name}</Link>}{p._v && estadoAhora(p._v) && <span className={estadoAhora(p._v).abierto ? "text-menta-700 dark:text-menta" : "text-slate-400"}> · {estadoAhora(p._v).abierto ? t("Abierto") : t("Cerrado")}</span>}{p._d != null && <span className="text-slate-500"> · {t("a {k}", { k: kmTexto(p._d) })}</span>} · <span className={Number(p.stock) > 0 ? "text-menta-700 dark:text-menta" : "text-slate-400"}>{Number(p.stock) > 0 ? t("Hay stock") : t("Sin stock")}</span></div></div></div>
                <div className="flex gap-1.5 grow sm:grow-0 min-w-0 max-w-full"><Compartir titulo={p.name} url={`/mercado/producto?id=${p.id}`} className="h-9 w-9 shrink-0 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center" /><Avisarme objetoTipo="producto" objetoId={`p${p.id}`} nombre={p.name} link={`/mercado/producto?id=${p.id}`} precio={p.price} wrapClass="grow min-w-0" className="w-full min-w-0 h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1 overflow-hidden" /></div>
              </div>
            ))}
          </Grupo>
        )}
        {hayTexto && nada && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid gap-3">
            <p className="font-bold">{t("Todavía no tenemos «{q}» en la guía. Probá con otra palabra o mirá estos lugares, que pueden orientarte:", { q })}</p>
            <div className="flex flex-wrap gap-2">
              {[["Centros médicos", "centro médico", "todo"], ["Hospitales", "", "hospitales"], ["Farmacias", "", "farmacias"]].map(([l, texto, k]) => <button key={l} type="button" onClick={() => { setQ(texto); setTipo(k); setDonde(""); setZonaSel(""); setRubro(""); setAbiertos(false); }} className="h-10 px-4 rounded-full border border-celeste-600 text-celeste-600 dark:text-celeste text-sm font-bold">{t(l)}</button>)}
            </div>
          </div>
        )}
      </main>
      {/* En el celular tapaba las tarjetas: acá se abre con «Buscalo por mí» */}
      <HealthSearchBot data={data} lang="es" ocultarBotonEnCelular />
    </div>
  );
}
