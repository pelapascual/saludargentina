"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { seccionDe, COLORES_POPUP } from "../lib/popups";
import { trasGuia } from "../lib/guia";

const KEY = "sa_popups_vistos";

// Tarjeta del pop-up. También la usa el superadmin para la vista previa.
export function TarjetaPopup({ p, onCerrar, onClic, previa = false }) {
  const c = COLORES_POPUP[p.color] || COLORES_POPUP.noche;
  return (
    <div role="dialog" aria-modal={!previa} aria-label={p.titulo} className="relative w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl" style={{ background: c.bg, color: c.tx }}>
      <button onClick={onCerrar} aria-label="Cerrar" className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/25 text-white flex items-center justify-center"><X className="w-5 h-5" /></button>
      {p.imagen && <img src={p.imagen} alt="" className="w-full max-h-56 object-cover" />}
      <div className="p-6 flex flex-col gap-3">
        <p className="text-2xl font-extrabold leading-tight pr-8">{p.titulo || "Título del pop-up"}</p>
        {p.texto && <p className="text-[15px] opacity-90 whitespace-pre-line">{p.texto}</p>}
        {p.boton && (p.link || previa) && (
          <a href={p.link || "#"} onClick={onClic} className="self-start h-11 px-5 rounded-xl font-extrabold flex items-center" style={{ background: c.bt, color: c.btx }}>{p.boton}</a>
        )}
      </div>
    </div>
  );
}

// Muestra, una vez por página, el pop-up activo que corresponde a esta sección y que la persona no cerró antes.
export default function PopUp() {
  const [p, setP] = useState(null);
  useEffect(() => {
    const path = window.location.pathname;
    if (/^\/(panel|admin|clave|sumate)/.test(path)) return;
    const sec = seccionDe(path);
    let t;
    const cancelar = trasGuia(() => fetch("/api/?r=popups").then((r) => r.json()).then((r) => {
      let vistos = {}; try { vistos = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch {}
      const hoy = new Date().toISOString().slice(0, 10);
      const elegido = (r.popups || []).find((x) => {
        const secs = (x.secciones || "").split(",").filter(Boolean);
        if (secs.length && !secs.includes(sec)) return false;
        const v = vistos[x.id];
        if (x.frecuencia === "una" && v) return false;
        if (x.frecuencia === "dia" && v === hoy) return false;
        if (x.frecuencia === "siempre" && sessionStorage.getItem(`${KEY}_${x.id}`)) return false;
        return true;
      });
      if (elegido) t = setTimeout(() => setP(elegido), Math.max(0, Number(elegido.demora) || 0) * 1000);
    }).catch(() => {}));
    return () => { cancelar(); clearTimeout(t); };
  }, []);
  useEffect(() => {
    if (!p) return;
    fetch("/api/?r=popup%2Fvisto", { method: "POST", body: JSON.stringify({ id: p.id }) }).catch(() => {});
    const esc = (e) => e.key === "Escape" && cerrar();
    window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc);
  }, [p]); // eslint-disable-line react-hooks/exhaustive-deps
  const cerrar = () => {
    if (!p) return;
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "{}"); v[p.id] = new Date().toISOString().slice(0, 10); localStorage.setItem(KEY, JSON.stringify(v));
      sessionStorage.setItem(`${KEY}_${p.id}`, "1");
    } catch {}
    setP(null);
  };
  if (!p) return null;
  return (
    <div className="fixed inset-0 z-[1000] bg-black/50 flex items-center justify-center p-5" onClick={(e) => e.target === e.currentTarget && cerrar()}>
      <TarjetaPopup p={p} onCerrar={cerrar} onClic={() => { navigator.sendBeacon?.("/api/?r=popup%2Fvisto", JSON.stringify({ id: p.id, clic: true })); cerrar(); }} />
    </div>
  );
}
