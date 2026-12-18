"use client";
import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { PROVINCIAS, getProvincia, setProvincia } from "../lib/provincia";

export default function ProvinciaSelect({ className = "" }) {
  const [p, setP] = useState("Mendoza");
  useEffect(() => { setP(getProvincia()); }, []);
  return (
    <label className={`relative flex items-center gap-1 text-sm text-celeste border border-[#2E5A7A] rounded-full pl-2.5 pr-1 h-9 ${className}`}>
      <MapPin className="w-4 h-4 shrink-0" />
      <span className="sr-only">Provincia</span>
      <select value={p} onChange={(e) => { setP(e.target.value); setProvincia(e.target.value); }} className="bg-transparent outline-none font-semibold max-w-[110px] sm:max-w-none appearance-none pr-1">
        {[...PROVINCIAS, "Todas"].map((x) => <option key={x} value={x} className="text-noche">{x === "Todas" ? "Todo el país" : x}</option>)}
      </select>
    </label>
  );
}
