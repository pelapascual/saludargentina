"use client";

import useAppData from "../../lib/useAppData";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, MapPin, ShieldCheck, Star, Video, Phone } from "lucide-react";
import { MEDIOS } from "../../components/MediosPago";
import { linkMatricula } from "../../lib/matricula";
import Avisarme from "../../components/Avisarme";
import Compartir from "../../components/Compartir";
import { useUbicacion, ordenar, km, kmTexto } from "../../lib/cerca";
import Columnas, { useColumnas, gridCols } from "../../components/Columnas";
import SiteHeader from "../../components/SiteHeader";
import PedirTurno, { DISPONIBLE } from "../../components/PedirTurno";
import { loadAppData } from "../../lib/store";
import { DEFAULT_SALUD_DATA } from "../../data/seedData";

import { OBRAS_SOCIALES as OBRAS } from "../../lib/obrasSociales";

function Check({ label, on, set }) {
  return (
    <label className="flex items-center gap-2 text-sm py-1 cursor-pointer">
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="w-4 h-4 accent-[#0E7A55]" /> {label}
    </label>
  );
}

export default function Profesionales() {
  const [data] = useAppData();
  const [q, setQ] = useState("");
  const [zona, setZona] = useState("");
  const [obra, setObra] = useState("");
  const [cols, setCols, colsOk] = useColumnas("profesionales", 1);
  const [esp, setEsp] = useState([]);
  const [tele, setTele] = useState(false);
  const [presencial, setPresencial] = useState(false);
  const [hoy, setHoy] = useState(false);
  const [pagos, setPagos] = useState([]);
  const [orden, setOrden] = useState("relevancia");
  const ubic = useUbicacion();
  const cambiarOrden = (v) => { setOrden(v); if (v === "cerca") ubic.pedir(() => setOrden("relevancia")); };
  
  const pros = (data.entities || []).filter((e) => e.type === "profesional");
  const especialidades = [...new Set(pros.map((p) => p.category))];
  const zonas = [...new Set(pros.map((p) => p.zone))];

  const lista = useMemo(() => ordenar(pros.filter((p) => {
    const txt = `${p.name} ${p.category} ${(p.expertoEn || []).join(" ")}`.toLowerCase();
    if (q && !txt.includes(q.toLowerCase())) return false;
    if (zona && p.zone !== zona) return false;
    if (obra && !(p.insurances || []).includes(obra)) return false;
    if (esp.length && !esp.includes(p.category)) return false;
    if (tele && !p.telemedicina) return false;
    if (hoy && !/hoy/i.test(p.nextSlot || "")) return false;
    if (pagos.length && !pagos.every((m) => (p.mediosPago || []).includes(m))) return false;
    return true;
  }), orden, ubic.yo), [pros, q, zona, obra, esp, tele, hoy, pagos, orden, ubic.yo]);

  const cerca = () => { setZona(""); cambiarOrden("cerca"); };
  const field = "h-12 bg-white rounded-xl flex items-center gap-2 px-3 text-noche";

  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100">
      <SiteHeader subtitle="Profesionales" />
      <div className="bg-noche pb-6">
        <form onSubmit={(e) => e.preventDefault()} className="max-w-7xl mx-auto px-5 sm:px-8 grid md:grid-cols-[2fr_1.4fr_1.2fr] gap-2">
          <label className={field}><Search className="w-4 h-4 text-slate-500" /><span className="sr-only">Especialidad o nombre</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Especialidad, tratamiento o nombre" className="w-full outline-none bg-transparent" /></label>
          <label className={field}><MapPin className="w-4 h-4 text-slate-500" /><span className="sr-only">Zona</span>
            <select value={zona} onChange={(e) => setZona(e.target.value)} className="w-full outline-none bg-transparent">
              <option value="">Todas las zonas</option>{zonas.map((z) => <option key={z}>{z}</option>)}
            </select>
            <button type="button" onClick={cerca} className="text-xs font-bold text-celeste-600 whitespace-nowrap">Cerca mío</button></label>
          <label className={field}><ShieldCheck className="w-4 h-4 text-slate-500" /><span className="sr-only">Obra social</span>
            <select value={obra} onChange={(e) => setObra(e.target.value)} className="w-full outline-none bg-transparent">
              <option value="">Obra social o prepaga</option>{OBRAS.map((o) => <option key={o}>{o}</option>)}
            </select></label>
        </form>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-wrap gap-6">
        <aside className="flex-[1_1_220px] max-w-[260px] flex flex-col gap-5 self-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div><h2 className="font-extrabold text-sm mb-1">Disponibilidad</h2><Check label="Turno hoy" on={hoy} set={setHoy} /></div>
          <div><h2 className="font-extrabold text-sm mb-1">Especialidad</h2>
            {especialidades.map((e) => <Check key={e} label={e} on={esp.includes(e)} set={(v) => setEsp((xs) => v ? [...xs, e] : xs.filter((x) => x !== e))} />)}</div>
          <div><h2 className="font-extrabold text-sm mb-1">Canal</h2>
            <Check label="Presencial" on={presencial} set={setPresencial} />
            <Check label="Telemedicina" on={tele} set={setTele} /></div>
          <div><h2 className="font-extrabold text-sm mb-1">Medios de pago</h2>
            {MEDIOS.map((m) => <Check key={m} label={m} on={pagos.includes(m)} set={(v) => setPagos((xs) => v ? [...xs, m] : xs.filter((x) => x !== m))} />)}</div>
        </aside>

        <main className="flex-[999_1_560px] min-w-0 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 flex-wrap"><p className="text-sm text-slate-500">{lista.length} profesionales{zona ? ` en ${zona}` : ""}{obra ? ` que atienden ${obra}` : ""}</p><div className="flex items-center gap-2 flex-wrap">
            <select value={orden} onChange={(e) => cambiarOrden(e.target.value)} aria-label="Ordenar" className="h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold">
              <option value="relevancia">Más relevantes</option><option value="cerca">Más cerca primero</option><option value="puntuacion">Mejor puntuados</option>
              <option value="menor">Menor precio</option><option value="mayor">Mayor precio</option><option value="zona">Por zona</option><option value="az">Por nombre (A-Z)</option>
            </select>
            <Columnas value={cols} onChange={setCols} opciones={[1, 2, 3, 4]} /></div></div>
          {ubic.aviso && <p role="status" className="text-sm font-bold text-celeste-600 dark:text-celeste">{ubic.aviso}</p>}
          <div className={`${gridCols(cols, "grid-cols-1", colsOk)} gap-4`}>
          {lista.map((p) => (
            <article key={p.id} className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid ${cols === 1 ? "lg:grid-cols-[1.3fr_1fr]" : ""} gap-5`}>
              <div className={`flex ${cols > 1 ? "flex-col gap-2" : "gap-4"} min-w-0`}>
                <div className={`${cols > 1 ? "w-12 h-12 text-lg" : "w-20 h-20"} rounded-full bg-celeste-50 shrink-0 flex items-center justify-center font-extrabold text-celeste-600 ${cols > 1 ? "" : "text-2xl"}`}>{p.name.replace(/^(Dra?\.|Lic\.)\s*/, "")[0]}</div>
                <div className="flex flex-col gap-1.5 min-w-0 break-words">
                  <Link href={`/ficha/e${p.id}`} className="text-lg font-extrabold text-noche dark:text-slate-100 hover:underline">{p.name}</Link>{p.demo && <span className="ml-2 align-middle text-xs font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Demo</span>}
                  <p className="text-sm text-celeste-600 font-semibold">{p.category}</p>
                  <p className="text-sm flex items-center gap-1"><Star className="w-4 h-4 fill-amber-400 text-amber-400" /> <b>{p.rating}</b> <span className="text-slate-500">· {p.zone}</span>{ubic.yo && km(ubic.yo, p) != null && <span className="text-celeste-600 font-semibold">· a {kmTexto(km(ubic.yo, p))}</span>}</p>
                  {p.matricula && <a href={linkMatricula(p.profesion, p.provincia)} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-menta-700 hover:underline">✓ {p.profesion || "Matrícula"} · {p.matricula} · {p.provincia || "Mendoza"} ↗</a>}
                  <p className="text-xs text-slate-500">{(p.insurances || []).join(" · ")}{(p.mediosPago || []).length ? ` · ${p.mediosPago.join(", ")}` : ""}</p>
                  {(p.expertoEn || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 items-center"><span className="text-xs font-bold">Experto en:</span>
                      {p.expertoEn.map((t) => <span key={t} className="text-xs font-semibold px-2 py-0.5 rounded-full bg-menta-50 text-menta-700">{t}</span>)}</div>
                  )}
                  {p.telemedicina && <span className="text-xs font-bold text-celeste-600 flex items-center gap-1"><Video className="w-3.5 h-3.5" /> También por videoconsulta</span>}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-baseline gap-2 flex-wrap">
                  <span className="text-lg font-extrabold">{p.precio || ""}</span>
                  <span className="text-xs font-bold text-slate-500">{p.modalidad}</span>
                </div>
                <div className="text-xs text-slate-500">{p.address}</div>
                <div className="text-xs font-bold text-slate-500 mt-1">Turnos disponibles · confirmación del profesional</div>
                <div className="grid grid-cols-3 gap-2">
                  {DISPONIBLE.map((d, di) => (
                    <div key={d.dia} className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-center">{d.dia}</span>
                      {d.horas.slice(0, 3).map((h) => (
                        <PedirTurno key={h} nombre={p.name} obrasSociales={p.insurances || []} lugares={(p.sedes || []).map((sd) => ({ nombre: sd.nombre || "Lugar", direccion: sd.direccion }))} presetDia={di} presetHora={h} label={h}
                          className={`h-9 rounded-lg bg-celeste-50 text-celeste-600 ${cols > 2 ? "text-xs" : cols > 1 ? "text-xs" : "text-sm"} font-bold hover:bg-celeste hover:text-noche`} />
                      ))}
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                  {p.showWhatsapp && p.phone && <a href={`tel:${p.phone}`} className="flex-1 h-10 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm flex items-center justify-center gap-2"><Phone className="w-4 h-4" /> Llamar</a>}
                  <Compartir titulo={p.name} url={`/ficha/e${p.id}`} className="h-10 w-10 shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center" />
                  <Avisarme objetoTipo="profesional" objetoId={`e${p.id}`} nombre={p.name} link={`/ficha/e${p.id}`} className="h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm flex items-center gap-1.5" />
                  <PedirTurno nombre={p.name} obrasSociales={p.insurances || []} lugares={(p.sedes || []).map((sd) => ({ nombre: sd.nombre || "Lugar", direccion: sd.direccion }))} label="Reservar" className="flex-1 basis-[7rem] h-10 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold text-sm" />
                </div>
              </div>
            </article>
          ))}
          </div>
          {lista.length === 0 && ((data.entities || []).some((e) => e.type === "profesional")
            ? <p className="text-slate-500">No hay profesionales con esos filtros. Probá sacar alguno.</p>
            : <p className="text-slate-500">Todavía no hay profesionales cargados acá. ¿Sos uno? <a href="/registro/?rol=profesional" className="font-bold underline">Sumate gratis</a>.</p>)}
        </main>
      </div>
    </div>
  );
}
