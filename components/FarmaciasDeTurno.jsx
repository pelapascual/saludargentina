"use client";

import { useEffect, useState } from "react";
import { MapPin, Navigation, Phone } from "lucide-react";
import { useT } from "../lib/i18n";
import { getDepartamento } from "../lib/provincia";
import { km, kmTexto, useUbicacion } from "../lib/cerca";
import { HORARIO_TURNO, hoyAR, sumarDias, turnosDe, useFichasFarmacias, useTurnos } from "../lib/turnos";

const FUENTE = "https://cafarmen.org.ar/farmacias-de-turno/";
const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Listado de farmacias de turno del día elegido, por zona
export default function FarmaciasDeTurno({ zonaInicial = "", principal = false }) {
  const { t, locale } = useT();
  const datos = useTurnos();
  const fichas = useFichasFarmacias();
  const ubic = useUbicacion();
  const [cerca, setCerca] = useState(false);
  const porCercania = () => { setCerca(true); setDepto(""); ubic.pedir(() => setCerca(false)); };
  // Si ya dio permiso de ubicación, el listado sale ordenado por cercanía sin tocar nada
  useEffect(() => {
    if (zonaInicial) return;
    navigator.permissions?.query({ name: "geolocation" }).then((p) => p.state === "granted" && porCercania()).catch(() => {});
  }, []);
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
    if (!hoy || !datos || !quiere || cerca) return;
    const z = (datos.meses?.[hoy.slice(0, 7)] || []).find((x) => norm(x.departamento).includes(quiere) || norm(x.zona).includes(quiere));
    setDepto(z ? z.departamento : "");
  }, [datos, zonaInicial, hoy]);

  const visibles = (fecha ? turnosDe(datos, fecha) : []).filter((z) => !depto || z.departamento === depto);
  // Una sola lista de la más cercana a la más lejana; las que no se pudieron ubicar van aparte, sin distancia
  const ordenada = cerca && ubic.yo;
  const yaCerro = (h) => h === "22" && fecha === hoy && hora >= 22;
  const todas = visibles.flatMap((z) => z.farmacias.map((f) => { const x = fichas[`${z.zona}|${f.n}`]; return { ...f, ...x, zona: z.zona, nota: z.nota, dist: ordenada && x ? km(ubic.yo, x) : null }; }));
  const cercanas = todas.filter((f) => f.dist != null).sort((a, b) => yaCerro(a.h) - yaCerro(b.h) || a.dist - b.dist);
  const sinUbicar = todas.filter((f) => f.dist == null);
  const caja = "h-12 px-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base font-bold";
  const boton = (f, l) => <button type="button" onClick={() => setFecha(f)} aria-pressed={fecha === f} className={`h-12 px-4 rounded-2xl text-base font-bold border ${fecha === f ? "bg-celeste border-celeste text-[#0B1A30]" : "border-celeste-600 text-celeste-600 dark:text-celeste"}`}>{l}</button>;

  const fila = (f, conZona) => (
    <li key={`${f.zona}|${f.n}`} className="flex items-center justify-between gap-3 py-2">
      <span className="min-w-0">
        <b>{f.n}</b> {f.dist != null && <span className="whitespace-nowrap font-bold text-celeste-600 dark:text-celeste">· {t("a {k}", { k: kmTexto(f.dist) })}</span>}
        {(f.d || conZona) && <span className="block text-sm text-slate-600 dark:text-slate-300">{[f.d, conZona && f.zona].filter(Boolean).join(" · ")}</span>}
        {yaCerro(f.h) ? <span className="block text-sm font-bold text-slate-500">{t("Ya cerró")}</span>
          : HORARIO_TURNO[f.h] ? <span className={`block text-sm ${f.h === "noche" ? "font-bold text-menta-700 dark:text-menta" : "text-slate-500 dark:text-slate-300"}`}>{t(HORARIO_TURNO[f.h])}</span>
          : conZona && f.nota && <span className="block text-sm text-slate-500 dark:text-slate-300">{f.nota}</span>}
      </span>
      <span className="shrink-0 flex gap-2">
        {f.t && <a href={`tel:${f.t}`} aria-label={t("Llamar a {n}", { n: f.n })} className="h-11 w-11 rounded-xl border border-slate-300 dark:border-slate-700 inline-flex items-center justify-center"><Phone className="w-4 h-4" /></a>}
        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${f.n}, ${f.d ? f.d + ", " : ""}${f.zona}, Mendoza`)}`} target="_blank" rel="noopener noreferrer" aria-label={t("Buscar {n} en el mapa", { n: f.n })} className="h-11 px-3 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold inline-flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {t("Mapa")}</a>
      </span>
    </li>
  );
  const tarjeta = "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4";

  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {principal ? <h1 className="text-3xl font-extrabold tracking-tight">{t("Farmacias de turno")}</h1> : <h2 className="text-xl font-extrabold">{t("Farmacias de turno")}</h2>}
      <button type="button" onClick={() => (cerca ? setCerca(false) : porCercania())} aria-pressed={cerca} className={`h-12 px-4 rounded-2xl text-base font-bold inline-flex items-center justify-center gap-2 sm:w-fit ${cerca ? "bg-celeste text-[#0B1A30]" : "bg-menta text-noche"}`}><Navigation className="w-5 h-5" /> {cerca ? t("✓ De la más cercana a la más lejana") : t("Ver las más cercanas a mí")}</button>
      {ubic.aviso && <p role="status" className="text-sm font-bold text-celeste-600 dark:text-celeste">{t(ubic.aviso)}</p>}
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
        : ordenada ? <>
          {cercanas.length > 0 && <ul className={`${tarjeta} divide-y divide-slate-100 dark:divide-slate-800`}>{cercanas.map((f) => fila(f, true))}</ul>}
          {sinUbicar.length > 0 && <details className={tarjeta} open={!cercanas.length}><summary className="cursor-pointer font-bold min-h-[44px] flex items-center">{t("Otras {n} de turno, sin distancia porque no pudimos confirmar dónde quedan", { n: sinUbicar.length })}</summary><ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">{sinUbicar.map((f) => fila(f, true))}</ul></details>}
        </>
        : <div className="grid gap-3 sm:grid-cols-2">{visibles.map((z) => (
          <article key={z.zona} className={tarjeta}>
            <h3 className="font-extrabold">{z.zona}</h3>
            {z.nota && <p className="text-sm text-slate-500 dark:text-slate-300">{z.nota}</p>}
            <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">{todas.filter((f) => f.zona === z.zona).sort((a, b) => (b.h === "noche") - (a.h === "noche")).map((f) => fila(f))}</ul>
          </article>))}</div>}
      <p className="text-sm text-slate-500 dark:text-slate-300">{t("Cronograma del Ministerio de Salud de Mendoza. Puede haber cambios: si podés, llamá antes de ir.")} <a className="underline" href={FUENTE} target="_blank" rel="noopener noreferrer">{t("Ver el cronograma oficial")}</a></p>
    </section>
  );
}
