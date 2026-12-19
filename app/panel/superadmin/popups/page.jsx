"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { TarjetaPopup } from "../../../../components/PopUp";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { SECCIONES_POPUP, COLORES_POPUP } from "../../../../lib/popups";
import { api, hasAdminToken } from "../../../../lib/api";

const inp = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm w-full";
const VACIO = { titulo: "", texto: "", boton: "Ver más", link: "", secciones: [], demora: 3, frecuencia: "una", color: "noche", desde: "", hasta: "", activo: 1, imagen: "" };
const FREC = { una: "Una sola vez por persona", dia: "Una vez por día", siempre: "Cada vez que entra" };

// Achica la imagen en el navegador antes de subirla (máx. 900 px de ancho)
function achicar(file) {
  return new Promise((ok, mal) => {
    const img = new Image(); img.onerror = () => mal(new Error("No se pudo leer la imagen"));
    img.onload = () => { const s = Math.min(1, 900 / img.width), c = document.createElement("canvas"); c.width = img.width * s; c.height = img.height * s; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", 0.88)); };
    img.src = URL.createObjectURL(file);
  });
}

export default function Popups() {
  const [lista, setLista] = useState([]);
  const [f, setF] = useState(VACIO);
  const [datos, setDatos] = useState(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const cargar = () => {
    if (!hasAdminToken()) { setError("Ingresá como superadmin en Inicio → Sistema → Base de datos para crear pop-ups."); return; }
    api("admin/popups", { admin: true }).then((r) => setLista(r.popups)).catch((x) => setError(x.message));
  };
  useEffect(cargar, []);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const toggleSec = (k) => setF((x) => ({ ...x, secciones: x.secciones.includes(k) ? x.secciones.filter((s) => s !== k) : [...x.secciones, k] }));
  const editar = (p) => { setF({ ...VACIO, ...p, secciones: (p.secciones || "").split(",").filter(Boolean), desde: p.desde || "", hasta: p.hasta || "" }); setDatos(null); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const guardar = async () => {
    setOcupado(true); setMsg("");
    try { await api("admin/popup", { method: "POST", admin: true, body: { ...f, imagen_datos: datos } }); setMsg("Guardado."); setF(VACIO); setDatos(null); cargar(); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  const cambiar = async (p, activo) => { await api("admin/popup", { method: "POST", admin: true, body: { ...p, secciones: (p.secciones || "").split(",").filter(Boolean), activo } }).catch((x) => setError(x.message)); cargar(); };
  const borrar = async (p) => {
    if (!p._seguro) { setLista((l) => l.map((x) => (x.id === p.id ? { ...x, _seguro: true } : x))); return; }
    await api("admin/popup-borrar", { method: "POST", admin: true, body: { id: p.id } }).catch((x) => setError(x.message)); cargar();
  };
  const nombreSecs = (s) => (s ? s.split(",").map((k) => SECCIONES_POPUP.find(([x]) => x === k)?.[1] || k).join(", ") : "Todas las secciones");

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Pop-ups">
      <p className="text-sm text-slate-500 -mt-2">Ventanas que aparecen sobre el sitio: avisos, campañas, promociones. Elegís en qué secciones, cuándo y cada cuánto. Nunca aparecen en los paneles.</p>
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      <div className="grid lg:grid-cols-2 gap-5 items-start">
        <Card title={f.id ? "Editar pop-up" : "Nuevo pop-up"}>
          <div className="grid gap-3 text-sm">
            <label className="grid gap-1 font-bold">Título<input className={inp} value={f.titulo} onChange={set("titulo")} maxLength={120} placeholder="Campaña de vacunación antigripal" /></label>
            <label className="grid gap-1 font-bold">Texto<textarea className={inp + " h-20 py-2"} value={f.texto || ""} onChange={set("texto")} maxLength={600} placeholder="Vacunatorios con turnos esta semana cerca tuyo." /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 font-bold">Botón<input className={inp} value={f.boton || ""} onChange={set("boton")} maxLength={40} /></label>
              <label className="grid gap-1 font-bold">Link del botón<input className={inp} value={f.link || ""} onChange={set("link")} placeholder="/mapa/ o https://..." /></label>
            </div>
            <label className="grid gap-1 font-bold">Imagen (opcional)
              <input type="file" accept="image/*" className="text-xs" onChange={async (e) => { const file = e.target.files?.[0]; if (file) setDatos(await achicar(file)); }} />
            </label>
            <div className="grid gap-1 font-bold">Color
              <div className="flex gap-2">{Object.entries(COLORES_POPUP).map(([k, c]) => (
                <button key={k} type="button" title={k} aria-label={k} onClick={() => setF((x) => ({ ...x, color: k }))} className={`w-9 h-9 rounded-xl border-2 ${f.color === k ? "border-celeste-600" : "border-slate-200"}`} style={{ background: c.bg }} />
              ))}</div>
            </div>
            <div className="grid gap-1 font-bold">Dónde aparece
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setF((x) => ({ ...x, secciones: [] }))} className={`px-3 py-1.5 rounded-full text-xs font-bold ${!f.secciones.length ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>Todas</button>
                {SECCIONES_POPUP.map(([k, l]) => (
                  <button key={k} type="button" onClick={() => toggleSec(k)} className={`px-3 py-1.5 rounded-full text-xs font-bold ${f.secciones.includes(k) ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>{l}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 font-bold">Cada cuánto
                <select className={inp} value={f.frecuencia} onChange={set("frecuencia")}>{Object.entries(FREC).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
              </label>
              <label className="grid gap-1 font-bold">Aparece a los (segundos)<input type="number" min="0" max="60" className={inp} value={f.demora} onChange={set("demora")} /></label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 font-bold">Desde<input type="date" className={inp} value={f.desde} onChange={set("desde")} /></label>
              <label className="grid gap-1 font-bold">Hasta<input type="date" className={inp} value={f.hasta} onChange={set("hasta")} /></label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button disabled={ocupado} onClick={guardar} className="h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold disabled:opacity-60">{ocupado ? "Guardando..." : f.id ? "Guardar cambios" : "Publicar pop-up"}</button>
              {f.id && <button onClick={() => { setF(VACIO); setDatos(null); }} className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold">Cancelar</button>}
            </div>
            {msg && <p className="text-sm font-bold">{msg}</p>}
          </div>
        </Card>
        <Card title="Vista previa">
          <div className="rounded-2xl bg-slate-800/60 p-6 flex justify-center">
            <TarjetaPopup p={{ ...f, imagen: datos || f.imagen }} previa onCerrar={() => {}} onClic={(e) => e.preventDefault()} />
          </div>
        </Card>
      </div>

      <Card title="Pop-ups creados">
        {!lista.length && <p className="text-sm text-slate-500">Todavía no hay pop-ups.</p>}
        {lista.map((p) => (
          <div key={p.id} className="py-3 border-b border-slate-100 dark:border-slate-800 last:border-0 flex flex-wrap items-center justify-between gap-2">
            <div><b className="text-sm">{p.titulo}</b>
              <div className="text-xs text-slate-500">{nombreSecs(p.secciones)} · {FREC[p.frecuencia]} · a los {p.demora} s{p.desde || p.hasta ? ` · ${p.desde || "hoy"} → ${p.hasta || "sin fin"}` : ""}</div>
              <div className="text-xs text-slate-500">{Number(p.vistas).toLocaleString("es-AR")} vistas · {p.clics} clics</div></div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Tag tone={Number(p.activo) ? "menta" : "celeste"}>{Number(p.activo) ? "activo" : "pausado"}</Tag>
              <button onClick={() => editar(p)} className="h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold">Editar</button>
              <button onClick={() => cambiar(p, Number(p.activo) ? 0 : 1)} className="h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold">{Number(p.activo) ? "Pausar" : "Activar"}</button>
              <button onClick={() => borrar(p)} className={`h-8 px-3 rounded-lg text-xs font-bold ${p._seguro ? "bg-red-600 text-white" : "border border-slate-300 dark:border-slate-700"}`}>{p._seguro ? "Sí, borrar" : "Borrar"}</button>
            </div>
          </div>
        ))}
      </Card>
    </PanelLayout>
  );
}
