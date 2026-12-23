"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { useT } from "../lib/i18n";
import { getDepartamento } from "../lib/provincia";
import { HORARIO_TURNO, hoyAR, sumarDias, turnosDe, useTurnos } from "../lib/turnos";

const FUENTE = "https://cafarmen.org.ar/farmacias-de-turno/";
const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Listado de farmacias de turno del día elegido, por zona
export default function FarmaciasDeTurno({ zonaInicial = "", principal = false }) {
  const { t, locale } = useT();
  const datos = useTurnos();
  const [hoy, setHoy] = useState("");
  const [fecha, setFecha] = useState("");
  const [depto, setDepto] = useState("");
  const [hora, setHora] = useState(12);
  useEffect(() => {
    const h = hoyAR(); setHoy(h); setFecha(h);
    setHora(Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Argentina/Buenos_Aires", hour: "2-digit", hourCycle: "h23" }).format(new Date())));
  }, []);

  const delMes = (fecha && datos?.meses?.[fecha.slice(0, 7)]) || [];
  const deptos = [...new Set(delMes.map((z) => z.departamento))].sort((a, b) => a.localeCompare(b));
  // Arranca en la zona buscada o en el departamento de la persona, si el cronograma lo tiene
  useEffect(() => {
    const quiere = norm(zonaInicial || getDepartamento());
    if (!hoy || !datos || !quiere) return;
    const z = (datos.meses?.[hoy.slice(0, 7)] || []).find((x) => norm(x.departamento).includes(quiere) || norm(x.zona).includes(quiere));
    setDepto(z ? z.departamento : "");
  }, [datos, zonaInicial, hoy]);

  const visibles = (fecha ? turnosDe(datos, fecha) : []).filter((z) => !depto || z.departamento === depto);
  const caja = "h-12 px-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base font-bold";
  const boton = (f, l) => <button type="button" onClick={() => setFecha(f)} aria-pressed={fecha === f} className={`h-12 px-4 rounded-2xl text-base font-bold border ${fecha === f ? "bg-celeste border-celeste text-[#0B1A30]" : "border-celeste-600 text-celeste-600 dark:text-celeste"}`}>{l}</button>;

  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {principal ? <h1 className="text-3xl font-extrabold tracking-tight">{t("Farmacias de turno")}</h1> : <h2 className="text-xl font-extrabold">{t("Farmacias de turno")}</h2>}
      <div className="flex flex-wrap gap-2">
        {hoy && hora < 9 && boton(sumarDias(hoy, -1), t("Ayer"))}{boton(hoy, t("Hoy"))}{hoy && boton(sumarDias(hoy, 1), t("Mañana"))}
        <input type="date" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} aria-label={t("Elegir otro día")} className={caja} />
        <select value={depto} onChange={(e) => setDepto(e.target.value)} aria-label={t("Zona")} className={`${caja} max-w-full min-w-0 flex-[1_1_200px]`}>
          <option value="">{t("Todas las zonas")}</option>
          {[...new Set([...deptos, depto].filter(Boolean))].map((z) => <option key={z}>{z}</option>)}
        </select>
      </div>
      {fecha && <p className="text-base font-bold first-letter:uppercase">{new Date(`${fecha}T12:00:00Z`).toLocaleDateString(locale || "es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}</p>}
      {hora < 9 && fecha === hoy && <p className="text-sm font-bold">{t("De madrugada puede seguir atendiendo la farmacia que estaba de turno ayer.")}</p>}
      {datos === null ? <p className="text-slate-500">{t("Cargando…")}</p>
        : !visibles.length ? <p className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">{delMes.some((z) => !depto || z.departamento === depto) ? t("El cronograma no indica farmacias de turno ese día en esta zona.") : t("Todavía no tenemos los turnos de ese día.")} <a className="font-bold underline" href={FUENTE} target="_blank" rel="noopener noreferrer">{t("Ver el cronograma oficial")}</a></p>
        : <div className="grid gap-3 sm:grid-cols-2">{visibles.map((z) => (
          <article key={z.zona} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <h3 className="font-extrabold">{z.zona}</h3>
            {z.nota && <p className="text-sm text-slate-500 dark:text-slate-300">{z.nota}</p>}
            <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">{[...z.farmacias].sort((a, b) => (b.h === "noche") - (a.h === "noche")).map(({ n: f, h }) => (
              <li key={f} className="flex items-center justify-between gap-3 py-2">
                <span><b>{f}</b>{HORARIO_TURNO[h] && <span className={`block text-sm ${h === "noche" ? "font-bold text-menta-700 dark:text-menta" : "text-slate-500 dark:text-slate-300"}`}>{t(HORARIO_TURNO[h])}</span>}</span>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${f}, ${z.zona}, Mendoza`)}`} target="_blank" rel="noopener noreferrer" aria-label={t("Buscar {n} en el mapa", { n: f })} className="shrink-0 h-11 px-3 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold inline-flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {t("Mapa")}</a>
              </li>))}</ul>
          </article>))}</div>}
      <p className="text-sm text-slate-500 dark:text-slate-300">{t("Cronograma del Ministerio de Salud de Mendoza. Puede haber cambios: si podés, llamá antes de ir.")} <a className="underline" href={FUENTE} target="_blank" rel="noopener noreferrer">{t("Ver el cronograma oficial")}</a></p>
    </section>
  );
}
