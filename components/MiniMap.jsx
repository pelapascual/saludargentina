"use client";

import { useEffect, useRef } from "react";
import { Navigation } from "lucide-react";
import { loadLeaflet, TILE_URL, TILE_ATTR } from "../lib/leaflet";
import { pinIcon } from "./InteractiveMapSection";

// Mapita de ubicación para la ficha de cada profesional, centro o negocio
export default function MiniMap({ lat, lng, color = "#1C8FC7", glyph = "+", label, address, height = 220 }) {
  const ref = useRef(null);

  useEffect(() => {
    let map;
    loadLeaflet().then((L) => {
      if (!L || !ref.current || ref.current._leaflet_id) return;
      map = L.map(ref.current, { center: [lat, lng], zoom: 16, scrollWheelZoom: false, dragging: false, zoomControl: false, attributionControl: true });
      L.tileLayer(TILE_URL, { attribution: TILE_ATTR }).addTo(map);
      L.marker([lat, lng], { icon: pinIcon(L, color, glyph, true) }).addTo(map);
    });
    return () => { if (map) map.remove(); };
  }, [lat, lng, color, glyph]);

  const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800" style={{ height }}>
      <div ref={ref} className="absolute inset-0 z-0" aria-label={`Mapa de ubicación de ${label || "este lugar"}`} role="img" />
      {address && (
        <div className="absolute left-3 top-3 z-[400] bg-white/95 text-noche text-sm font-semibold px-3 py-2 rounded-xl shadow max-w-[70%]">{address}</div>
      )}
      <a href={dirUrl} target="_blank" rel="noopener noreferrer"
        className="absolute right-3 bottom-3 z-[400] bg-noche text-white text-sm font-bold px-3.5 py-2.5 rounded-xl flex items-center gap-2 shadow">
        <Navigation className="w-4 h-4" /> Cómo llegar
      </a>
    </div>
  );
}
