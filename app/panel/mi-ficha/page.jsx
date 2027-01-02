"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, Plus, Trash2, Upload, ArrowLeft, ArrowRight, ExternalLink, Search } from "lucide-react";
import SiteHeader from "../../../components/SiteHeader";
import { api, hasAdminToken } from "../../../lib/api";
import ListaMarcas from "../../../components/ListaMarcas";
import CategoriaSelect from "../../../components/CategoriaSelect";
import DentroDe from "../../../components/DentroDe";
import Etiquetas from "../../../components/Etiquetas";
import EspecialidadesSelect from "../../../components/EspecialidadesSelect";
import PuntoDireccion, { campoDireccion, esperarPuntos } from "../../../components/PuntoDireccion";
import { OBRAS_SOCIALES } from "../../../lib/obrasSociales";
import { DIAS } from "../../../lib/horarios";
import HuellaCard from "../../../components/HuellaCard";
import { limites } from "../../../lib/planes";
import useAppData from "../../../lib/useAppData";
import { loadAppData } from "../../../lib/store";
import { subirFotoProducto, syncDirectorio } from "../../../lib/api";
import DatosProducto, { aOtros, deOtros } from "../../../components/DatosProducto";
import FotosProducto, { MAX_FOTOS, alFrente } from "../../../components/FotosProducto";
import { achicarFoto } from "../../../lib/foto";
import { CONDICIONES, MARCAS } from "../../../lib/producto";
import { DEPARTAMENTOS } from "../../../lib/departamentos";
import { completarUbicacion, lugaresPara } from "../../../lib/dentro";
import ReglasWhatsapp from "../../../components/ReglasWhatsapp";
import { soloOnline, ventaDe } from "../../../lib/venta";
import { linkWhatsapp } from "../../../lib/contacto";
import { PROVINCIAS } from "../../../lib/provincia";
import { SERVICIOS_INFANTIL } from "../../../lib/infantil";
import { CompletarDesdeLink } from "../../../components/CargarDesdeLink";
import { completarFicha, tomarPase } from "../../../lib/lugares";

// Panel para que el responsable de una ficha (negocio, centro, hospital o profesional)
// cambie textos, ubicación, horarios, fotos, servicios, obras sociales y productos.
const SERVICIOS = ["Guardia 24 hs", "Turnos online", "Videollamada", "Atención a domicilio", "Estacionamiento", "Acceso para silla de ruedas", "Baño accesible", "Wifi", "Sala de espera climatizada", "Envíos a domicilio", "Laboratorio", "Imágenes", "Farmacia", ...SERVICIOS_INFANTIL];
const inp = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm w-full";
const card = "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3";
const btn = "h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60";
const btn2 = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5 disabled:opacity-60";
const TK = "salud_argentina_token_v1", ATK = "salud_argentina_admin_token_v1";

export default function MiFicha() {
  const [data] = useAppData();
  // Todas las instituciones y negocios de la base (sin filtrar por provincia), para elegir las sedes
  const [lugaresDB, setLugaresDB] = useState([]);
  useEffect(() => {
    const cargarLugares = () => setLugaresDB(loadAppData().entities || []);
    syncDirectorio().finally(cargarLugares);
    window.addEventListener("salud:data", cargarLugares);
    return () => window.removeEventListener("salud:data", cargarLugares);
  }, []);
  const [admin, setAdmin] = useState(false);
  const [fichas, setFichas] = useState(null);
  const [id, setId] = useState(null);
  const [f, setF] = useState(null);
  const ultima = useRef(null); ultima.current = f; // al guardar, el punto puede haber llegado recién
  const punto = useRef(null);
  const [prods, setProds] = useState([]);
  const [lim, setLim] = useState(limites());
  const [solo, setSolo] = useState(null); // ?producto=5: se edita solo ese, sin el resto de la ficha
  const [err, setErr] = useState("");
  const [pedidos, setPedidos] = useState(0); // turnos que esperan respuesta
  const [msg, setMsg] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const url = new URLSearchParams(window.location.search), qid = Number(url.get("id")) || null;
    setSolo(Number(url.get("producto")) || null);
    const a = hasAdminToken() && !!qid; setAdmin(a);
    if (a) { setFichas([]); setId(qid); return; }
    if (!localStorage.getItem(TK)) { setErr("login"); return; }
    api("mi/fichas").then((r) => { setFichas(r.fichas); if (r.fichas.length) setId(qid && r.fichas.some((x) => +x.id === qid) ? qid : +r.fichas[0].id); }).catch((x) => setErr(x.message));
  }, []);
  const cargar = (fid) => api(`mi/ficha&id=${fid}`, { admin }).then((r) => { setF({ horarios: {}, servicios: [], insurances: [], sedes: [], tags: [], ...r.ficha }); setProds(r.productos); setLim(r.limites); setPedidos(r.turnos_pendientes || 0); }).catch((x) => setErr(x.message));
  useEffect(() => { if (id) cargar(id); }, [id, admin]);
  // La ficha aparece después de cargar: recién ahí se puede bajar a #datos, #donde o #productos.
  const lista = !!f;
  useEffect(() => { if (lista && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); }, [lista]);

  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const esPro = f?.type === "profesional";
  // Lo que se trae de un link completa solo los campos vacíos. Un profesional tiene la dirección y los horarios en cada lugar donde atiende.
  const completar = (datos) => {
    const { ficha, puestos } = completarFicha(f, esPro ? { ...datos, address: "", zone: "", horarios: {}, lat: null, dentro: null } : datos);
    setF(ficha); return puestos;
  };
  // «Completar esa ficha» del superadmin deja los datos traídos para esta ficha
  useEffect(() => {
    if (!lista || !admin) return;
    const datos = tomarPase(id); if (!datos) return;
    const n = completar(datos);
    setMsg(n.length ? `Completé: ${n.join(", ")}. Revisalo y guardá.` : "Esta ficha ya tenía todos esos datos.");
  }, [lista, admin, id]); // eslint-disable-line react-hooks/exhaustive-deps
  const guardar = async () => {
    setGuardando(true); setMsg("");
    if (await esperarPuntos()) { setMsg("Antes de guardar, mirá si el punto del mapa está bien."); setGuardando(false); return; }
    const f = ultima.current;
    const campos = {}; ["name", "category", "phone", "address", "zone", "provincia", "lat", "lng", "bio", "web", "instagram", "linkedin", "email", "whatsapp", "facebook", ...(admin ? ["subtipo", "matricula"] : []), "servicios", "tags", "insurances", "horarios", "sedes"].forEach((k) => (campos[k] = f[k] ?? (["servicios", "tags", "insurances", "sedes"].includes(k) ? [] : k === "horarios" ? {} : "")));
    if (!esPro && f.venta) campos.venta = f.venta;
    if (!esPro) {
      campos.waOculto = f.waOculto === true;
      campos.waReglas = (f.waReglas || []).filter((x) => x.valor || x.numero.trim());
      const mal = campos.waReglas.find((x) => !x.valor || !linkWhatsapp(x.numero));
      if (mal) { setMsg(mal.valor ? `Revisá el WhatsApp de ${mal.valor}: va con la característica.` : "Elegí el rubro o la marca de cada WhatsApp."); setGuardando(false); return; }
    }
    if (!esPro) campos.dentro = f.dentro || null;
    if (esPro && !admin) campos.waPublico = f.waPublico === true;
    try { await api("mi/ficha", { method: "POST", admin, body: { id, campos } }); setMsg("✓ Cambios guardados. Ya se ven en tu ficha."); }
    catch (x) { setMsg(x.message); }
    setGuardando(false);
  };

  if (err === "login") return <Marco><div className={card}><h1 className="text-xl font-extrabold">Ingresá para editar tu ficha</h1><p className="text-sm">Entrá con el mismo email con el que pediste administrar la ficha.</p><a href="/registro/?modo=ingresar" className={`${btn} self-start flex items-center`}>Ingresar o crear cuenta</a></div></Marco>;
  if (err) return <Marco><div className={card}><p className="font-bold">{err}</p></div></Marco>;
  if (fichas && !fichas.length && !admin) return <Marco><div className={card}><h1 className="text-xl font-extrabold">Todavía no administrás ninguna ficha</h1><p className="text-sm">Buscá tu lugar o tu nombre en la guía, entrá a la ficha y tocá <b>"Pedir administrar esta ficha"</b>. Cuando el equipo lo apruebe, la vas a poder editar desde acá.</p><a href="/buscar/" className={`${btn} self-start flex items-center`}>Buscar mi ficha</a><a href="/sumate/" className="text-sm font-bold underline self-start">Soy profesional y no estoy en la guía: crear mi ficha</a></div></Marco>;
  if (!f) return <Marco><p className="text-sm">Cargando...</p></Marco>;
  const recargarProductos = () => api(`mi/ficha&id=${id}`, { admin }).then((r) => setProds(r.productos)).catch((x) => setErr(x.message));
  if (solo) return <Marco subtitle="Editar producto"><UnProducto id={id} admin={admin} negocio={f.name} pid={solo} lista={prods} esPro={esPro} onChange={recargarProductos}>{!esPro && <WhatsappNegocio id={id} admin={admin} ficha={f} onGuardado={(c) => setF((x) => ({ ...x, ...c }))} />}</UnProducto></Marco>;

  return (
    <Marco>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Mi ficha</h1>
          <p className="text-sm text-slate-500">Plan <b>{f.plan || "Básico"}</b> · hasta {lim.fotos} {lim.fotos === 1 ? "foto" : "fotos"} y {lim.productos >= 100000 ? "productos ilimitados" : `${lim.productos} productos o servicios`}.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {fichas && fichas.length > 1 && <select value={id} onChange={(e) => setId(+e.target.value)} className={`${inp} w-auto`}>{fichas.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select>}
          {fichas && fichas.length > 1 && <a href="/panel/sucursales/" className="text-base font-bold text-celeste-600 underline">Precios y stock de todas tus sucursales juntas →</a>}
          {(admin || lim.productos > 0) && <a href={`/panel/cargar/?id=${id}`} className={`${btn} flex items-center gap-1.5`}><Plus className="w-4 h-4" /> Sumar producto o servicio</a>}
          {esPro && !admin && <a href={`/panel/turnos/?id=${id}`} className={`${btn} flex items-center gap-1.5`}><CalendarDays className="w-4 h-4" /> Turnos{pedidos > 0 && ` (${pedidos} ${pedidos === 1 ? "nuevo" : "nuevos"})`}</a>}
          <a href={`/ficha/e${id}/`} target="_blank" rel="noopener noreferrer" className={btn2}><ExternalLink className="w-4 h-4" /> Ver mi ficha</a>
        </div>
      </div>

      {admin && <CompletarDesdeLink ficha={f} onCompletar={completar} />}

      <section id="datos" className={`${card} scroll-mt-20`}>
        <h2 className="font-extrabold">Datos</h2>
        <div className="grid sm:grid-cols-2 gap-2">
          <L t="Nombre"><input className={inp} value={f.name || ""} onChange={(e) => set("name", e.target.value)} /></L>
          {esPro ? <L t="Especialidades"><EspecialidadesSelect valor={f.category || ""} onChange={(v) => set("category", v)} className={inp} /></L> : <L t="Rubro o especialidades"><CategoriaSelect tipo={f.type === "centro" ? "centro" : "comerciante"} valor={f.category || ""} onChange={(v) => set("category", v)} className={inp} label={false} /></L>}
          <L t="Teléfono"><input className={inp} value={f.phone || ""} onChange={(e) => set("phone", e.target.value)} placeholder="Ej: 261 555 0000" /></L>
          <L t="WhatsApp"><input className={inp} value={f.whatsapp || ""} onChange={(e) => set("whatsapp", e.target.value)} placeholder="Ej: 2615550000" /></L>
          <L t="Mail"><input type="email" className={inp} value={f.email || ""} onChange={(e) => set("email", e.target.value)} placeholder="contacto@..." /></L>
          <L t="Web"><input className={inp} value={f.web || ""} onChange={(e) => set("web", e.target.value)} placeholder="www.tusitio.com.ar" /></L>
          <L t="Instagram"><input className={inp} value={f.instagram || ""} onChange={(e) => set("instagram", e.target.value)} placeholder="@tucuenta" /></L>
          {(f.type === "profesional" || (f.type === "centro" && f.subtipo !== "farmacia")) && <L t="LinkedIn"><input className={inp} value={f.linkedin || ""} onChange={(e) => set("linkedin", e.target.value)} placeholder="linkedin.com/in/tuperfil" /></L>}
          <L t="Facebook"><input className={inp} value={f.facebook || ""} onChange={(e) => set("facebook", e.target.value)} placeholder="facebook.com/..." /></L>
          {admin && !esPro && <L t="Tipo (solo superadmin)"><select className={inp} value={f.subtipo || ""} onChange={(e) => set("subtipo", e.target.value)}>{[["", "Sin definir"], ["hospital", "Hospital"], ["clinica", "Clínica"], ["centro", "Centro médico"], ["salita", "Salita / CAPS"], ["vacunatorio", "Vacunatorio"], ["geriatrico", "Geriátrico / residencia"], ["maternidad", "Maternidad"], ["laboratorio", "Laboratorio"], ["consultorio", "Consultorio"], ["guardia", "Guardia"], ["farmacia", "Farmacia"], ["optica", "Óptica"], ["ortopedia", "Ortopedia"], ["insumos", "Insumos médicos"], ["shopping", "Centro comercial"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></L>}
          {admin && esPro && <L t="Matrícula (solo superadmin)"><input className={inp} value={f.matricula || ""} onChange={(e) => set("matricula", e.target.value)} placeholder="MP 1234" /></L>}
        </div>
        {esPro && (admin
          ? <p className="text-sm text-slate-500">{f.waPublico === true ? "El profesional aceptó mostrar su WhatsApp. Si cambiás el número, tiene que aceptarlo de nuevo." : "El WhatsApp no se ve en la ficha: lo tiene que aceptar el profesional desde su cuenta."}</p>
          : <label className="flex items-start gap-3 text-sm font-bold cursor-pointer"><input type="checkbox" checked={f.waPublico === true} onChange={(e) => set("waPublico", e.target.checked)} className="w-5 h-5 mt-0.5 shrink-0 accent-[#0E7A55]" /><span>Mostrar mi WhatsApp en mi ficha<span className="block font-normal text-slate-500">Si no lo marcás, el número no lo ve nadie. Podés cambiarlo cuando quieras.</span></span></label>)}
        {!esPro && <MostrarWhatsapp visible={f.waOculto !== true} onChange={(v) => set("waOculto", !v)} />}
        <L t={esPro ? "Sobre mí" : "Sobre el lugar"}><textarea rows={4} className={`${inp} h-auto py-2`} value={f.bio || ""} onChange={(e) => set("bio", e.target.value)} placeholder="Contá qué hacés, a quién atendés y qué te diferencia." /></L>
        <L t="Etiquetas (palabras con las que te buscan)"><Etiquetas valor={f.tags || []} onChange={(v) => set("tags", v)} sugerencias={(data.entities || []).flatMap((e) => e.tags || [])} /></L>
      </section>

      {!esPro && f.waOculto !== true && <ReglasWhatsapp valor={f.waReglas || []} onChange={(v) => set("waReglas", v)} productos={prods} className={card} />}

      {!esPro && <Venta value={f.venta} onChange={(v) => set("venta", v)} />}

      {!esPro && !soloOnline(f) && (
        <section className={card}>
          <h2 className="font-extrabold">Ubicación</h2>
          <DentroDe valor={f.dentro} onChange={(v) => set("dentro", v)} lugares={lugaresPara(f, lugaresDB)} ubicacion={f} admin={admin}
            onElegir={(l) => setF((x) => ({ ...x, ...completarUbicacion(x, l) }))} onUbicacion={(u) => setF((x) => ({ ...x, ...u }))} />
          <div className="grid sm:grid-cols-2 gap-2">
            <L t="Dirección"><input {...campoDireccion(punto)} className={inp} value={f.address || ""} onChange={(e) => set("address", e.target.value)} placeholder="Calle y número" /></L>
            <L t="Zona o departamento"><input {...campoDireccion(punto)} className={inp} value={f.zone || ""} onChange={(e) => set("zone", e.target.value)} placeholder="Ej: Godoy Cruz" /></L>
            <L t="Provincia"><select className={inp} value={f.provincia || "Mendoza"} onChange={(e) => set("provincia", e.target.value)}>{PROVINCIAS.map((x) => <option key={x}>{x}</option>)}</select></L>
          </div>
          <PuntoDireccion key={id} ref={punto} direccion={f.address} zona={f.zone} provincia={f.provincia} lat={f.lat} lng={f.lng} onCambio={(u) => setF((x) => ({ ...x, ...u }))} />
        </section>
      )}

      {esPro ? (
        <Sedes key={id} ficha={f} onPunto={(i, u) => setF((x) => puntoDeSede(x, i, u))} sedes={f.sedes || []} onChange={(v) => set("sedes", v)} lugares={lugaresDB.filter((x) => x.type !== "profesional")} obrasPerfil={f.insurances || []} />
      ) : (
        <section className={card}><h2 className="font-extrabold">Horarios</h2><Horarios value={f.horarios || {}} onChange={(v) => set("horarios", v)} /></section>
      )}

      <section className={card}>
        <h2 className="font-extrabold">Obras sociales {esPro && "que recibís"}</h2>
        <Chips opciones={OBRAS_SOCIALES} value={f.insurances || []} onChange={(v) => set("insurances", v)} />
      </section>
      {!esPro && <section className={card}><h2 className="font-extrabold">Servicios</h2><Chips opciones={SERVICIOS} value={f.servicios || []} onChange={(v) => set("servicios", v)} /></section>}

      {!admin && <HuellaCard />}

      <div className="sticky bottom-20 sm:bottom-4 z-20 flex flex-wrap items-center gap-3 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-lg">
        <button onClick={guardar} disabled={guardando} className={btn}>{guardando ? "Guardando..." : "Guardar cambios"}</button>
        {msg && <span className="text-sm font-bold">{msg}</span>}
      </div>

      <Fotos id={id} admin={admin} fotos={f.fotos || []} max={lim.fotos} onChange={(v) => set("fotos", v)} />
      <Productos id={id} admin={admin} esPro={esPro} lista={prods} max={admin ? 100000 : lim.productos} onChange={recargarProductos} />
    </Marco>
  );
}

function Marco({ children, subtitle = "Mi ficha" }) {
  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100 pb-28">
      <SiteHeader subtitle={subtitle} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">{children}</main>
    </div>
  );
}
const L = ({ t, children }) => <label className="flex flex-col gap-1 text-xs font-bold text-slate-500">{t}{children}</label>;

function Chips({ opciones, value, onChange }) {
  const [extra, setExtra] = useState("");
  const todas = [...new Set([...opciones, ...value])];
  const tog = (o) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">{todas.map((o) => (
        <button key={o} type="button" onClick={() => tog(o)} aria-pressed={value.includes(o)} className={`px-3 py-1.5 rounded-full text-sm font-semibold ${value.includes(o) ? "bg-menta text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>{value.includes(o) ? "✓ " : ""}{o}</button>
      ))}</div>
      <form onSubmit={(e) => { e.preventDefault(); if (extra.trim()) { onChange([...value, extra.trim()]); setExtra(""); } }} className="flex gap-2">
        <input value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="Agregar otra" className={`${inp} max-w-xs`} /><button className={btn2}><Plus className="w-4 h-4" /> Sumar</button>
      </form>
    </div>
  );
}

// Cómo vende el negocio: local, envíos y tienda online. De acá sale lo que ve la gente en cada producto.
function Venta({ value, onChange }) {
  const v = ventaDe({ venta: value });
  const set = (k, x) => onChange({ ...v, [k]: x });
  const op = "flex items-start gap-3 text-sm font-bold cursor-pointer";
  return (
    <section id="venta" className={`${card} scroll-mt-20`}>
      <h2 className="font-extrabold">Cómo vendés</h2>
      <p className="text-sm text-slate-500 -mt-2">Así la gente encuentra tus productos aunque no tengas un local cerca.</p>
      <label className={op}><input type="checkbox" checked={v.local} onChange={(e) => set("local", e.target.checked)} className="w-5 h-5 mt-0.5 shrink-0 accent-[#0E7A55]" /><span>Tengo un local para ir a comprar<span className="block font-normal text-slate-500">Si vendés solo por internet, desmarcalo: no vas a salir en el mapa y tus productos van a «Envío a domicilio».</span></span></label>
      <L t="Envíos a domicilio"><select className={inp} value={v.envio} onChange={(e) => set("envio", e.target.value)}><option value="">No hago envíos, o solo en algunos productos</option><option value="zonas">Envío a algunas zonas de Mendoza</option><option value="pais">Envío a todo el país</option></select></L>
      {!v.local && !v.envio && <p className="text-sm font-bold text-amber-800 bg-amber-50 rounded-xl p-3">Elegí a dónde enviás. Sin local ni envíos, nadie va a saber cómo recibir tus productos.</p>}
      {v.envio === "zonas" && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold text-slate-500">¿A qué zonas?</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => set("zonas", v.zonas.length === DEPARTAMENTOS.length ? [] : [...DEPARTAMENTOS])} aria-pressed={v.zonas.length === DEPARTAMENTOS.length} className={`px-3 py-1.5 rounded-full text-sm font-bold ${v.zonas.length === DEPARTAMENTOS.length ? "bg-menta text-noche" : "border border-slate-300 dark:border-slate-700"}`}>Toda Mendoza</button>
            {DEPARTAMENTOS.map((z) => <button key={z} type="button" aria-pressed={v.zonas.includes(z)} onClick={() => set("zonas", v.zonas.includes(z) ? v.zonas.filter((x) => x !== z) : [...v.zonas, z])} className={`px-3 py-1.5 rounded-full text-sm font-semibold ${v.zonas.includes(z) ? "bg-menta text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>{v.zonas.includes(z) ? "✓ " : ""}{z}</button>)}
          </div>
        </div>
      )}
      <div className="grid sm:grid-cols-2 gap-2">
        {v.envio && <L t="Costo del envío (opcional)"><input className={inp} value={v.costo} onChange={(e) => set("costo", e.target.value)} placeholder="Ej: gratis desde $30.000" /></L>}
        <L t="Tienda online (opcional)"><input className={inp} value={v.tienda} onChange={(e) => set("tienda", e.target.value)} placeholder="www.tutienda.com.ar" /></L>
      </div>
    </section>
  );
}

// Días con hasta 2 franjas (ej. 9 a 13 y 16 a 20)
function Horarios({ value, onChange }) {
  const upd = (d, fr) => { const v = { ...value }; if (fr && fr.length) v[d] = fr; else delete v[d]; onChange(v); };
  const copiarLunes = () => { if (!value.Lun) return; const v = { ...value }; ["Mar", "Mié", "Jue", "Vie"].forEach((d) => (v[d] = value.Lun.map((x) => [...x]))); onChange(v); };
  const t = "h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";
  return (
    <div className="flex flex-col gap-2">
      {DIAS.map((d) => {
        const fr = value[d] || [];
        return (
          <div key={d} className="flex flex-wrap items-center gap-2 text-sm">
            <label className="w-20 flex items-center gap-2 font-bold"><input type="checkbox" checked={fr.length > 0} onChange={(e) => upd(d, e.target.checked ? [["09:00", "13:00"]] : [])} /> {d}</label>
            {fr.length === 0 && <span className="text-slate-400">Cerrado</span>}
            {fr.map(([a, b], i) => (
              <span key={i} className="flex items-center gap-1">
                <input type="time" value={a} onChange={(e) => upd(d, fr.map((x, j) => (j === i ? [e.target.value, x[1]] : x)))} className={t} /> a
                <input type="time" value={b} onChange={(e) => upd(d, fr.map((x, j) => (j === i ? [x[0], e.target.value] : x)))} className={t} />
                <button type="button" onClick={() => upd(d, fr.filter((_, j) => j !== i))} aria-label="Quitar franja" className="p-1 text-slate-400"><Trash2 className="w-4 h-4" /></button>
              </span>
            ))}
            {fr.length > 0 && fr.length < 2 && <button type="button" onClick={() => upd(d, [...fr, ["16:00", "20:00"]])} className="h-9 px-3 rounded-full border border-slate-300 dark:border-slate-700 font-bold">+ Otro horario (ej. de tarde)</button>}
          </div>
        );
      })}
      <button type="button" onClick={copiarLunes} className="self-start text-xs font-bold text-celeste-600">Copiar el lunes a martes–viernes</button>
    </div>
  );
}

// El punto de la ficha de un profesional es el de su primer lugar; los demás guardan el suyo
function puntoDeSede(f, i, { zone, ...punto }) {
  const sedes = f.sedes.map((s, j) => (j === i ? { ...s, ...punto } : s));
  if (i > 0 && f.lat) return { ...f, sedes };
  return { ...f, sedes, ...punto, address: sedes[i].direccion || f.address, zone: zone || f.zone };
}

// Profesional: cada lugar donde atiende, con horarios y obras sociales propias
function Sedes({ ficha, onPunto, sedes, onChange, lugares, obrasPerfil }) {
  const [q, setQ] = useState("");
  const puntos = useRef([]); // un mapa por cada lugar propio
  const refDe = (i) => (puntos.current[i] ||= { current: null });
  const norm = (t) => (t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const sug = q.length > 2 ? lugares.filter((x) => norm(x.name).includes(norm(q))).slice(0, 6) : [];
  const upd = (i, k, v) => onChange(sedes.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const sumar = (s) => { onChange([...sedes, { horarios: {}, mismasObras: true, obras: [], ...s }]); setQ(""); };
  return (
    <section id="donde" className={`${card} scroll-mt-20`}>
      <h2 className="font-extrabold">Dónde atendés</h2>
      <p className="text-sm text-slate-500 -mt-2">Sumá cada lugar: tu consultorio, clínicas u hospitales. En cada uno ponés los días y horarios, y qué obras sociales recibís ahí.</p>
      {sedes.map((s, i) => (
        <div key={i} className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 grid sm:grid-cols-2 gap-2">
              <L t="Lugar"><input className={inp} value={s.nombre || ""} onChange={(e) => upd(i, "nombre", e.target.value)} disabled={!!s.lugarId} /></L>
              <L t="Dirección"><input {...(s.lugarId ? {} : campoDireccion(refDe(i)))} className={inp} value={s.direccion || ""} onChange={(e) => upd(i, "direccion", e.target.value)} disabled={!!s.lugarId} /></L>
              <L t="Teléfono para turnos ahí (opcional)"><input className={inp} value={s.telefono || ""} onChange={(e) => upd(i, "telefono", e.target.value)} /></L>
              <L t="Piso, local o consultorio (opcional)"><input className={inp} maxLength={120} value={s.piso || ""} onChange={(e) => upd(i, "piso", e.target.value)} placeholder="Ej: 2.º piso, consultorio 5" /></L>
            </div>
            <button type="button" onClick={() => onChange(sedes.filter((_, j) => j !== i))} aria-label="Quitar lugar" className="p-2 text-slate-400"><Trash2 className="w-5 h-5" /></button>
          </div>
          {s.lugarId && <p className="text-xs text-menta-700 font-bold">✓ Vinculado a la ficha del lugar: vas a aparecer en "Profesionales que atienden acá".</p>}
          {!s.lugarId && <PuntoDireccion key={`${i}-${sedes.length}`} ref={refDe(i)} direccion={s.direccion} zona={i === 0 ? ficha.zone : ""} provincia={ficha.provincia} onCambio={(u) => onPunto(i, u)}
            {...(s.lat ? { lat: s.lat, lng: s.lng } : i === 0 && s.direccion && s.direccion === ficha.address ? { lat: ficha.lat, lng: ficha.lng } : {})} />}
          <b className="text-sm">Horarios en este lugar</b>
          <Horarios value={s.horarios || {}} onChange={(v) => upd(i, "horarios", v)} />
          <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={!!s.mismasObras} onChange={(e) => upd(i, "mismasObras", e.target.checked)} /> Recibo las mismas obras sociales que en mi perfil{obrasPerfil.length ? ` (${obrasPerfil.length})` : ""}</label>
          {!s.mismasObras && <Chips opciones={OBRAS_SOCIALES} value={s.obras || []} onChange={(v) => upd(i, "obras", v)} />}
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <L t="Sumar un lugar"><input className={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscá la clínica, hospital o consultorio por nombre" /></L>
        {sug.map((x) => <button key={x.id} type="button" onClick={() => sumar({ lugarId: x.id, nombre: x.name, direccion: x.address || "" })} className="text-left text-sm px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-celeste-50">{x.name} <span className="text-slate-500">· {x.address || x.zone}</span></button>)}
        {q.length > 2 && <button type="button" onClick={() => sumar({ nombre: q })} className={`${btn2} self-start`}><Plus className="w-4 h-4" /> No está en la guía: sumar "{q}" (ej. mi consultorio)</button>}
      </div>
    </section>
  );
}

function Fotos({ id, admin, fotos, max, onChange }) {
  const [subiendo, setSubiendo] = useState(false);
  const [err, setErr] = useState("");
  const token = () => (admin ? localStorage.getItem(ATK) : localStorage.getItem(TK));
  const subir = async (files) => {
    setSubiendo(true); setErr("");
    let lista = fotos;
    for (const file of [...files]) {
      if (lista.length >= max) { setErr(`Tu plan permite hasta ${max} ${max === 1 ? "foto" : "fotos"}.`); break; }
      const fd = new FormData(); fd.append("id", id); fd.append("foto", file);
      try {
        const res = await fetch("/api/?r=mi%2Ffoto", { method: "POST", headers: { Authorization: `Bearer ${token()}`, "X-Sa-Token": token() }, body: fd });
        const r = await res.json(); if (!r.ok) throw new Error(r.error); lista = r.fotos; onChange(lista);
      } catch (x) { setErr(x.message || "No se pudo subir la foto"); break; }
    }
    setSubiendo(false);
  };
  const borrar = async (url) => { try { const r = await api("mi/foto-borrar", { method: "POST", admin, body: { id, url } }); onChange(r.fotos); } catch (x) { setErr(x.message); } };
  const mover = async (i, d) => { const n = [...fotos]; [n[i], n[i + d]] = [n[i + d], n[i]]; try { const r = await api("mi/fotos-orden", { method: "POST", admin, body: { id, fotos: n } }); onChange(r.fotos); } catch (x) { setErr(x.message); } };
  return (
    <section className={card}>
      <div className="flex items-center justify-between gap-2 flex-wrap"><h2 className="font-extrabold">Fotos <span className="text-slate-400 font-medium">{fotos.length} de {max}</span></h2>
        <label className={`${btn} flex items-center gap-1.5 cursor-pointer ${subiendo || fotos.length >= max ? "opacity-60 pointer-events-none" : ""}`}><Upload className="w-4 h-4" /> {subiendo ? "Subiendo..." : "Subir fotos"}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => e.target.files.length && subir(e.target.files)} /></label></div>
      <p className="text-xs text-slate-500 -mt-2">La primera es la portada de tu ficha. JPG, PNG o WEBP de hasta 6 MB. Se guardan apenas las subís.</p>
      {err && <p className="text-sm font-bold text-red-600">{err}</p>}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{fotos.map((u, i) => (
        <div key={u} className="relative group">
          <img src={u} alt={`Foto ${i + 1}`} className="w-full aspect-[4/3] object-cover rounded-xl" />
          {i === 0 && <span className="absolute top-1 left-1 text-xs font-extrabold bg-menta text-noche px-1.5 py-0.5 rounded">Portada</span>}
          <div className="absolute bottom-1 right-1 flex gap-1">
            {i > 0 && <button onClick={() => mover(i, -1)} aria-label="Mover antes" className="p-1.5 rounded-lg bg-white/90 text-noche"><ArrowLeft className="w-4 h-4" /></button>}
            {i < fotos.length - 1 && <button onClick={() => mover(i, 1)} aria-label="Mover después" className="p-1.5 rounded-lg bg-white/90 text-noche"><ArrowRight className="w-4 h-4" /></button>}
            <button onClick={() => borrar(u)} aria-label="Borrar foto" className="p-1.5 rounded-lg bg-white/90 text-red-600"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
      ))}</div>
    </section>
  );
}

// De dónde vino: a la lista de productos del panel (con sus filtros) o a la página del producto. Si no, a la ficha del negocio.
function volverA(id, pid) {
  try {
    const u = new URL(document.referrer);
    if (u.origin === window.location.origin) {
      if (u.pathname.startsWith("/panel/superadmin/productos")) return { href: `${u.pathname}${u.search}#p${pid}`, texto: "Volver a la lista" };
      if (u.pathname.startsWith("/mercado/producto")) return { href: u.pathname + u.search, texto: "Volver al producto" };
    }
  } catch {}
  return { href: `/panel/mi-ficha/?id=${id}#productos`, texto: "Ver todos los productos" };
}

// El botón se puede apagar sin borrar el número
const MostrarWhatsapp = ({ visible, onChange }) => (
  <label className="flex items-start gap-3 text-sm font-bold cursor-pointer min-h-11"><input type="checkbox" checked={visible} onChange={(e) => onChange(e.target.checked)} className="w-5 h-5 mt-0.5 shrink-0 accent-[#0E7A55]" /><span>Mostrar el botón de WhatsApp en todo el negocio<span className="block font-normal text-slate-500">Si lo apagás, no sale en la ficha ni en ningún producto. El número queda guardado.</span></span></label>
);

// El WhatsApp es del negocio, no de cada producto: se carga una vez y sale en todos
function WhatsappNegocio({ id, admin, ficha, onGuardado }) {
  const [v, setV] = useState(ficha.whatsapp || "");
  const [visible, setVisible] = useState(ficha.waOculto !== true);
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const prendido = ficha.waOculto !== true, guardado = ficha.whatsapp || "", numero = guardado || ficha.phone;
  const guardar = async (e) => {
    e.preventDefault(); setMsg(""); setErr("");
    const n = v.trim();
    if (n && !linkWhatsapp(n)) { setErr("Escribilo con la característica. Ej: 261 555 1234"); return; }
    setOcupado(true);
    try { await api("mi/ficha", { method: "POST", admin, body: { id, campos: { whatsapp: n, waOculto: !visible } } }); onGuardado({ whatsapp: n, waOculto: !visible }); setV(n); setMsg("✓ Guardado"); syncDirectorio(true); }
    catch (x) { setErr(x.message); }
    setOcupado(false);
  };
  return (
    <form onSubmit={guardar} className={card}>
      <div><h2 className="font-extrabold">WhatsApp para consultas</h2><p className="text-sm text-slate-500">Es el de {ficha.name} y sale en todos sus productos, salvo en los que tengan otro número.</p></div>
      <a href={`/panel/mi-ficha/?id=${id}#whatsapp`} className="self-start min-h-11 flex items-center text-sm font-bold text-celeste-600 dark:text-celeste underline">Poner otro número para un rubro o una marca</a>
      {!prendido && <p className="text-sm font-bold bg-slate-100 dark:bg-slate-800 rounded-xl p-3">El botón está apagado: no sale en ningún producto.</p>}
      {prendido && !linkWhatsapp(numero) && <p className="text-sm font-bold bg-amber-50 text-amber-800 rounded-xl p-3">Falta cargarlo: hoy sus productos no tienen el botón para consultar.</p>}
      {prendido && !guardado && linkWhatsapp(numero) && <p className="text-sm">Ahora se usa el teléfono del negocio: {ficha.phone}</p>}
      <MostrarWhatsapp visible={visible} onChange={(x) => { setVisible(x); setMsg(""); setErr(""); }} />
      <div className="flex flex-wrap gap-2">
        <input type="tel" maxLength={40} value={v} onChange={(e) => { setV(e.target.value); setMsg(""); setErr(""); }} aria-label="WhatsApp del negocio" placeholder="Ej: 261 555 1234" className={`${inp} !w-auto flex-[1_1_180px] !text-base`} />
        <button disabled={ocupado || (v.trim() === guardado && visible === prendido)} className={`${btn} !h-11`}>{ocupado ? "Guardando..." : "Guardar WhatsApp"}</button>
      </div>
      {msg && <p role="status" className="text-sm font-bold">{msg}</p>}
      {err && <p role="alert" className="text-sm font-bold text-red-600">{err}</p>}
    </form>
  );
}

// Editar un solo producto: lo que abre «Editar» desde la página del producto o desde la lista del panel
function UnProducto({ id, admin, negocio, pid, lista, esPro, onChange, children }) {
  const [volver] = useState(() => volverA(id, pid));
  const p = lista.find((x) => x.id === pid);
  return (
    <>
      <a href={volver.href} className="self-start min-h-11 text-base font-bold text-celeste-600 dark:text-celeste flex items-center gap-1"><ArrowLeft className="w-5 h-5" /> {volver.texto}</a>
      {p ? (
        <>
          <div><h1 className="text-2xl sm:text-3xl font-extrabold break-words">{p.name}</h1><p className="text-sm text-slate-500">{p.tipo === "servicio" ? "Servicio" : "Producto"} de <a href={`/panel/mi-ficha/?id=${id}#productos`} className="font-bold underline">{negocio}</a></p></div>
          <Productos id={id} admin={admin} lista={lista} max={100000} onChange={onChange} solo={p} esPro={esPro} />
          {children}
        </>
      ) : <div className={card}><p className="font-bold">No encontramos ese producto en {negocio}. Puede que lo hayan borrado.</p></div>}
    </>
  );
}

const sinTildes = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function Productos({ id, admin, lista, max, onChange, solo, esPro }) {
  const [ed, setEd] = useState(() => (solo ? { ...solo, otros: aOtros(solo.atributos) } : null));
  const [listo, setListo] = useState(false);
  const [q, setQ] = useState("");
  const palabras = sinTildes(q).split(/\s+/).filter(Boolean);
  const visibles = lista.filter((p) => ed?.id === p.id || palabras.every((w) => sinTildes(`${p.name} ${p.marca || ""} ${p.category || ""}`).includes(w)));
  const [ocupado, setOcupado] = useState(false);
  const [err, setErr] = useState("");
  const guardar = async (p) => {
    if (!esPro && !p.sinWhatsapp && String(p.whatsapp || "").trim() && !linkWhatsapp(p.whatsapp)) { setListo(false); setErr("Escribí el WhatsApp del producto con la característica. Ej: 261 555 1234"); return; }
    setOcupado(true); setErr(""); setListo(false);
    try { await api("mi/producto", { method: "POST", admin, body: { id, producto: { ...p, atributos: deOtros(p.otros) } } }); if (solo) setListo(true); else setEd(null); onChange(); } catch (x) { setErr(x.message); }
    setOcupado(false);
  };
  const borrar = async (pid) => { setOcupado(true); try { await api("mi/producto-borrar", { method: "POST", admin, body: { id, producto: pid } }); onChange(); } catch (x) { setErr(x.message); } setOcupado(false); };
  const ilim = max >= 100000;
  const [subiendo, setSubiendo] = useState(false);
  const fotosDe = (p) => (p.fotos?.length ? p.fotos : p.foto ? [p.foto] : []);
  const conFotos = (fotos) => ({ fotos, foto: fotos[0] || "" });
  const subirFotos = async (files, p, set) => {
    setSubiendo(true); setErr("");
    let fotos = fotosDe(p);
    try { for (const f of files.slice(0, MAX_FOTOS - fotos.length)) { fotos = [...fotos, await subirFotoProducto(id, (await achicarFoto(f)).blob, admin)]; const n = fotos; set((x) => ({ ...x, ...conFotos(n) })); } }
    catch (x) { setErr(x.message || "No se pudo subir la foto"); }
    setSubiendo(false);
  };
  const t = "h-10 px-2 w-full min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-normal text-noche dark:text-slate-100";
  // Se llama como función (no como <Componente/>) para que los campos no pierdan el foco al escribir
  const fila = (p, set) => (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <L t="Tipo"><select value={p.tipo} onChange={(e) => set({ ...p, tipo: e.target.value })} className={t}><option value="producto">Producto</option><option value="servicio">Servicio</option></select></L>
        <div className="col-span-2 sm:col-span-3 order-first grid"><L t="Nombre"><input value={p.name} onChange={(e) => set({ ...p, name: e.target.value })} placeholder="Ej: Consulta, Andador" className={t} /></L></div>
        <CategoriaSelect tipo={p.tipo} valor={p.category || ""} onChange={(v) => set({ ...p, category: v })} className={t} />
        <L t="Precio $"><input type="number" min="0" value={p.price} onChange={(e) => set({ ...p, price: e.target.value })} className={t} /></L>
        {p.tipo === "producto" ? <L t="Stock"><input type="number" min="0" value={p.stock} onChange={(e) => set({ ...p, stock: e.target.value })} className={t} /></L> : <span />}
      </div>
      <FotosProducto fotos={fotosDe(p)} ocupado={subiendo} onAgregar={(fs) => subirFotos(fs, p, set)} onQuitar={(i) => set({ ...p, ...conFotos(fotosDe(p).filter((_, j) => j !== i)) })} onPortada={(i) => set({ ...p, ...conFotos(alFrente(fotosDe(p), i)) })} />
      {subiendo && <p role="status" className="text-sm font-bold">Subiendo...</p>}
      <DatosProducto p={p} categoria={p.category} servicio={p.tipo === "servicio"} onChange={(c) => set({ ...p, ...c })}>
        {p.tipo === "producto" && <select value={p.condicion || ""} onChange={(e) => set({ ...p, condicion: e.target.value })} aria-label="Condición" className={t}><option value="">Condición</option>{CONDICIONES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>}
        {p.condicion === "alquiler" && <select value={p.alquilerPeriodo || ""} onChange={(e) => set({ ...p, alquilerPeriodo: e.target.value })} aria-label="Precio por" className={t}><option value="">Precio por...</option>{["día", "semana", "mes"].map((x) => <option key={x}>{x}</option>)}</select>}
        <input type="number" min="0" value={p.precioAnterior || ""} onChange={(e) => set({ ...p, precioAnterior: e.target.value })} aria-label="Precio anterior" placeholder="Precio anterior (si está en oferta)" className={t} />
        <input value={p.link || ""} onChange={(e) => set({ ...p, link: e.target.value })} placeholder="Link para comprarlo online" aria-label="Link para comprarlo online" className={t} />
        <div className="col-span-2 flex flex-wrap gap-3">{MARCAS.map(([k, l]) => <label key={k} className="flex items-center gap-1.5"><input type="checkbox" checked={!!p[k]} onChange={(e) => set({ ...p, [k]: e.target.checked })} /> {l}</label>)}</div>
      </DatosProducto>
      <label className="flex items-start gap-3 text-sm font-bold cursor-pointer min-h-11"><input type="checkbox" checked={p.sinWhatsapp !== true} onChange={(e) => set({ ...p, sinWhatsapp: !e.target.checked })} className="w-5 h-5 mt-0.5 shrink-0 accent-[#0E7A55]" /><span>Botón de WhatsApp en {p.tipo === "servicio" ? "este servicio" : "este producto"}<span className="block font-normal text-slate-500">Destildalo para ocultarlo solo acá.</span></span></label>
      {!esPro && p.sinWhatsapp !== true && <L t="Otro WhatsApp solo para este (opcional)"><input type="tel" maxLength={40} value={p.whatsapp || ""} onChange={(e) => set({ ...p, whatsapp: e.target.value })} placeholder="Vacío: usa el general" className={`${t} !h-11 !text-base`} /></L>}
    </div>
  );
  if (solo) return (
    <section className={card}>
      <ListaMarcas />
      {fila(ed, (x) => { setListo(false); setEd(x); })}
      <div className="sticky bottom-20 sm:bottom-4 z-20 flex flex-wrap items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-lg">
        <button disabled={ocupado || subiendo} onClick={() => guardar(ed)} className={btn}>{ocupado ? "Guardando..." : "Guardar cambios"}</button>
        {listo && <span role="status" className="text-sm font-bold">✓ Guardado. <a href={`/mercado/producto?id=${solo.id}`} className="underline">Ver</a></span>}
        {err && <span role="alert" className="text-sm font-bold text-red-600">{err}</span>}
      </div>
    </section>
  );
  return (
    <section id="productos" className={`${card} scroll-mt-20`}>
      <h2 className="font-extrabold">Productos y servicios <span className="text-slate-400 font-medium">{lista.length}{ilim ? "" : ` de ${max}`}</span></h2>
      {max === 0 ? <p className="text-sm">Tu plan Básico no incluye productos ni servicios con precio. Con el plan Intermedio o superior los podés cargar y aparecen en el Market.</p> : (
        <>
          {ilim || lista.length < max ? <a href={`/panel/cargar/?id=${id}`} className={`${btn} self-start flex items-center gap-1.5`}><Plus className="w-4 h-4" /> Sumar producto o servicio</a>
            : <p className="text-sm text-slate-500">Llegaste al máximo de tu plan. Podés borrar uno para cargar otro.</p>}
          {lista.length > 8 && <label className="relative"><Search className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" aria-hidden="true" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar entre estos productos" placeholder="Buscar por nombre, marca o rubro" className={`${inp} pl-9`} /></label>}
          {!visibles.length && lista.length > 0 && <p className="text-sm">No hay productos con «{q}».</p>}
          {visibles.map((p) => ed && ed.id === p.id ? (
            <div key={p.id} className="flex flex-col gap-2 border border-celeste-600 rounded-xl p-3"><ListaMarcas />{fila(ed, setEd)}<div className="flex gap-2"><button disabled={ocupado || subiendo} onClick={() => guardar(ed)} className={btn}>Guardar</button><button onClick={() => setEd(null)} className={btn2}>Cancelar</button></div></div>
          ) : (
            <div key={p.id} className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 py-2 text-sm">
              <div><b>{p.name}</b> <span className="text-slate-500">· {p.tipo === "servicio" ? "Servicio" : `Stock ${p.stock}`} · ${Number(p.price).toLocaleString("es-AR")}{p.category ? ` · ${p.category}` : ""}</span></div>
              <div className="flex gap-1"><button onClick={() => setEd({ ...p, otros: aOtros(p.atributos) })} className={btn2}>Editar</button><button disabled={ocupado} onClick={() => borrar(p.id)} aria-label="Borrar" className={btn2}><Trash2 className="w-4 h-4" /></button></div>
            </div>
          ))}
        </>
      )}
      {err && <p className="text-sm font-bold text-red-600">{err}</p>}
    </section>
  );
}
