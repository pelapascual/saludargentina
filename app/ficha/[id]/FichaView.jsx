"use client";

import useAppData from "../../../lib/useAppData";

import { useEffect, useState } from "react";
import { Phone, MessageCircle, Share2, Star } from "lucide-react";
import SiteHeader from "../../../components/SiteHeader";
import MiniMap from "../../../components/MiniMap";
import PedirTurno from "../../../components/PedirTurno";
import Avisarme from "../../../components/Avisarme";
import MediosPago from "../../../components/MediosPago";
import PedirAdministrar from "../../../components/PedirAdministrar";
import { linkMatricula } from "../../../lib/matricula";
import { estadoAhora, filasHorario } from "../../../lib/horarios";
import { loadAppData } from "../../../lib/store";
import { DEFAULT_SALUD_DATA } from "../../../data/seedData";

const STYLE = {
  profesional: { color: "#1C8FC7", glyph: "Dr", label: "Profesional" },
  centro: { color: "#D93A2B", glyph: "H", label: "Centro de salud" },
  servicio: { color: "#A15C00", glyph: "$", label: "Servicio" },
  farmacia: { color: "#0E7A55", glyph: "F", label: "Farmacia" }
};

function find(data, id) {
  const n = Number(id.slice(1));
  if (id.startsWith("f")) {
    const p = (data.pharmacies || []).find((x) => x.id === n);
    return p && { ...p, type: "farmacia", category: p.hours, zone: p.area };
  }
  return (data.entities || []).find((x) => x.id === n);
}

export default function FichaView({ id: idBuild }) {
  // El id real sale de la URL (sirve también para fichas nuevas que no existían al publicar)
  const [id, setId] = useState(idBuild);
  useEffect(() => { const m = window.location.pathname.match(/\/ficha\/([ef]\d+)/); if (m) setId(m[1]); }, []);
  const [data] = useAppData();
  const [rate, setRate] = useState(0);
  const [copied, setCopied] = useState(false);
  
  const item = find(data, id);
  if (!item) return <div className="p-10">No encontramos esta ficha.</div>;
  const st = STYLE[item.type] || STYLE.profesional;
  const url = typeof window !== "undefined" ? window.location.href : "";
  const phone = (item.phone || "").replace(/\D/g, "");
  const estado = estadoAhora(item);

  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: item.name, url }); } catch {} return; }
    await navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100">
      <SiteHeader subtitle={st.label} />
      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8 grid lg:grid-cols-[3fr_2fr] gap-6">
        <section className="flex flex-col gap-5">
          <div className="bg-noche text-white rounded-3xl p-6 sm:p-8 flex flex-col gap-3">
            <span className="self-start text-xs font-extrabold px-2.5 py-1 rounded-lg" style={{ background: st.color }}>{st.label}</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{item.name}{item.demo && <span className="ml-2 align-middle text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">De prueba</span>}</h1>
            <p className="text-slate-300">{item.category}{item.zone ? ` · ${item.zone}` : ""}</p>
            {estado && <span className={`self-start text-sm font-extrabold px-3 py-1 rounded-full ${estado.abierto ? "bg-menta text-noche" : "bg-white/10 text-slate-200"}`}>● {estado.texto}</span>}
            {item.matricula && (item.profesion ? (
              <a href={linkMatricula(item.profesion, item.provincia)} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-menta underline-offset-2 hover:underline">
                ✓ {item.profesion} · {item.matricula} · {item.provincia} — verificar matrícula ↗
              </a>
            ) : <p className="text-sm font-bold text-menta">✓ {item.matricula}</p>)}
            {(item.precio || item.modalidad) && <p className="text-sm text-slate-300">{item.precio && <b className="text-white">Consulta {item.precio}</b>}{item.modalidad ? ` · ${item.modalidad}` : ""}</p>}
            <div className="flex gap-2 flex-wrap mt-2">
              {item.type === "profesional" && <PedirTurno nombre={item.name} obrasSociales={item.insurances || []} />}
              {item.type === "profesional" ? (
                phone && item.showWhatsapp && <a href={`https://wa.me/${phone}`} className="h-11 px-4 rounded-xl border border-noche-3 font-bold flex items-center gap-2"><MessageCircle className="w-4 h-4" /> WhatsApp</a>
              ) : (
                phone && <a href={`https://wa.me/${phone}`} className="h-11 px-4 rounded-xl bg-menta text-[#0B1A30] font-extrabold flex items-center gap-2"><MessageCircle className="w-4 h-4" /> WhatsApp</a>
              )}
              {phone && item.type !== "profesional" && <a href={`tel:${phone}`} className="h-11 px-4 rounded-xl bg-celeste text-[#0B1A30] font-bold flex items-center gap-2"><Phone className="w-4 h-4" /> Llamar</a>}
              <Avisarme objetoTipo={item.type === "profesional" ? "profesional" : "lugar"} objetoId={id} nombre={item.name} link={`/ficha/${id}`} />
              <button onClick={share} className="h-11 px-4 rounded-xl border border-noche-3 font-bold flex items-center gap-2"><Share2 className="w-4 h-4" /> {copied ? "Link copiado" : "Compartir"}</button>
            </div>
          </div>
          {(item.fotos || []).length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
              <h2 className="font-extrabold">Fotos</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{item.fotos.map((f, i) => (
                <a key={i} href={f} target="_blank" rel="noopener noreferrer"><img src={f} alt={`${item.name}, foto ${i + 1}`} loading="lazy" className="w-full aspect-[4/3] object-cover rounded-xl" /></a>
              ))}</div>
            </div>
          )}
          {item.bio && <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 leading-relaxed">{item.bio}</div>}
          {(item.insurances || []).length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
              <h2 className="font-extrabold">Obras sociales</h2>
              <div className="flex flex-wrap gap-2">{item.insurances.map((i) => <span key={i} className="text-sm font-bold px-3 py-1 rounded-full bg-menta-50 text-menta-700">{i}</span>)}</div>
            </div>
          )}
          {(item.mediosPago || []).length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
              <h2 className="font-extrabold">Medios de pago</h2>
              <MediosPago medios={item.mediosPago} obrasSociales={item.insurances || []} />
            </div>
          )}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-3 flex-wrap">
            <div><h2 className="font-extrabold">Puntuación</h2><p className="text-sm text-slate-500">★ {item.rating || "Sin puntaje"} · {rate ? `Tu puntaje: ${rate} de 5` : "Puntuá tu experiencia"}</p></div>
            <div className="flex">{[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setRate(n)} aria-label={`Puntuar ${n} de 5`} className="p-1"><Star className={`w-7 h-7 ${n <= rate ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} /></button>
            ))}</div>
          </div>
          {!item.demo && <PedirAdministrar ficha={id} nombre={item.name} />}
        </section>
        <aside className="flex flex-col gap-4">
          {item.lat && <MiniMap lat={item.lat} lng={item.lng} color={st.color} glyph={st.glyph} label={item.name} address={item.address} height={300} />}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-sm flex flex-col gap-2">
            <p><b>Dirección:</b> {item.address}</p>
            {item.nextSlot && <p><b>Próximo turno:</b> {item.nextSlot}</p>}
            {item.hours && <p><b>Horario:</b> {item.hours}</p>}
          </div>
          {item.horarios && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-sm flex flex-col gap-1">
              <h2 className="font-extrabold text-base mb-1">Horarios de atención</h2>
              {filasHorario(item).map((f) => (
                <p key={f.dia} className={`flex justify-between gap-3 py-1 ${f.hoy ? "font-extrabold" : ""}`}>
                  <span>{f.dia}{f.hoy ? " (hoy)" : ""}</span><span className={f.texto === "Cerrado" ? "text-slate-400" : ""}>{f.texto}</span>
                </p>
              ))}
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
