"use client";

import { useEffect, useRef, useState } from "react";
import { Zap, X, Check } from "lucide-react";
import PuntoDireccion, { campoDireccion, esperarPuntos } from "./PuntoDireccion";
import DentroDe from "./DentroDe";
import { api, hasAdminToken, pedirIngreso, syncDirectorio } from "../lib/api";
import { loadAppData } from "../lib/store";
import { comoSede, completarUbicacion, lugaresPara } from "../lib/dentro";
import { DEPARTAMENTOS } from "../lib/departamentos";
import { filasHorario } from "../lib/horarios";
import { TIPOS_LUGAR, armarPropuesta, claveTipo, completarFicha, faltantes, guardarPase, parecidas, sugerirTipo, sumarOpcion } from "../lib/lugares";

const BORRADORES = "salud_borradores_v1";
const MAX = 10;
const inp = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm w-full";
const btn = "h-11 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold disabled:opacity-60";
const btn2 = "h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold disabled:opacity-60 inline-flex items-center";
const L = ({ t, children, ancho }) => <label className={`flex flex-col gap-1 text-xs font-bold text-slate-500 ${ancho ? "sm:col-span-2" : ""}`}>{t}{children}</label>;
const traer = (linea) => api("admin/lugar-traer", { method: "POST", admin: true, body: { linea } }).then((r) => ({ origen: r.origen, ...armarPropuesta(r) }));
const FUENTE = <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">© OpenStreetMap</a>;

function Caja({ children }) {
  return <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-l-4 border-l-menta dark:border-l-menta rounded-2xl p-5 flex flex-col gap-3">{children}</section>;
}
const Titulo = ({ children }) => <h2 className="font-extrabold flex items-center gap-2"><Zap className="w-5 h-5 shrink-0" /> {children}</h2>;

// Qué faltó y de dónde sacarlo
function Falta({ lista, maps }) {
  if (!lista.length) return null;
  return (
    <p className="text-sm bg-amber-50 text-amber-900 rounded-xl p-3">
      <b>No encontré: {lista.join(", ")}.</b> {maps ? <>Google no deja copiar esos datos automáticamente. <a href={maps} target="_blank" rel="noopener noreferrer" className="font-bold underline">Miralos en Google Maps</a> y cargalos a mano, o probá con la web del negocio.</> : "Probá con la web del negocio o cargalos a mano."}
    </p>
  );
}

function Opciones({ lista, onElegir }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-bold">Encontré varios. ¿Cuál es?</p>
      {lista.map((o, i) => (
        <button key={i} type="button" onClick={() => onElegir(o)} className="text-left text-sm px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800">
          <b>{o.nombre || o.direccion}</b><span className="text-slate-500"> · {[o.nombre && o.direccion, ...o.partes.filter((p) => /^(Departamento|Distrito|Barrio|Ciudad) /.test(p)).slice(-2)].filter(Boolean).join(", ")}</span>
        </button>
      ))}
    </div>
  );
}

// Superadmin: un link o un nombre por línea. Cada uno queda como borrador en este navegador y se publica recién con «Guardar ficha».
export default function CargarDesdeLink({ onGuardada }) {
  const [texto, setTexto] = useState("");
  const [borradores, setBorradores] = useState([]);
  const [fichas, setFichas] = useState([]);
  const [paso, setPaso] = useState("");
  const [aviso, setAviso] = useState("");
  const [listo, setListo] = useState(false);

  useEffect(() => {
    try { setBorradores(JSON.parse(localStorage.getItem(BORRADORES)) || []); } catch {}
    setListo(true);
    const leer = () => setFichas(loadAppData().entities || []);
    syncDirectorio().finally(leer);
    window.addEventListener("salud:data", leer);
    return () => window.removeEventListener("salud:data", leer);
  }, []);
  useEffect(() => { if (listo) localStorage.setItem(BORRADORES, JSON.stringify(borradores)); }, [borradores, listo]);

  const lineas = texto.split("\n").map((x) => x.trim()).filter(Boolean);
  const cambiar = (id, c) => setBorradores((b) => b.map((x) => (x.id === id ? { ...x, ...(typeof c === "function" ? c(x) : c) } : x)));
  const sacar = (id) => setBorradores((b) => b.filter((x) => x.id !== id));

  const buscar = async () => {
    if (!hasAdminToken()) { setAviso(pedirIngreso()); return; }
    setAviso("");
    const mal = [];
    const tanda = lineas.slice(0, MAX);
    for (const [i, linea] of tanda.entries()) {
      setPaso(tanda.length > 1 ? `Buscando ${i + 1} de ${tanda.length}...` : "Buscando...");
      try { const p = await traer(linea); setBorradores((b) => [...b, { id: `${Date.now()}-${i}`, linea, ...p }]); }
      catch (x) { mal.push([linea, x.message]); }
    }
    setPaso("");
    setTexto([...mal.map(([l]) => l), ...lineas.slice(MAX)].join("\n"));
    setAviso([...mal.map(([l, m]) => `${l}: ${m}.`), lineas.length > MAX ? `Van de a ${MAX}. Las que faltan quedaron en el recuadro.` : ""].filter(Boolean).join("\n"));
  };

  return (
    <>
      <Caja>
        <Titulo>Cargalo desde un link o buscalo por nombre</Titulo>
        <p className="text-sm text-slate-500 -mt-1">Sirve para farmacias, negocios, consultorios, hospitales y profesionales. Podés poner varios, uno por línea.</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <textarea rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Links o nombres, uno por línea" className={`${inp} h-auto py-2`} placeholder={"www.ortopediaandes.com.ar\nhttps://maps.app.goo.gl/...\nFarmacia Del Puente, Mendoza"} />
          <button type="button" onClick={buscar} disabled={!lineas.length || !!paso} className={`${btn} shrink-0`}>{paso || "Traer datos"}</button>
        </div>
        {aviso && <p role="alert" className="text-sm font-bold text-red-700 dark:text-red-400 whitespace-pre-line break-words">{aviso}</p>}
        <p className="text-xs text-slate-500">La web del negocio es la que más datos trae. De Google Maps se toma el nombre y la dirección que vengan en el link; de Instagram y Facebook, solo la cuenta. El punto del mapa sale de {FUENTE}.</p>
      </Caja>
      {borradores.map((b) => <Borrador key={b.id} b={b} fichas={fichas} cambiar={(c) => cambiar(b.id, c)} sacar={() => sacar(b.id)} onGuardada={onGuardada} />)}
    </>
  );
}

function Borrador({ b, fichas, cambiar, sacar, onGuardada }) {
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState("");
  const [guardada, setGuardada] = useState(null);
  const d = b.datos;
  const ultima = useRef(d); ultima.current = d; // al guardar, el punto puede haber llegado recién
  const punto = useRef(null);
  const set = (k, v) => cambiar((x) => ({ datos: { ...x.datos, [k]: v } }));
  const repetidas = guardada ? [] : parecidas(d, fichas);
  const [tipo, subtipo] = b.tipo.split(":");
  const etiqueta = (TIPOS_LUGAR.find((t) => claveTipo(t) === b.tipo) || [])[2];
  const horarios = Object.keys(d.horarios || {}).length ? filasHorario(d) : [];
  const otros = [["Web", d.web], ["Mail", d.email], ["WhatsApp", d.whatsapp], ["Instagram", d.instagram], ["Facebook", d.facebook]].filter(([, v]) => v);

  const elegir = (o) => cambiar((x) => { const datos = sumarOpcion(x.origen === "nombre" && o.nombre ? { ...x.datos, name: "" } : x.datos, o); return { datos, opciones: [], tipo: sugerirTipo(datos.name, o.clase) }; });
  // Con el nombre (y la dirección si está) se busca de nuevo el punto; lo ya completado no se pisa
  const buscar = async () => {
    setOcupado(true); setMsg("");
    try {
      let p = await traer(d.name);
      if (!p.datos.lat && !p.opciones.length && d.address) p = await traer([d.address, d.zone].filter(Boolean).join(", "));
      if (p.opciones.length) cambiar({ opciones: p.opciones });
      else if (p.datos.lat) cambiar((x) => ({ datos: completarFicha(x.datos, p.datos).ficha }));
      else setMsg("No lo encontré en el mapa. Guardala igual y marcá el punto desde «Completar más datos».");
    } catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  const guardar = async () => {
    if (!d.name.trim()) { setMsg("Falta el nombre."); return; }
    setOcupado(true); setMsg("");
    if (await esperarPuntos()) { setMsg("Antes de guardar, mirá si el punto del mapa está bien."); setOcupado(false); return; }
    try {
      const d = ultima.current;
      const { lat, lng, horarios: h, puntoAprox, dentro, ...resto } = d;
      const fila = { ...Object.fromEntries(Object.entries(resto).filter(([, v]) => v)), name: d.name.trim(), type: tipo, subtipo: subtipo || undefined, category: tipo === "profesional" ? "" : etiqueta,
        provincia: "Mendoza", plan: "Básico", ...(lat ? { lat, lng } : {}), ...(Object.keys(h || {}).length ? { horarios: h } : {}),
        ...(!dentro ? {} : tipo === "profesional" ? comoSede(dentro, d.address) : { dentro }) };
      const r = await api("admin/importar", { method: "POST", admin: true, body: { tipo: tipo === "profesional" ? "profesionales" : tipo === "centro" ? "lugares" : "negocios", filas: [fila] } });
      setGuardada(r.id); syncDirectorio(true); onGuardada?.();
    } catch (x) { setMsg(`No se pudo guardar: ${x.message}`); }
    setOcupado(false);
  };

  if (guardada) return (
    <Caja>
      <p className="text-sm flex items-center gap-2"><Check className="w-5 h-5 shrink-0" /><span><b>{d.name}</b> ya está en la guía, sin verificar.</span></p>
      <div className="flex flex-wrap gap-2">
        <a href={`/panel/mi-ficha/?id=${guardada}`} onClick={sacar} className={btn2}>Completar más datos</a>
        <a href={`/ficha/e${guardada}/`} target="_blank" rel="noopener noreferrer" className={btn2}>Ver la ficha</a>
        <button type="button" onClick={sacar} className={btn2}>Cerrar</button>
      </div>
    </Caja>
  );
  return (
    <Caja>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0"><h3 className="font-extrabold">{d.name || "Falta el nombre"}</h3><p className="text-xs text-slate-500 truncate">Borrador · {b.linea}</p></div>
        <button type="button" onClick={sacar} aria-label="Descartar borrador" className="p-2 -m-1 text-slate-500"><X className="w-5 h-5" /></button>
      </div>
      {repetidas.map((e) => (
        <div key={e.id} className="text-sm bg-amber-50 text-amber-900 rounded-xl p-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="flex-[1_1_220px]"><b>Puede que ya esté cargado:</b> {e.name}{[e.address, e.zone].filter(Boolean).length ? ` (${[e.address, e.zone].filter(Boolean).join(", ")})` : ""}</span>
          <a href={`/panel/mi-ficha/?id=${e.id}`} onClick={() => { guardarPase(e.id, d); sacar(); }} className="h-10 px-4 rounded-xl bg-noche text-white font-bold inline-flex items-center">Completar esa ficha</a>
        </div>
      ))}
      {b.opciones.length > 0 && <Opciones lista={b.opciones} onElegir={elegir} />}
      <div className="grid sm:grid-cols-2 gap-3">
        <L t="Nombre *"><input className={inp} value={d.name} onChange={(e) => set("name", e.target.value)} /></L>
        <L t="Qué es"><select className={inp} value={b.tipo} onChange={(e) => cambiar({ tipo: e.target.value })}>{TIPOS_LUGAR.map((t) => <option key={claveTipo(t)} value={claveTipo(t)}>{t[2]}</option>)}</select></L>
        <L t="Dirección"><input {...campoDireccion(punto)} className={inp} value={d.address} onChange={(e) => set("address", e.target.value)} placeholder="Calle y número" /></L>
        <L t="Zona o departamento"><input {...campoDireccion(punto)} className={inp} value={d.zone} onChange={(e) => set("zone", e.target.value)} list="departamentos-carga" placeholder="Ej: Godoy Cruz" /></L>
        <L t="Teléfono"><input className={inp} value={d.phone} onChange={(e) => set("phone", e.target.value)} /></L>
      </div>
      <DentroDe valor={d.dentro} onChange={(v) => set("dentro", v)} lugares={lugaresPara(null, fichas)} ubicacion={d} admin
        onElegir={(l) => cambiar((x) => ({ datos: { ...x.datos, ...completarUbicacion(x.datos, l) } }))} onUbicacion={(u) => cambiar((x) => ({ datos: { ...x.datos, ...u, ...(u.lat ? { puntoAprox: false } : {}) } }))} />
      <datalist id="departamentos-carga">{DEPARTAMENTOS.map((x) => <option key={x} value={x} />)}</datalist>
      {otros.length > 0 && <p className="text-sm break-words">{otros.map(([k, v], i) => <span key={k}>{i > 0 && " · "}<b>{k}:</b> {v}</span>)}</p>}
      {d.bio && <p className="text-sm text-slate-500 line-clamp-2">{d.bio}</p>}
      {horarios.length > 0 && <p className="text-sm"><b>Horarios:</b> {horarios.map((x) => `${x.dia} ${x.texto.toLowerCase()}`).join(" · ")}</p>}
      <PuntoDireccion ref={punto} direccion={d.address} zona={d.zone} provincia="Mendoza" lat={d.lat} lng={d.lng} aprox={d.puntoAprox} onCambio={(u) => cambiar((x) => ({ datos: { ...x.datos, ...u, puntoAprox: false } }))} />
      {d.lat && <p className="text-sm">{d.puntoAprox && "El punto es aproximado: está en la cuadra. "}<button type="button" onClick={() => cambiar((x) => ({ datos: { ...x.datos, lat: null, lng: null } }))} className="font-bold underline py-1">Sacar el punto</button></p>}
      {b.opciones.length === 0 && <Falta lista={faltantes(d)} maps={d.maps} />}
      {msg && <p role="alert" className="text-sm font-bold">{msg}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={guardar} disabled={ocupado} className={btn}>{ocupado ? "Un momento..." : "Guardar ficha"}</button>
        {!d.lat && b.opciones.length === 0 && <button type="button" onClick={buscar} disabled={ocupado || !d.name.trim()} className={btn2}>Buscarlo por el nombre</button>}
      </div>
    </Caja>
  );
}

// En el editor: trae los datos y completa solo lo que está vacío de esa ficha
export function CompletarDesdeLink({ ficha, onCompletar }) {
  const [linea, setLinea] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [opciones, setOpciones] = useState([]);
  const [msg, setMsg] = useState("");
  const [falta, setFalta] = useState(null);
  const aplicar = (datos) => {
    const n = onCompletar(datos); setOpciones([]);
    setFalta({ lista: faltantes(completarFicha(ficha, datos).ficha), maps: datos.maps });
    setMsg(n.length ? `Completé: ${n.join(", ")}. Revisalo y tocá «Guardar cambios».` : "No trajo nada nuevo: esos datos ya estaban en la ficha.");
  };
  const buscar = async (e) => {
    e.preventDefault(); setOcupado(true); setMsg(""); setOpciones([]); setFalta(null);
    try {
      const p = await traer(linea.trim());
      const { name, ...resto } = p.datos;
      const trajo = Object.entries(resto).some(([k, v]) => k !== "maps" && k !== "puntoAprox" && (k === "horarios" ? Object.keys(v).length : v));
      if (trajo) aplicar(p.datos);
      if (p.opciones.length) setOpciones(p.opciones);
      else if (!trajo) setMsg("No encontré ese lugar. Probá con la web del negocio o con la dirección.");
    } catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  return (
    <Caja>
      <Titulo>Completala desde un link o buscando el nombre</Titulo>
      <form onSubmit={buscar} className="flex flex-col sm:flex-row gap-2">
        <input value={linea} onChange={(e) => setLinea(e.target.value)} aria-label="Link, nombre o dirección" placeholder="La web, un link de Google Maps, el nombre o la dirección" className={inp} />
        <button disabled={ocupado || !linea.trim()} className={`${btn} shrink-0`}>{ocupado ? "Buscando..." : "Traer datos"}</button>
      </form>
      {ficha.name && !linea && <button type="button" onClick={() => setLinea(ficha.name)} className="self-start text-sm font-bold underline py-1">Buscar «{ficha.name}»</button>}
      {opciones.length > 0 && <Opciones lista={opciones} onElegir={(o) => aplicar(sumarOpcion({}, o))} />}
      {msg && <p role="status" className="text-sm font-bold">{msg}</p>}
      {falta && <Falta {...falta} />}
      <p className="text-xs text-slate-500">Completa solo lo que está vacío y no guarda hasta que toques «Guardar cambios». El punto del mapa sale de {FUENTE}.</p>
    </Caja>
  );
}
