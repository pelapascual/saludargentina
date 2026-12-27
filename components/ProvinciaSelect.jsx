"use client";
import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { PROVINCIAS, getProvincia, setProvincia, getDepartamento, setDepartamento, kmEntre } from "../lib/provincia";
import { loadAppData } from "../lib/store";

// Provincia + departamento. Al entrar, si la persona da permiso de ubicación, se detecta el departamento más cercano.
// Si no hay permiso o no hay datos, puede elegirlo a mano. Por ahora solo Mendoza, pero el diseño ya admite más provincias y departamentos.
export default function ProvinciaSelect({ className = "" }) {
  const [p, setP] = useState("Mendoza");
  const [dep, setDep] = useState("");
  const [zonas, setZonas] = useState([]);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    setP(getProvincia());
    setDep(getDepartamento());
    const ents = (loadAppData().entities || []).filter((x) => x.zone && (x.provincia || "Mendoza") === getProvincia());
    setZonas([...new Set(ents.map((x) => x.zone))].sort((a, b) => a.localeCompare(b)));
    if (!getDepartamento() && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const yo = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        let mejor = null;
        ents.forEach((x) => { if (x.lat && x.lng) { const d = kmEntre(yo, { lat: Number(x.lat), lng: Number(x.lng) }); if (!mejor || d < mejor.d) mejor = { d, zona: x.zone }; } });
        if (mejor) { setDep(mejor.zona); setDepartamento(mejor.zona); setAviso(`Detectado: ${mejor.zona}`); }
      }, () => setAviso(""), { timeout: 8000, maximumAge: 600000 });
    }
  }, []);

  const cambiarDep = (v) => { setDep(v); setDepartamento(v); setAviso(""); };
  // Una sola pastilla: el departamento (o la provincia si no hay uno elegido), con flechita para cambiarlo.
  // La provincia solo se muestra como selector si hay más de una.
  return (
    <div className={`flex items-center gap-1.5 flex-wrap min-w-0 ${className}`}>
      {PROVINCIAS.length > 1 && (
        <label className="relative flex items-center gap-1 text-sm text-celeste border border-[#2E5A7A] rounded-full pl-2.5 pr-1 h-9">
          <MapPin className="w-4 h-4 shrink-0" />
          <span className="sr-only">Provincia</span>
          <select value={p} onChange={(e) => { setP(e.target.value); setProvincia(e.target.value); }} className="bg-transparent outline-none font-semibold max-w-[78px] sm:max-w-none appearance-none pr-1">
            {PROVINCIAS.map((x) => <option key={x} value={x} className="text-noche">{x === "Todas" ? "Todo el país" : x}</option>)}
          </select>
        </label>
      )}
      {zonas.length > 0 ? (
        <label className="relative flex items-center gap-1 text-sm text-celeste border border-[#2E5A7A] rounded-full pl-2.5 pr-2 h-9 max-w-full min-w-0">
          {PROVINCIAS.length <= 1 && <MapPin className="w-4 h-4 shrink-0" />}
          <span className="sr-only">Localidad</span>
          <select value={dep} onChange={(e) => cambiarDep(e.target.value)} className="bg-transparent outline-none font-semibold min-w-0 w-full max-w-[160px] truncate appearance-none pr-1">
            <option value="" className="text-noche">{p}</option>
            {zonas.map((z) => <option key={z} value={z} className="text-noche">{z}</option>)}
          </select>
          <span className="text-xs" aria-hidden="true">▾</span>
        </label>
      ) : (
        <span className="flex items-center gap-1 text-sm text-celeste border border-[#2E5A7A] rounded-full pl-2.5 pr-2 h-9"><MapPin className="w-4 h-4 shrink-0" />{p}</span>
      )}
      {aviso && <span className="hidden sm:inline text-xs text-celeste">{aviso}</span>}
    </div>
  );
}
