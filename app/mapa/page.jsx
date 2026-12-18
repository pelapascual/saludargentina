"use client";

import useAppData from "../../lib/useAppData";

import { useEffect, useState } from "react";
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
  useEffect(() => { const z = new URLSearchParams(window.location.search).get("zona"); if (z) setZona(z); }, []);

  
  const ficha = (ent) => router.push(`/ficha/${(data.pharmacies || []).includes(ent) ? "f" : "e"}${ent.id}`);

  const geolocate = () => {
    if (!navigator.geolocation) return;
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
        {zona !== "todas" && <button onClick={() => { setZona("todas"); window.history.replaceState(null, "", "/mapa"); }} className="mt-3 h-9 px-3 rounded-full bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold">Zona: {zona} ✕</button>}
      </div>
      <InteractiveMapSection
        entities={data.entities}
        pharmacies={data.pharmacies}
        selectedZone={zona}
        onSelectEntity={ficha}
        onBookEntity={ficha}
        userCoords={userCoords}
        onRequestGeolocation={geolocate}
        locating={locating}
      />
      <HealthSearchBot data={data} lang="es" />
    </div>
  );
}
