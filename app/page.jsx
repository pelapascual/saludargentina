"use client";

import useAppData from "../lib/useAppData";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Mic, MapPin, Phone, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import InteractiveMapSection from "../components/InteractiveMapSection";
import SiteHeader from "../components/SiteHeader";
import PedirNombre from "../components/PedirNombre";
import Deslizar from "../components/Deslizar";
import Compartir from "../components/Compartir";
import Columnas, { useColumnas, gridCols } from "../components/Columnas";
import { pastel } from "../lib/pastel";
import Banner from "../components/Banner";
import HealthSearchBot from "../components/HealthSearchBot";
import { loadAppData } from "../lib/store";
import { DEFAULT_SALUD_DATA } from "../data/seedData";
import { useT } from "../lib/i18n";

const TABS = ["Profesionales", "Clínicas y guardias", "Farmacias de turno", "Vacunatorios", "Market"];
const ZONES_MZA = ["Ciudad", "Godoy Cruz", "Guaymallén", "Las Heras", "Maipú", "Chacras", "Luján"];
const CHIPS = ["Todo", "Turno hoy", "Teleconsulta", "Acepta OSEP", "Acepta PAMI", "Abierto ahora"];
import { OBRAS_SOCIALES as OBRAS } from "../lib/obrasSociales";
const SPECIALTIES = ["Clínica médica", "Pediatría", "Odontología", "Psicología", "Ginecología", "Traumatología", "Kinesiología", "Nutrición", "Cardiología", "Dermatología", "Oftalmología", "Fonoaudiología"];
const TINTS = ["bg-celeste-50", "bg-menta-50", "bg-red-50", "bg-amber-50", "bg-indigo-50", "bg-slate-100"];

function greeting() {
  const h = new Date().getHours();
  return h < 13 ? "Buen día" : h < 20 ? "Buenas tardes" : "Buenas noches";
}

// Accesos directos de «¿Qué buscás?» arriba del buscador
const QUE_BUSCAS = [
  ["Profesional", "🩺", "/buscar/?tipo=profesionales"],
  ["Farmacia", "💊", "/buscar/?tipo=farmacias"],
  ["Inyectable", "💉", "/buscar/?q=inyectable"],
  ["Farmacia de turno", "🌙", "/buscar/?tipo=farmacias&turno=1"],
  ["Hospital", "🏥", "/buscar/?tipo=hospitales"],
  ["Clínica o centro", "🏨", "/buscar/?tipo=lugares"],
  ["Negocio", "🏪", "/buscar/?tipo=servicios"],
  ["Producto", "🛒", "/mercado/"],
  ["Ver en el mapa", "📍", "/mapa/"]
];

export default function HomePage() {
  const [data] = useAppData();
  const [tab, setTab] = useState(0);
  const [chip, setChip] = useState(0);
  const [q, setQ] = useState("");
  const [donde, setDonde] = useState("");
  const [hello, setHello] = useState("Hola");
  const [nombre, setNombre] = useState("");
  const [todasOS, setTodasOS] = useState(false);
  const [coords, setCoords] = useState(null);
  const [colServ, setColServ, colServOk] = useColumnas("inicio_servicios", 4);
  const [colProd, setColProd, colProdOk] = useColumnas("inicio_productos", 4);
  const [colEsp, setColEsp, colEspOk] = useColumnas("inicio_especialidades", 6);
  const [colZona, setColZona, colZonaOk] = useColumnas("inicio_zonas", 4);
  const router = useRouter();
  const { t, locale } = useT();
  // Zonas: en Mendoza las de siempre; en otras provincias, las que más lugares tienen
  const prov = data.provincia || "Mendoza";
  const ZONES = prov === "Mendoza" ? ZONES_MZA : Object.entries((data.entities || []).reduce((a, e) => { if (e.zone) a[e.zone] = (a[e.zone] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([z]) => z);

  useEffect(() => { setHello(greeting()); }, []);

  const buscar = (q, donde = "") => (window.location.href = `/buscar?q=${encodeURIComponent(q)}${donde ? "&donde=" + encodeURIComponent(donde) : ""}`);
  const ask = (opts) => window.dispatchEvent(new CustomEvent("drsal:open", { detail: opts }));
  const featured = (data.entities || []).slice(0, 4);
  const comercioName = Object.fromEntries((data.entities || []).filter((e) => e.type === "comerciante").map((e) => [e.id, e.name]));
  const productos = [...(data.products || [])].sort((a, b) => (!!b.destacado - !!a.destacado) || ((Number(b.stock) > 0 || b.tipo === "servicio") - (Number(a.stock) > 0 || a.tipo === "servicio"))).slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F9] dark:bg-slate-950">
      <SiteHeader />

      <section className="bg-noche text-white">
        <nav className="hidden sm:flex max-w-7xl mx-auto px-5 sm:px-8 pb-3 gap-5 flex-wrap text-sm font-semibold text-slate-400" aria-label="Zonas">
          {ZONES.map((z) => (
            <Link key={z} href={`/mapa?zona=${encodeURIComponent(z)}`} className="text-slate-400 hover:text-white">{z}</Link>
          ))}
        </nav>
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-4 sm:pt-8 pb-5 sm:pb-8 flex flex-col gap-3 sm:gap-7">
          <p className="text-celeste font-semibold text-sm sm:text-base">{t(hello)}{nombre && `, ${nombre}`} 👋</p>
          <h1 className="text-[28px] sm:text-6xl font-extrabold tracking-tight leading-[1.03] max-w-4xl">
            {t("Toda la salud cerca tuyo,")} <em className="font-serif font-medium text-menta">{t("en un solo mapa.")}</em>
          </h1>
          <div className="flex flex-col gap-2 max-w-5xl">
            <p className="text-white font-extrabold text-lg sm:text-2xl">{t("¿Qué buscás?")}</p>
            <Deslizar className="flex gap-2 -mx-1 px-1 pb-1">
              {QUE_BUSCAS.map(([label, emoji, href]) => (
                <Link key={label} href={href} className="shrink-0 w-[104px] sm:w-[124px] h-[88px] rounded-2xl bg-noche-2 border border-noche-3 hover:border-menta flex flex-col items-center justify-center gap-1.5 text-center text-white text-[13px] sm:text-sm font-bold leading-tight px-2">
                  <span className="text-2xl" aria-hidden="true">{emoji}</span>{t(label)}
                </Link>
              ))}
            </Deslizar>
          </div>
          <div className="bg-noche-2 border border-noche-3 rounded-2xl sm:rounded-3xl p-3 sm:p-5 flex flex-col gap-3 sm:gap-4 max-w-5xl">
            <Deslizar className="flex gap-1 -mx-1 px-1 sm:flex-wrap" role="tablist">
              {TABS.map((tb, i) => (
                <button key={tb} role="tab" aria-selected={tab === i} onClick={() => (tb === "Market" ? router.push("/mercado/") : setTab(i))}
                  className={`shrink-0 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-sm sm:text-[15px] font-bold transition ${tab === i ? "bg-menta text-[#0B1A30]" : "text-slate-300 hover:text-white"}`}>
                  {t(tb)}
                </button>
              ))}
            </Deslizar>
            <form className="flex gap-2 sm:gap-2.5 flex-wrap" onSubmit={(e) => { e.preventDefault(); buscar(q.trim() || TABS[tab], donde); }}>
              <label className="flex-[1_1_100%] sm:flex-[1_1_320px] h-12 sm:h-14 bg-white rounded-2xl flex items-center px-4">
                <span className="sr-only">{t("Especialidad u obra social")}</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Especialidad, obra social o nombre")}
                  className="w-full bg-transparent outline-none text-slate-900 text-base sm:text-lg" />
              </label>
              <label className="flex-[1_1_0] sm:flex-[0_1_200px] h-12 sm:h-14 bg-white rounded-2xl flex items-center px-3">
                <span className="sr-only">{t("¿Dónde?")}</span>
                <select value={donde} onChange={(e) => setDonde(e.target.value)} className="w-full bg-transparent outline-none text-slate-900 text-base">
                  <option value="">{t("¿Dónde? Todas")}</option>
                  {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </label>
              <button type="submit" className="h-12 sm:h-14 px-6 rounded-2xl bg-menta text-[#0B1A30] font-extrabold">{t("Buscar")}</button>
              <button type="button" onClick={() => ask({ voice: true })} title={t("Dr. Sal busca por vos, escribiendo o por audio")} className="hidden sm:flex h-14 px-5 rounded-2xl border border-menta text-menta font-bold items-center gap-2">
                <Mic className="w-5 h-5" /> {t("Buscalo por mí")}
              </button>
              <Link href="/mapa" className="hidden sm:flex h-14 px-5 rounded-2xl bg-celeste text-[#0B1A30] font-bold items-center gap-2">
                <MapPin className="w-5 h-5" /> {t("Ver en el mapa")}
              </Link>
            </form>
            <p className="hidden sm:block text-sm text-slate-400"><span className="text-celeste font-bold">{t("Probá:")}</span> {t("“farmacia de turno abierta ahora” · “dentista de urgencia en Godoy Cruz” · “vacuna antigripal sin turno”")}</p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 pt-4"><Banner espacio="home-top" /></div>

      {/* Mapa en vivo como vista principal, debajo del buscador */}
      <InteractiveMapSection
        entities={data.entities}
        pharmacies={data.pharmacies}
        selectedZone="todas"
        onSelectEntity={(e) => router.push(`/ficha/${(data.pharmacies || []).includes(e) ? "f" : "e"}${e.id}`)}
        onBookEntity={(e) => router.push(`/ficha/${(data.pharmacies || []).includes(e) ? "f" : "e"}${e.id}`)}
        userCoords={coords}
        onRequestGeolocation={() => navigator.geolocation && navigator.geolocation.getCurrentPosition((p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }))}
        locating={false}
        previa={5}
      />

      <main className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-12 flex flex-col gap-14 text-noche dark:text-slate-100">
        <section className="grid grid-cols-3 gap-3 sm:gap-5">
          {[[`${(data.entities || []).length + (data.pharmacies || []).length}`, t("lugares y profesionales")], [`${ZONES.length}`, t("zonas en {p}", { p: prov === "Todas" ? t("el país") : prov })], [t("Directo"), t("contacto sin intermediarios")]].map(([n, tx]) => (
            <div key={tx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
              <div className="text-2xl sm:text-3xl font-extrabold">{n}</div><div className="text-sm text-slate-500 dark:text-slate-400">{tx}</div>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-4">
          <SectionTitle t={t} k="Servicios|destacados" href="/profesionales" link={t("Ver todos")} cols={<Columnas value={colServ} onChange={setColServ} opciones={[1, 2, 3, 4]} />} />
          <div className="flex gap-2 flex-wrap">
            {CHIPS.map((c, i) => (
              <button key={c} onClick={() => setChip(i)} className={`h-9 px-4 rounded-full text-sm font-semibold ${chip === i ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"}`}>{t(c)}</button>
            ))}
          </div>
          <div className={`${gridCols(colServ, "grid-cols-1", colServOk)} gap-5`}>
            {featured.map((e, i) => (
              <Link href={`/ficha/e${e.id}`} key={e.id} className="text-noche dark:text-slate-100 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col">
                <div className={`h-32 ${TINTS[i % TINTS.length]} flex items-end p-3 gap-1.5`}>
                  {i === 0 && <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-noche text-white">{t("Destacado")}</span>}
                  {e.nextSlot && <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-menta text-[#0B1A30]">{e.nextSlot}</span>}
                  <span className="ml-auto"><Compartir titulo={e.name} url={`/ficha/e${e.id}`} /></span>
                </div>
                <div className="p-4 flex flex-col gap-1.5 flex-1">
                  <h3 className="font-extrabold text-base">{e.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{e.category} · {e.zone}</p>
                  <p className="text-sm">{(e.insurances || []).join(" · ")}</p>
                  <div className="flex justify-between items-center mt-auto pt-2">
                    <span className="font-extrabold text-amber-700 dark:text-amber-400">★ {e.rating}</span>
                    <span className="text-xs font-bold text-menta-700 dark:text-menta">✓ {e.matricula}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <SectionTitle t={t} k="Productos|destacados" href="/mercado" link={t("Ver todos")} cols={<Columnas value={colProd} onChange={setColProd} />} />
          {productos.length ? (
            <div className={`${gridCols(colProd, "grid-cols-2", colProdOk)} gap-3 sm:gap-5`}>
              {productos.map((p) => (
                <Link href={`/mercado/producto?id=${p.id}`} key={p.id} className="text-noche dark:text-slate-100 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col hover:border-celeste-600">
                  <div className="relative h-24 sm:h-28 bg-celeste-50 dark:bg-slate-800 flex items-center justify-center text-celeste-600 dark:text-celeste"><ShoppingBag className="w-8 h-8" />{p.demo && <span className="absolute top-0 left-0 bg-amber-400 text-noche text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-br-xl">Demo</span>}<span className="absolute top-2 right-2"><Compartir titulo={p.name} url={`/mercado/producto?id=${p.id}`} /></span></div>
                  <div className="p-3 sm:p-4 flex flex-col gap-1 flex-1">
                    <p className="text-xs font-bold text-celeste-600 dark:text-celeste">{p.category}</p>
                    <h3 className="font-extrabold text-sm sm:text-base leading-snug">{p.name}</h3>
                    {comercioName[p.comercioId] && <p className="text-xs text-slate-500 dark:text-slate-400">{comercioName[p.comercioId]}</p>}
                    <div className="flex justify-between items-center mt-auto pt-2">
                      <span className="font-extrabold">${Number(p.price || 0).toLocaleString(locale)}</span>
                      <span className={`text-[11px] font-bold ${p.tipo === "servicio" || Number(p.stock) > 0 ? "text-menta-700 dark:text-menta" : "text-slate-400"}`}>{p.tipo === "servicio" ? t("Servicio") : Number(p.stock) > 0 ? t("En stock") : t("Sin stock")}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <Link href="/mercado" className="bg-celeste-50 dark:bg-slate-900 border border-celeste/40 rounded-2xl p-5 font-bold text-noche dark:text-slate-100 flex items-center gap-3"><ShoppingBag className="w-5 h-5 text-celeste-600" /> {t("Entrá al Market: farmacias, ópticas y ortopedias con precios y stock →")}</Link>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <SectionTitle t={t} k="Buscá por|obra social" href="/profesionales" link={t("Ver todas")} />
          <div className="flex gap-2 flex-wrap">
            {(todasOS ? OBRAS : OBRAS.slice(0, 9)).map((o) => (
              <button key={o} onClick={() => buscar(o)} className="h-10 px-4 rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-bold hover:border-celeste-600">{o}</button>
            ))}
            <button onClick={() => setTodasOS(!todasOS)} className="h-10 px-4 rounded-full bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold">{todasOS ? t("Ver menos") : t("Ver todas ({n})", { n: OBRAS.length })}</button>
          </div>
        </section>

        <section className="grid gap-5">
          <div className="bg-noche text-white rounded-3xl p-6 flex flex-col">
            <p className="text-xs font-extrabold text-menta tracking-wider">{t("HOY")}</p>
            <h2 className="text-2xl font-extrabold mt-1 mb-2">{t("Farmacias de turno")}</h2>
            {(data.pharmacies || []).map((p) => (
              <div key={p.id} className="flex justify-between items-center gap-3 py-3 border-b border-noche-3">
                <Link href={`/ficha/f${p.id}`} className="text-white"><div className="font-bold">{p.name}</div><div className="text-sm text-slate-400">{p.address} · {p.hours}</div></Link>
                <div className="flex gap-2 shrink-0"><Compartir titulo={p.name} url={`/ficha/f${p.id}`} className="w-10 h-10 rounded-xl bg-noche-2 flex items-center justify-center text-celeste" />
                <a href={`tel:${(p.phone || "").replace(/\s/g, "")}`} aria-label={t("Llamar a {n}", { n: p.name })} className="w-10 h-10 rounded-xl bg-noche-2 flex items-center justify-center text-menta"><Phone className="w-4 h-4" /></a></div>
              </div>
            ))}
            <a href={`https://wa.me/?text=${encodeURIComponent("Farmacias de turno hoy en Salud Argentina: https://saludargentina.com.ar")}`} className="text-menta font-bold mt-4">{t("Compartir por WhatsApp →")}</a>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <SectionTitle t={t} k="Buscá por|especialidad" href="/buscar" link={t("Ver todas")} cols={<Columnas value={colEsp} onChange={setColEsp} opciones={[2, 3, 4, 6]} />} />
          <div className={`${gridCols(colEsp, "grid-cols-2", colEspOk)} gap-3`}>
            {SPECIALTIES.map((s, i) => (
              <button key={s} onClick={() => buscar(s)} className={`${pastel(i)} min-h-[76px] flex items-center text-left border rounded-2xl p-4 font-bold text-noche dark:text-slate-100 leading-snug hover:shadow-md hover:-translate-y-0.5 transition`}>{t(s)}</button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <SectionTitle t={t} k="Buscá por|zona" href="/mapa" link={t("Ver el mapa")} cols={<Columnas value={colZona} onChange={setColZona} />} />
          <div className={`${gridCols(colZona, "grid-cols-2", colZonaOk)} gap-3`}>
            {ZONES.map((z, i) => {
              const n = (data.entities || []).filter((e) => (e.zone || "").toLowerCase().includes(z.toLowerCase().split(" ")[0])).length;
              return (
                <Link key={z} href={`/mapa?zona=${encodeURIComponent(z)}`} className={`${pastel(i + 3)} min-h-[88px] flex flex-col justify-center gap-0.5 border rounded-2xl p-4 font-bold text-noche dark:text-slate-100 leading-snug hover:shadow-md hover:-translate-y-0.5 transition`}>
                  <span>{z}</span><span className="text-sm font-semibold text-slate-600 dark:text-slate-400">{n} {n === 1 ? t("lugar") : t("lugares")}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-5">
          <CTA bg="bg-menta-50" title={t("Sos profesional")} text={t("Publicá tu ficha gratis: CV, especialidades, agenda y turnos online.")} href="/panel/profesional" link={t("Publicá tu ficha gratis")} />
          <CTA bg="bg-celeste-50" title={t("Tenés una clínica o salita")} text={t("Servicios, guardia, obras sociales y tu equipo en el mapa.")} href="/panel/institucion" link={t("Ver mi panel")} />
          <CTA bg="bg-amber-50" title={t("Tenés un comercio")} text={t("Farmacia, óptica u ortopedia: planes de Básico a Tienda.")} href="/panel/comercio" link={t("Ver mi panel")} />
        </section>
      </main>

      <footer className="bg-noche text-slate-400 mt-auto">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex justify-between flex-wrap gap-4 text-sm">
          <span className="text-white font-extrabold">salud<span className="text-menta">argentina</span></span>
          <nav className="flex flex-wrap gap-x-4 gap-y-1">
            <a href="/guia/" className="hover:text-white">{t("Guía de salud")}</a>
            <a href="/guia/farmacias-de-turno/" className="hover:text-white">{t("Farmacias de turno")}</a>
            <a href="/guia/farmacias/" className="hover:text-white">{t("Farmacias")}</a>
            <a href="/profesionales/" className="hover:text-white">{t("Profesionales")}</a>
          </nav>
          <span>{t("La información no reemplaza la consulta médica · En emergencias llamá al")} <a href="tel:107" className="text-menta font-bold">107</a></span>
        </div>
      </footer>

      <PedirNombre onNombre={setNombre} />
      <HealthSearchBot data={data} lang="es" onSelectEntity={() => {}} onBookEntity={() => {}} />
    </div>
  );
}

function SectionTitle({ t, k, href, link, cols }) {
  const [a, b] = t(k).split("|");
  return (
    <div className="flex justify-between items-baseline gap-4 flex-wrap">
      <h2 className="text-3xl font-extrabold tracking-tight">{a} <em className="font-serif font-medium">{b}</em></h2>
      {cols && <div className="ml-auto">{cols}</div>}
      <Link href={href} className="font-bold text-celeste-600">{link} →</Link>
    </div>
  );
}

function CTA({ bg, title, text, href, link }) {
  return (
    <div className={`${bg} rounded-3xl p-7 flex flex-col gap-2 text-noche`}>
      <h3 className="text-xl font-extrabold">{title}</h3>
      <p className="text-[15px] text-slate-700">{text}</p>
      <Link href={href} className="font-extrabold text-noche mt-1">{link} →</Link>
    </div>
  );
}
