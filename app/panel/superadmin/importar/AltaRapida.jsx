"use client";

import { useMemo, useRef, useState } from "react";
import { Card, Tag } from "../../../../components/PanelLayout";
import CategoriaSelect from "../../../../components/CategoriaSelect";
import DentroDe from "../../../../components/DentroDe";
import Etiquetas from "../../../../components/Etiquetas";
import PuntoDireccion, { campoDireccion, esperarPuntos } from "../../../../components/PuntoDireccion";
import { api, hasAdminToken, syncDirectorio } from "../../../../lib/api";
import { comoSede, completarUbicacion, lugaresPara } from "../../../../lib/dentro";
import { loadAppData } from "../../../../lib/store";

// Alta rápida de un negocio o lugar. No entra a Instagram ni a Google Maps: vos copiás el texto
// (ficha de Maps, bio de IG, tarjeta) y acá se reconocen teléfono, dirección, web, mail y @.
// Del link solo se lee lo que trae escrito el propio link (usuario de IG; nombre y coordenadas de Maps).

const TIPOS = [
  ["negocios", "Negocio (ortopedia, óptica...)", "comerciante"],
  ["lugares", "Lugar de salud (clínica, farmacia...)", "centro"],
  ["profesionales", "Profesional", "profesional"],
];
const VACIO = { nombre: "", category: "", phone: "", whatsapp: "", address: "", zone: "", localidad: "", provincia: "Mendoza", web: "", instagram: "", email: "", maps: "", lat: "", lng: "", facebook: "", bio: "", tags: [], dentro: null };
const norm = (t) => (t || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const PROVS = ["Buenos Aires", "CABA", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán"];

// Lee solo lo que viene escrito en el link
export function leerLink(url) {
  const u = (url || "").trim(); const r = {};
  const ig = u.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  if (ig && !["p", "reel", "stories", "explore"].includes(ig[1].toLowerCase())) r.instagram = "@" + ig[1];
  if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps/i.test(u)) {
    r.maps = u;
    const pl = u.match(/\/maps\/place\/([^/@?]+)/);
    if (pl) { try { r.nombre = decodeURIComponent(pl[1].replace(/\+/g, " ")).trim(); } catch {} }
    const c = u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || u.match(/[?&](?:q|ll|query)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
    if (c) { r.lat = c[1]; r.lng = c[2]; }
  }
  if (!r.instagram && !r.maps && /^https?:\/\//i.test(u) && !/facebook\.com|wa\.me|linkedin\.com/i.test(u)) r.web = u;
  return r;
}

// Reconoce datos en un texto copiado
export function leerTexto(texto) {
  const r = {};
  const lineas = (texto || "").split(/\n+/).map((l) => l.replace(/^[^\wÀ-ÿ@+(]+/, "").trim()).filter(Boolean);
  const todo = lineas.join("\n");
  const mail = todo.match(/[\w.+-]+@[\w-]+\.[\w.]+/); if (mail) r.email = mail[0];
  const ig = todo.match(/instagram\.com\/([A-Za-z0-9._]+)/i) || todo.match(/(?:^|\s)@([A-Za-z0-9._]{3,30})\b/m);
  if (ig && (!mail || !mail[0].includes("@" + ig[1]))) r.instagram = "@" + ig[1];
  const wa = todo.match(/wa\.me\/(\d{8,15})/); if (wa) r.whatsapp = wa[1];
  const web = todo.match(/(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|ar|net|org|com\.ar|org\.ar|net\.ar|gob\.ar|tienda|store|shop)(?:\/[^\s]*)?/i);
  if (web && !/instagram|facebook|google|wa\.me|linkedin|gmail|hotmail|yahoo|outlook/i.test(web[0]) && !(mail && mail[0].includes(web[0]))) r.web = web[0];
  const tel = todo.match(/(?:\+?54\s?9?\s?)?\(?0?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{4}\b/);
  if (tel) r.phone = tel[0].trim();
  const esTel = (l) => tel && l.includes(tel[0]);
  const esRuido = (l) => /^\d+[.,]\d\s*\(|estrellas|reseñ|abierto|cerrado|cierra|abre|horario|^\d{1,2}[:.]\d{2}|seguidores|followers|publicaciones|posts|siguiendo|following|indicaciones|guardar|compartir|sitio web|llamar/i.test(l);
  const dir = lineas.find((l) => !esTel(l) && !esRuido(l) && !/@|https?:|www\./i.test(l) && (/\b(av\.?|avenida|calle|ruta|pasaje|bv\.?|boulevard|diagonal)\s/i.test(l) || /[A-Za-zÀ-ÿ.]\s+\d{1,5}\b.*(,|$)/.test(l)) && /\d/.test(l));
  if (dir) {
    const d = dir.replace(/^(direcci[oó]n|domicilio)\s*:\s*/i, "");
    const partes = d.split(",").map((x) => x.trim()).filter(Boolean);
    r.address = partes[0];
    const prov = PROVS.find((p) => partes.slice(1).some((x) => norm(x).includes(norm(p))));
    if (prov) r.provincia = prov;
    const loc = partes.slice(1).map((x) => x.replace(/^[A-Z]?\d{4}[A-Z]{0,3}\s*/, "").trim()).find((x) => x && !PROVS.some((p) => norm(p) === norm(x)) && !/argentina/i.test(x));
    if (loc) { r.localidad = loc; r.zone = loc; }
  }
  const usuario = lineas.find((l) => /^[a-z0-9._]{3,30}$/.test(l) && /[._]/.test(l));
  if (usuario && !r.instagram) r.instagram = "@" + usuario;
  const nombre = lineas.find((l) => l !== dir && l !== usuario && !esTel(l) && !esRuido(l) && !/@|https?:|www\.|\d{4}/.test(l) && l.length <= 80);
  if (nombre) r.nombre = nombre;
  return r;
}

const L = ({ t, children, ancho }) => <label className={`flex flex-col gap-1 text-xs font-bold text-slate-500 ${ancho ? "sm:col-span-2" : ""}`}>{t}{children}</label>;

export default function AltaRapida() {
  const [tipo, setTipo] = useState("negocios");
  const [f, setF] = useState(VACIO);
  const ultima = useRef(f); ultima.current = f; // al guardar, el punto puede haber llegado recién
  const punto = useRef(null);
  const [vuelta, setVuelta] = useState(0); // mapa nuevo para cada ficha
  const [link, setLink] = useState("");
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");
  const [hecho, setHecho] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const data = useMemo(() => (typeof window === "undefined" ? {} : loadAppData()), [hecho]);
  const sugeridas = useMemo(() => (data.entities || []).flatMap((e) => e.tags || []), [data]);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const ubicar = (u) => setF((x) => ({ ...x, ...u, ...(u.zone ? { localidad: u.zone } : {}) }));
  const completar = (r) => {
    const llenados = Object.keys(r).filter((k) => r[k] && !f[k]);
    setF((x) => { const n = { ...x }; Object.keys(r).forEach((k) => { if (r[k] && !x[k]) n[k] = r[k]; }); return n; });
    return llenados.length;
  };
  const [leyendo, setLeyendo] = useState(false);
  const usarLink = async () => {
    const r = leerLink(link);
    if (r.web && !r.instagram && !r.maps) {
      // Web propia del negocio: el servidor lee sus datos públicos (schema.org, metadatos, links de teléfono y mail)
      setLeyendo(true); setAviso("");
      try {
        const { negocio: x } = await api("admin/negocio-link", { method: "POST", admin: true, body: { url: link.trim() } });
        const prov = PROVS.find((p) => norm(p) === norm(x.provincia)) || "";
        const n = completar({ nombre: x.nombre, phone: x.telefono, email: x.email, address: x.direccion, localidad: x.localidad, zone: x.localidad, provincia: prov,
          lat: x.lat, lng: x.lng, instagram: x.instagram, whatsapp: x.whatsapp, facebook: x.facebook, web: x.web, bio: x.descripcion });
        setAviso(n ? `Encontré ${n} dato${n > 1 ? "s" : ""} en la web. Revisalos abajo antes de guardar.` : "La web no tiene datos nuevos para completar.");
      } catch (e) { setAviso(`${e.message}. Probá pegando el texto abajo.`); set("web", f.web || link.trim()); }
      setLeyendo(false); return;
    }
    const n = completar(r);
    setAviso(n ? `Completé ${n} dato${n > 1 ? "s" : ""} con lo que trae el link.` : r.maps && !r.nombre ? "Es un link corto de Maps: lo guardo en la ficha. Para el resto, copiá el texto de la ficha de Maps y pegalo abajo." : "El link no trae datos escritos; lo guardo igual. Pegá el texto abajo.");
  };
  const usarTexto = () => {
    const n = completar(leerTexto(texto));
    setAviso(n ? `Reconocí ${n} dato${n > 1 ? "s" : ""}. Revisalos antes de guardar.` : "No reconocí datos en ese texto. Completalos a mano.");
  };
  const repetido = f.nombre && (data.entities || []).find((e) => norm(e.name) === norm(f.nombre));
  const T = TIPOS.find((t) => t[0] === tipo);

  const guardar = async () => {
    if (!f.nombre.trim()) { setAviso("Falta el nombre."); return; }
    if (!hasAdminToken()) { setAviso("Ingresá como superadmin para guardar en la base."); return; }
    setGuardando(true); setAviso("");
    if (await esperarPuntos()) { setAviso("Antes de guardar, mirá si el punto del mapa está bien."); setGuardando(false); return; }
    try {
      const f = ultima.current;
      const fila = { nombre: f.nombre.trim(), category: f.category, phone: f.phone, whatsapp: (f.whatsapp || "").replace(/\D/g, "") || undefined, address: f.address, zone: f.zone || f.localidad,
        localidad: f.localidad, provincia: f.provincia, web: f.web || undefined, instagram: f.instagram || undefined, email: f.email || undefined, maps: f.maps || undefined, facebook: f.facebook || undefined, bio: f.bio || undefined,
        lat: f.lat ? Number(f.lat) : undefined, lng: f.lng ? Number(f.lng) : undefined, tags: f.tags.length ? f.tags : undefined, plan: "Básico", altaRapida: true,
        ...(!f.dentro ? {} : tipo === "profesionales" ? comoSede(f.dentro, f.address) : { dentro: f.dentro }) };
      const r = await api("admin/importar", { method: "POST", admin: true, body: { tipo, filas: [fila] } });
      await syncDirectorio(true);
      setHecho({ nombre: fila.nombre, id: r.id }); setF({ ...VACIO, provincia: f.provincia }); setVuelta((n) => n + 1); setLink(""); setTexto("");
    } catch (x) { setAviso(`No se pudo guardar (${x.message}).`); }
    setGuardando(false);
  };

  const inp = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm w-full";
  const btn = "h-11 px-4 rounded-xl font-bold text-sm";

  return (
    <>
      {hecho && (
        <Card title="Listo">
          <p className="text-sm"><b>{hecho.nombre}</b> ya está en el directorio con plan Básico.</p>
          <div className="flex flex-wrap gap-2">
            {hecho.id && <a href={`/ficha/${hecho.id}`} className={`${btn} border border-slate-300 dark:border-slate-700 flex items-center`}>Ver la ficha</a>}
            {hecho.id && <a href={`/panel/mi-ficha/?id=${hecho.id}`} className={`${btn} border border-slate-300 dark:border-slate-700 flex items-center`}>Completar más datos</a>}
            <button onClick={() => setHecho(null)} className={`${btn} bg-noche text-white dark:bg-menta dark:text-noche`}>Cargar otro</button>
          </div>
        </Card>
      )}

      <Card title="1. ¿Qué vas a cargar?">
        <div className="flex flex-wrap gap-2">
          {TIPOS.map(([k, label]) => (
            <button key={k} onClick={() => setTipo(k)} className={`px-4 py-2 rounded-xl text-sm font-bold ${tipo === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>{label}</button>
          ))}
        </div>
      </Card>

      <Card title="2. Ayudita para completar (opcional)">
        <L t="Link de la web del negocio (también sirve el de Instagram o Google Maps)">
          <div className="flex gap-2">
            <input className={inp} value={link} onChange={(e) => setLink(e.target.value)} placeholder="www.ortopediaandes.com.ar" />
            <button onClick={usarLink} disabled={!link.trim() || leyendo} className={`${btn} bg-celeste text-[#0B1A30] disabled:opacity-50 shrink-0`}>{leyendo ? "Leyendo..." : "Traer datos"}</button>
          </div>
        </L>
        <L t="O pegá el texto que copiaste de la ficha de Maps, la bio de Instagram o una tarjeta">
          <textarea rows={4} className={`${inp} h-auto py-2`} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={"Ortopedia Andes\nAv. San Martín 1200, M5500 Mendoza\n0261 555-0002\nwww.ortopediaandes.com.ar"} />
        </L>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={usarTexto} disabled={!texto.trim()} className={`${btn} bg-celeste text-[#0B1A30] disabled:opacity-50`}>Reconocer datos</button>
          {aviso && <span className="text-sm font-bold text-menta-700 dark:text-menta">{aviso}</span>}
        </div>
        <p className="text-xs text-slate-500">De la web del negocio se leen sus datos públicos (nombre, teléfono, dirección, mail, redes). Instagram y Google Maps no dejan leer sus páginas: de esos links se usa solo lo que traen escrito (el @, y el nombre y la ubicación en los links largos de Maps). Para el resto, copiá el texto y pegalo acá abajo.</p>
      </Card>

      <Card title="3. Datos">
        <div className="grid sm:grid-cols-2 gap-3">
          <L t="Nombre *"><input className={inp} value={f.nombre} onChange={(e) => set("nombre", e.target.value)} placeholder="Ortopedia Andes" /></L>
          <L t="Teléfono"><input className={inp} value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="261 555 0000" /></L>
          {repetido && <p className="sm:col-span-2 text-sm"><Tag tone="amber">Ojo</Tag> Ya hay una ficha llamada «{repetido.name}» {repetido.zone ? `en ${repetido.zone}` : ""}. <a className="underline font-bold" href={`/ficha/${repetido.id}`} target="_blank" rel="noreferrer">Verla</a></p>}
          <div className="sm:col-span-2 flex flex-col gap-1 text-xs font-bold text-slate-500">
            {tipo === "profesionales" ? "Especialidad" : "Rubro"}
            {tipo === "profesionales"
              ? <input className={inp} value={f.category} onChange={(e) => set("category", e.target.value)} placeholder="Traumatología" />
              : <CategoriaSelect tipo={T[2] === "centro" ? "centro" : "comerciante"} valor={f.category} onChange={(v) => set("category", v)} className={inp} label={false} />}
          </div>
          <L t="Dirección" ancho><input {...campoDireccion(punto)} className={inp} value={f.address} onChange={(e) => set("address", e.target.value)} placeholder="Av. San Martín 1200" /></L>
          <L t="Localidad / zona"><input {...campoDireccion(punto)} className={inp} value={f.localidad} onChange={(e) => { set("localidad", e.target.value); set("zone", e.target.value); }} placeholder="Ciudad" /></L>
          <L t="Provincia"><select className={inp} value={f.provincia} onChange={(e) => set("provincia", e.target.value)}>{PROVS.map((p) => <option key={p}>{p}</option>)}</select></L>
          <div className="sm:col-span-2"><DentroDe valor={f.dentro} onChange={(v) => set("dentro", v)} lugares={lugaresPara(null, data.entities)} ubicacion={f} admin
            onElegir={(l) => ubicar(completarUbicacion(f, l))} onUbicacion={ubicar} /></div>
          <div className="sm:col-span-2"><PuntoDireccion key={vuelta} ref={punto} direccion={f.address} zona={f.localidad} provincia={f.provincia} lat={Number(f.lat) || null} lng={Number(f.lng) || null}
            onCambio={(u) => setF((x) => ({ ...x, ...u, ...(u.zone ? { localidad: u.zone } : {}) }))} /></div>
          <L t="WhatsApp"><input className={inp} value={f.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="2615550000" /></L>
          <L t="Instagram"><input className={inp} value={f.instagram} onChange={(e) => set("instagram", e.target.value)} placeholder="@cuenta" /></L>
          <L t="Mail"><input className={inp} value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="ventas@..." /></L>
          <L t="Web"><input className={inp} value={f.web} onChange={(e) => set("web", e.target.value)} placeholder="www.sitio.com.ar" /></L>
          <L t="Facebook" ancho><input className={inp} value={f.facebook} onChange={(e) => set("facebook", e.target.value)} placeholder="facebook.com/..." /></L>
          <L t="Sobre el lugar" ancho><textarea rows={3} className={`${inp} h-auto py-2`} value={f.bio} onChange={(e) => set("bio", e.target.value)} /></L>
          {f.maps && <p className="sm:col-span-2 text-xs text-slate-500">Link de Maps guardado.</p>}
          <div className="sm:col-span-2 flex flex-col gap-1 text-xs font-bold text-slate-500">
            Etiquetas (palabras con las que lo buscan)
            <Etiquetas valor={f.tags} onChange={(v) => set("tags", v)} sugerencias={sugeridas} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={guardar} disabled={guardando} className={`${btn} px-5 bg-noche text-white dark:bg-menta dark:text-noche disabled:opacity-60`}>{guardando ? "Guardando..." : "Guardar ficha"}</button>
          <button onClick={() => { setF({ ...VACIO, provincia: f.provincia }); setVuelta((n) => n + 1); setLink(""); setTexto(""); setAviso(""); }} className={`${btn} border border-slate-300 dark:border-slate-700`}>Limpiar</button>
        </div>
        <p className="text-xs text-slate-500">Se carga con plan Básico y sin verificar. Fotos, horarios y el resto los completa el dueño cuando pida administrar la ficha, o vos desde «Completar más datos».</p>
      </Card>
    </>
  );
}
