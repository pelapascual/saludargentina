"use client";

import { Truck } from "lucide-react";
import { useT } from "../lib/i18n";
import { soloOnline, textoEnvio } from "../lib/venta";

// Línea de entrega de un producto: «Tienda online · Envío a Godoy Cruz». Si solo se retira en el local, no muestra nada.
export default function Envio({ p, v, className = "text-xs" }) {
  const { t } = useT();
  const texto = [soloOnline(v) && t("Tienda online"), textoEnvio(t, p, v)].filter(Boolean).join(" · ");
  if (!texto) return null;
  return <span className={`${className} font-bold text-celeste-600 dark:text-celeste flex items-start gap-1`}><Truck className="w-4 h-4 shrink-0" aria-hidden="true" /> {texto}</span>;
}
