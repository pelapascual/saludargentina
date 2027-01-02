"use client";

import useAppData from "../../../lib/useAppData";
import { linkWeb, soloOnline, textoEnvio, ventaDe } from "../../../lib/venta";
import { adentroDe, dentroDe, textoDentro } from "../../../lib/dentro";
import { useT } from "../../../lib/i18n";
import Banner from "../../../components/Banner";

import { useEffect, useState } from "react";
import { Share2, Star, ArrowLeft, MapPin, Building2, ImagePlus, BadgeCheck, Globe, Flag, Truck } from "lucide-react";
import { api } from "../../../lib/api";
import { capaDe, CAPAS } from "../../../components/InteractiveMapSection";
import SiteHeader from "../../../components/SiteHeader";
import MiniMap from "../../../components/MiniMap";
import Contacto from "../../../components/Contacto";
import IconoEspecialidad from "../../../components/IconoEspecialidad";
import IconoTipo from "../../../components/IconoTipo";
import { separarCategoria } from "../../../lib/categorias";
import Avisarme from "../../../components/Avisarme";
import MediosPago from "../../../components/MediosPago";
import PedirAdministrar from "../../../components/PedirAdministrar";
import PedirTurno from "../../../components/PedirTurno";
import Resenas from "../../../components/Resenas";
import { linkMatricula } from "../../../lib/matricula";
import { estadoAhora, filasHorario, DIAS, franjas } from "../../../lib/horarios";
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

// Mismo formato que las guías del servidor (api/seo.php)
const slugGuia = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const SUB_GUIA = { hospital: "Hospitales", clinica: "Clínicas", salita: "Salitas y centros de salud", centro: "Centros médicos", vacunatorio: "Vacunatorios", geriatrico: "Geriátricos", maternidad: "Maternidades", consultorio: "Consultorios", guardia: "Guardias" };
const guiaDe = (it) => (it.type === "farmacia" ? "Farmacias" : SUB_GUIA[it.subtipo] || (it.type === "profesional" ? (it.category || "").split(/\s*[·\/]\s*/)[0].trim() : it.category) || "");

export default function FichaView({ id: idBuild }) {
  // El id real sale de la URL (sirve también para fichas nuevas que no existían al publicar)
  const [id, setId] = useState(idBuild);
  useEffect(() => { const m = window.location.pathname.match(/\/ficha\/([ef]\d+)/); if (m) setId(m[1]); }, []);
  const [data] = useAppData();
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  
  const item = find(data, id);
  // Plantilla neutra (e0): mientras se lee la ficha real desde la URL y la base, sin mostrar datos de otra ficha
  if (!item && (id === "e0" || !(data.entities || []).length)) return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 pb-24">
      <SiteHeader />
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-6 flex flex-col gap-5" aria-busy="true">
        <div className="w-full h-40 sm:h-56 rounded-3xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <p className="text-slate-500">Cargando ficha…</p>
      </main>
    </div>
  );
  if (!item) return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100">
      <SiteHeader />
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 flex flex-col gap-3 items-start">
        <h1 className="text-2xl font-extrabold">No encontramos esta ficha</h1>
        <p>Puede que ya no esté publicada.</p>
        <a href="/buscar/" className="h-11 px-5 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold inline-flex items-center">Buscar en el sitio</a>
      </main>
    </div>
  );
  const st = STYLE[item.type] || STYLE.profesional;
  const url = typeof window !== "undefined" ? window.location.href : "";
  const estado = estadoAhora(item);
  const esLugar = item.type !== "profesional" && item.type !== "farmacia";
  // Profesionales que atienden acá (los que tienen este lugar en "lugares") y, en un profesional, dónde atiende
  const ents = data.entities || [];
  // Dónde atiende un profesional: sus "sedes" (cada una con horarios y obras sociales) o, si no cargó, los lugares vinculados
  const sedes = item.type !== "profesional" ? [] : (item.sedes || []).length ? item.sedes.map((sd) => ({ ...sd, lugar: ents.find((x) => x.id === sd.lugarId) }))
    : ents.filter((x) => (item.lugares || []).includes(x.id)).map((x) => ({ lugarId: x.id, nombre: x.name, direccion: x.address, lugar: x, mismasObras: true }));
  const sedeEn = (pro) => (pro.sedes || []).find((sd) => sd.lugarId === item.id);
  const resumenHorario = (h) => DIAS.filter((d) => h && h[d]).map((d) => `${d} ${franjas(h[d]).map(([a, b]) => `${a}–${b}`).join(" y ")}`).join(" · ");
  const equipo = esLugar ? ents.filter((x) => x.type === "profesional" && ((x.lugares || []).includes(item.id) || !!sedeEn(x))) : [];
  const dentro = dentroDe(item, ents), adentro = esLugar ? adentroDe(item, ents) : [];
  const rubros = [...new Set([...(item.category || "").split(/\s*[·;,]\s*/), ...(item.tags || item.especialidades || []), ...equipo.map((x) => x.category)].map((t) => (t || "").trim()).filter(Boolean))];
  const volver = () => (window.history.length > 1 ? window.history.back() : (window.location.href = "/buscar/"));
  const capa = item.type === "farmacia" ? "farmacia" : capaDe(item);
  const capaLabel = (CAPAS.find((c) => c[0] === capa) || [])[1] || st.label;
  const servicios = [
    ...(item.servicios || []),
    ...(conGuardia(item) && esLugar ? ["Guardia"] : []),
    ...(item.telemedicina ? ["Videollamada"] : []),
    ...(item.financiamiento ? [`${item.financiamiento[0].toUpperCase()}${item.financiamiento.slice(1).toLowerCase()}`] : [])
  ];
  const parecidos = (item.type === "farmacia" ? (data.pharmacies || []).map((p) => ({ ...p, type: "farmacia", zone: p.area, category: p.hours })) : ents)
    .filter((x) => x.id !== item.id && (item.type === "farmacia" || capaDe(x) === capa) && (x.zone || "") === (item.zone || ""))
    .slice(0, 4);
  const todos = (data.products || []).filter((p) => (item.type === "farmacia" ? p.farmaciaId === item.id : p.comercioId === item.id)), suyos = todos.slice(0, 8);
  const envio = ventaDe(item).envio ? textoEnvio(t, {}, item) : "", tienda = linkWeb(ventaDe(item).tienda);
  const fotos = item.fotos || [];
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([item.address, item.zone, item.provincia || "Mendoza"].filter(Boolean).join(", "))}`;


  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: item.name, url }); } catch {} return; }
    await navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500);
  };
  const B = "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3";
  const link = (x) => `/ficha/${x.type === "farmacia" ? "f" : "e"}${x.id}`;

  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100 pb-24">
      <SiteHeader subtitle={st.label} />
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6 flex flex-col gap-5">
        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={volver} className="h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold flex items-center gap-1.5"><ArrowLeft className="w-4 h-4" /> Volver</button>
          <nav aria-label="Ubicación en la guía" className="text-xs text-slate-500 flex flex-wrap gap-1">
            <a href="/" className="hover:underline">Inicio</a> › <a href={`/buscar/?q=${encodeURIComponent(capaLabel)}`} className="hover:underline">{capaLabel}</a>
            {item.zone && <> › <a href={`/buscar/?q=${encodeURIComponent(capaLabel)}&donde=${encodeURIComponent(item.zone)}`} className="hover:underline">{item.zone}</a></>} › <span>{item.name}</span>
          </nav>
        </div>

        {/* Portada: primera foto, o un fondo con la inicial mientras no haya fotos */}
        {fotos.length ? (
          <img src={fotos[0]} alt={item.name} className="w-full h-56 sm:h-80 object-cover rounded-3xl" />
        ) : (
          <div className="w-full h-40 sm:h-56 rounded-3xl grid place-items-center text-white relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${st.color}, #13213B)` }}>
            {item.type === "profesional" ? (
              <IconoEspecialidad categoria={separarCategoria((item.category || "").split(/\s*·\s*/)[0]).cat} size={96} className="opacity-90" />
            ) : (
              <IconoTipo tipo={item.type} size={96} className="opacity-90" />
            )}
            <span className="absolute bottom-3 right-3 text-xs bg-black/30 px-2.5 py-1 rounded-full flex items-center gap-1"><ImagePlus className="w-3.5 h-3.5" /> Sin fotos todavía</span>
          </div>
        )}

        <div className="grid lg:grid-cols-[3fr_2fr] gap-6">
          <section className="flex flex-col gap-5 min-w-0">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{item.name}{item.demo && <span className="ml-2 align-middle text-xs font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Demo</span>}</h1>
              {item.rating && <p className="text-sm flex items-center gap-1"><span className="text-amber-400">★★★★★</span> <b>{item.rating}</b></p>}
              <p className="text-sm text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <span>{capaLabel}</span>{item.category && <>· <span>{item.category}</span></>}{item.zone && <>· <span>{item.zone}</span></>}
                {item.verificado && <span className="ml-1 text-xs font-bold px-2 py-0.5 rounded-full bg-menta-50 text-menta-700 flex items-center gap-1"><BadgeCheck className="w-3.5 h-3.5" /> Datos verificados</span>}
              </p>
              {dentro && <p className="text-base flex items-start gap-2"><Building2 className="w-5 h-5 mt-0.5 shrink-0 text-menta-700 dark:text-menta" /><span>Dentro de {dentro.lugar ? <a href={`/ficha/e${dentro.lugar.id}/`} className="font-bold underline">{dentro.nombre}</a> : <b>{dentro.nombre}</b>}{dentro.detalle && ` · ${dentro.detalle}`}</span></p>}
              {estado && <span className={`self-start text-sm font-extrabold px-3 py-1 rounded-full ${estado.abierto ? "bg-menta text-noche" : "bg-slate-200 dark:bg-slate-800"}`}>● {estado.texto}</span>}
              {item.matricula && (item.profesion ? (
                <a href={linkMatricula(item.profesion, item.provincia)} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-menta-700 dark:text-menta hover:underline">✓ {item.profesion} · {item.matricula} · {item.provincia} — verificar matrícula ↗</a>
              ) : <p className="text-sm font-bold text-menta-700 dark:text-menta">✓ {item.matricula}</p>)}
              {(item.precio || item.modalidad) && <p className="text-sm">{item.precio && <b>Consulta {item.precio}</b>}{item.modalidad ? ` · ${item.modalidad}` : ""}</p>}
              <div className="flex gap-2 flex-wrap mt-1">
                <Contacto item={item} sedes={sedes} />
                {item.email && <a href={`mailto:${item.email}`} className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold flex items-center gap-2">Mail</a>}
                {item.instagram && <a href={`https://instagram.com/${item.instagram.replace(/^@|.*instagram\.com\//g, "")}`} target="_blank" rel="noopener noreferrer" className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold flex items-center gap-2">Instagram</a>}
                {item.linkedin && (item.type === "profesional" || (item.type === "centro" && item.subtipo !== "farmacia")) && <a href={/^https?:/.test(item.linkedin) ? item.linkedin : `https://${item.linkedin}`} target="_blank" rel="noopener noreferrer" className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold flex items-center">LinkedIn</a>}
                {item.web && <a href={/^https?:/.test(item.web) ? item.web : `https://${item.web}`} target="_blank" rel="noopener noreferrer" className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold flex items-center gap-2"><Globe className="w-4 h-4" /> Web</a>}
                <Avisarme objetoTipo={item.type === "profesional" ? "profesional" : "lugar"} objetoId={id} nombre={item.name} link={`/ficha/${id}`} className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold flex items-center gap-2" />
                <button onClick={share} className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold flex items-center gap-2"><Share2 className="w-4 h-4" /> {copied ? "Link copiado" : "Compartir"}</button>
              </div>
              {servicios.length > 0 && <div className="flex flex-wrap gap-2 mt-1">{servicios.map((x) => <span key={x} className="text-sm px-3 py-1 rounded-full border border-slate-300 dark:border-slate-700">✓ {x}</span>)}</div>}
            </div>

            {item.turnos?.activo && <PedirTurno key={item.id} item={item} className={B} />}
            {item.bio && <div className={B}><h2 className="font-extrabold">Sobre {item.type === "profesional" ? "mí" : "el lugar"}</h2><p className="leading-relaxed text-sm">{item.bio}</p></div>}
            {esLugar && rubros.length > 0 && (
              <div className={B}><h2 className="font-extrabold">Especialidades y servicios</h2>
                <div className="flex flex-wrap gap-2">{rubros.map((r) => <a key={r} href={`/buscar/?q=${encodeURIComponent(r)}`} className="text-sm font-bold px-3 py-1 rounded-full bg-celeste-50 text-celeste-600 dark:bg-slate-800 dark:text-celeste hover:underline">{r}</a>)}</div>
              </div>
            )}
            {adentro.length > 0 && (
              <div className={B}>
                <h2 className="font-extrabold">Qué hay adentro <span className="text-slate-500 font-medium">({adentro.length})</span></h2>
                <div className="grid sm:grid-cols-2 gap-2">{adentro.map((x) => (
                  <a key={x.id} href={`/ficha/e${x.id}/`} className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 hover:border-celeste-600">
                    <b className="text-sm">{x.name}</b><div className="text-xs text-slate-500">{x.category}</div>
                    {x.dentro.detalle && <div className="text-sm mt-1">{x.dentro.detalle}</div>}
                  </a>
                ))}</div>
              </div>
            )}
            {esLugar && (equipo.length > 0 || (item.subtipo !== "shopping" && !item.tiendaPropia)) && (
              <div className={B}>
                <h2 className="font-extrabold">Profesionales que atienden acá {equipo.length > 0 && <span className="text-slate-400 font-medium">({equipo.length})</span>}</h2>
                {equipo.length ? (
                  <div className="grid sm:grid-cols-2 gap-2">{equipo.map((x) => (
                    <a key={x.id} href={`/ficha/e${x.id}`} className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 hover:border-celeste-600">
                      <b className="text-sm">{x.name}</b><div className="text-xs text-slate-500">{x.category}</div>
                      {sedeEn(x)?.piso && <div className="text-sm mt-1">{sedeEn(x).piso}</div>}
                      {sedeEn(x) && resumenHorario(sedeEn(x).horarios) && <div className="text-xs text-menta-700 dark:text-menta mt-1">Acá: {resumenHorario(sedeEn(x).horarios)}</div>}
                    </a>
                  ))}</div>
                ) : <p className="text-sm text-slate-500">Todavía no hay profesionales cargados en este lugar.</p>}
              </div>
            )}
            {sedes.length > 0 && (
              <div className={B}><h2 className="font-extrabold">Dónde atiende</h2>
                <div className="grid gap-2">{sedes.map((sd, k) => {
                  const obras = sd.mismasObras ? item.insurances || [] : sd.obras || [];
                  const Tit = sd.lugar ? "a" : "div";
                  return (
                    <Tit key={k} {...(sd.lugar ? { href: `/ficha/e${sd.lugar.id}` } : {})} className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 flex flex-col gap-1 hover:border-celeste-600">
                      <b className="text-sm">{sd.nombre}{sd.piso && <span className="font-normal"> · {sd.piso}</span>}</b>
                      {(sd.direccion || sd.lugar?.address) && <span className="text-xs text-slate-500">📍 {sd.direccion || sd.lugar.address}</span>}
                      {resumenHorario(sd.horarios) && <span className="text-xs">🕒 {resumenHorario(sd.horarios)}</span>}
                      {sd.telefono && <span className="text-xs">📞 {sd.telefono}</span>}
                      {obras.length > 0 && <span className="text-xs text-menta-700 dark:text-menta">Obras sociales: {obras.join(", ")}</span>}
                    </Tit>
                  );
                })}</div>
              </div>
            )}
            {(item.insurances || []).length > 0 && (
              <div className={B}><h2 className="font-extrabold">Obras sociales</h2>
                <div className="flex flex-wrap gap-2">{item.insurances.map((i) => <span key={i} className="text-sm font-bold px-3 py-1 rounded-full bg-menta-50 text-menta-700">{i}</span>)}</div>
              </div>
            )}
            {(item.mediosPago || []).length > 0 && <div className={B}><h2 className="font-extrabold">Medios de pago</h2><MediosPago medios={item.mediosPago} obrasSociales={item.insurances || []} /></div>}
            {(fotos.length > 0 || !item.tiendaPropia) && <div className={B}>
              <h2 className="font-extrabold">Fotos {fotos.length > 0 && <span className="text-slate-400 font-medium">{fotos.length}</span>}</h2>
              {fotos.length ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{fotos.map((f, i) => (
                  <a key={i} href={f} target="_blank" rel="noopener noreferrer"><img src={f} alt={`${item.name}, foto ${i + 1}`} loading="lazy" className="w-full aspect-[4/3] object-cover rounded-xl" /></a>
                ))}</div>
              ) : <p className="text-sm text-slate-500 flex items-center gap-2"><ImagePlus className="w-5 h-5 shrink-0" /> Todavía no hay fotos. Si sos responsable, pedí administrar la ficha y sumalas.</p>}
            </div>}
            {(item.tags || []).length > 0 && <div className={B}><h2 className="font-extrabold">Etiquetas</h2><div className="flex flex-wrap gap-2">{item.tags.map((t) => <a key={t} href={`/buscar/?q=${encodeURIComponent(t)}`} className="text-sm px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:underline">{t}</a>)}</div></div>}
            <Resenas ficha={id} demo={!!item.demo} className={B} />
            {!item.demo && !item.tiendaPropia && <PedirAdministrar ficha={id} nombre={item.name} />}
          </section>

          <aside className="flex flex-col gap-4">
            {item.horarios && (
              <div className={`${B} text-sm gap-1`}>
                <h2 className="font-extrabold text-base mb-1">Horarios</h2>
                {filasHorario(item).map((f) => (
                  <p key={f.dia} className={`flex justify-between gap-3 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0 ${f.hoy ? "font-extrabold" : ""}`}>
                    <span>{f.dia}{f.hoy ? " (hoy)" : ""}</span><span className={f.texto === "Cerrado" ? "text-slate-400" : ""}>{f.texto}</span>
                  </p>
                ))}
              </div>
            )}
            {!item.horarios && item.hours && <div className={`${B} text-sm`}><h2 className="font-extrabold text-base">Horarios</h2><p>{item.hours}</p></div>}
            {suyos.length > 0 && (
              <div className={`${B} text-sm`}>
                <h2 className="font-extrabold text-base">Productos y servicios</h2>
                {suyos.map((p) => (
                  <a key={p.id} href={`/mercado/producto?id=${p.id}`} className="flex items-start justify-between gap-3 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0 hover:underline">
                    <span className="min-w-0">{p.name}{p.demo && <span className="ml-1.5 text-xs font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 no-underline">Demo</span>}</span>
                    <span className="shrink-0 font-extrabold">{Number(p.price) > 0 ? `$${Number(p.price).toLocaleString("es-AR")}` : "Consultar"}</span>
                  </a>
                ))}
                {todos.length > suyos.length && <a href={`/mercado/?negocio=${id}`} className="font-bold text-celeste-600 dark:text-celeste hover:underline">Ver los {todos.length} en el Market →</a>}
              </div>
            )}
            {(soloOnline(item) || envio || tienda) && (
              <div className={`${B} text-sm`}>
                <h2 className="font-extrabold text-base">{soloOnline(item) ? "Tienda online" : "Envíos y compra online"}</h2>
                {envio && <p className="flex items-start gap-1.5"><Truck className="w-4 h-4 mt-0.5 shrink-0 text-menta-700" /> <span>{envio}{ventaDe(item).costo && ` · ${ventaDe(item).costo}`}</span></p>}
                {soloOnline(item) && <p className="text-slate-500">No tiene un local para ir a comprar.</p>}
                {tienda && <a href={tienda} target="_blank" rel="noopener noreferrer nofollow" className="self-start h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold flex items-center">Ir a la tienda</a>}
              </div>
            )}
            {!soloOnline(item) && <div className={`${B} text-sm`}>
              <h2 className="font-extrabold text-base">Dónde queda</h2>
              {item.lat && <MiniMap lat={item.lat} lng={item.lng} color={st.color} glyph={st.glyph} label={item.name} address={item.address} height={220} />}
              <p className="flex items-start gap-1.5"><MapPin className="w-4 h-4 mt-0.5 shrink-0 text-menta-700" /> {[textoDentro(dentro), item.address, ...[item.localidad, item.zone].filter((x, i, a) => x && a.indexOf(x) === i && !(item.address || "").includes(x))].filter(Boolean).join(", ") || "Dirección sin cargar"}</p>
              {item.address && !item.lat && <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="self-start h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold flex items-center">Cómo llegar</a>}
            </div>}
            {!item.demo && item.zone && guiaDe(item) && (
              <a href={`/guia/${slugGuia(guiaDe(item))}/${slugGuia(item.provincia || "Mendoza")}/${slugGuia(item.zone)}/`} className="text-sm font-bold text-menta-700 dark:text-menta hover:underline">
                Más {guiaDe(item).toLowerCase()} en {item.zone} →
              </a>
            )}
            {!item.demo && <Banner espacio="ficha-lateral" zona={item.zone || ""} />}
            <AvisarError ficha={id} nombre={item.name} />
          </aside>
        </div>

        {parecidos.length > 0 && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">Parecidos a {item.name}</h2><a href={`/buscar/?q=${encodeURIComponent(capaLabel)}${item.zone ? `&donde=${encodeURIComponent(item.zone)}` : ""}`} className="text-sm font-bold hover:underline">Ver todos →</a></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">{parecidos.map((x) => (
              <a key={x.id} href={link(x)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-celeste-600">
                <b className="text-sm">{x.name}</b><div className="text-xs text-slate-500">{[x.category, x.zone].filter(Boolean).join(" · ")}</div>
              </a>
            ))}</div>
          </section>
        )}
      </main>
    </div>
  );
}

const conGuardia = (e) => e.guardia === true || /^s[ií]$/i.test(String(e.guardia || "")) || /guardia|24\s*h/i.test(`${e.hours || ""} ${e.category || ""}`);

// "¿Algún dato está mal?": manda un aviso al equipo (queda en Pedidos del superadmin)
function AvisarError({ ficha, nombre }) {
  const [open, setOpen] = useState(false);
  const [txt, setTxt] = useState("");
  const [email, setEmail] = useState("");
  const [estado, setEstado] = useState("");
  const [enviando, setEnviando] = useState(false);
  const enviar = async (e) => {
    e.preventDefault(); setEnviando(true);
    try { await api("reclamo", { method: "POST", body: { ficha, nombre: "Aviso de dato incorrecto", email, rol: "Aviso de dato incorrecto", mensaje: txt } }); setEstado("ok"); }
    catch (x) { setEstado(x.message); }
    setEnviando(false);
  };
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-2 text-sm">
      <div className="flex items-center justify-between gap-2"><b>¿Algún dato está mal?</b>{!open && estado !== "ok" && <button onClick={() => setOpen(true)} className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 font-bold flex items-center gap-1.5"><Flag className="w-4 h-4" /> Avisar</button>}</div>
      {estado === "ok" ? <p className="font-bold text-menta-700 dark:text-menta">¡Gracias! Lo revisamos.</p> : open && (
        <form onSubmit={enviar} className="flex flex-col gap-2">
          <textarea required value={txt} onChange={(e) => setTxt(e.target.value)} rows={3} placeholder={`¿Qué está mal en la ficha de ${nombre}?`} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Tu email, por si necesitamos preguntarte" className="h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent" />
          <button disabled={enviando} className="self-start h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold disabled:opacity-60">{enviando ? "Enviando..." : "Enviar aviso"}</button>
          {estado && <p className="text-red-600 font-bold">{estado}</p>}
        </form>
      )}
    </div>
  );
}
