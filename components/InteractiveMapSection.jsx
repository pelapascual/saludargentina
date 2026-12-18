"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Navigation, Phone, Calendar, ExternalLink, Stethoscope, Pill, Building2, Store } from "lucide-react";

const ZONE_CENTERS = {
  todas: { lat: -32.9805, lng: -68.8755, zoom: 13, label: "Luján de Cuyo / Chacras de Coria" },
  "Chacras de Coria": { lat: -32.9815, lng: -68.8765, zoom: 15, label: "Chacras de Coria" },
  "Luján de Cuyo": { lat: -33.0345, lng: -68.8782, zoom: 14, label: "Luján de Cuyo" },
  "Mendoza Capital": { lat: -32.8908, lng: -68.8442, zoom: 14, label: "Mendoza Capital" },
  "Godoy Cruz": { lat: -32.9245, lng: -68.8542, zoom: 14, label: "Godoy Cruz" },
  Maipú: { lat: -32.9765, lng: -68.7862, zoom: 14, label: "Maipú" }
};

// Pin tipo gota, con color por rubro y letra adentro
export function pinIcon(L, color, glyph, selected) {
  const w = selected ? 44 : 36;
  const h = Math.round(w * 1.25);
  return L.divIcon({
    className: "sa-pin",
    html: `<div style="position:relative;width:${w}px;height:${h}px;filter:drop-shadow(0 6px 10px rgba(19,33,59,.35))">
      <svg width="${w}" height="${h}" viewBox="0 0 36 45"><path d="M18 44C18 44 34 28 34 17A16 16 0 1 0 2 17C2 28 18 44 18 44Z" fill="${color}" stroke="#fff" stroke-width="3"/></svg>
      <span style="position:absolute;top:0;left:0;width:${w}px;height:${Math.round(w * 0.95)}px;display:flex;align-items:center;justify-content:center;color:#fff;font:800 ${selected ? 14 : 12}px Inter,sans-serif">${glyph}</span>
    </div>`,
    iconSize: [w, h],
    iconAnchor: [w / 2, h]
  });
}

function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function InteractiveMapSection({
  entities,
  pharmacies,
  selectedZone,
  onSelectEntity,
  onBookEntity,
  userCoords,
  onRequestGeolocation,
  locating
}) {
  const [mapFilter, setMapFilter] = useState("todos");
  const [activePinId, setActivePinId] = useState(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  const allPoints = useMemo(() => {
    const entPoints = (entities || []).map((e, idx) => ({
      id: e.id,
      kind: e.type === "centro" ? "centro" : e.type === "comerciante" ? "comercio" : "profesional",
      title: e.name,
      subtitle: `${e.category}${e.matricula ? " • " + e.matricula : ""}`,
      zone: e.zone,
      address: e.address,
      lat: Number(e.lat) || -32.9815 + idx * 0.004,
      lng: Number(e.lng) || -68.8765 + idx * 0.004,
      nextSlot: e.nextSlot,
      insurances: e.insurances || [],
      rating: e.rating || "4.9",
      phone: e.phone,
      raw: e
    }));

    const pharmPoints = (pharmacies || []).map((p, idx) => ({
      id: p.id,
      kind: "farmacia",
      title: p.name,
      subtitle: p.hours || "Farmacia de Turno 24 hs",
      zone: p.zone || p.area,
      address: p.address,
      lat: Number(p.lat) || -32.9802 - idx * 0.005,
      lng: Number(p.lng) || -68.8758 - idx * 0.005,
      nextSlot: "Abierta 24 hs",
      insurances: [],
      rating: "4.9",
      phone: p.phone,
      raw: p
    }));

    return [...entPoints, ...pharmPoints];
  }, [entities, pharmacies]);

  const filteredPoints = useMemo(() => {
    return allPoints
      .filter((pt) => {
        const matchCat =
          mapFilter === "todos" ||
          (mapFilter === "consultorios" && pt.kind === "profesional") ||
          (mapFilter === "farmacias" && pt.kind === "farmacia") ||
          (mapFilter === "centros" && pt.kind === "centro") ||
          (mapFilter === "comercios" && pt.kind === "comercio");
        const matchZone =
          !selectedZone || selectedZone === "todas" || (pt.zone || "").toLowerCase().includes(selectedZone.toLowerCase());
        return matchCat && matchZone;
      })
      .map((pt) => ({
        ...pt,
        distance: userCoords ? distanceKm(userCoords.lat, userCoords.lng, pt.lat, pt.lng) : null
      }))
      .sort((a, b) => {
        if (a.distance != null && b.distance != null) return a.distance - b.distance;
        return 0;
      });
  }, [allPoints, mapFilter, selectedZone, userCoords]);

  const activePoint = useMemo(
    () => filteredPoints.find((p) => p.id === activePinId) || filteredPoints[0] || null,
    [filteredPoints, activePinId]
  );

  useEffect(() => {
    if (typeof window === "undefined" || !mapContainerRef.current) return;
    let cancelled = false;

    const initLeaflet = () => {
      const L = window.L;
      if (!L || cancelled || mapInstanceRef.current) return;

      const center = ZONE_CENTERS[selectedZone] || ZONE_CENTERS.todas;
      const map = L.map(mapContainerRef.current, {
        center: [center.lat, center.lng],
        zoom: center.zoom,
        scrollWheelZoom: false,
        zoomControl: false
      });
      L.control.zoom({ position: "bottomright" }).addTo(map);

      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        attribution: "&copy; OpenStreetMap &copy; CARTO"
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    };

    if (window.L) {
      initLeaflet();
    } else {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = initLeaflet;
      document.body.appendChild(script);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const L = typeof window !== "undefined" ? window.L : null;
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!L || !map || !layer) return;

    layer.clearLayers();

    if (userCoords) {
      const userIcon = L.divIcon({
        className: "custom-user-pin",
        html: `<div style="width:18px;height:18px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 0 0 6px rgba(37,99,235,0.25);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      });
      L.marker([userCoords.lat, userCoords.lng], { icon: userIcon })
        .addTo(layer)
        .bindTooltip("Tu ubicación actual", { direction: "top" });
    }

    const colorByKind = {
      profesional: "#1C8FC7",
      farmacia: "#0E7A55",
      centro: "#D93A2B",
      comercio: "#A15C00"
    };
    const glyphByKind = { profesional: "Dr", farmacia: "F", centro: "H", comercio: "$" };

    filteredPoints.forEach((pt) => {
      const isSelected = activePoint && activePoint.id === pt.id;
      const icon = pinIcon(L, colorByKind[pt.kind] || "#1C8FC7", glyphByKind[pt.kind] || "+", isSelected);
      const marker = L.marker([pt.lat, pt.lng], { icon, zIndexOffset: isSelected ? 1000 : 0 }).addTo(layer);
      marker.bindTooltip(pt.title, { direction: "top", offset: [0, -40] });
      marker.on("click", () => {
        setActivePinId(pt.id);
        map.panTo([pt.lat, pt.lng]);
      });
    });

    if (userCoords) {
      map.setView([userCoords.lat, userCoords.lng], 14);
    } else if (ZONE_CENTERS[selectedZone]) {
      const c = ZONE_CENTERS[selectedZone];
      map.setView([c.lat, c.lng], c.zoom);
    }
  }, [filteredPoints, activePoint, userCoords, selectedZone]);

  const counts = useMemo(() => {
    return {
      consultorios: allPoints.filter((p) => p.kind === "profesional").length,
      farmacias: allPoints.filter((p) => p.kind === "farmacia").length,
      centros: allPoints.filter((p) => p.kind === "centro").length,
      comercios: allPoints.filter((p) => p.kind === "comercio").length
    };
  }, [allPoints]);

  return (
    <section id="mapa" className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setMapFilter("todos")}
            className={`px-3.5 py-2 rounded-xl text-sm font-bold transition ${
              mapFilter === "todos"
                ? "bg-teal-600 text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
            }`}
          >
            Todo en el mapa ({allPoints.length})
          </button>
          <button
            onClick={() => setMapFilter("consultorios")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition ${
              mapFilter === "consultorios"
                ? "bg-teal-600 text-white"
                : "bg-teal-50/70 dark:bg-slate-800 text-teal-900 dark:text-teal-200 border border-teal-200/70 dark:border-slate-700"
            }`}
          >
            <Stethoscope className="w-4 h-4 text-teal-600" /> Consultorios ({counts.consultorios})
          </button>
          <button
            onClick={() => setMapFilter("farmacias")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition ${
              mapFilter === "farmacias"
                ? "bg-emerald-600 text-white"
                : "bg-emerald-50/70 dark:bg-slate-800 text-emerald-900 dark:text-emerald-200 border border-emerald-200/70 dark:border-slate-700"
            }`}
          >
            <Pill className="w-4 h-4 text-emerald-600" /> Farmacias de Turno ({counts.farmacias})
          </button>
          <button
            onClick={() => setMapFilter("centros")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition ${
              mapFilter === "centros"
                ? "bg-sky-600 text-white"
                : "bg-sky-50/70 dark:bg-slate-800 text-sky-900 dark:text-sky-200 border border-sky-200/70 dark:border-slate-700"
            }`}
          >
            <Building2 className="w-4 h-4 text-sky-600" /> Centros Médicos ({counts.centros})
          </button>
          <button
            onClick={() => setMapFilter("comercios")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition ${
              mapFilter === "comercios"
                ? "bg-amber-600 text-white"
                : "bg-amber-50/70 dark:bg-slate-800 text-amber-900 dark:text-amber-200 border border-amber-200/70 dark:border-slate-700"
            }`}
          >
            <Store className="w-4 h-4 text-amber-600" /> Comercios & Ortopedias ({counts.comercios})
          </button>
        </div>

        <button
          onClick={onRequestGeolocation}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition"
        >
          <Navigation className={`w-4 h-4 ${locating ? "animate-spin" : ""}`} />
          {locating ? "Ubicando..." : userCoords ? "Ubicación activa • Actualizar" : "Geolocalizarme / Cerca mío"}
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm min-h-[430px] bg-slate-100">
          <div ref={mapContainerRef} className="w-full h-[430px] sm:h-[490px] z-10" />

          {activePoint && (
            <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                    {activePoint.subtitle}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                    {activePoint.title}
                  </h3>
                </div>
                {activePoint.distance != null && (
                  <span className="shrink-0 text-xs font-extrabold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                    A {activePoint.distance.toFixed(1)} km
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
                <span>{activePoint.address}</span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {activePoint.kind === "farmacia" ? (
                  <>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(activePoint.title + " " + activePoint.address + " Mendoza")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                    >
                      Cómo llegar <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`tel:${(activePoint.phone || "").replace(/\s+/g, "")}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold"
                    >
                      <Phone className="w-3.5 h-3.5" /> {activePoint.phone}
                    </a>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => onSelectEntity(activePoint.raw)}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-teal-400 transition"
                    >
                      Ver ficha
                    </button>
                    <button
                      onClick={() => onBookEntity(activePoint.raw)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
                    >
                      <Calendar className="w-3.5 h-3.5" /> Reservar Turno WhatsApp
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 flex flex-col max-h-[490px]">
          <div className="mb-3">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Encontrados en tu zona ({filteredPoints.length} puntos)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tocá cualquier punto en el mapa o tarjeta para ver detalles y reservar
            </p>
          </div>

          <div className="space-y-3 overflow-y-auto pr-1 flex-1">
            {filteredPoints.map((pt) => {
              const selected = activePoint && activePoint.id === pt.id;
              return (
                <div
                  key={pt.id}
                  onClick={() => {
                    setActivePinId(pt.id);
                    if (mapInstanceRef.current) mapInstanceRef.current.panTo([pt.lat, pt.lng]);
                  }}
                  className={`cursor-pointer p-4 rounded-2xl border transition ${
                    selected
                      ? "bg-teal-50/70 dark:bg-teal-950/40 border-teal-500 shadow-xs"
                      : "bg-slate-50 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 hover:border-teal-400"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">{pt.title}</h4>
                    {pt.distance != null && (
                      <span className="text-xs font-bold text-blue-700 dark:text-blue-300 shrink-0">
                        {pt.distance.toFixed(1)} km
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-teal-700 dark:text-teal-300 mt-0.5">{pt.subtitle}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{pt.address}</p>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{pt.nextSlot}</span>
                    {pt.kind === "farmacia" ? (
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(pt.title + " " + pt.address + " Mendoza")}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-bold text-teal-700 dark:text-teal-300 hover:underline"
                      >
                        Cómo llegar →
                      </a>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onBookEntity(pt.raw);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
                      >
                        Turno WhatsApp
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
