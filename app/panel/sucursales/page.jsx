"use client";

// Sucursales y cadenas: quien maneja varias fichas (por ejemplo una cadena de farmacias)
// cambia precio y stock de todas en una sola planilla. Cada sucursal tiene su propio catálogo;
// los productos se emparejan por SKU (o por nombre).
import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Download, Upload, Save, Search } from "lucide-react";
import SiteHeader from "../../../components/SiteHeader";
import { api, hasAdminToken } from "../../../lib/api";

const SEL = "salud_argentina_sucursales_v1";
const inp = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base";
const btn = (on = true) => `min-h-[44px] px-4 rounded-xl text-base font-bold inline-flex items-center gap-2 disabled:opacity-50 ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`;
const card = "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 grid gap-3";
const csvCelda = (v) => { const s = String(v ?? ""); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
function leerCsv(txt) {
  const filas = []; let f = [], c = "", q = false;
  const sep = (txt.split("\n")[0].match(/;/g) || []).length > (txt.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) { if (ch === '"' && txt[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; }
    else if (ch === '"') q = true; else if (ch === sep) { f.push(c); c = ""; } else if (ch === "\n") { f.push(c.replace(/\r$/, "")); filas.push(f); f = []; c = ""; } else c += ch;
  }
  if (c || f.length) { f.push(c); filas.push(f); }
  return filas;
}

export default function Sucursales() {
  const [admin, setAdmin] = useState(false);
  const [mias, setMias] = useState(null); // fichas que administra (o elegidas por el superadmin)
  const [elegidas, setElegidas] = useState([]);
  const [busca, setBusca] = useState(""); const [hallados, setHallados] = useState([]);
  const [plan, setPlan] = useState(null); // { fichas, filas }
  const [cambios, setCambios] = useState({}); // productoId -> { precio?, stock? }
  const [filtro, setFiltro] = useState(""); const [cat, setCat] = useState("");
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [ocupado, setOcupado] = useState(false);
  const [desde, setDesde] = useState(""); const [conStock, setConStock] = useState(false);
  const [acc, setAcc] = useState("porcentaje"); const [valor, setValor] = useState("10"); const [accCat, setAccCat] = useState("");
  const archivo = useRef(null);

  useEffect(() => {
    const a = hasAdminToken(); setAdmin(a);
    let guard = []; try { guard = JSON.parse(localStorage.getItem(SEL) || "[]"); } catch {}
    if (a) { setMias(guard); setElegidas(guard.map((x) => x.id)); return; }
    if (!localStorage.getItem("salud_argentina_token_v1")) { setErr("Ingresá con tu cuenta para ver tus sucursales."); return; }
    api("mi/fichas").then((r) => { setMias(r.fichas); const ids = r.fichas.map((x) => +x.id); const g = guard.map((x) => x.id).filter((x) => ids.includes(x)); setElegidas(g.length ? g : ids); }).catch((x) => setErr(x.message));
  }, []);
  useEffect(() => { if (mias) localStorage.setItem(SEL, JSON.stringify(mias.filter((f) => elegidas.includes(+f.id)).map((f) => ({ id: +f.id, nombre: f.nombre })))); }, [elegidas, mias]);

  const buscar = async (e) => {
    e.preventDefault(); if (!busca.trim()) return;
    try { const r = await api("admin/entidades", { method: "POST", admin: true, body: { q: busca.trim() } }); setHallados(r.filas); } catch (x) { setErr(x.message); }
  };
  const sumar = (f) => { if (!mias.some((m) => +m.id === +f.id)) setMias([...mias, { id: +f.id, nombre: f.nombre }]); if (!elegidas.includes(+f.id)) setElegidas([...elegidas, +f.id]); };
  const cargar = async () => {
    setErr(""); setMsg(""); setOcupado(true);
    try { const r = await api("mi/sucursales", { method: "POST", admin, body: { fichas: elegidas } }); setPlan(r); setCambios({}); if (!desde && r.fichas[0]) setDesde(String(r.fichas[0].id)); }
    catch (x) { setErr(x.message); } finally { setOcupado(false); }
  };
  useEffect(() => { if (elegidas.length) cargar(); }, [elegidas.join(","), admin]); // eslint-disable-line

  const cats = useMemo(() => [...new Set((plan?.filas || []).map((f) => f.categoria).filter(Boolean))].sort(), [plan]);
  const filas = useMemo(() => (plan?.filas || []).filter((f) => (!cat || f.categoria === cat) && (!filtro || `${f.nombre} ${f.sku || ""}`.toLowerCase().includes(filtro.toLowerCase()))), [plan, cat, filtro]);
  const val = (p, k) => (cambios[p.id]?.[k] ?? p[k]);
  const poner = (p, k, v) => setCambios((c) => ({ ...c, [p.id]: { ...c[p.id], [k]: v } }));
  const nCambios = Object.keys(cambios).length;

  const guardar = async () => {
    setOcupado(true); setErr("");
    try {
      const r = await api("mi/sucursales-guardar", { method: "POST", admin, body: { cambios: Object.entries(cambios).map(([producto, c]) => ({ producto: +producto, ...c })) } });
      setMsg(`✓ Guardados ${r.guardados} cambios.`); await cargar();
    } catch (x) { setErr(x.message); } finally { setOcupado(false); }
  };
  const copiar = async () => {
    const hacia = elegidas.filter((x) => x !== +desde);
    if (!hacia.length) return setErr("Elegí al menos otra sucursal arriba.");
    setOcupado(true); setErr("");
    try {
      const r = await api("mi/sucursales-copiar", { method: "POST", admin, body: { desde: +desde, hacia, con_stock: conStock } });
      setMsg("✓ " + r.resultado.map((x) => `${x.nombre}: ${x.copiados} copiados${x.sin_lugar ? ` (${x.sin_lugar} no entraron en su plan)` : ""}`).join(" · "));
      await cargar();
    } catch (x) { setErr(x.message); } finally { setOcupado(false); }
  };
  const masivo = async () => {
    const txt = { porcentaje: `${+valor >= 0 ? "subir" : "bajar"} ${Math.abs(+valor)}% los precios`, precio: `poner precio $${valor}`, stock: `poner stock ${valor}`, sin_stock: "dejar sin stock", pausar: "pausar", activar: "activar" }[acc];
    if (!confirm(`¿Seguro? Vas a ${txt} de ${accCat ? `la categoría «${accCat}»` : "todos los productos"} en ${elegidas.length} sucursal(es).`)) return;
    setOcupado(true); setErr("");
    try { const r = await api("mi/sucursales-masivo", { method: "POST", admin, body: { fichas: elegidas, accion: acc, valor: +valor, categoria: accCat } }); setMsg(`✓ Cambiados ${r.cambiados} productos.`); await cargar(); }
    catch (x) { setErr(x.message); } finally { setOcupado(false); }
  };

  const bajar = () => {
    const F = plan.fichas;
    const cab = ["sku", "nombre", "categoria", ...F.flatMap((f) => [`precio ${f.nombre} #${f.id}`, `stock ${f.nombre} #${f.id}`])];
    const lineas = plan.filas.map((r) => [r.sku || "", r.nombre, r.categoria || "", ...F.flatMap((f) => { const p = r.en[f.id]; return p ? [p.precio, p.stock] : ["", ""]; })]);
    const csv = "\ufeff" + [cab, ...lineas].map((l) => l.map(csvCelda).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "precios-y-stock-sucursales.csv" }).click(); URL.revokeObjectURL(url);
  };
  const subir = async (e) => {
    const file = e.target.files?.[0]; e.target.value = ""; if (!file) return;
    const t = leerCsv((await file.text()).replace(/^\ufeff/, "")); const cab = t[0] || [];
    const cols = cab.map((h) => { const m = String(h).match(/^(precio|stock) .*#(\d+)\s*$/); return m ? { k: m[1], f: m[2] } : null; });
    const porClave = Object.fromEntries(plan.filas.map((r) => [r.sku ? `s:${r.sku.toLowerCase()}` : `n:${r.nombre.trim().toLowerCase()}`, r]));
    const nuevos = { ...cambios }; let n = 0;
    t.slice(1).forEach((l) => {
      const r = porClave[l[0] ? `s:${l[0].toLowerCase()}` : `n:${String(l[1] || "").trim().toLowerCase()}`]; if (!r) return;
      cols.forEach((c, i) => {
        if (!c || l[i] === undefined || l[i] === "") return; const p = r.en[c.f]; if (!p) return;
        let t2 = String(l[i]).replace(/\$|\s/g, ""); if (t2.includes(",")) t2 = t2.replace(/\./g, "").replace(",", "."); const v = Number(t2);
        if (!Number.isFinite(v) || v === p[c.k]) return;
        nuevos[p.id] = { ...nuevos[p.id], [c.k]: v }; n++;
      });
    });
    setCambios(nuevos); setMsg(n ? `Leímos ${n} cambios del archivo. Revisalos en la planilla y tocá «Guardar cambios».` : "El archivo no trae cambios.");
  };

  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100">
      <SiteHeader subtitle="Sucursales" />
      <main className="max-w-7xl mx-auto px-3 sm:px-8 py-6 grid gap-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Sucursales y cadenas</h1>
          <p className="text-base text-slate-500 mt-1">Cada sucursal tiene su propio catálogo, con su precio y su stock. Desde acá los cambiás todos juntos. Si cada sucursal tiene su encargado, cada uno ve solo la suya.</p>
        </div>
        {err && <p className="text-base text-red-700 font-semibold">{err}</p>}
        {err.startsWith("Ingresá") && <a href="/registro/?modo=ingresar" className={`${btn()} w-fit`}>Ingresar</a>}
        {msg && <p className="text-base text-menta-700 font-semibold">{msg}</p>}

        {mias && <section className={card}>
          <h2 className="text-lg font-extrabold">1. Elegí las sucursales</h2>
          {admin && <form onSubmit={buscar} className="flex gap-2 flex-wrap">
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar fichas por nombre (ej: Farmacia del Pueblo)" className={inp + " flex-[1_1_260px]"} />
            <button className={btn(false)}><Search className="w-4 h-4" />Buscar</button>
          </form>}
          {hallados.length > 0 && <div className="flex flex-wrap gap-2">{hallados.slice(0, 30).map((f) => <button key={f.id} onClick={() => sumar(f)} className="px-3 py-2 rounded-xl border border-dashed border-slate-400 text-sm font-bold">+ {f.nombre}{f.zona ? ` · ${f.zona}` : ""}</button>)}</div>}
          {!mias.length && <p className="text-base text-slate-500">{admin ? "Buscá las fichas de la cadena y sumalas." : "Todavía no administrás ninguna ficha. Pedí administrarla desde la ficha de cada sucursal."}</p>}
          <div className="flex flex-wrap gap-2">
            {mias.map((f) => { const on = elegidas.includes(+f.id); return <button key={f.id} aria-pressed={on} onClick={() => setElegidas(on ? elegidas.filter((x) => x !== +f.id) : [...elegidas, +f.id])} className={`min-h-[44px] px-4 rounded-xl text-base font-bold ${on ? "bg-menta-700 text-white" : "border border-slate-300 dark:border-slate-700"}`}>{on ? "✓ " : ""}{f.nombre}</button>; })}
          </div>
        </section>}

        {plan && <>
          <section className={card}>
            <h2 className="text-lg font-extrabold">2. Copiar el catálogo a otras sucursales</h2>
            <p className="text-base text-slate-500">Copia los productos que falten (mismo código o nombre no se repite). Después cada sucursal ajusta su precio y su stock.</p>
            <div className="flex flex-wrap gap-2 items-center">
              <label className="text-base font-semibold">Desde <select value={desde} onChange={(e) => setDesde(e.target.value)} className={inp}>{plan.fichas.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}</select></label>
              <span className="text-base">a las otras {Math.max(0, elegidas.length - 1)} elegidas</span>
              <label className="text-base flex items-center gap-2"><input type="checkbox" checked={conStock} onChange={(e) => setConStock(e.target.checked)} className="w-5 h-5" />Copiar también el stock</label>
              <button className={btn()} disabled={ocupado || elegidas.length < 2} onClick={copiar}><Copy className="w-4 h-4" />Copiar</button>
            </div>
          </section>

          <section className={card}>
            <h2 className="text-lg font-extrabold">3. Cambiar muchos de una vez</h2>
            <div className="flex flex-wrap gap-2 items-center">
              <select value={acc} onChange={(e) => setAcc(e.target.value)} className={inp}>
                <option value="porcentaje">Subir o bajar precios (%)</option><option value="precio">Poner un precio</option><option value="stock">Poner un stock</option>
                <option value="sin_stock">Dejar sin stock</option><option value="pausar">Pausar (no se muestran)</option><option value="activar">Volver a mostrar</option>
              </select>
              {["porcentaje", "precio", "stock"].includes(acc) && <input type="number" value={valor} onChange={(e) => setValor(e.target.value)} className={inp + " w-28"} aria-label="Valor" />}
              <select value={accCat} onChange={(e) => setAccCat(e.target.value)} className={inp}><option value="">Todas las categorías</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
              <button className={btn()} disabled={ocupado} onClick={masivo}>Aplicar en {elegidas.length} sucursal(es)</button>
            </div>
            {acc === "porcentaje" && <p className="text-sm text-slate-500">Ej: 10 sube 10%, -5 baja 5%.</p>}
          </section>

          <section className={card}>
            <div className="flex flex-wrap gap-2 items-center justify-between">
              <h2 className="text-lg font-extrabold">4. Planilla de precio y stock</h2>
              <div className="flex flex-wrap gap-2">
                <button className={btn(false)} onClick={bajar}><Download className="w-4 h-4" />Bajar Excel (CSV)</button>
                <button className={btn(false)} onClick={() => archivo.current?.click()}><Upload className="w-4 h-4" />Subir Excel</button>
                <input ref={archivo} type="file" accept=".csv,text/csv" className="hidden" onChange={subir} />
                <button className={btn()} disabled={!nCambios || ocupado} onClick={guardar}><Save className="w-4 h-4" />Guardar cambios{nCambios ? ` (${nCambios})` : ""}</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Buscar producto o código" className={inp + " flex-[1_1_220px]"} />
              <select value={cat} onChange={(e) => setCat(e.target.value)} className={inp}><option value="">Todas las categorías</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
            </div>
            <p className="text-sm text-slate-500">{filas.length} productos. «—» quiere decir que esa sucursal no lo tiene en su catálogo: usá «Copiar» para sumarlo.</p>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="text-base min-w-full">
                <thead><tr className="text-left text-slate-500 text-sm">
                  <th className="py-2 px-3 sticky left-0 bg-white dark:bg-slate-900 min-w-[180px]">Producto</th>
                  {plan.fichas.map((f) => <th key={f.id} className="py-2 px-2 min-w-[170px]">{f.nombre}<div className="font-normal">precio · stock</div></th>)}
                </tr></thead>
                <tbody>
                  {filas.slice(0, 500).map((r) => (
                    <tr key={r.clave} className="border-t border-slate-100 dark:border-slate-800">
                      <td className="py-2 px-3 sticky left-0 bg-white dark:bg-slate-900"><b>{r.nombre}</b><div className="text-sm text-slate-500">{[r.sku, r.categoria].filter(Boolean).join(" · ")}</div></td>
                      {plan.fichas.map((f) => { const p = r.en[f.id]; return (
                        <td key={f.id} className="py-2 px-2">
                          {p ? <div className={`flex gap-1 ${cambios[p.id] ? "ring-2 ring-menta rounded-xl" : ""} ${p.estado === "pausado" ? "opacity-50" : ""}`}>
                            <input type="number" min="0" step="0.01" value={val(p, "precio")} onChange={(e) => poner(p, "precio", e.target.value)} aria-label={`Precio en ${f.nombre}`} className={inp + " w-24 px-2"} />
                            <input type="number" min="0" value={val(p, "stock")} onChange={(e) => poner(p, "stock", e.target.value)} aria-label={`Stock en ${f.nombre}`} className={inp + " w-16 px-2"} />
                          </div> : <span className="text-slate-400">—</span>}
                        </td>); })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filas.length > 500 && <p className="text-sm text-slate-500">Mostramos 500. Usá el buscador o la categoría para ver el resto, o bajá el Excel.</p>}
          </section>
        </>}
      </main>
    </div>
  );
}
