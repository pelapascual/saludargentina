"use client";
import { useEffect, useState } from "react";
import { loadAppData } from "./store";
import { syncDirectorio } from "./api";
import { DEFAULT_SALUD_DATA } from "../data/seedData";
import { getProvincia, enProvincia } from "./provincia";

// Los turnos salen solo del cronograma oficial (lib/turnos.js): un «De Turno» fijo en la ficha no vale.
const sinTurnoFijo = ({ deTurno, ...f }) => ({ ...f, hours: /turno/i.test(f.hours || "") ? "" : f.hours });

// Una tienda solo online no tiene un lugar para ir: sin punto en el mapa, distancia ni localidad.
const sinLocal = (e) => (e.venta?.local === false ? { ...e, lat: null, lng: null, zone: "", address: "" } : e);

// Datos del directorio: primero lo guardado en el dispositivo, después lo que venga de la base.
export default function useAppData() {
  const [data, setData] = useState(DEFAULT_SALUD_DATA);
  useEffect(() => {
    const load = () => {
      const d = loadAppData(), p = getProvincia();
      setData({ ...d, provincia: p, entities: (d.entities || []).filter((e) => enProvincia(e, p)).map(sinLocal), pharmacies: (d.pharmacies || []).filter((f) => enProvincia(f, p)).map(sinTurnoFijo) });
    };
    load();
    window.addEventListener("salud:data", load);
    syncDirectorio();
    return () => window.removeEventListener("salud:data", load);
  }, []);
  return [data, setData];
}
