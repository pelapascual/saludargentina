"use client";

import useAppData from "../../lib/useAppData";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Mic, MapPin, Navigation } from "lucide-react";
import SiteHeader from "../../components/SiteHeader";
import HealthSearchBot from "../../components/HealthSearchBot";
import Avisarme from "../../components/Avisarme";
import Compartir from "../../components/Compartir";
import Columnas, { useColumnas, gridCols } from "../../components/Columnas";
import { capaDe, CAPAS, esDeTurno, distanceKm } from "../../components/InteractiveMapSection";
import { loadAppData } from "../../lib/store";
import { estadoAhora } from "../../lib/horarios";
import { DEFAULT_SALUD_DATA } from "../../data/seedData";

// Resultados de la guía: especialistas y lugares por separado, porque un consultorio
// puede ofrecer una especialidad sin tener a sus profesionales cargados (y al revés).
const norm = (t) => (t || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const capaLabel = (k) => (CAPAS.find((c) => c[0] === k) || [])[1];
// Qué buscar: cada opción dice qué grupos de resultados muestra
const TIPOS = [
  ["todo", "Todo"], ["profesionales", "Profesionales"], ["clinicas", "Clínicas y centros"], ["hospitales", "Hospitales"],
  ["farmacias", "Farmacias"], ["servicios", "Servicios y negocios"], ["productos", "Productos"]
];
const tipoLugar = (e) => { const c = capaDe(e); return c === "hospital" ? "hospitales" : c === "comercio" ? "servicios" : "clinicas"; };
const conGuardia = (e) => e.guardia === true || /guardia|24\s*h/i.test(`${e.hours || ""} ${e.category || ""} ${(e.tags || []).join(" ")}`);

export default function Buscar() {
  const [data] = useAppData();
  const [q, setQ] = useState("");
  const [donde, setDonde] = useState("");
  const [cols, setCols, colsOk] = useColumnas("buscar", 2);
  const [abiertos, setAbiertos] = useState(false);
  const [tipo, setTipo] = useState("todo");
  const [turno, setTurno] = useState(false);
  const [stock, setStock] = useState(false);
  const [coords, setCoords] = useState(null);
  const [ubicando, setUbicando] = useState(false);
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setQ(sp.get("q") || ""); setDonde(sp.get("donde") || "");
    const t = sp.get("tipo"); if (TIPOS.some(([k]) => k === t)) setTipo(t);
  }, []);
  const cercaMio = () => {
    if (coords) { setCoords(null); return; }
    if (!navigator.geolocation) return;
    setUbicando(true);
    navigator.geolocation.getCurrentPosition((p) => { setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }); setUbicando(false); }, () => setUbicando(false), { enableHighAccuracy: true, timeout: 10000 });
  };
  // Distancia en km (o null) y orden: lo más cerca primero cuando usás "Cerca mío"
  const km = (x) => (coords && Number(x?.lat) && Number(x?.lng) ? distanceKm(coords.lat, coords.lng, Number(x.lat), Number(x.lng)) : null);
  const ordenar = (arr, f = km) => (coords ? [...arr].sort((a, b) => (f(a) ?? 1e9) - (f(b) ?? 1e9)) : arr);
  const ver = (g) => tipo === "todo" || tipo === g;

  const words = norm(q).split(/\s+/).filter((w) => w.length > 2);
  const hit = (txt) => !words.length || words.some((w) => norm(txt).includes(w));
  const enZona = (z) => !donde || norm(z).includes(norm(donde));
  const texto = (e) => `${e.name} ${e.category} ${(e.expertoEn || []).join(" ")} ${(e.tags || e.especialidades || []).join(" ")} ${(e.insurances || []).join(" ")} ${e.zone}`;
  const abiertoOk = (x) => !abiertos || estadoAhora(x)?.abierto;
  const ents = (data.entities || []).filter((e) => hit(texto(e)) && enZona(`${e.zone} ${e.address}`) && abiertoOk(e));
  const especialistas = ver("profesionales") && !turno ? ordenar(ents.filter((e) => e.type === "profesional")) : [];
  const lugares = ordenar(ents.filter((e) => e.type !== "profesional" && ver(tipoLugar(e)) && (!turno || conGuardia(e))));
  const comercios = Object.fromEntries((data.entities || []).filter((e) => e.type === "comerciante").map((e) => [e.id, e]));
  const farmacias = ordenar((data.pharmacies || []).filter((p) => hit(`farmacia turno ${p.name} ${p.area} ${p.address}`) && enZona(`${p.area} ${p.address}`) && abiertoOk(p) && (!turno || esDeTurno(p))));
  const verFarmacias = farmacias.length > 0 && (tipo === "farmacias" || (tipo === "todo" && (turno || words.some((w) => "farmacia turno".includes(w)))));
  const productos = ordenar((data.products || []).filter((p) => (tipo === "productos" || (tipo === "todo" && (words.length || stock))) && !turno && hit(`${p.name} ${p.category}`) && (!stock || Number(p.stock) > 0)), (p) => km(comercios[p.comercioId]));
  const Km = ({ x }) => { const d = km(x); return d == null ? null : <div className="text-xs font-bold text-celeste-600 dark:text-celeste mt-1">📍 a {d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`}</div>; };

  const Estado = ({ x }) => { const e = estadoAhora(x); return e ? <div className={`text-xs font-bold mt-1 ${e.abierto ? "text-menta-700 dark:text-menta" : "text-slate-400"}`}>● {e.texto}</div> : null; };
  const Tarjeta = ({ href, titulo, sub, extra, demo }) => (
    <Link href={href} className="relative block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 pb-12 hover:border-celeste-600">
      <b>{titulo}</b>{demo && <span className="ml-2 text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">De prueba</span>}<div className="text-sm text-slate-500">{sub}</div>{extra}
      <span className="absolute bottom-3 right-3"><Compartir titulo={titulo} url={href} /></span>
    </Link>
  );
  const Grupo = ({ titulo, vacio, children, n }) => (
    <section className="grid gap-3">
      <div className="flex items-center justify-between gap-3 flex-wrap"><h2 className="text-xl font-extrabold">{titulo} <span className="text-slate-400 font-medium">({n})</span></h2>{n > 1 && <Columnas value={cols} onChange={setCols} opciones={[1, 2, 3, 4]} />}</div>
      {n ? <div className={`${gridCols(cols, "grid-cols-1 sm:grid-cols-2", colsOk)} gap-3`}>{children}</div> : <p className="text-sm text-slate-500">{vacio}</p>}
    </section>
  );

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-4 py-6 grid gap-7">
        <form onSubmit={(e) => { e.preventDefault(); window.history.replaceState(null, "", `/buscar?q=${encodeURIComponent(q)}${donde ? "&donde=" + encodeURIComponent(donde) : ""}`); }} className="flex flex-wrap gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Especialidad, obra social o nombre" className="flex-[1_1_260px] h-12 px-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
          <input value={donde} onChange={(e) => setDonde(e.target.value)} placeholder="¿Dónde?" className="flex-[0_1_180px] h-12 px-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
          <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("drsal:open", { detail: { query: q } }))} className="h-12 px-4 rounded-2xl border border-menta-700 text-menta-700 dark:text-menta font-bold flex items-center gap-2"><Mic className="w-4 h-4" /> Buscalo por mí</button>
          <Link href={`/mapa/${q ? "?q=" + encodeURIComponent(q) : ""}`} className="h-12 px-4 rounded-2xl bg-celeste text-noche font-bold flex items-center gap-2"><MapPin className="w-4 h-4" /> {q ? "Ver en el mapa" : "Mapa"}</Link>
        </form>
        <div className="flex flex-col gap-2 -mt-3">
          <div className="flex gap-1.5 overflow-x-auto -mx-1 px-1 pb-1" role="tablist" aria-label="Qué buscás">
            {TIPOS.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tipo === k} onClick={() => setTipo(k)}
                className={`shrink-0 h-9 px-3.5 rounded-full text-sm font-bold ${tipo === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"}`}>{l}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button onClick={cercaMio} className={`h-9 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 ${coords ? "bg-menta text-noche" : "border border-menta-700 text-menta-700 dark:text-menta"}`}>
              <Navigation className={`w-4 h-4 ${ubicando ? "animate-spin" : ""}`} /> {ubicando ? "Ubicando..." : coords ? "Más cerca primero ✕" : "Cerca mío"}
            </button>
            {[["Abierto ahora", abiertos, setAbiertos], ["De turno / guardia", turno, setTurno], ["Con stock", stock, setStock]].map(([l, on, set]) => (
              <button key={l} onClick={() => set(!on)} aria-pressed={on}
                className={`h-9 px-3.5 rounded-full text-sm font-bold ${on ? "bg-celeste text-noche" : "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"}`}>{on ? "✓ " : ""}{l}</button>
            ))}
          </div>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight -mb-3">{q ? <>Resultados para <span className="font-serif italic font-medium text-menta-700 dark:text-menta">{q}</span></> : "Toda la guía"}{donde && ` en ${donde}`}</h1>

        {ver("profesionales") && !turno && <Grupo titulo="Especialistas" n={especialistas.length} vacio="No hay especialistas cargados con eso todavía. Mirá los lugares de abajo.">
          {especialistas.map((e) => (
            <div key={e.id} className="relative">
              <Tarjeta demo={e.demo} href={`/ficha/e${e.id}`} titulo={e.name} sub={`${e.category} · ${e.zone}`} extra={<>{e.nextSlot && <div className="text-xs text-menta-700 font-bold mt-1">Próximo turno: {e.nextSlot}</div>}<Estado x={e} /><Km x={e} /></>} />
              <div className="absolute top-3 right-3"><Avisarme objetoTipo="profesional" objetoId={`e${e.id}`} nombre={e.name} link={`/ficha/e${e.id}`} className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center gap-1" /></div>
            </div>
          ))}
        </Grupo>}
        {(["clinicas", "hospitales", "servicios"].some(ver)) && <Grupo titulo={{ hospitales: "Hospitales", servicios: "Servicios y negocios", clinicas: "Clínicas, consultorios y centros" }[tipo] || "Lugares: clínicas, hospitales, centros y negocios"} n={lugares.length} vacio={turno ? "No encontramos lugares con guardia con eso." : "No encontramos lugares con eso."}>
          {lugares.map((e) => <Tarjeta key={e.id} demo={e.demo} href={`/ficha/e${e.id}`} titulo={e.name} sub={[capaLabel(capaDe(e)), e.category, e.zone].filter(Boolean).join(" · ")} extra={<><Estado x={e} /><Km x={e} /></>} />)}
        </Grupo>}
        {tipo === "farmacias" && !verFarmacias && <p className="text-sm text-slate-500">No encontramos farmacias con esos filtros.</p>}
        {verFarmacias && (
          <Grupo titulo="Farmacias" n={farmacias.length}>
            {farmacias.map((p) => <Tarjeta key={p.id} demo={p.demo} href={`/ficha/f${p.id}`} titulo={p.name} sub={`${p.hours} · ${p.area}`} extra={<><Estado x={p} />{esDeTurno(p) && <div className="text-xs font-extrabold text-menta-700 dark:text-menta mt-1">De turno</div>}<Km x={p} /></>} />)}
          </Grupo>
        )}
        {tipo === "productos" && !productos.length && <p className="text-sm text-slate-500">No encontramos productos con esos filtros.</p>}
        {productos.length > 0 && (
          <Grupo titulo="Productos" n={productos.length}>
            {productos.map((p) => (
              <div key={p.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex justify-between items-center gap-3">
                <div><b>{p.name}</b><div className="text-sm text-slate-500">{p.category} · ${Number(p.price).toLocaleString("es-AR")}</div>
                  <div className={`text-xs font-bold mt-1 ${Number(p.stock) > 0 ? "text-menta-700 dark:text-menta" : "text-red-600"}`}>{Number(p.stock) > 0 ? `${p.stock} disponibles` : "Sin stock"}{comercios[p.comercioId] ? ` · ${comercios[p.comercioId].name}` : ""}</div>
                  <Km x={comercios[p.comercioId]} /></div>
                <div className="flex gap-1.5 shrink-0"><Compartir titulo={p.name} url={`/mercado?q=${encodeURIComponent(p.name)}`} className="h-9 w-9 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center" /><Avisarme objetoTipo="producto" objetoId={`p${p.id}`} nombre={p.name} link="/buscar" precio={p.price} className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center gap-1" /></div>
              </div>
            ))}
          </Grupo>
        )}
      </main>
      <HealthSearchBot data={data} lang="es" />
    </div>
  );
}
