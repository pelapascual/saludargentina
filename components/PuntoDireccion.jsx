"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { MapPin, Navigation } from "lucide-react";
import { api } from "../lib/api";
import { loadLeaflet, TILE_URL, TILE_ATTR } from "../lib/leaflet";
import { departamentoDe } from "../lib/lugares";
import { kmEntre } from "../lib/provincia";

// Mapa de un formulario: al terminar de escribir la dirección va al punto y propone la zona. También se marca tocando o arrastrando.
// Se busca al salir del campo o con Enter, no en cada letra: OpenStreetMap no permite autocompletar.
const btn2 = "min-h-11 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5 disabled:opacity-60";
const lugarDe = (o) => [`${o.calle} ${o.altura}`.trim(), o.localidad].filter(Boolean).join(", ");
const enCurso = new Set();

// Antes de guardar: espera las búsquedas que se estén haciendo. Devuelve true si alguna dejó algo para revisar.
export const esperarPuntos = async () => (await Promise.all([...enCurso])).some(Boolean);
// Para los campos de dirección y zona: <input {...campoDireccion(ref)} />
export const campoDireccion = (ref) => ({
  onFocus: () => ref.current?.entrar(), onBlur: () => ref.current?.salir(),
  onKeyDown: (e) => { if (e.key === "Enter") { e.preventDefault(); ref.current?.salir(); } },
});

const PuntoDireccion = forwardRef(function PuntoDireccion({ direccion, zona, provincia, lat, lng, aprox, onCambio }, ref) {
  const caja = useRef(null), mapa = useRef(null), marca = useRef(null);
  const [aviso, setAviso] = useState(null); // { tipo: buscando | exacta | calle | opciones | preguntar | nada | error, ... }
  const act = useRef({}); act.current = { direccion: (direccion || "").trim(), zona: (zona || "").trim(), provincia, lat, lng, aprox, onCambio };
  const auto = useRef(null); // el punto que puso la búsqueda: ese (o uno aproximado) se puede mover solo; uno marcado a mano, no
  const zonaAuto = useRef(null);
  const antes = useRef(""), turno = useRef(0);

  const clave = () => { const a = act.current; return `${a.direccion}|${a.zona === zonaAuto.current ? "" : a.zona}`; };
  const aMano = () => { const a = act.current, p = auto.current; return !!a.lat && !a.aprox && !(p && p[0] === a.lat && p[1] === a.lng); };
  const marcar = (a, b) => { turno.current++; auto.current = null; setAviso(null); act.current.onCambio({ lat: +a.toFixed(6), lng: +b.toFixed(6) }); };

  const poner = (o, tipo, numero) => {
    const a = act.current, z = departamentoDe(o.partes) || o.localidad;
    const proponer = z && (!a.zona || a.zona === zonaAuto.current);
    if (proponer) zonaAuto.current = z;
    auto.current = [o.lat, o.lng];
    flushSync(() => { a.onCambio({ lat: o.lat, lng: o.lng, ...(proponer ? { zone: z } : {}) }); setAviso({ tipo, o, numero }); });
    antes.current = clave();
  };

  // Devuelve true si la persona tiene que mirar algo antes de guardar
  const buscar = async () => {
    const a = act.current, n = ++turno.current;
    antes.current = clave();
    setAviso({ tipo: "buscando" });
    try {
      const r = await api("ubicar-direccion", { method: "POST", body: { direccion: a.direccion, zona: a.zona === zonaAuto.current ? "" : a.zona, provincia: a.provincia || "Mendoza" } });
      if (n !== turno.current) return false; // mientras tanto cambió la dirección o marcó el punto
      if (!r.opciones.length) {
        // El punto de la dirección anterior ya no vale
        if (act.current.lat && !aMano()) flushSync(() => act.current.onCambio({ lat: null, lng: null }));
        setAviso({ tipo: "nada" }); return false;
      }
      if (r.opciones.length > 1) { setAviso({ tipo: "opciones", r }); return true; }
      const o = r.opciones[0];
      if (aMano()) {
        const m = Math.round(kmEntre(act.current, o) * 1000);
        if (m < 60 || (r.tipo === "calle" && m < 300)) { setAviso({ tipo: "coincide" }); return false; }
        setAviso({ tipo: "preguntar", o, m, r }); return true;
      }
      poner(o, r.tipo, r.numero); return r.tipo === "calle";
    } catch (x) { if (n === turno.current) setAviso({ tipo: "error", texto: x.message }); return false; }
  };
  const lanzar = () => { const p = buscar(); enCurso.add(p); p.finally(() => enCurso.delete(p)); };

  useImperativeHandle(ref, () => ({
    entrar: () => { antes.current = clave(); },
    salir: () => {
      const a = act.current; if (clave() === antes.current) return;
      const soloZona = antes.current.split("|")[0] === a.direccion;
      if (a.direccion.length < 5 || (soloZona && aMano())) return;
      lanzar();
    },
  }));

  // Lleva el mapa y la marca al punto actual
  const dibujar = (mover) => {
    const L = window.L, m = mapa.current; if (!L || !m) return;
    const a = act.current;
    if (!a.lat || !a.lng) { marca.current?.remove(); marca.current = null; return; }
    const p = [a.lat, a.lng];
    if (marca.current) marca.current.setLatLng(p);
    else { marca.current = L.marker(p, { draggable: true, autoPan: true }).addTo(m); marca.current.on("dragend", (e) => { const q = e.target.getLatLng(); marcar(q.lat, q.lng); }); }
    if (mover || !m.getBounds().contains(p)) m.setView(p, Math.max(m.getZoom(), 16), { animate: false });
  };
  useEffect(() => {
    let fuera = false;
    loadLeaflet().then((L) => {
      if (fuera || !L || !caja.current || mapa.current) return;
      const m = L.map(caja.current, { center: [-32.89, -68.84], zoom: 12, scrollWheelZoom: false }); mapa.current = m;
      L.tileLayer(TILE_URL, { attribution: TILE_ATTR }).addTo(m);
      m.on("click", (e) => marcar(e.latlng.lat, e.latlng.lng));
      dibujar(true); // el punto puede haber llegado mientras cargaba el mapa
    });
    return () => { fuera = true; turno.current++; mapa.current?.remove(); mapa.current = null; marca.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (lat && aMano()) { turno.current++; setAviso(null); } // lo puso otro campo («Está dentro de…», un link): el aviso anterior ya no vale
    dibujar(!!auto.current);
  }, [lat, lng]); // eslint-disable-line react-hooks/exhaustive-deps

  const aca = () => navigator.geolocation?.getCurrentPosition((p) => { marcar(p.coords.latitude, p.coords.longitude); mapa.current?.setView([p.coords.latitude, p.coords.longitude], 17, { animate: false }); },
    () => setAviso({ tipo: "error", texto: "No pudimos ver tu ubicación. Revisá el permiso del navegador o marcá el punto en el mapa" }));

  const t = aviso?.tipo;
  const alerta = ["calle", "opciones", "preguntar", "nada", "error"].includes(t);
  return (
    <div className="flex flex-col gap-2 min-w-0">
      <div ref={caja} role="group" aria-label="Mapa para marcar el punto" className="h-64 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 z-0" />
      <div role="status" className={`text-sm ${alerta ? "bg-amber-50 text-amber-900 rounded-xl p-3 flex flex-col gap-2" : "text-slate-600 dark:text-slate-300"}`}>
        {!t && (lat ? "Punto marcado. Si no es ahí, arrastralo o tocá el mapa." : "Escribí la dirección y la buscamos, o tocá el mapa para marcar dónde queda.")}
        {t === "buscando" && "Buscando la dirección en el mapa..."}
        {t === "coincide" && "El punto marcado coincide con la dirección."}
        {t === "exacta" && <><b>Encontramos {lugarDe(aviso.o)}.</b> Si no es ahí, arrastrá el punto o tocá el mapa.</>}
        {t === "calle" && <span><b>El punto es aproximado.</b> Encontramos la calle {lugarDe({ ...aviso.o, altura: "" })}{aviso.numero ? `, pero no la altura ${aviso.numero}` : ""}. Arrastralo hasta la puerta.</span>}
        {t === "nada" && "No encontramos esa dirección. Revisá la calle y la localidad, o tocá el mapa para marcar el punto."}
        {t === "error" && `${aviso.texto}.`}
        {t === "preguntar" && <>
          <span><b>Ya había un punto marcado y no lo movimos.</b> {aviso.r.tipo === "calle" ? "La calle" : "La dirección"} {lugarDe(aviso.o)} queda a {aviso.m < 1000 ? `${aviso.m} m` : `${(aviso.m / 1000).toFixed(1).replace(".", ",")} km`}.</span>
          <span className="flex flex-wrap gap-2">
            <button type="button" onClick={() => poner(aviso.o, aviso.r.tipo, aviso.r.numero)} className="min-h-11 px-4 rounded-xl bg-noche text-white font-bold">Mover el punto a la dirección</button>
            <button type="button" onClick={() => setAviso(null)} className="min-h-11 px-4 rounded-xl border border-amber-900 font-bold">Dejarlo donde está</button>
          </span>
        </>}
        {t === "opciones" && <>
          <b>{aviso.r.tipo === "calle" ? `Encontramos la calle en varios lugares${aviso.r.numero ? `, sin la altura ${aviso.r.numero}` : ""}. ¿Cuál es?` : "Esa dirección está en varios lugares. ¿Cuál es?"}</b>
          {aviso.r.opciones.map((o, i) => <button key={i} type="button" onClick={() => poner(o, aviso.r.tipo, aviso.r.numero)} className="min-h-11 text-left px-3 py-2 rounded-xl bg-white text-noche border border-amber-200 font-bold">{lugarDe(o)}{departamentoDe(o.partes) && departamentoDe(o.partes) !== o.localidad ? ` (${departamentoDe(o.partes)})` : ""}</button>)}
        </>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={lanzar} disabled={t === "buscando" || (direccion || "").trim().length < 5} className={btn2}><MapPin className="w-4 h-4 shrink-0" /> Buscar la dirección</button>
        <button type="button" onClick={aca} className={btn2}><Navigation className="w-4 h-4 shrink-0" /> Estoy en el lugar: usar mi ubicación</button>
      </div>
    </div>
  );
});
export default PuntoDireccion;
