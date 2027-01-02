"use client";

import { useState } from "react";
import { MapPin, SlidersHorizontal } from "lucide-react";
import { useT } from "../lib/i18n";

// Barra para ordenar y filtrar, igual en todos los listados: más cerca, precio, localidad, rubro y marca siempre a la vista.
// El resto (children) queda detrás de «Más filtros». Precio, rubro y marca aparecen solo si el listado los tiene.
const OTROS = [["relevancia", "Más relevantes"], ["puntuacion", "Mejor puntuados"], ["zona", "Por localidad"], ["az", "Por nombre (A-Z)"]];
export const claseChip = (on) => `h-11 px-4 rounded-full text-sm font-bold border inline-flex items-center gap-1.5 ${on ? "bg-celeste border-celeste text-[#0B1A30]" : "border-celeste-600 text-celeste-600 dark:text-celeste"}`;
export const claseSelect = "h-11 px-3 w-full sm:w-auto max-w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold";

export default function BarraOrden({ orden, cambiarOrden, conPrecio, localidad, setLocalidad, localidades, rubro = "", setRubro, rubros = [], marca = "", setMarca, marcas = [], entrega = "", setEntrega, aviso, activos = 0, otros = OTROS, children }) {
  const { t } = useT();
  const [abierta, setAbierta] = useState(false);
  const enOtros = otros.some(([k]) => k === orden) && orden !== "relevancia";
  const n = activos + (enOtros ? 1 : 0);
  const chips = [["cerca", "Más cerca"], ...(conPrecio || orden === "menor" || orden === "mayor" ? [["menor", "Menor precio"], ["mayor", "Mayor precio"]] : [])];
  const opciones = (lista, valor) => [...new Set([...lista, valor].filter(Boolean))];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <div role="group" aria-label={t("Ordenar")} className="flex flex-wrap gap-1.5 sm:gap-2">
        {chips.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={orden === k} onClick={() => cambiarOrden(orden === k ? "relevancia" : k)} className={`${claseChip(orden === k)} max-sm:px-2.5 max-sm:text-[13px]`}>
            {k === "cerca" && orden !== k && <MapPin className="w-4 h-4" aria-hidden="true" />}{orden === k ? "✓ " : ""}{t(l)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
        <select value={localidad} onChange={(e) => setLocalidad(e.target.value)} aria-label={t("Localidad")} className={claseSelect}>
          <option value="">{t("Localidad: todas")}</option>
          {opciones(localidades, localidad).map((z) => <option key={z} value={z}>{z}</option>)}
        </select>
        {setRubro && (rubros.length > 1 || rubro) && (
          <select value={rubro} onChange={(e) => setRubro(e.target.value)} aria-label={t("Rubro")} className={claseSelect}>
            <option value="">{t("Rubro: todos")}</option>
            {opciones(rubros, rubro).map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        )}
        {setMarca && (marcas.length > 0 || marca) && (
          <select value={marca} onChange={(e) => setMarca(e.target.value)} aria-label={t("Marca")} className={claseSelect}>
            <option value="">{t("Marca: todas")}</option>
            {opciones(marcas, marca).map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        )}
        {setEntrega && (
          <select value={entrega} onChange={(e) => setEntrega(e.target.value)} aria-label={t("Cómo lo recibís")} className={claseSelect}>
            <option value="">{t("Entrega: todas")}</option>
            <option value="envio">{t("Envío a domicilio")}</option>
            <option value="local">{t("En un local")}</option>
          </select>
        )}
        <button type="button" onClick={() => setAbierta(!abierta)} aria-expanded={abierta} aria-controls="mas-filtros" className="max-sm:last:odd:col-span-2 h-11 px-4 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 inline-flex items-center justify-center gap-2">
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" /> {abierta ? t("Menos filtros") : t("Más filtros")}{n > 0 && ` (${n})`}
        </button>
      </div>
      {abierta && (
        <div id="mas-filtros" className="flex flex-wrap items-center gap-2">
          <select value={otros.some(([k]) => k === orden) ? orden : ""} onChange={(e) => cambiarOrden(e.target.value)} aria-label={t("Ordenar")} className={claseSelect}>
            {!otros.some(([k]) => k === orden) && <option value="" disabled>{t("Otro orden")}</option>}
            {otros.map(([k, l]) => <option key={k} value={k}>{t(l)}</option>)}
          </select>
          {children}
        </div>
      )}
      {aviso && <p role="status" className="text-sm font-bold text-celeste-600 dark:text-celeste">{t(aviso)}</p>}
    </div>
  );
}
