"use client";

import useAppData from "../../lib/useAppData";

import { useEffect, useMemo, useState } from "react";
import { listaLocalidades, localidad } from "../../lib/zonas";
import { useRouter } from "next/navigation";
import SiteHeader from "../../components/SiteHeader";
import InteractiveMapSection from "../../components/InteractiveMapSection";
import HealthSearchBot from "../../components/HealthSearchBot";
import { loadAppData } from "../../lib/store";
import { DEFAULT_SALUD_DATA } from "../../data/seedData";

// Mapa nuevo: mismo encabezado que la portada; cada pin lleva a su ficha.
export default function MapaPage() {
  const router = useRouter();
  const [data] = useAppData();
  const [userCoords, setUserCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [zona, setZona] = useState("todas");
  const [capa, setCapa] = useState("todos");
  const [q, setQ] = useState("");
  useEffect(() => { const sp = new URLSearchParams(window.location.search); const z = sp.get("zona"); if (z) setZona(localidad(z) || "todas"); setQ(sp.get("q") || ""); if (sp.get("capa")) setCapa(sp.get("capa")); }, []);
  const localidades = useMemo(() => listaLocalidades([...(data.entities || []), ...(data.pharmacies || [])]), [data]);
  const quitar = (k) => { const sp = new URLSearchParams(window.location.search); sp.delete(k); const t = sp.toString(); window.history.replaceState(null, "", "/mapa/" + (t ? "?" + t : "")); };

  
  const ficha = (ent) => router.push(`/ficha/${(data.pharmacies || []).includes(ent) ? "f" : "e"}${ent.id}`);

  // «Cerca mío» y una localidad se pisan: manda lo último que se tocó
  const geolocate = () => {
    if (!navigator.geolocation) return;
    setZona("todas");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setUserCoords({ lat: p.coords.latitude, lng: p.coords.longitude }); setLocating(false); },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white">
      <SiteHeader />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-6">
        <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight">
          Toda la salud <span className="font-serif italic font-medium text-menta-700 dark:text-menta">en el mapa</span>
        </h1>
        <p className="hidden sm:block text-sm text-slate-500 dark:text-slate-300 mt-1">Profesionales, farmacias de turno, centros y comercios cerca tuyo.</p>
        <form onSubmit={(e) => e.preventDefault()} className="mt-3 flex flex-wrap items-center gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="¿Qué buscás? Ej: pediatra, cardiología, vacunatorio" className="flex-[1_1_240px] h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm" />
          {q && <button type="button" onClick={() => { setQ(""); quitar("q"); }} className="h-10 px-3 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold">Ver todo ✕</button>}
          <select value={zona} onChange={(e) => { setZona(e.target.value); setUserCoords(null); quitar("zona"); }} aria-label="Localidad" className="h-10 px-3 max-w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold">
            <option value="todas">Todas las localidades</option>
            {[...new Set([...localidades, ...(zona === "todas" ? [] : [zona])])].map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
        </form>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Escribí lo que buscás y tocá <b>Cerca mío</b> para verlo alrededor tuyo, o dejalo vacío para ver todo.</p>
      </div>
      <InteractiveMapSection
        entities={data.entities}
        pharmacies={data.pharmacies}
        selectedZone={zona}
        busqueda={q}
        onSelectEntity={ficha}
        userCoords={userCoords}
        onRequestGeolocation={geolocate}
        locating={locating}
        capaInicial={capa}
      />
      <HealthSearchBot data={data} lang="es" />
    </div>
  );
}
