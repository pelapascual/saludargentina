"use client";

import { Plus, Trash2 } from "lucide-react";

const campo = "h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base min-w-0";

// Cuenta los productos de cada marca y de cada rubro. «Ortopedia y movilidad / Andadores» suma también en «Ortopedia y movilidad».
function opciones(productos) {
  const marcas = new Map(), rubros = new Map();
  const sumar = (m, k) => k && m.set(k, (m.get(k) || 0) + 1);
  productos.forEach((p) => {
    sumar(marcas, (p.marca || "").trim());
    const c = (p.category || "").trim(), general = c.split(" / ")[0];
    sumar(rubros, general); if (c !== general) sumar(rubros, c);
  });
  const orden = (m) => [...m].sort(([a], [b]) => a.localeCompare(b));
  return { marca: orden(marcas), rubro: orden(rubros) };
}

// Otro WhatsApp para todos los productos de una marca o de un rubro. Se guarda en la ficha como waReglas.
export default function ReglasWhatsapp({ valor, onChange, productos, className }) {
  const ops = opciones(productos);
  if (!valor.length && !ops.marca.length && !ops.rubro.length) return null;
  const cambiar = (i, c) => onChange(valor.map((x, j) => (j === i ? { ...x, ...c } : x)));
  const clave = (x) => (x.valor ? `${x.por}:${x.valor}` : "");
  const usada = (k, i) => valor.some((x, j) => j !== i && clave(x) === k);
  const grupo = (por, titulo, x, i) => (
    <optgroup label={titulo}>
      {x.por === por && x.valor && !ops[por].some(([v]) => v === x.valor) && <option value={clave(x)}>{x.valor} (0)</option>}
      {ops[por].map(([v, n]) => <option key={v} value={`${por}:${v}`} disabled={usada(`${por}:${v}`, i)}>{v} ({n})</option>)}
    </optgroup>
  );
  return (
    <section id="whatsapp" className={`${className} scroll-mt-20`}>
      <div><h2 className="font-extrabold">Otro WhatsApp por rubro o marca</h2>
        <p className="text-sm text-slate-500">Las consultas de esos productos van a ese número. Si un producto entra en los dos, gana el de la marca. El resto usa el WhatsApp de la ficha.</p></div>
      {valor.map((x, i) => (
        <div key={i} className="flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <select value={clave(x)} onChange={(e) => { const [por, ...v] = e.target.value.split(":"); cambiar(i, { por: por || "rubro", valor: v.join(":") }); }} aria-label="Rubro o marca" className={`${campo} flex-[1_1_220px]`}>
            <option value="">Elegí un rubro o una marca</option>
            {grupo("marca", "Marcas", x, i)}
            {grupo("rubro", "Rubros", x, i)}
          </select>
          <input type="tel" maxLength={40} value={x.numero} onChange={(e) => cambiar(i, { numero: e.target.value })} aria-label={`WhatsApp para ${x.valor || "ese rubro o marca"}`} placeholder="Ej: 261 555 1234" className={`${campo} flex-[1_1_150px]`} />
          <button type="button" onClick={() => onChange(valor.filter((_, j) => j !== i))} aria-label={`Quitar ${x.valor || "este número"}`} className="h-11 w-11 shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 grid place-items-center"><Trash2 className="w-4 h-4" /></button>
        </div>
      ))}
      {valor.length < 50 && <button type="button" onClick={() => onChange([...valor, { por: "rubro", valor: "", numero: "" }])} className="self-start min-h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5"><Plus className="w-4 h-4" /> Sumar un número</button>}
    </section>
  );
}
