"use client";

import useAppData from "../lib/useAppData";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Mic, MapPin, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import InteractiveMapSection from "../components/InteractiveMapSection";
import SiteHeader from "../components/SiteHeader";
import PedirNombre from "../components/PedirNombre";
import ProductosTienda, { CategoriasTienda, LoNuevo } from "../components/TiendaInicio";
import Banner from "../components/Banner";
import HealthSearchBot from "../components/HealthSearchBot";
import { abrirGuia } from "../lib/guia";
import { logueado } from "../lib/api";
import { useT } from "../lib/i18n";

// [lo que se lee, lo que se busca]: en la base, la ciudad de Mendoza figura como «Capital»
const ZONES_MZA = [["Ciudad", "Capital"], ...["Godoy Cruz", "Guaymallén", "Las Heras", "Maipú", "Chacras", "Luján"].map((z) => [z, z])];
import { OBRAS_SOCIALES as OBRAS } from "../lib/obrasSociales";
const SPECIALTIES = ["Clínica médica", "Pediatría", "Odontología", "Psicología", "Ginecología", "Traumatología", "Kinesiología", "Nutrición", "Cardiología", "Dermatología", "Oftalmología", "Fonoaudiología"];

function greeting() {
  const h = new Date().getHours();
  return h < 13 ? "Buen día" : h < 20 ? "Buenas tardes" : "Buenas noches";
}

// Accesos directos de «¿Qué buscás?» arriba del buscador
const QUE_BUSCAS = [
  ["Farmacia de turno", "🌙", "/buscar/?tipo=farmacias&turno=1"],
  ["Farmacia", "🏪", "/buscar/?tipo=farmacias"],
  ["Hospital", "🏥", "/buscar/?tipo=hospitales"],
  ["Profesional", "🩺", "/buscar/?tipo=profesionales"],
  ["Consultorio", "🏨", "/buscar/?tipo=lugares"],
  ["Vacunatorio", "🛡️", "/buscar/?tipo=lugares&q=vacunatorio"],
  ["Inyectable", "💉", "/buscar/?tipo=lugares&q=inyectable"],
  ["Para chicos y maternidad", "👶", "/buscar/?chicos=1"],
  ["Todos los negocios", "🏬", "/buscar/?tipo=servicios"],
  ["Todos los productos", "🛒", "/mercado/"]
];

export default function HomePage() {
  const [data] = useAppData();
  const [q, setQ] = useState("");
  const [donde, setDonde] = useState("");
  const [hello, setHello] = useState("Hola");
  const [nombre, setNombre] = useState("");
  const [conSesion, setConSesion] = useState(false);
  const [coords, setCoords] = useState(null);
  const router = useRouter();
  const { t } = useT();
  // Zonas: en Mendoza las de siempre; en otras provincias, las que más lugares tienen
  const prov = data.provincia || "Mendoza";
  const ZONES = prov === "Mendoza" ? ZONES_MZA : Object.entries((data.entities || []).reduce((a, e) => { if (e.zone) a[e.zone] = (a[e.zone] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([z]) => [z, z]);

  useEffect(() => { setHello(greeting()); setConSesion(logueado()); }, []);

  const buscar = (q, donde = "") => (window.location.href = `/buscar?q=${encodeURIComponent(q)}${donde ? "&donde=" + encodeURIComponent(donde) : ""}`);
  const ask = (opts) => window.dispatchEvent(new CustomEvent("drsal:open", { detail: opts }));
  // Los profesionales se suman en /sumate/. El resto: sin sesión, a crear la cuenta; con sesión, al panel
  const sumate = (rol) => (conSesion ? `/panel/${rol}/` : `/registro/?rol=${rol}`);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F9] dark:bg-slate-950">
      <SiteHeader />

      <section className="bg-noche text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-3 sm:pt-8 pb-5 sm:pb-10 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 gap-5 lg:gap-x-10 lg:gap-y-8 lg:items-center">
          <div className="min-w-0 flex flex-col gap-3 sm:gap-5">
            <p className="text-celeste font-semibold text-sm sm:text-base">{t(hello)}{nombre && `, ${nombre}`} 👋</p>
            <h1 className="text-[30px] sm:text-6xl font-extrabold tracking-tight leading-[1.03]">
              {t("Todo para tu salud,")} <em className="font-serif font-medium text-menta">{t("en un solo lugar.")}</em>
            </h1>
            <p className="hidden sm:block text-lg text-slate-300">{t("Productos para cuidarte, farmacias de turno, médicos y hospitales cerca tuyo.")}</p>
            <form className="flex gap-2 sm:flex-wrap" onSubmit={(e) => { e.preventDefault(); buscar(q.trim(), donde); }}>
              <label className="flex-1 min-w-0 sm:flex-[1_1_100%] h-14 bg-white rounded-2xl flex items-center px-4">
                <span className="sr-only">{t("¿Qué buscás?")}</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Producto, médico o farmacia")}
                  className="w-full bg-transparent outline-none text-slate-900 text-base sm:text-lg" />
              </label>
              {/* En el celular la zona se elige en los resultados */}
              <label className="hidden sm:flex flex-[1_1_160px] h-14 bg-white rounded-2xl items-center px-3">
                <span className="sr-only">{t("¿Dónde?")}</span>
                <MapPin className="w-4 h-4 mr-1.5 shrink-0 text-slate-500" aria-hidden="true" />
                <select value={donde} onChange={(e) => setDonde(e.target.value)} className="w-full min-w-0 bg-transparent outline-none text-slate-900 text-base">
                  <option value="">{t("¿Dónde? Todas")}</option>
                  {ZONES.map(([z, valor]) => <option key={z} value={valor}>{z}</option>)}
                </select>
              </label>
              <button type="submit" aria-label={t("Buscar")} className="shrink-0 h-14 w-14 sm:w-auto sm:px-7 rounded-2xl bg-menta text-[#0B1A30] font-extrabold flex items-center justify-center gap-2"><Search className="w-5 h-5" /><span className="hidden sm:inline">{t("Buscar")}</span></button>
              <button type="button" onClick={() => ask({ voice: true })} title={t("Dr. Sal busca por vos, escribiendo o por audio")} className="hidden sm:flex h-14 px-5 rounded-2xl border border-menta text-menta font-bold items-center gap-2">
                <Mic className="w-5 h-5" /> {t("Buscalo por mí")}
              </button>
            </form>
          </div>

          <CategoriasTienda data={data} />

          <nav aria-label={t("¿Qué buscás?")} className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3">
            {QUE_BUSCAS.map(([label, emoji, href]) => (
              <Link key={label} href={href} className="min-w-0 min-h-[52px] sm:min-h-[64px] px-3 sm:max-lg:px-1.5 py-2 rounded-2xl bg-noche-2 border border-noche-3 hover:border-menta flex sm:max-lg:flex-col sm:max-lg:justify-center sm:max-lg:text-center items-center gap-2 sm:max-lg:gap-1 text-white text-sm lg:text-base font-bold leading-tight lg:leading-tight">
                <span className="text-xl sm:text-2xl" aria-hidden="true">{emoji}</span><span className="min-w-0">{t(label)}</span>
              </Link>
            ))}
          </nav>
          {/* En la compu este acceso ya está en el encabezado */}
          {!conSesion && (
            <Link href="/sumate/" className="sm:hidden min-h-11 text-white text-sm font-bold flex items-center justify-center gap-2 flex-wrap">
              <span>{t("¿Sos profesional de la salud?")}</span><span className="text-menta font-extrabold whitespace-nowrap">{t("Sumate gratis")} →</span>
            </Link>
          )}
        </div>
      </section>

      <ProductosTienda data={data} />
      <LoNuevo data={data} />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 pt-4"><Banner espacio="home-top" /></div>

      {/* Mapa en vivo, debajo de los productos */}
      <InteractiveMapSection
        entities={data.entities}
        pharmacies={data.pharmacies}
        selectedZone="todas"
        onSelectEntity={(e) => router.push(`/ficha/${(data.pharmacies || []).includes(e) ? "f" : "e"}${e.id}`)}
        userCoords={coords}
        onRequestGeolocation={() => navigator.geolocation && navigator.geolocation.getCurrentPosition((p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }))}
        locating={false}
        previa={3}
      />

      <main className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-12 flex flex-col gap-10 sm:gap-14 text-noche dark:text-slate-100">
        <section className="flex flex-col gap-4">
          <SectionTitle t={t} k="Buscá por|especialidad u obra social" />
          <Opciones t={t} titulo={t("Especialidad")} items={SPECIALTIES} traducir onElegir={buscar} />
          <Opciones t={t} titulo={t("Obra social")} items={OBRAS} onElegir={buscar} />
        </section>

        <section className="grid md:grid-cols-3 gap-5">
          <CTA bg="bg-menta-50" title={t("Sos profesional")} text={t("Publicá tu ficha gratis: CV, especialidades, agenda y turnos online.")} href="/sumate/" link={t("Publicá tu ficha gratis")} />
          <CTA bg="bg-celeste-50" title={t("Tenés una clínica o salita")} text={t("Servicios, guardia, obras sociales y tu equipo en el mapa.")} href={sumate("institucion")} link={conSesion ? t("Ver mi panel") : t("Sumate gratis")} />
          <CTA bg="bg-amber-50" title={t("Tenés un comercio")} text={t("Farmacia, óptica u ortopedia: planes de Básico a Tienda.")} href={sumate("comercio")} link={conSesion ? t("Ver mi panel") : t("Sumate gratis")} />
        </section>
      </main>

      <footer className="bg-noche text-slate-400 mt-auto">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex justify-between flex-wrap gap-4 text-sm">
          <img src="/logo.svg" alt="Salud Argentina" className="h-10 w-auto" />
          <nav className="flex flex-wrap gap-x-4 gap-y-1">
            <button type="button" onClick={abrirGuia} className="hover:text-white">{t("Cómo funciona el sitio")}</button>
            <a href="/guia/" className="hover:text-white">{t("Guía de salud")}</a>
            <a href="/profesionales/" className="hover:text-white">{t("Profesionales")}</a>
          </nav>
          <span>{t("La información no reemplaza la consulta médica · En emergencias llamá al")} <a href="tel:107" className="text-menta font-bold">107</a></span>
        </div>
      </footer>

      <PedirNombre onNombre={setNombre} />
      <HealthSearchBot data={data} lang="es" onSelectEntity={() => {}} />
    </div>
  );
}

function SectionTitle({ t, k }) {
  const [a, b] = t(k).split("|");
  return <h2 className="text-3xl font-extrabold tracking-tight">{a} <em className="font-serif font-medium">{b}</em></h2>;
}

// Fila de opciones para buscar con un toque: muestra las primeras y el resto con «Ver todas»
function Opciones({ t, titulo, items, traducir, onElegir }) {
  const [todas, setTodas] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400">{titulo}</h3>
      <div className="flex gap-2 flex-wrap">
        {(todas ? items : items.slice(0, 6)).map((x) => (
          <button key={x} onClick={() => onElegir(x)} className="min-h-10 px-4 py-2 rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-bold hover:border-celeste-600">{traducir ? t(x) : x}</button>
        ))}
        <button onClick={() => setTodas(!todas)} aria-expanded={todas} className="min-h-10 px-4 py-2 rounded-full bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold">{todas ? t("Ver menos") : t("Ver todas ({n})", { n: items.length })}</button>
      </div>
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
