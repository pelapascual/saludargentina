"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Stat } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken } from "../../../../lib/api";

const PAGINAS = [["inicio", "Inicio", "/"], ["buscar", "Buscar", "/buscar/"], ["mapa", "Mapa", "/mapa/"], ["mercado", "Market", "/mercado/"], ["profesionales", "Profesionales", "/profesionales/"]];
const inp = "w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";

function Contador({ v, max }) {
  const n = (v || "").length;
  return <span className={`text-xs font-bold ${n > max ? "text-red-500" : n > max * 0.8 ? "text-emerald-600" : "text-slate-400"}`}>{n}/{max}</span>;
}

// Cómo se vería en Google
function Vista({ url, titulo, desc }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
      <p className="text-xs text-slate-500 truncate">{url}</p>
      <p className="text-[#1a0dab] dark:text-sky-300 text-lg leading-tight truncate">{titulo || "(sin título)"}</p>
      <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{desc || "(sin descripción)"}</p>
    </div>
  );
}

export default function Seo() {
  const [s, setS] = useState(null);
  const [st, setSt] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    if (!hasAdminToken()) { setError("Ingresá como superadmin en Inicio → Base de datos para ver esta sección."); return; }
    api("admin/seo", { admin: true }).then((r) => { setS({ dominio: "https://saludargentina.com.ar", paginas: {}, ...r.seo }); setSt(r.estado); }).catch((x) => setError(x.message));
  }, []);
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const setP = (p, k, v) => setS((x) => ({ ...x, paginas: { ...x.paginas, [p]: { ...(x.paginas?.[p] || {}), [k]: v } } }));
  const guardar = async () => {
    setOcupado(true); setMsg("");
    try { const r = await api("admin/seo", { method: "POST", admin: true, body: s }); setS({ paginas: {}, ...r.seo }); setMsg("Guardado. Google lo ve la próxima vez que pase."); }
    catch (x) { setMsg(x.message); }
    setOcupado(false);
  };
  const dom = s?.dominio || "https://saludargentina.com.ar";
  const pct = (n) => (st?.total ? Math.round((100 * (st.total - n)) / st.total) : 0);

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="SEO y Google">
      <p className="text-sm text-slate-500 -mt-2">Cada ficha sale en Google con su propio título, descripción, dirección, horarios y mapa (datos estructurados de schema.org). Además se arman solas las guías por especialidad y zona, como «Cardiología en Godoy Cruz», y el sitemap con todas las páginas.</p>
      {error && <Card><p className="text-sm font-bold">{error}</p></Card>}
      {st && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Fichas en el sitemap" value={st.total.toLocaleString("es-AR")} note="Una página por lugar o profesional" />
          <Stat label="Guías para Google" value={st.guias.toLocaleString("es-AR")} note={`${st.cats} especialidades o tipos × zona`} />
          <Stat label="Con dirección" value={`${pct(st.sin_dir)}%`} note={`${st.sin_dir.toLocaleString("es-AR")} sin dirección`} />
          <Stat label="Con teléfono" value={`${pct(st.sin_tel)}%`} note={`${st.sin_tel.toLocaleString("es-AR")} sin teléfono`} />
          <Stat label="En el mapa" value={`${pct(st.sin_mapa)}%`} note={`${st.sin_mapa.toLocaleString("es-AR")} sin ubicación`} />
          <Stat label="Con horarios" value={`${pct(st.sin_horarios)}%`} note="Google muestra «abierto ahora»" />
        </div>
      )}
      {s && (
        <>
          <Card title="Sitio">
            <label className="text-sm font-bold">Dominio principal</label>
            <input className={inp} value={s.dominio || ""} onChange={(e) => set("dominio", e.target.value)} placeholder="https://saludargentina.com.ar" />
            <p className="text-xs text-slate-500">Solo este dominio aparece en Google. La beta y cualquier copia quedan ocultas, así no compiten con el sitio principal.</p>
            <div className="flex justify-between"><label className="text-sm font-bold">Título del inicio</label><Contador v={s.titulo} max={60} /></div>
            <input className={inp} value={s.titulo || ""} onChange={(e) => set("titulo", e.target.value)} placeholder="Salud Argentina: médicos, clínicas y farmacias cerca tuyo" />
            <div className="flex justify-between"><label className="text-sm font-bold">Descripción del inicio</label><Contador v={s.descripcion} max={155} /></div>
            <textarea className={inp + " h-20 py-2"} value={s.descripcion || ""} onChange={(e) => set("descripcion", e.target.value)} />
            <Vista url={dom} titulo={s.titulo || "Salud Argentina"} desc={s.descripcion} />
            <label className="text-sm font-bold">Imagen para compartir (link, 1200×630)</label>
            <input className={inp} value={s.imagen || ""} onChange={(e) => set("imagen", e.target.value)} placeholder="https://..." />
          </Card>

          <Card title="Conectar con Google y Bing">
            <ol className="text-sm list-decimal pl-5 space-y-1">
              <li>Entrá a <a className="underline font-bold" href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">Google Search Console</a> y agregá el sitio como «Prefijo de la URL» con {dom}.</li>
              <li>Elegí verificar con «Etiqueta HTML» y copiá solo el código que va en content="...".</li>
              <li>Pegalo acá abajo, tocá Guardar y después «Verificar» en Google.</li>
              <li>En Search Console → Sitemaps, cargá <b>sitemap.xml</b>.</li>
            </ol>
            <label className="text-sm font-bold">Código de Google</label>
            <input className={inp} value={s.google || ""} onChange={(e) => set("google", e.target.value)} placeholder="ej. aBcD123..." />
            <label className="text-sm font-bold">Código de Bing (opcional)</label>
            <input className={inp} value={s.bing || ""} onChange={(e) => set("bing", e.target.value)} />
            <div className="flex flex-wrap gap-2 text-sm font-bold">
              <a className="underline" href="/sitemap.xml" target="_blank" rel="noopener noreferrer">Ver sitemap ↗</a>
              <a className="underline" href="/robots.txt" target="_blank" rel="noopener noreferrer">Ver robots.txt ↗</a>
              <a className="underline" href="/guia/" target="_blank" rel="noopener noreferrer">Ver guías ↗</a>
            </div>
          </Card>

          <Card title="Títulos de cada página">
            <p className="text-xs text-slate-500">Si dejás vacío, se usa el título que ya tiene. Las fichas y las guías arman el suyo solas con el nombre, la especialidad y la zona.</p>
            {PAGINAS.map(([k, n, r]) => (
              <div key={k} className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-1 grid gap-2">
                <p className="font-extrabold">{n}</p>
                <div className="flex justify-between"><span className="text-xs">Título</span><Contador v={s.paginas?.[k]?.titulo} max={60} /></div>
                <input className={inp} value={s.paginas?.[k]?.titulo || ""} onChange={(e) => setP(k, "titulo", e.target.value)} />
                <div className="flex justify-between"><span className="text-xs">Descripción</span><Contador v={s.paginas?.[k]?.descripcion} max={155} /></div>
                <textarea className={inp + " h-16 py-2"} value={s.paginas?.[k]?.descripcion || ""} onChange={(e) => setP(k, "descripcion", e.target.value)} />
                {(s.paginas?.[k]?.titulo || s.paginas?.[k]?.descripcion) && <Vista url={dom + r} titulo={s.paginas[k].titulo} desc={s.paginas[k].descripcion} />}
              </div>
            ))}
          </Card>

          <div className="sticky bottom-20 lg:bottom-4 flex items-center gap-3">
            <button disabled={ocupado} onClick={guardar} className="h-11 px-5 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold shadow-lg disabled:opacity-60">{ocupado ? "Guardando..." : "Guardar"}</button>
            {msg && <p className="text-sm font-bold">{msg}</p>}
          </div>
        </>
      )}
    </PanelLayout>
  );
}
