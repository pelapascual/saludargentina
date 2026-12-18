"use client";
import { useEffect, useState } from "react";
import { loadAppData } from "./store";
import { syncDirectorio } from "./api";
import { DEFAULT_SALUD_DATA } from "../data/seedData";

// Datos del directorio: primero lo guardado en el dispositivo, después lo que venga de la base.
export default function useAppData() {
  const [data, setData] = useState(DEFAULT_SALUD_DATA);
  useEffect(() => {
    const load = () => setData(loadAppData());
    load();
    window.addEventListener("salud:data", load);
    syncDirectorio();
    return () => window.removeEventListener("salud:data", load);
  }, []);
  return [data, setData];
}
