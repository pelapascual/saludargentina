"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Clock, X } from "lucide-react";
import SiteHeader from "../../components/SiteHeader";
import Clave from "../../components/Clave";
import PuntoDireccion, { campoDireccion, esperarPuntos } from "../../components/PuntoDireccion";
import useAppData from "../../lib/useAppData";
import { api, logueado, setToken } from "../../lib/api";
import { setSessionUser } from "../../lib/store";
import { cargarCategorias, listaCategorias, listaSubcategorias, separarCategoria, unirCategoria } from "../../lib/categorias";
import { DEPARTAMENTOS } from "../../lib/departamentos";
import { OBRAS_SOCIALES } from "../../lib/obrasSociales";

// Alta de un profesional en un solo paso: crea la cuenta y manda la ficha. No se ve en el sitio hasta que el equipo la aprueba.
const inp = "h-12 px-4 rounded-xl border border-slate-300 dark:border-noche-3 bg-white dark:bg-noche text-base font-normal w-full";
const card = "bg-white dark:bg-noche-2 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-noche-3 grid gap-4";
const btn = "h-12 px-5 rounded-xl bg-menta text-noche font-extrabold disabled:opacity-60 inline-flex items-center justify-center";
const btn2 = "h-12 px-5 rounded-xl border border-slate-300 dark:border-noche-3 font-bold inline-flex items-center justify-center";
const VACIO = { nombre: "", categoria: "", matricula: "", telefono: "", wa_publico: false, lugar_id: null, lugar: "", direccion: "", zona: "", lat: null, lng: null, obras: [] };
const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const nombreEsp = (v) => { const { cat, sub } = separarCategoria(v); return sub || cat; };

export default function Alta() {
  const [data] = useAppData();
  const [vista, setVista] = useState("cargando"); // cargando | form | revision | publicada
  const [cuenta, setCuenta] = useState(null); // { email } si ya entró
  const [modo, setModo] = useState("nueva"); // cuenta nueva o ya existente
  const [acceso, setAcceso] = useState({ email: "", password: "" });
  const [f, setF] = useState(VACIO);
  const ultima = useRef(f); ultima.current = f; // al enviar, el punto puede haber llegado recién
  const punto = useRef(null);
  const [motivo, setMotivo] = useState("");
  const [err, setErr] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [todasObras, setTodasObras] = useState(false);
  const [especialidades, setEspecialidades] = useState([]);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    const armar = () => setEspecialidades(listaCategorias("profesional").flatMap((c) => { const s = listaSubcategorias("profesional", c); return s.length ? s.map((x) => ({ id: unirCategoria(c, x), texto: x, detalle: c })) : [{ id: c, texto: c }]; }));
    armar(); cargarCategorias().then(armar);
  }, []);

  // Con sesión: muestra en qué quedó su alta, o el formulario si todavía no la mandó. Devuelve true si ya tenía algo.
  const cargarMia = async () => {
    const [r, m] = await Promise.all([api("mi/alta"), api("mi/fichas")]);
    setCuenta({ email: r.email });
    if (m.fichas?.length) { setVista("publicada"); return true; }
    if (!r.alta) { setF((x) => ({ ...x, nombre: x.nombre || r.nombre })); setVista("form"); return false; }
    setF({ ...VACIO, ...r.alta.datos }); setMotivo(r.alta.estado === "rechazada" ? r.alta.motivo : "");
    setVista(r.alta.estado === "pendiente" ? "revision" : "form");
    return true;
  };
  useEffect(() => {
    if (!logueado()) { setVista("form"); return; }
    cargarMia().catch(() => setVista("form")); // sesión vencida: se completa como cuenta nueva o existente
  }, []);

  const lugares = useMemo(() => (data.entities || []).filter((e) => e.type !== "profesional" && !e.demo).map((e) => ({ id: e.id, texto: e.name, detalle: [e.address, e.zone].filter(Boolean).join(", "), zona: e.zone })), [data.entities]);

  const enviar = async (e) => {
    e.preventDefault(); setErr(""); setEnviando(true);
    const revisar = await esperarPuntos(); setEnviando(false);
    if (revisar) { setErr("Antes de enviar, mirá si el punto del mapa está bien."); return; }
    const f = ultima.current;
    if (!f.categoria) { setErr("Elegí tu especialidad de la lista."); return; }
    if (!/\d/.test(f.matricula)) { setErr("Poné el número de tu matrícula."); return; }
    if (f.telefono.replace(/\D/g, "").length < 8) { setErr("Poné un teléfono con característica. Ej: 261 555 0000."); return; }
    setEnviando(true);
    try {
      if (!cuenta) {
        const r = await api(modo === "nueva" ? "registro" : "ingresar", { method: "POST", body: { ...acceso, nombre: f.nombre, rol: "profesional" } });
        setToken(r.token);
        setSessionUser({ name: r.usuario.nombre, email: r.usuario.email, role: r.usuario.rol });
        setCuenta({ email: r.usuario.email });
        // Cuenta que ya existía: si ya había mandado su ficha, se la mostramos en lugar de pisarla
        if (modo === "existente" && (await cargarMia())) { setEnviando(false); window.scrollTo(0, 0); return; }
      }
      await api("mi/alta", { method: "POST", body: f });
      setMotivo(""); setVista("revision"); window.scrollTo(0, 0);
    } catch (x) {
      if (/Ya hay una cuenta/.test(x.message)) { setModo("existente"); setErr("Ya tenés una cuenta con ese mail. Poné tu contraseña y tocá el botón de nuevo."); }
      else setErr(x.message);
    }
    setEnviando(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white pb-28">
      <SiteHeader />
      <main className="max-w-xl mx-auto px-4 py-8 grid gap-5">
        {vista === "cargando" && <p>Cargando...</p>}

        {vista === "publicada" && (
          <section className={card}>
            <h1 className="text-2xl font-extrabold">Ya tenés tu ficha</h1>
            <p>Desde «Mi ficha» podés cambiar tus datos, horarios, fotos y lugares donde atendés.</p>
            <a href="/panel/mi-ficha/" className={btn}>Ir a mi ficha</a>
          </section>
        )}

        {vista === "revision" && (
          <section className={card}>
            <span className="w-12 h-12 rounded-full bg-menta-50 text-menta-700 grid place-items-center"><Clock className="w-6 h-6" /></span>
            <h1 className="text-2xl font-extrabold">Recibimos tu ficha</h1>
            <p>Vamos a revisar tu matrícula. Cuando la ficha esté publicada te avisamos a <b className="break-all">{cuenta?.email}</b>. También podés entrar acá para ver cómo va.</p>
            <dl className="grid gap-2 text-sm border-t border-slate-200 dark:border-noche-3 pt-4">
              {[["Nombre", f.nombre], ["Especialidad", nombreEsp(f.categoria)], ["Matrícula", f.matricula], ["Teléfono", f.telefono], ["WhatsApp", f.wa_publico ? "Se muestra en tu ficha" : "No se muestra"], ["Atendés en", [f.lugar, f.direccion, f.zona].filter(Boolean).join(", ")], ["Obras sociales", f.obras.join(", ") || "Sin cargar"]].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8rem_1fr] gap-2"><dt className="text-slate-500 dark:text-slate-400">{k}</dt><dd className="font-bold break-words min-w-0">{v}</dd></div>
              ))}
            </dl>
            <button onClick={() => { setVista("form"); window.scrollTo(0, 0); }} className={btn2}>Corregir algo</button>
          </section>
        )}

        {vista === "form" && (
          <>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Sumá tu ficha gratis</h1>
              <p className="mt-2 text-slate-600 dark:text-slate-300">Para profesionales de la salud de Mendoza. Completás esto una vez, revisamos tu matrícula y aparecés en la guía.</p>
            </div>
            {motivo && <div role="status" className="rounded-2xl p-4 bg-amber-50 text-amber-800 border border-amber-200"><b>Falta corregir algo para publicarla</b><p className="mt-1">{motivo}</p></div>}
            <form onSubmit={enviar} className="grid gap-5">
              <section className={card}>
                <h2 className="text-lg font-extrabold">Tus datos</h2>
                <Campo t="Nombre y apellido"><input required autoComplete="name" maxLength={120} value={f.nombre} onChange={(e) => set("nombre", e.target.value)} placeholder="Como querés que se vea en tu ficha" className={inp} /></Campo>
                <Elegir t="Especialidad" placeholder="Escribí, por ejemplo: pediatría" opciones={especialidades}
                  valor={f.categoria && nombreEsp(f.categoria)} onElegir={(o) => set("categoria", o.id)} onQuitar={() => set("categoria", "")} vacio="No la encontramos. Probá con otra palabra." />
                <Campo t="Matrícula" ayuda="La revisamos antes de publicar tu ficha."><input required maxLength={60} value={f.matricula} onChange={(e) => set("matricula", e.target.value)} placeholder="Ej: MP 1234" className={inp} /></Campo>
              </section>

              <section className={card}>
                <h2 className="text-lg font-extrabold">Cómo te encuentran</h2>
                <Campo t="Teléfono para pacientes" ayuda="Se ve en tu ficha."><input required type="tel" autoComplete="tel" maxLength={60} value={f.telefono} onChange={(e) => set("telefono", e.target.value)} placeholder="Ej: 261 555 0000" className={inp} /></Campo>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" checked={f.wa_publico} onChange={(e) => set("wa_publico", e.target.checked)} className="w-6 h-6 shrink-0 accent-[#0E7A55]" />
                  <span className="font-bold text-sm">Ese número tiene WhatsApp y quiero mostrarlo en mi ficha<span className="block font-normal text-slate-500 dark:text-slate-400">Podés cambiarlo cuando quieras.</span></span>
                </label>
                <Elegir t="¿Dónde atendés?" placeholder="Dirección o nombre del lugar" opciones={lugares} libre campo={campoDireccion(punto)}
                  texto={f.direccion} onTexto={(v) => set("direccion", v)} valor={f.lugar_id ? f.lugar : ""}
                  onElegir={(o) => setF((x) => ({ ...x, lugar_id: o.id, lugar: o.texto, direccion: "", lat: null, lng: null, zona: DEPARTAMENTOS.includes(o.zona) ? o.zona : x.zona }))}
                  onQuitar={() => setF((x) => ({ ...x, lugar_id: null, lugar: "", direccion: "", lat: null, lng: null }))} ayuda="Tu consultorio, una clínica o un hospital. Si es más de uno, los otros los sumás después." />
                <Campo t="Departamento"><select {...campoDireccion(punto)} required value={f.zona} onChange={(e) => set("zona", e.target.value)} className={inp}><option value="">Elegí uno</option>{DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}</select></Campo>
                {!f.lugar_id && <PuntoDireccion ref={punto} direccion={f.direccion} zona={f.zona} provincia="Mendoza" lat={f.lat} lng={f.lng}
                  onCambio={({ zone, ...u }) => setF((x) => ({ ...x, ...u, ...(DEPARTAMENTOS.includes(zone) ? { zona: zone } : {}) }))} />}
                <fieldset className="grid gap-2">
                  <legend className="text-sm font-bold mb-2">Obras sociales que recibís <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span></legend>
                  <div className="flex flex-wrap gap-2">
                    {OBRAS_SOCIALES.filter((o, i) => todasObras || i < 9 || f.obras.includes(o)).map((o) => {
                      const on = f.obras.includes(o);
                      return <button type="button" key={o} aria-pressed={on} onClick={() => set("obras", on ? f.obras.filter((x) => x !== o) : [...f.obras, o])} className={`h-11 px-4 rounded-full text-sm font-bold flex items-center gap-1 border ${on ? "bg-menta-50 border-menta-700 text-menta-700" : "border-slate-300 dark:border-noche-3"}`}>{on && <Check className="w-4 h-4" />}{o}</button>;
                    })}
                    {!todasObras && <button type="button" onClick={() => setTodasObras(true)} className="h-11 px-4 text-sm font-bold underline">Ver todas</button>}
                  </div>
                </fieldset>
              </section>

              {!cuenta && (
                <section className={card}>
                  <div>
                    <h2 className="text-lg font-extrabold">{modo === "nueva" ? "Tu cuenta" : "Entrá con tu cuenta"}</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{modo === "nueva" ? "Para avisarte cuando esté publicada y para que puedas cambiarla. Tu mail no se muestra." : "Usá el mail y la contraseña que ya tenías."}</p>
                  </div>
                  <Campo t="Mail"><input required type="email" autoComplete="email" value={acceso.email} onChange={(e) => setAcceso({ ...acceso, email: e.target.value })} className={inp} /></Campo>
                  <Campo t="Contraseña" ayuda={modo === "nueva" ? "Mínimo 8 caracteres." : ""}><Clave required minLength={8} autoComplete={modo === "nueva" ? "new-password" : "current-password"} value={acceso.password} onChange={(e) => setAcceso({ ...acceso, password: e.target.value })} className={inp} /></Campo>
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold">
                    <button type="button" onClick={() => { setModo(modo === "nueva" ? "existente" : "nueva"); setErr(""); }} className="underline">{modo === "nueva" ? "Ya tengo una cuenta" : "Crear una cuenta nueva"}</button>
                    {modo === "existente" && <a href="/registro/?modo=ingresar" className="underline">Olvidé la contraseña</a>}
                  </div>
                </section>
              )}
              {err && <p role="alert" className="font-bold text-red-700 dark:text-red-400">{err}</p>}
              <p className="text-sm text-slate-500 dark:text-slate-400">Al enviarla aceptás los <a href="/terminos/" target="_blank" className="underline font-bold">términos de uso</a> y la <a href="/privacidad/" target="_blank" className="underline font-bold">política de privacidad</a>.</p>
              <button disabled={enviando} className={`${btn} h-14 text-lg`}>{enviando ? "Enviando..." : "Enviar mi ficha"}</button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}

function Campo({ t, ayuda, children }) {
  return <label className="grid gap-1.5 text-sm font-bold min-w-0">{t}{children}{ayuda && <span className="font-normal text-slate-500 dark:text-slate-400">{ayuda}</span>}</label>;
}

// Campo que sugiere mientras se escribe. Con «libre», también vale lo que se escribió sin elegir nada.
function Elegir({ t, placeholder, opciones, valor, onElegir, onQuitar, libre, campo = {}, texto, onTexto, vacio, ayuda }) {
  const [propio, setPropio] = useState("");
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  const q = libre ? texto : propio;
  const sug = useMemo(() => {
    const n = norm(q.trim());
    if (n.length < (libre ? 3 : 2)) return [];
    const hay = opciones.map((o) => ({ o, x: norm(o.texto) })).filter(({ o, x }) => x.includes(n) || (!libre && norm(o.detalle).includes(n)));
    return hay.sort((a, b) => b.x.startsWith(n) - a.x.startsWith(n)).slice(0, 6).map(({ o }) => o);
  }, [q, opciones, libre]);
  const elegir = (o) => { onElegir(o); setPropio(""); setAbierto(false); };
  if (valor) return (
    <div className="grid gap-1.5 text-sm font-bold min-w-0">{t}
      <div className="min-h-12 pl-4 pr-1 rounded-xl border border-menta-700 bg-menta-50 text-menta-700 text-base flex items-center gap-2">
        <Check className="w-5 h-5 shrink-0" /><span className="flex-1 min-w-0 break-words py-2">{valor}</span>
        <button type="button" onClick={onQuitar} aria-label={`Cambiar ${valor}`} className="w-10 h-10 grid place-items-center shrink-0"><X className="w-5 h-5" /></button>
      </div>
    </div>
  );
  return (
    <div ref={caja} onBlur={(e) => { if (!caja.current?.contains(e.relatedTarget)) setAbierto(false); }} className="grid gap-1.5 min-w-0">
      <label className="grid gap-1.5 text-sm font-bold">{t}
        <input required value={q} maxLength={255} autoComplete="off" placeholder={placeholder} className={inp}
          onFocus={() => { campo.onFocus?.(); setAbierto(true); }} onBlur={campo.onBlur} onChange={(e) => { (libre ? onTexto : setPropio)(e.target.value); setAbierto(true); }}
          onKeyDown={(e) => { if (e.key === "Enter" && !libre && sug.length) { e.preventDefault(); elegir(sug[0]); } if (e.key === "Escape") setAbierto(false); if (libre) { if (e.key === "Enter") setAbierto(false); campo.onKeyDown?.(e); } }} />
      </label>
      {abierto && sug.length > 0 && (
        <ul className="rounded-xl border border-slate-300 dark:border-noche-3 overflow-hidden divide-y divide-slate-200 dark:divide-noche-3">
          {sug.map((o) => <li key={o.id}><button type="button" onClick={() => elegir(o)} className="w-full text-left px-4 py-3 bg-white dark:bg-noche hover:bg-menta-50 hover:text-noche"><b className="block text-sm">{o.texto}</b>{o.detalle && <span className="block text-xs text-slate-500">{o.detalle}</span>}</button></li>)}
        </ul>
      )}
      {!libre && abierto && q.trim().length > 2 && !sug.length && <p className="text-sm text-slate-500 dark:text-slate-400">{vacio}</p>}
      {ayuda && <p className="text-sm text-slate-500 dark:text-slate-400">{ayuda}</p>}
    </div>
  );
}
