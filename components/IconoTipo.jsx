"use client";

import { Pill, Building2, Hospital, Store, HandHeart, Stethoscope } from "lucide-react";

// Icono por tipo de ficha, para cuando no hay foto: farmacia, institución (centro), comercio y servicio.
const MAPA = { farmacia: Pill, centro: Hospital, comerciante: Store, comercio: Store, servicio: HandHeart, institucion: Building2, profesional: Stethoscope };

export default function IconoTipo({ tipo, size = 18, className = "" }) {
  const Icono = MAPA[tipo] || Building2;
  return <Icono size={size} className={className} aria-hidden="true" />;
}
