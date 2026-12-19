"use client";
import Deslizar from "../../../../components/Deslizar";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";

// Herramientas de productos del comercio. Maqueta: se guarda en el navegador;
// con base de datos se guarda por comercio y se sincroniza con su tienda.
const KEY = "salud_argentina_productos_v1";
const SEED = [
  { sku: "BW-01", nombre: "Bota Walker ortopédica", categoria: "Ortopedia", precio: 72000, stock: 3, estado: "activo", foto: "" },
  { sku: "TD-02", nombre: "Tensiómetro digital de brazo", categoria: "Diagnóstico", precio: 48500, stock: 12, estado: "activo", foto: "" },
  { sku: "SR-03", nombre: "Silla de ruedas plegable", categoria: "Movilidad", precio: 310000, stock: 1, estado: "activo", foto: "" },
  { sku: "CO-04", nombre: "Concentrador de oxígeno (alquiler)", categoria: "Respiratorio", precio: 95000, stock: 0, estado: "pausado", foto: "" }
];
// Qué herramienta tiene cada plan. Los límites de Básico e Intermedio están a definir.
const PLANES = {
  "Básico": { limite: null, tools: ["masiva"] },
  "Intermedio": { limite: null, tools: ["masiva"] },
  "Pro": { limite: 10, tools: ["masiva", "tabla"] },
  "Full": { limite: 50, tools: ["masiva", "tabla", "lote", "fotos"] },
  "Tienda": { limite: Infinity, tools: ["masiva", "tabla", "lote", "fotos", "tienda"] }
};
const TOOLS = { masiva: "Carga masiva", tabla: "Edición en tabla", lote: "Acciones en lote", fotos: "Fotos por nombre de archivo", tienda: "Conectar tienda" };
const COLS = ["sku", "nombre", "categoria", "precio", "stock"];
const norm = (t) => (t || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const $ = (n) => "$" + Number(n || 0).toLocaleString("es-AR");
const inp = "h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";
const btn = (on = true) => `h-9 px-3 rounded-lg text-sm font-bold ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`;

function Bloqueado({ tool, plan }) {
  const desde = Object.keys(PLANES).find((p) => PLANES[p].tools.includes(tool));
  return <p className="text-sm text-slate-500">Disponible desde el plan <b>{desde}</b>. Tu plan actual es {plan}.</p>;
}

export default function Productos() {
  const [plan, setPlan] = useState("Tienda");
  const [prods, setProds] = useState(SEED);
  const [preview, setPreview] = useState(null);
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState("todos");
  const [sel, setSel] = useState([]);
  const [pct, setPct] = useState(10);
  const [msg, setMsg] = useState("");
  useEffect(() => { try { const p = JSON.parse(localStorage.getItem(KEY) || "null"); if (p) setProds(p); } catch {} }, []);
  const save = (p) => { setProds(p); localStorage.setItem(KEY, JSON.stringify(p)); };
  const P = PLANES[plan];
  const tiene = (t) => P.tools.includes(t);

  const plantilla = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeffsku,nombre,categoria,precio,stock\nBW-01,Bota Walker ortopédica,Ortopedia,72000,3\n"], { type: "text/csv" }));
    a.download = "plantilla-productos.csv"; a.click();
  };
  const leer = async (file) => {
    const XLSX = await import("xlsx");
    const wb = /\.csv$/i.test(file.name) ? XLSX.read(await file.text(), { type: "string" }) : XLSX.read(await file.arrayBuffer());
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
    setPreview(rows.map((r) => {
      const o = {}; Object.keys(r).forEach((k) => { const c = COLS.find((c) => norm(c) === norm(k)); if (c) o[c] = String(r[k]).trim(); });
      o.precio = Number(String(o.precio || "").replace(/[^\d.]/g, "")) || 0; o.stock = Number(o.stock) || 0;
      const ex = prods.find((p) => (o.sku && p.sku === o.sku) || norm(p.nombre) === norm(o.nombre));
      return { ...o, _estado: !o.nombre ? "sin nombre" : ex ? "actualiza" : "nuevo" };
    }));
  };
  const confirmar = () => {
    let next = [...prods];
    const nuevos = preview.filter((f) => f._estado === "nuevo");
    const libres = P.limite == null ? 0 : P.limite - prods.length;
    preview.filter((f) => f._estado === "actualiza").forEach((f) => { next = next.map((p) => (f.sku && p.sku === f.sku) || norm(p.nombre) === norm(f.nombre) ? { ...p, precio: f.precio, stock: f.stock, categoria: f.categoria || p.categoria } : p); });
    const entran = P.limite === Infinity ? nuevos : nuevos.slice(0, Math.max(0, libres));
    next = [...next, ...entran.map((f) => ({ sku: f.sku || "", nombre: f.nombre, categoria: f.categoria || "", precio: f.precio, stock: f.stock, estado: "activo", foto: "" }))];
    save(next); setPreview(null);
    setMsg(`Listo: ${entran.length} nuevos y ${preview.filter((f) => f._estado === "actualiza").length} actualizados.${entran.length < nuevos.length ? ` ${nuevos.length - entran.length} no entraron por el límite del plan.` : ""}`);
  };
  const fotos = (files) => {
    let n = 0;
    const next = prods.map((p) => {
      const f = [...files].find((f) => { const b = norm(f.name.replace(/\.[^.]+$/, "")); return b === norm(p.sku) || b === norm(p.nombre); });
      if (f) { n++; return { ...p, foto: URL.createObjectURL(f) }; } return p;
    });
    setProds(next); setMsg(`${n} de ${files.length} fotos coincidieron con un producto (por SKU o nombre).`);
  };
  const lote = (fn) => { save(prods.map((p, i) => sel.includes(i) ? fn(p) : p)); };
  const edit = (i, k, v) => save(prods.map((p, j) => j === i ? { ...p, [k]: k === "precio" || k === "stock" ? Number(v) || 0 : v } : p));

  const visibles = prods.map((p, i) => [p, i]).filter(([p]) =>
    (!q || norm(`${p.nombre} ${p.sku} ${p.categoria}`).includes(norm(q))) &&
    (estado === "todos" || (estado === "sin stock" ? p.stock === 0 : p.estado === estado)));

  return (
    <PanelLayout role="Comercio" who={`Ortopedia Cuyo · plan ${plan}`}
      nav={["Inicio|/panel/comercio", "# Catálogo", "Productos|/panel/comercio/productos", "Stock por sucursal", "# Mi negocio", "Mi ficha", "Publicitar", "Mi plan"]}
      title="Productos">
      <Card title="Ver como plan (maqueta)">
        <div className="flex flex-wrap gap-2">
          {Object.keys(PLANES).map((p) => <button key={p} onClick={() => setPlan(p)} className={btn(plan === p)}>{p}</button>)}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(TOOLS).map(([k, l]) => <Tag key={k} tone={tiene(k) ? "menta" : "red"}>{tiene(k) ? "✓" : "✗"} {l}</Tag>)}
          <Tag tone="celeste">Límite: {P.limite === Infinity ? "ilimitado" : P.limite == null ? "a definir" : `${P.limite} productos`}</Tag>
        </div>
        {msg && <p className="text-sm font-bold text-menta-700">{msg}</p>}
      </Card>

      <Card title="Carga masiva (CSV o Excel)">
        <div className="flex flex-wrap gap-2 items-center">
          <label className={btn() + " flex items-center cursor-pointer"}>Subir archivo<input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => e.target.files[0] && leer(e.target.files[0])} /></label>
          <button onClick={plantilla} className={btn(false)}>Bajar plantilla</button>
          <span className="text-xs text-slate-500">Si el SKU o el nombre ya existe, se actualizan precio y stock.</span>
        </div>
        {preview && (
          <>
            <Deslizar><table className="w-full text-sm"><thead className="text-left text-slate-500"><tr>{COLS.map((c) => <th key={c} className="py-1 capitalize">{c}</th>)}<th>Estado</th></tr></thead>
              <tbody>{preview.map((f, i) => <tr key={i} className="border-t border-slate-100 dark:border-slate-800">{COLS.map((c) => <td key={c} className="py-1.5 pr-3">{c === "precio" ? $(f[c]) : f[c]}</td>)}<td><Tag tone={f._estado === "nuevo" ? "menta" : f._estado === "actualiza" ? "celeste" : "red"}>{f._estado}</Tag></td></tr>)}</tbody></table></Deslizar>
            <div className="flex gap-2"><button onClick={confirmar} className={btn()}>Confirmar carga</button><button onClick={() => setPreview(null)} className={btn(false)}>Cancelar</button></div>
          </>
        )}
      </Card>

      <Card title="Catálogo">
        {!tiene("tabla") ? <Bloqueado tool="tabla" plan={plan} /> : (
          <>
            <div className="flex flex-wrap gap-2">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, SKU o categoría" className={inp + " flex-[1_1_220px]"} />
              {["todos", "activo", "pausado", "sin stock"].map((e) => <button key={e} onClick={() => setEstado(e)} className={btn(estado === e) + " capitalize"}>{e}</button>)}
            </div>
            {tiene("lote") ? (
              sel.length > 0 && (
                <div className="flex flex-wrap gap-2 items-center bg-menta-50 dark:bg-slate-800 rounded-xl p-2 text-sm">
                  <b>{sel.length} seleccionados:</b>
                  <button className={btn(false)} onClick={() => lote((p) => ({ ...p, estado: "activo" }))}>Activar</button>
                  <button className={btn(false)} onClick={() => lote((p) => ({ ...p, estado: "pausado" }))}>Pausar</button>
                  <input type="number" value={pct} onChange={(e) => setPct(e.target.value)} className={inp + " w-20"} />%
                  <button className={btn(false)} onClick={() => lote((p) => ({ ...p, precio: Math.round(p.precio * (1 + pct / 100)) }))}>Subir precio</button>
                  <button className={btn(false)} onClick={() => lote((p) => ({ ...p, precio: Math.round(p.precio * (1 - pct / 100)) }))}>Bajar precio</button>
                  <button className="h-9 px-3 rounded-lg text-sm font-bold text-red-700" onClick={() => { save(prods.filter((_, i) => !sel.includes(i))); setSel([]); }}>Borrar</button>
                </div>
              )
            ) : <p className="text-xs text-slate-500">Acciones en lote: desde el plan Full.</p>}
            <Deslizar>
              <table className="w-full text-sm">
                <thead className="text-left text-slate-500"><tr><th></th><th>Foto</th><th>SKU</th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Estado</th></tr></thead>
                <tbody>
                  {visibles.map(([p, i]) => (
                    <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                      <td>{tiene("lote") && <input type="checkbox" checked={sel.includes(i)} onChange={() => setSel(sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i])} />}</td>
                      <td className="py-1.5">{p.foto ? <img src={p.foto} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <span className="block w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800" />}</td>
                      <td className="text-xs text-slate-500">{p.sku}</td>
                      <td className="font-bold pr-2">{p.nombre}</td>
                      <td><input type="number" value={p.precio} onChange={(e) => edit(i, "precio", e.target.value)} className={inp + " w-28"} /></td>
                      <td><input type="number" value={p.stock} onChange={(e) => edit(i, "stock", e.target.value)} className={inp + " w-20"} /></td>
                      <td><Tag tone={p.stock === 0 ? "red" : p.estado === "activo" ? "menta" : "amber"}>{p.stock === 0 ? "sin stock" : p.estado}</Tag></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Deslizar>
          </>
        )}
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card title="Fotos por nombre de archivo">
          {!tiene("fotos") ? <Bloqueado tool="fotos" plan={plan} /> : (
            <>
              <p className="text-sm text-slate-500">Subí muchas fotos juntas. Cada una se asigna al producto cuyo SKU o nombre coincide con el nombre del archivo (por ejemplo, BW-01.jpg).</p>
              <label className={btn() + " flex items-center cursor-pointer w-fit"}>Elegir fotos<input type="file" accept="image/*" multiple className="hidden" onChange={(e) => fotos(e.target.files)} /></label>
            </>
          )}
        </Card>
        <Card title="Conectar tienda">
          {!tiene("tienda") ? <Bloqueado tool="tienda" plan={plan} /> : (
            <>
              <p className="text-sm text-slate-500">Sincroniza precio y stock solos desde tu tienda online o una planilla.</p>
              {["Tiendanube", "Mercado Libre", "Shopify", "WooCommerce", "Planilla de Google"].map((t) => (
                <div key={t} className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800 last:border-0 text-sm">
                  <b>{t}</b><button className={btn(false)} onClick={() => setMsg(`Conectar ${t} se activa cuando esté la base de datos.`)}>Conectar</button>
                </div>
              ))}
            </>
          )}
        </Card>
      </div>
    </PanelLayout>
  );
}
