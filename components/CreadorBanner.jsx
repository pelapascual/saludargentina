"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { ESPACIOS } from "../lib/publicidad";

// Fondos para armar banners sin gráfica propia (colores de la marca y pasteles)
const FONDOS = [
  { n: "Noche y menta", a: "#13213B", b: "#1F3A5C", tx: "#FFFFFF", ac: "#3DDC97", btx: "#13213B" },
  { n: "Celeste", a: "#1C8FC7", b: "#7FD3F7", tx: "#FFFFFF", ac: "#13213B", btx: "#FFFFFF" },
  { n: "Menta suave", a: "#E8F5EE", b: "#BFEBD5", tx: "#13213B", ac: "#13213B", btx: "#FFFFFF" },
  { n: "Durazno", a: "#FBF0E4", b: "#F6D2B0", tx: "#3B2412", ac: "#C2571A", btx: "#FFFFFF" },
  { n: "Lavanda", a: "#F1ECF8", b: "#D9CBF0", tx: "#2A1F45", ac: "#6B4FB3", btx: "#FFFFFF" },
  { n: "Rosa", a: "#FBEAEC", b: "#F3C6CD", tx: "#4A1D25", ac: "#C23B57", btx: "#FFFFFF" }
];
const creables = ESPACIOS.filter((e) => e.ancho);
const inp = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm w-full";

function cargarImagen(file) {
  return new Promise((ok, mal) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => ok(img); img.onerror = () => mal(new Error("No se pudo leer la imagen")); img.src = url;
  });
}
// Texto en varias líneas que entra en un ancho
function lineas(ctx, texto, ancho, max) {
  const out = []; let l = "";
  for (const w of String(texto || "").split(/\s+/).filter(Boolean)) {
    const p = l ? `${l} ${w}` : w;
    if (ctx.measureText(p).width > ancho && l) { out.push(l); l = w; } else l = p;
  }
  if (l) out.push(l);
  return out.slice(0, max);
}

// Crear o subir un banner: avisa la medida, recorta la gráfica al tamaño o arma uno con fondo y textos.
export default function CreadorBanner({ onGuardado }) {
  const [espId, setEspId] = useState(creables[0].id);
  const esp = creables.find((e) => e.id === espId);
  const [modo, setModo] = useState("crear");
  const [grafica, setGrafica] = useState(null);
  const [logo, setLogo] = useState(null);
  const [aviso, setAviso] = useState("");
  const [fondo, setFondo] = useState(0);
  const [t, setT] = useState({ titulo: "", texto: "", boton: "Ver más", anunciante: "", link: "", desde: "", hasta: "", zonas: "" });
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const canvas = useRef(null);
  const set = (k) => (e) => setT((x) => ({ ...x, [k]: e.target.value }));

  // Dibuja la vista previa en el tamaño exacto del espacio
  useEffect(() => {
    const c = canvas.current; if (!c) return;
    const W = esp.ancho, H = esp.alto; c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    if (modo === "subir") {
      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(0, 0, W, H);
      if (grafica) { // cubrir el espacio, recortando al centro lo que sobra
        const s = Math.max(W / grafica.width, H / grafica.height), w = grafica.width * s, h = grafica.height * s;
        ctx.drawImage(grafica, (W - w) / 2, (H - h) / 2, w, h);
      }
      return;
    }
    const f = FONDOS[fondo];
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, f.a); g.addColorStop(1, f.b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.12; ctx.fillStyle = f.ac;
    ctx.beginPath(); ctx.arc(W * 0.92, H * 0.1, Math.min(W, H) * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W * 0.78, H * 1.05, Math.min(W, H) * 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    const ancho = W > H * 2;
    const pad = Math.round(Math.min(W, H) * (ancho ? 0.14 : 0.09));
    let x = pad;
    if (logo) {
      const L = ancho ? H - pad * 2 : Math.round(W * 0.22);
      const s = Math.min(L / logo.width, L / logo.height);
      if (ancho) { ctx.drawImage(logo, pad, (H - logo.height * s) / 2, logo.width * s, logo.height * s); x = pad * 2 + L; }
      else ctx.drawImage(logo, pad, pad, logo.width * s, logo.height * s);
    }
    const anchoTexto = W - x - pad;
    const tt = Math.round(ancho ? H * 0.2 : W * 0.085);
    ctx.fillStyle = f.tx; ctx.textBaseline = "top";
    ctx.font = `800 ${tt}px Inter, system-ui, sans-serif`;
    const l1 = lineas(ctx, t.titulo || "Tu título acá", anchoTexto, 2);
    const st = Math.round(tt * 0.5);
    ctx.font = `500 ${st}px Inter, system-ui, sans-serif`;
    const l2 = lineas(ctx, t.texto, anchoTexto, ancho ? 1 : 3);
    const bt = Math.round(tt * 0.45), bh = Math.round(bt * 2.2);
    const alto = l1.length * tt * 1.1 + (l2.length ? st * 0.5 + l2.length * st * 1.3 : 0) + (t.boton ? bt + bh : 0);
    let y = ancho || !logo ? (H - alto) / 2 : Math.max(pad + W * 0.26, (H - alto) / 2);
    ctx.font = `800 ${tt}px Inter, system-ui, sans-serif`;
    l1.forEach((l) => { ctx.fillText(l, x, y); y += tt * 1.1; });
    if (l2.length) { y += st * 0.5; ctx.font = `500 ${st}px Inter, system-ui, sans-serif`; ctx.globalAlpha = 0.85; l2.forEach((l) => { ctx.fillText(l, x, y); y += st * 1.3; }); ctx.globalAlpha = 1; }
    if (t.boton) {
      y += bt; ctx.font = `800 ${bt}px Inter, system-ui, sans-serif`;
      const bw = ctx.measureText(t.boton).width + bt * 2.4;
      ctx.fillStyle = f.ac; ctx.beginPath(); ctx.roundRect(x, y, bw, bh, bh / 2); ctx.fill();
      ctx.fillStyle = f.btx;
      ctx.textBaseline = "middle"; ctx.fillText(t.boton, x + bt * 1.2, y + bh / 2);
    }
  }, [esp, modo, grafica, logo, fondo, t.titulo, t.texto, t.boton]);

  const subir = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const img = await cargarImagen(file); setGrafica(img);
      const ok = img.width === esp.ancho && img.height === esp.alto;
      const prop = Math.abs(img.width / img.height - esp.ancho / esp.alto) < 0.03;
      setAviso(ok ? `✓ Medida justa: ${img.width}×${img.height}.`
        : prop ? `Tu imagen es ${img.width}×${img.height}. Tiene la forma correcta: se ajusta a ${esp.ancho}×${esp.alto}.`
        : `Ojo: tu imagen es ${img.width}×${img.height} y este espacio pide ${esp.ancho}×${esp.alto}. Se va a recortar al centro (mirá la vista previa).`);
    } catch (x) { setAviso(x.message); }
  };
  const subirLogo = async (e) => { const file = e.target.files?.[0]; if (file) setLogo(await cargarImagen(file)); };

  const guardar = async (estado) => {
    if (modo === "subir" && !grafica) { setMsg("Subí la gráfica o elegí «Crear banner»."); return; }
    setOcupado(true); setMsg("");
    try {
      const imagen_datos = canvas.current.toDataURL("image/jpeg", 0.9);
      await api("admin/anuncio", { method: "POST", admin: true, body: { espacio: espId, anunciante: t.anunciante, titulo: t.titulo, link: t.link, desde: t.desde, hasta: t.hasta, zonas: t.zonas, estado, imagen_datos } });
      setMsg(estado === "activa" ? "Listo, el banner ya está publicado." : "Guardado como borrador.");
      onGuardado?.();
    } catch (x) { setMsg(x.message); }
    setOcupado(false);
  };

  return (
    <div className="grid gap-3 text-sm">
      <label className="grid gap-1 font-bold">Espacio
        <select className={inp} value={espId} onChange={(e) => { setEspId(e.target.value); setGrafica(null); setAviso(""); }}>
          {creables.map((e) => <option key={e.id} value={e.id}>{e.nombre} · {e.ancho}×{e.alto}</option>)}
        </select>
      </label>
      <p className="text-xs text-slate-500 -mt-1">Medida de este espacio: <b>{esp.ancho}×{esp.alto} píxeles</b> ({esp.ubicacion}).</p>
      <div className="flex gap-1.5">
        {[["crear", "Crear banner"], ["subir", "Tengo mi gráfica"]].map(([k, l]) => (
          <button key={k} type="button" onClick={() => setModo(k)} className={`px-3 py-2 rounded-xl text-xs font-bold ${modo === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>{l}</button>
        ))}
      </div>

      {modo === "subir" ? (
        <label className="grid gap-1 font-bold">Gráfica (JPG o PNG)
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={subir} className="text-xs" />
          {aviso && <span className={`text-xs font-semibold ${aviso.startsWith("Ojo") ? "text-amber-700" : "text-menta-700"}`}>{aviso}</span>}
        </label>
      ) : (
        <>
          <div className="grid gap-1 font-bold">Fondo
            <div className="flex flex-wrap gap-2">
              {FONDOS.map((f, i) => (
                <button key={f.n} type="button" title={f.n} aria-label={f.n} onClick={() => setFondo(i)}
                  className={`w-10 h-10 rounded-xl border-2 ${fondo === i ? "border-celeste-600" : "border-transparent"}`} style={{ background: `linear-gradient(135deg, ${f.a}, ${f.b})` }} />
              ))}
            </div>
          </div>
          <label className="grid gap-1 font-bold">Título<input className={inp} value={t.titulo} onChange={set("titulo")} maxLength={60} placeholder="20% en botas walker" /></label>
          <label className="grid gap-1 font-bold">Texto<input className={inp} value={t.texto} onChange={set("texto")} maxLength={110} placeholder="Solo en diciembre, con todas las obras sociales" /></label>
          <label className="grid gap-1 font-bold">Botón<input className={inp} value={t.boton} onChange={set("boton")} maxLength={24} /></label>
          <label className="grid gap-1 font-bold">Logo (opcional)<input type="file" accept="image/*" onChange={subirLogo} className="text-xs" /></label>
        </>
      )}

      <div className="grid gap-1 font-bold">Vista previa
        <canvas ref={canvas} className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-700" />
      </div>

      <label className="grid gap-1 font-bold">Anunciante<input className={inp} value={t.anunciante} onChange={set("anunciante")} placeholder="Ortopedia Mendoza" /></label>
      <label className="grid gap-1 font-bold">Link al tocar<input className={inp} value={t.link} onChange={set("link")} placeholder="/ficha/e123/ o https://..." /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1 font-bold">Desde<input type="date" className={inp} value={t.desde} onChange={set("desde")} /></label>
        <label className="grid gap-1 font-bold">Hasta<input type="date" className={inp} value={t.hasta} onChange={set("hasta")} /></label>
      </div>
      <label className="grid gap-1 font-bold">Zonas (opcional, separadas por coma)<input className={inp} value={t.zonas} onChange={set("zonas")} placeholder="Godoy Cruz, Luján de Cuyo" /></label>
      <div className="flex flex-wrap gap-2 pt-1">
        <button type="button" disabled={ocupado} onClick={() => guardar("activa")} className="h-10 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold disabled:opacity-60">{ocupado ? "Guardando..." : "Publicar banner"}</button>
        <button type="button" disabled={ocupado} onClick={() => guardar("borrador")} className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold disabled:opacity-60">Guardar borrador</button>
      </div>
      {msg && <p className="text-sm font-bold">{msg}</p>}
    </div>
  );
}
