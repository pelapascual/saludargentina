"use client";

import { TILE_URL, TILE_ATTR } from "../lib/leaflet";
import Deslizar from "./Deslizar";
import Columnas, { useColumnas, gridCols } from "./Columnas";
import { esInfantil, esMaternidad } from "../lib/infantil";
import { enZona, zonaCanonica } from "../lib/zonas";
import { agruparPines, ZOOM_SIN_GRUPOS } from "../lib/agruparPines";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Navigation, Phone, Calendar, ExternalLink, Baby } from "lucide-react";

const ZONE_CENTERS = {
  todas: { lat: -32.93, lng: -68.84, zoom: 12, label: "Gran Mendoza" },
  "Chacras de Coria": { lat: -32.9815, lng: -68.8765, zoom: 15, label: "Chacras de Coria" },
  "Luján de Cuyo": { lat: -33.0345, lng: -68.8782, zoom: 14, label: "Luján de Cuyo" },
  "Mendoza Capital": { lat: -32.8908, lng: -68.8442, zoom: 14, label: "Mendoza Capital" },
  "Godoy Cruz": { lat: -32.9245, lng: -68.8542, zoom: 14, label: "Godoy Cruz" },
  Maipú: { lat: -32.9765, lng: -68.7862, zoom: 14, label: "Maipú" }
};

// Capas del mapa: cada lugar cae en una (se puede forzar con e.subtipo)
export const CAPAS = [
  ["profesional", "Profesionales", "#1C8FC7", "Dr"],
  ["clinica", "Clínicas", "#D93A2B", "C"],
  ["hospital", "Hospitales", "#B0172A", "H"],
  ["centro", "Centros médicos", "#E0663A", "+"],
  ["salita", "Salitas / CAPS", "#C2457A", "S"],
  ["vacunatorio", "Vacunatorios", "#6B4FC8", "V"],
  ["geriatrico", "Geriátricos", "#8A6D1F", "G"],
  ["farmacia", "Farmacias", "#0E7A55", "F"],
  ["farmacia_turno", "Farmacias de turno", "#0B5E43", "F"],
  ["comercio", "Negocios", "#A15C00", "$"]
];
export function capaDe(e) {
  if (e.subtipo) {
    if (CAPAS.some(([k]) => k === e.subtipo)) return e.subtipo;
    if (e.subtipo === "maternidad") return "clinica";
    return ["optica", "ortopedia", "insumos"].includes(e.subtipo) ? "comercio" : "centro";
  }
  if (e.type === "profesional") return "profesional";
  if (e.type === "comerciante") return "comercio";
  const t = `${e.name} ${e.category}`.toLowerCase();
  if (/hospital/.test(t)) return "hospital";
  if (/salita|caps|primeros auxilios/.test(t)) return "salita";
  if (/vacun/.test(t)) return "vacunatorio";
  if (/geri[aá]tric|hogar de ancianos|residencia (de|para) (adultos mayores|ancianos)|hogar de adultos mayores/.test(t)) return "geriatrico";
  if (/cl[ií]nica|sanatorio/.test(t)) return "clinica";
  return "centro";
}
const esDeTurno = (p) => p.deTurno ?? /turno/i.test(p.hours || "");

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

// Círculo con la cantidad de lugares que hay en esa parte del mapa
function grupoIcon(L, n) {
  const w = n < 10 ? 38 : n < 100 ? 46 : 54;
  return L.divIcon({
    className: "sa-grupo",
    html: `<div style="width:${w}px;height:${w}px;border-radius:9999px;background:#13213B;color:#fff;border:3px solid #fff;box-shadow:0 4px 12px rgba(19,33,59,.35);display:flex;align-items:center;justify-content:center;font:800 14px Inter,sans-serif">${n}</div>`,
    iconSize: [w, w],
    iconAnchor: [w / 2, w / 2]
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
  busqueda = "",
  onSelectEntity,
  onBookEntity,
  userCoords,
  onRequestGeolocation,
  locating,
  previa = 0, // en el inicio: cuántas tarjetas mostrar antes de "Ver más" (que lleva al mapa con todo)
  capaInicial = "todos"
}) {
  const [mapFilter, setMapFilter] = useState(capaInicial);
  useEffect(() => { if (capaInicial) setMapFilter(capaInicial); }, [capaInicial]);
  const [esp, setEsp] = useState(""); // especialidad, solo para profesionales
  const [radio, setRadio] = useState(5); // km alrededor tuyo cuando usás "Cerca mío"
  const [cercaTipo, setCercaTipo] = useState("farmacia_turno");
  const [activePinId, setActivePinId] = useState(null);
  const [cols, setCols, colsOk] = useColumnas("inicio_cerca", 3);
  const [mostrar, setMostrar] = useState(previa || 12); // tarjetas visibles en la lista; "Mostrar más" suma 12
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const [mapaListo, setMapaListo] = useState(false);

  const allPoints = useMemo(() => {
    const entPoints = (entities || []).map((e, idx) => ({
      id: e.id,
      kind: capaDe(e),
      turno: capaDe(e) === "farmacia" && esDeTurno(e),
      title: e.name,
      subtitle: `${e.category}${e.matricula ? " • " + e.matricula : ""}`,
      zone: e.zone,
      address: e.address,
      lat: Number(e.lat) || null,
      lng: Number(e.lng) || null,
      nextSlot: e.nextSlot,
      insurances: e.insurances || [],
      rating: e.rating || "4.9",
      phone: e.phone,
      raw: e
    }));

    const pharmPoints = (pharmacies || []).map((p, idx) => ({
      id: p.id,
      kind: "farmacia",
      tabla: "f",
      turno: esDeTurno(p),
      title: p.name,
      subtitle: p.hours || "Farmacia de Turno 24 hs",
      zone: p.zone || p.area,
      address: p.address,
      lat: Number(p.lat) || null,
      lng: Number(p.lng) || null,
      nextSlot: "Abierta 24 hs",
      insurances: [],
      rating: "4.9",
      phone: p.phone,
      raw: p
    }));

    // Los que no tienen coordenadas no llevan pin, pero siguen en la lista (al final)
    const todos = [...entPoints, ...pharmPoints];
    const conPin = (p) => p.lat && p.lng;
    return [...todos.filter(conPin), ...todos.filter((p) => !conPin(p))];
  }, [entities, pharmacies]);

  const filteredPoints = useMemo(() => {
    return allPoints
      .filter((pt) => {
        const matchCat =
          mapFilter === "todos" ||
          (mapFilter === "chicos" && pt.tabla !== "f" && esInfantil(pt.raw)) ||
          (mapFilter === "maternidad" && pt.tabla !== "f" && esMaternidad(pt.raw)) ||
          (mapFilter === "farmacia_turno" ? pt.kind === "farmacia" && pt.turno : pt.kind === mapFilter);
        const matchZone =
          enZona(pt.raw, selectedZone);
        const matchEsp = !esp || (pt.kind === "profesional" && (pt.raw.category || "") === esp);
        const sinTilde = (t) => (t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const matchQ = !busqueda || sinTilde(busqueda).split(/\s+/).filter(Boolean).every((w) => sinTilde(`${pt.title} ${pt.subtitle} ${pt.raw.category || ""} ${pt.raw.subtipo || ""} ${(pt.raw.tags || []).join(" ")}`).includes(w));
        return matchCat && matchZone && matchEsp && matchQ;
      })
      .map((pt) => ({
        ...pt,
        distance: userCoords && pt.lat && pt.lng ? distanceKm(userCoords.lat, userCoords.lng, pt.lat, pt.lng) : null
      }))
      .filter((pt) => !userCoords || !radio || (pt.distance != null && pt.distance <= radio))
      .sort((a, b) => {
        if (a.distance != null && b.distance != null) return a.distance - b.distance;
        return (a.distance == null) - (b.distance == null);
      });
  }, [allPoints, mapFilter, selectedZone, userCoords, esp, radio, busqueda]);

  useEffect(() => setMostrar(previa || 12), [mapFilter, esp, radio, selectedZone, busqueda, userCoords]);

  const conPin = useMemo(() => filteredPoints.filter((p) => p.lat && p.lng), [filteredPoints]);
  const sinPin = filteredPoints.length - conPin.length;
  const activePoint = useMemo(
    () => conPin.find((p) => p.id === activePinId) || conPin[0] || null,
    [conPin, activePinId]
  );

  useEffect(() => {
    if (typeof window === "undefined" || !mapContainerRef.current) return;
    let cancelled = false;

    const initLeaflet = () => {
      const L = window.L;
      if (!L || cancelled || mapInstanceRef.current) return;

      const center = ZONE_CENTERS[zonaCanonica(selectedZone)] || ZONE_CENTERS.todas;
      const map = L.map(mapContainerRef.current, {
        center: [center.lat, center.lng],
        zoom: center.zoom,
        scrollWheelZoom: false,
        zoomControl: false
      });
      L.control.zoom({ position: "bottomright" }).addTo(map);

      L.tileLayer(TILE_URL, {
        attribution: TILE_ATTR
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      setMapaListo(true);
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

  // Pines: se vuelven a dibujar al mover el mapa o cambiar el zoom, solo los que entran en la pantalla
  useEffect(() => {
    const L = typeof window !== "undefined" ? window.L : null;
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!L || !map || !layer) return;

    const capa = (pt) => CAPAS.find((c) => c[0] === (pt.kind === "farmacia" && pt.turno ? "farmacia_turno" : pt.kind)) || CAPAS[0];

    const dibujar = () => {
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

      agruparPines(map, conPin, activePoint).forEach(({ lat, lng, puntos }) => {
        if (puntos.length > 1) {
          L.marker([lat, lng], { icon: grupoIcon(L, puntos.length), title: `${puntos.length} lugares: tocá para acercarte` })
            .addTo(layer)
            .on("click", () => {
              const caja = L.latLngBounds(puntos.map((p) => [p.lat, p.lng]));
              // Siempre acerca al menos un paso; si están todos en el mismo edificio, va directo al máximo
              const zoom = Math.max(map.getZoom() + 1, map.getBoundsZoom(caja, false, L.point(40, 40)));
              map.setView(caja.getCenter(), Math.min(zoom, ZOOM_SIN_GRUPOS));
            });
          return;
        }
        const pt = puntos[0];
        const isSelected = activePoint === pt;
        const marker = L.marker([lat, lng], { icon: pinIcon(L, capa(pt)[2], capa(pt)[3], isSelected), zIndexOffset: isSelected ? 1000 : 0 }).addTo(layer);
        const nombre = document.createElement("span");
        nombre.textContent = pt.title;
        marker.bindTooltip(nombre, { direction: "top", offset: [0, -40] });
        marker.on("click", () => {
          setActivePinId(pt.id);
          map.panTo([lat, lng]);
        });
      });
    };

    dibujar();
    map.on("moveend", dibujar);
    return () => map.off("moveend", dibujar);
  }, [mapaListo, conPin, activePoint, userCoords]);

  // Encuadre: solo cuando cambia lo que se busca, no al elegir un pin
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const zona = zonaCanonica(selectedZone);
    const puntos = conPin.map((p) => [p.lat, p.lng]);
    if (userCoords) {
      map.setView([userCoords.lat, userCoords.lng], 14);
    } else if (zona !== "todas" && ZONE_CENTERS[zona]) {
      map.setView([ZONE_CENTERS[zona].lat, ZONE_CENTERS[zona].lng], ZONE_CENTERS[zona].zoom);
    } else if (zona !== "todas" && puntos.length) {
      map.fitBounds(puntos, { padding: [40, 40], maxZoom: 15 });
    }
    // Si con ese filtro no queda ninguno a la vista, se aleja hasta mostrarlos
    if (!userCoords && puntos.length && !puntos.some((p) => map.getBounds().contains(p))) map.fitBounds(puntos, { padding: [40, 40], maxZoom: 15 });
  }, [mapaListo, conPin, userCoords, selectedZone]);

  const counts = useMemo(() => {
    const c = {};
    allPoints.forEach((p) => { c[p.kind] = (c[p.kind] || 0) + 1; if (p.turno) c.farmacia_turno = (c.farmacia_turno || 0) + 1; if (p.tabla !== "f" && esInfantil(p.raw)) c.chicos = (c.chicos || 0) + 1; if (p.tabla !== "f" && esMaternidad(p.raw)) c.maternidad = (c.maternidad || 0) + 1; });
    return c;
  }, [allPoints]);
  const [cercaOpen, setCercaOpen] = useState(false);
  const especialidades = useMemo(() => [...new Set(allPoints.filter((p) => p.kind === "profesional").map((p) => p.raw.category).filter(Boolean))].sort(), [allPoints]);
  const chip = (on) => `shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[13px] sm:text-sm font-bold transition ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200"}`;

  // Botones por tipo de lugar: arriba del mapa y también abajo de «Cerca»
  const tipos = (
    <>
          <button onClick={() => { setMapFilter("todos"); setEsp(""); setRadio(0); }} className={chip(mapFilter === "todos")}>Todo ({allPoints.length})</button>
          {CAPAS.filter(([k]) => counts[k]).map(([k, label, color]) => (
            <button key={k} onClick={() => { setMapFilter(k); if (k !== "profesional") setEsp(""); }} className={chip(mapFilter === k)}>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} /> {label} ({counts[k]})
            </button>
          ))}
          {/* Sección Infantil: juntan pediatras, odontopediatras, vacunatorios y lugares que atienden chicos, y las maternidades */}
          {[["chicos", "Para chicos"], ["maternidad", "Maternidades"]].filter(([k]) => counts[k]).map(([k, label]) => (
            <button key={k} onClick={() => { setMapFilter(k); setEsp(""); }} className={chip(mapFilter === k)}>
              <Baby className="w-3.5 h-3.5" /> {label} ({counts[k]})
            </button>
          ))}
    </>
  );

  return (
    <section id="mapa" className="bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-4 flex items-center justify-between gap-2 sm:gap-3">
        <Deslizar fuera="flex-1" className="flex sm:flex-wrap items-center gap-1.5 sm:gap-2 -mx-1 px-1">
          {tipos}
        </Deslizar>

        {mapFilter === "profesional" && especialidades.length > 0 && (
          <select value={esp} onChange={(e) => setEsp(e.target.value)} aria-label="Especialidad" className="shrink-0 h-9 px-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[13px] sm:text-sm font-bold max-w-[150px]">
            <option value="">Todas las especialidades</option>
            {especialidades.map((x) => <option key={x}>{x}</option>)}
          </select>
        )}
        <div className="relative shrink-0">
          <button
            onClick={() => setCercaOpen(!cercaOpen)}
            className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-menta text-noche text-[13px] sm:text-sm whitespace-nowrap font-bold"
          >
            <Navigation className={`w-4 h-4 ${locating ? "animate-spin" : ""}`} />
            {locating ? "Ubicando..." : "Cerca mío"}
          </button>
          {cercaOpen && (
            <div className="absolute right-0 z-30 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-4 grid gap-3 text-sm">
              <b>¿Qué buscás cerca tuyo?</b>
              <select value={cercaTipo} onChange={(e) => setCercaTipo(e.target.value)} className="h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent">
                {CAPAS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
              {cercaTipo === "profesional" && (
                <select value={esp} onChange={(e) => setEsp(e.target.value)} className="h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent">
                  <option value="">Cualquier especialidad</option>
                  {especialidades.map((x) => <option key={x}>{x}</option>)}
                </select>
              )}
              <label className="grid gap-1">A no más de
                <select value={radio} onChange={(e) => setRadio(Number(e.target.value))} className="h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent">
                  {[1, 2, 5, 10, 20, 50].map((r) => <option key={r} value={r}>{r} km</option>)}
                  <option value={0}>Sin límite (ver todo)</option>
                </select>
              </label>
              <button onClick={() => { setMapFilter(cercaTipo); if (cercaTipo !== "profesional") setEsp(""); setRadio(radio || 5); setCercaOpen(false); onRequestGeolocation && onRequestGeolocation(); }}
                className="h-10 rounded-xl bg-menta text-noche font-extrabold">Buscar cerca mío</button>
            </div>
          )}
        </div>
      </div>

      {/* El mapa va de borde a borde; la tarjeta y el zoom quedan alineados con el contenido centrado (.mapa-ancho en globals.css) */}
      <div className="mapa-ancho sm:pt-6">
        <div className="relative overflow-hidden sm:border-y border-slate-200 dark:border-slate-700 shadow-sm bg-slate-100">
          <div ref={mapContainerRef} className="w-full h-[58vh] sm:h-[490px] z-10" />

          {activePoint && (
            <div className="mapa-tarjeta absolute bottom-3 left-3 right-3 sm:bottom-4 sm:right-auto sm:max-w-md z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-menta-700 dark:text-menta">
                    {activePoint.subtitle}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                    {activePoint.title}
                  </h3>
                </div>
                {activePoint.distance != null && (
                  <span className="shrink-0 text-xs font-extrabold px-2.5 py-1 rounded-full bg-celeste-50 text-celeste-600">
                    A {activePoint.distance.toFixed(1)} km
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-noche shrink-0" />
                <span>{activePoint.address}{activePoint.raw.ubicacionAprox && <span className="text-slate-400"> · ubicación aproximada</span>}</span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {activePoint.kind === "farmacia" ? (
                  <>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(activePoint.title + " " + activePoint.address + " Mendoza")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-menta-700 hover:bg-noche text-white text-xs font-bold transition"
                    >
                      Cómo llegar <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button onClick={() => onSelectEntity(activePoint.raw)} className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold">Ver ficha</button>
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
                      className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-menta transition"
                    >
                      Ver ficha
                    </button>
                    <button
                      onClick={() => onBookEntity(activePoint.raw)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-noche hover:bg-menta-700 text-white text-xs font-bold transition"
                    >
                      <Calendar className="w-3.5 h-3.5" /> Pedir turno
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 pt-3 sm:py-6">
        <div className="flex flex-col px-4 sm:px-0 pb-4">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2"><div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {selectedZone && selectedZone !== "todas" ? `En ${selectedZone}` : "Cerca"} ({filteredPoints.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tocá una tarjeta para ver la ficha del lugar{!previa && sinPin > 0 && `. ${sinPin.toLocaleString("es-AR")} todavía no ${sinPin === 1 ? "tiene" : "tienen"} el punto en el mapa: ${sinPin === 1 ? "está" : "están"} al final de la lista`}
            </p>
          </div><Columnas value={cols} onChange={setCols} opciones={[1, 2, 3, 4]} /></div>
          <Deslizar fuera="mb-3" className="flex items-center gap-1.5 sm:gap-2 -mx-1 px-1 pb-1">{tipos}</Deslizar>

          <div className={`${gridCols(cols, "grid-cols-1", colsOk)} gap-3 content-start`}>
            {filteredPoints.slice(0, mostrar).map((pt) => {
              const selected = activePoint && activePoint.id === pt.id;
              return (
                <a
                  key={`${pt.kind}-${pt.id}`}
                  href={`/ficha/${pt.tabla || "e"}${pt.id}/`}
                  onMouseEnter={() => setActivePinId(pt.id)}
                  className={`block cursor-pointer overflow-hidden rounded-2xl border transition ${
                    selected
                      ? "bg-menta-50 dark:bg-noche-2 border-menta shadow-xs"
                      : "bg-slate-50 dark:bg-noche-2 border-slate-200/80 dark:border-slate-700 hover:border-menta"
                  }`}
                >
                  {(() => { const capa = CAPAS.find(([k]) => k === pt.kind) || CAPAS[0]; const foto = (pt.raw.fotos || [])[0]; return foto
                    ? <img src={foto} alt="" loading="lazy" className="w-full h-28 object-cover" />
                    : <div className="w-full h-16 flex items-center px-4 gap-2" style={{ background: `linear-gradient(135deg, ${capa[2]}26, ${capa[2]}0d)` }}><span className="w-8 h-8 rounded-full text-white text-xs font-extrabold flex items-center justify-center" style={{ background: capa[2] }}>{capa[3]}</span><span className="text-xs font-bold" style={{ color: capa[2] }}>{capa[1]}</span></div>; })()}
                  <div className="p-4 pt-3">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">{pt.title}</h4>
                    {pt.distance != null && (
                      <span className="text-xs font-bold text-celeste-600 shrink-0">
                        {pt.distance.toFixed(1)} km
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-menta-700 dark:text-menta mt-0.5">{pt.subtitle}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{pt.address}{!(pt.lat && pt.lng) && <span className="text-slate-400"> · sin punto en el mapa</span>}</p>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-menta-700 dark:text-menta">{pt.nextSlot}</span>
                    {pt.kind === "farmacia" ? (
                      <span className="text-xs font-bold text-menta-700 dark:text-menta">Ver ficha →</span>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.preventDefault(); e.stopPropagation();
                          onBookEntity(pt.raw);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-noche hover:bg-menta-700 text-white text-xs font-bold transition"
                      >
                        Pedir turno
                      </button>
                    )}
                  </div>
                  </div>
                </a>
              );
            })}
            {previa > 0 && filteredPoints.length > mostrar && (
              <a href={mapFilter === "todos" ? "/mapa/" : `/mapa/?capa=${mapFilter}`} className="col-span-full h-11 rounded-2xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold flex items-center justify-center">
                Ver {mapFilter === "todos" ? "todo" : `todos: ${(CAPAS.find(([k]) => k === mapFilter) || [, { chicos: "para chicos", maternidad: "maternidades" }[mapFilter] || "lugares"])[1].toLowerCase()}`} ({filteredPoints.length}) →
              </a>
            )}
            {!previa && filteredPoints.length > mostrar && (
              <button onClick={() => setMostrar(mostrar + 12)} className="col-span-full h-11 rounded-2xl border border-slate-300 dark:border-slate-700 text-sm font-bold hover:border-menta">
                Mostrar más ({filteredPoints.length - mostrar} restantes)
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
