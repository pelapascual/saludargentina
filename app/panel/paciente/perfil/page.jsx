"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { estimar, COMPARAR } from "../../../../lib/comidas";
import { getPerfil, savePerfil, borrarTodo, indiceSalud, PREGUNTAS } from "../../../../lib/perfil";

const inp = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";
const btn = (on = true) => `h-10 px-4 rounded-xl text-sm font-bold ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`;
const hoy = () => new Date().toISOString().slice(0, 10);
const RELOJES = ["Apple Salud (iPhone)", "Google Fit / Health Connect (Android)", "Garmin", "Fitbit", "Samsung Health"];
const HITOS = [["10.000 pasos en un día", (a) => a.some((x) => Number(x.pasos) >= 10000)], ["150 minutos en una semana", (a) => a.filter((x) => (Date.now() - new Date(x.fecha)) / 864e5 <= 7).reduce((s, x) => s + Number(x.minutos || 0), 0) >= 150], ["5 días seguidos con actividad", (a) => { const d = new Set(a.map((x) => x.fecha)); for (let i = 0; i < 5; i++) if (!d.has(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10))) return false; return true; }]];

export default function Perfil() {
  const [p, setP] = useState({});
  const [act, setAct] = useState({ fecha: hoy(), tipo: "Caminata", minutos: 30, pasos: "" });
  const [kg, setKg] = useState("");
  const [hijo, setHijo] = useState({ nombre: "", nacimiento: "" });
  const [consent, setConsent] = useState("");
  const [comida, setComida] = useState({ momento: "Almuerzo", texto: "" });
  const [med, setMed] = useState({ nombre: "", dosis: "", cadaHoras: 8, desde: "08:00", compra: hoy(), unidades: 30, porDia: 1 });
  useEffect(() => setP(getPerfil()), []);
  const upd = (k, v) => { const n = { ...p }; if (v === undefined) delete n[k]; else n[k] = v; savePerfil(n); setP(n); };
  const I = indiceSalud(p);
  const actividad = p.actividad || [];
  const Borrar = ({ k }) => p[k] !== undefined && <button onClick={() => upd(k, undefined)} className="text-xs font-bold text-red-700">Borrar</button>;
  const edad = (f) => f ? Math.floor((Date.now() - new Date(f)) / 3.15576e10) : "";

  return (
    <PanelLayout role="Paciente" who={p.nombre || "Tu perfil"}
      nav={["Inicio|/panel/paciente", "Mi perfil y hábitos|/panel/paciente/perfil", "Mis alertas|/panel/alertas", "Mis estudios", "Ficha de emergencia"]}
      title="Mi perfil y hábitos">
      <p className="text-sm text-slate-500 -mt-2">Todo es opcional. Cada dato lo cargás vos, lo podés borrar y por ahora queda solo en este dispositivo. El índice es orientativo y no reemplaza una consulta.</p>

      <div className="grid lg:grid-cols-3 gap-5">
        <Card title="Tu índice de hábitos">
          <div className="text-5xl font-extrabold text-menta-700 dark:text-menta">{I.total}<span className="text-xl text-slate-400">/100</span></div>
          {I.partes.map(([l, v, d]) => (
            <div key={l} className="text-sm"><div className="flex justify-between"><span>{l}</span><span className="text-slate-500 text-xs">{d}</span></div>
              <div className="h-1.5 rounded bg-slate-200 dark:bg-slate-800 mt-1"><div className="h-1.5 rounded bg-menta-700" style={{ width: `${v * 100}%` }} /></div></div>
          ))}
        </Card>
        <Card title="Logros">
          {HITOS.map(([l, f]) => <div key={l} className="flex justify-between text-sm py-1"><span>{l}</span><Tag tone={f(actividad) ? "menta" : "celeste"}>{f(actividad) ? "¡Logrado!" : "Pendiente"}</Tag></div>)}
        </Card>
        <Card title="Peso">
          <form onSubmit={(e) => { e.preventDefault(); if (kg) { upd("peso", [...(p.peso || []), { fecha: hoy(), kg: Number(kg) }]); setKg(""); } }} className="flex gap-2">
            <input type="number" step="0.1" value={kg} onChange={(e) => setKg(e.target.value)} placeholder="kg" className={inp + " w-24"} /><button className={btn()}>Anotar</button>
          </form>
          {(p.peso || []).slice(-5).reverse().map((x, i) => <div key={i} className="flex justify-between text-sm"><span>{x.fecha}</span><b>{x.kg} kg</b></div>)}
          <Borrar k="peso" />
        </Card>
      </div>

      <Card title="Actividad física">
        <form onSubmit={(e) => { e.preventDefault(); upd("actividad", [...actividad, act]); }} className="flex flex-wrap gap-2 items-end text-sm">
          <input type="date" value={act.fecha} onChange={(e) => setAct({ ...act, fecha: e.target.value })} className={inp} />
          <select value={act.tipo} onChange={(e) => setAct({ ...act, tipo: e.target.value })} className={inp}>{["Caminata", "Correr", "Bici", "Natación", "Gimnasio", "Fútbol", "Yoga", "Otro"].map((t) => <option key={t}>{t}</option>)}</select>
          <label className="grid">Minutos<input type="number" value={act.minutos} onChange={(e) => setAct({ ...act, minutos: e.target.value })} className={inp + " w-24"} /></label>
          <label className="grid">Pasos<input type="number" value={act.pasos} onChange={(e) => setAct({ ...act, pasos: e.target.value })} placeholder="opcional" className={inp + " w-28"} /></label>
          <button className={btn()}>Anotar</button>
        </form>
        {actividad.slice(-6).reverse().map((a, i) => <div key={i} className="flex justify-between text-sm border-b border-slate-100 dark:border-slate-800 py-1.5"><span>{a.fecha} · {a.tipo}</span><span>{a.minutos} min{a.pasos ? ` · ${Number(a.pasos).toLocaleString("es-AR")} pasos` : ""}</span></div>)}
        <Borrar k="actividad" />
      </Card>


      <Card title="Qué comí hoy">
        <form onSubmit={(e) => { e.preventDefault(); if (comida.texto.trim()) { const est = estimar(comida.texto); upd("comidas", [...(p.comidas || []), { fecha: hoy(), ...comida, kcal: est.kcal, items: est.items.map((a) => [a[1], a[2], a[4]]) }]); setComida({ ...comida, texto: "" }); } }} className="flex flex-wrap gap-2 text-sm">
          <select value={comida.momento} onChange={(e) => setComida({ ...comida, momento: e.target.value })} className={inp}>{["Desayuno", "Almuerzo", "Merienda", "Cena", "Colación"].map((m) => <option key={m}>{m}</option>)}</select>
          <input value={comida.texto} onChange={(e) => setComida({ ...comida, texto: e.target.value })} placeholder="Ej: omelette con ensalada de lechuga, tomate y palta" className={inp + " flex-[1_1_280px]"} />
          <button className={btn()}>Anotar</button>
        </form>
        {(() => {
          const delDia = (p.comidas || []).filter((c) => c.fecha === hoy());
          if (!delDia.length) return <p className="text-sm text-slate-500">Escribilo como lo dirías. Estimamos las calorías con porciones comunes.</p>;
          const total = delDia.reduce((s, c) => s + c.kcal, 0);
          const buenos = [...new Set(delDia.flatMap((c) => c.items.filter((x) => x[2]).map((x) => `${x[0].toLowerCase()} (${x[2]})`)))];
          return (
            <>
              {delDia.map((c, i) => (
                <div key={i} className="text-sm border-b border-slate-100 dark:border-slate-800 py-1.5">
                  <div className="flex justify-between"><span><b>{c.momento}:</b> {c.texto}</span><b className="shrink-0">~{c.kcal} kcal</b></div>
                  {c.items.length ? <div className="text-xs text-slate-500">{c.items.map((x) => `${x[0]} ${x[1]}`).join(" · ")}</div> : <div className="text-xs text-amber-700">No lo reconocimos; podés escribirlo con otras palabras.</div>}
                </div>
              ))}
              <div className="rounded-xl bg-menta-50 dark:bg-slate-800 p-3 text-sm grid gap-1">
                <b>Hoy llevás ~{total.toLocaleString("es-AR")} kcal estimadas.</b>
                {buenos.length > 0 && <span>Lo bueno de hoy: sumaste {buenos.join(", ")}. ¡Bien ahí!</span>}
                {delDia.some((c) => c.kcal && c.kcal < COMPARAR.kcal) && <span className="text-slate-600 dark:text-slate-300">Para comparar: una {COMPARAR.nombre} ronda las {COMPARAR.kcal} kcal.</span>}
                <span className="text-xs text-slate-500">Estimación aproximada por porciones típicas. No es un consejo médico ni nutricional; para un plan, consultá con un/a nutricionista.</span>
              </div>
            </>
          );
        })()}
        <Borrar k="comidas" />
      </Card>

      <Card title="Mis remedios y recordatorios">
        <form onSubmit={(e) => { e.preventDefault(); if (med.nombre) { upd("remedios", [...(p.remedios || []), med]); setMed({ ...med, nombre: "", dosis: "" }); if (typeof Notification !== "undefined" && Notification.permission === "default") Notification.requestPermission(); } }} className="flex flex-wrap gap-2 items-end text-sm">
          <input value={med.nombre} onChange={(e) => setMed({ ...med, nombre: e.target.value })} placeholder="Remedio" className={inp + " flex-[1_1_160px]"} />
          <input value={med.dosis} onChange={(e) => setMed({ ...med, dosis: e.target.value })} placeholder="Dosis (ej: 1 comprimido)" className={inp} />
          <label className="grid">Cada (horas)<input type="number" value={med.cadaHoras} onChange={(e) => setMed({ ...med, cadaHoras: Number(e.target.value) })} className={inp + " w-20"} /></label>
          <label className="grid">Desde<input type="time" value={med.desde} onChange={(e) => setMed({ ...med, desde: e.target.value })} className={inp} /></label>
          <label className="grid">Comprado el<input type="date" value={med.compra} onChange={(e) => setMed({ ...med, compra: e.target.value })} className={inp} /></label>
          <label className="grid">Unidades<input type="number" value={med.unidades} onChange={(e) => setMed({ ...med, unidades: Number(e.target.value) })} className={inp + " w-20"} /></label>
          <button className={btn()}>Agregar</button>
        </form>
        {(p.remedios || []).map((m, i) => {
          const tomas = Math.max(1, Math.round(24 / (m.cadaHoras || 24)));
          const horas = Array.from({ length: tomas }, (_, k) => { const [h, mi] = (m.desde || "08:00").split(":").map(Number); return `${String((h + k * m.cadaHoras) % 24).padStart(2, "0")}:${String(mi).padStart(2, "0")}`; });
          const dura = Math.floor((m.unidades || 0) / tomas);
          const resta = dura - Math.floor((Date.now() - new Date(m.compra)) / 864e5);
          return (
            <div key={i} className="text-sm border-b border-slate-100 dark:border-slate-800 py-2 flex flex-wrap justify-between gap-2">
              <div><b>{m.nombre}</b> {m.dosis && `· ${m.dosis}`}<div className="text-xs text-slate-500">Te avisamos a las {horas.join(", ")}</div></div>
              <div className="flex items-center gap-2"><Tag tone={resta <= 5 ? "red" : "menta"}>{resta <= 0 ? "Se terminó: reponer" : `Te quedan ~${resta} días`}</Tag><button className="text-xs font-bold text-red-700" onClick={() => upd("remedios", p.remedios.filter((_, j) => j !== i))}>Borrar</button></div>
            </div>
          );
        })}
        <p className="text-xs text-slate-500">Los avisos llegan como notificación de la app. Cuando te queden 5 días, te avisamos para reponer y te mostramos farmacias cerca.</p>
      </Card>

      <Card title="Conectar reloj o app de salud">
        <p className="text-sm text-slate-500">Así los pasos y la actividad se cargan solos. Elegís qué compartir y lo podés desconectar cuando quieras.</p>
        {RELOJES.map((r) => (
          <div key={r} className="py-2 border-b border-slate-100 dark:border-slate-800 last:border-0 text-sm">
            <div className="flex justify-between items-center"><b>{r}</b>
              {(p.relojes || []).includes(r)
                ? <button className={btn(false)} onClick={() => upd("relojes", p.relojes.filter((x) => x !== r))}>Desconectar</button>
                : <button className={btn(false)} onClick={() => setConsent(consent === r ? "" : r)}>Conectar</button>}
            </div>
            {consent === r && (
              <div className="mt-2 bg-slate-50 dark:bg-slate-800 rounded-xl p-3 grid gap-2">
                <p>Salud Argentina va a leer <b>solo pasos y minutos de actividad</b> de {r}. No lee ubicación, ritmo cardíaco ni otros datos. Podés desconectarlo y borrar lo importado cuando quieras.</p>
                <div className="flex gap-2"><button className={btn()} onClick={() => { upd("relojes", [...(p.relojes || []), r]); setConsent(""); }}>Acepto y conecto</button><button className={btn(false)} onClick={() => setConsent("")}>Cancelar</button></div>
                <p className="text-xs text-slate-500">Maqueta: la conexión real se activa con la app instalada y la base de datos.</p>
              </div>
            )}
          </div>
        ))}
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card title="Sobre vos">
          <label className="grid gap-1 text-sm">Nombre<div className="flex gap-2"><input value={p.nombre || ""} onChange={(e) => upd("nombre", e.target.value || undefined)} className={inp + " flex-1"} /><Borrar k="nombre" /></div></label>
          {PREGUNTAS.filter((x) => x.k !== "hijos").map((x) => (
            <label key={x.k} className="grid gap-1 text-sm">{x.q}
              <div className="flex gap-2 items-center">
                {x.tipo === "opciones"
                  ? <select value={p[x.k] || ""} onChange={(e) => upd(x.k, e.target.value || undefined)} className={inp + " flex-1"}><option value="">Sin responder</option>{x.ops.map((o) => <option key={o}>{o}</option>)}</select>
                  : <input type={x.tipo === "fecha" ? "date" : x.tipo === "numero" ? "number" : "text"} value={p[x.k] || ""} onChange={(e) => upd(x.k, e.target.value || undefined)} placeholder={x.ph} className={inp + " flex-1"} />}
                <Borrar k={x.k} />
              </div>
            </label>
          ))}
        </Card>
        <Card title="Tu familia">
          <span id="familia" />
          <p className="text-sm text-slate-500">Para avisarte de vacunas y controles de tus hijos.</p>
          {(p.hijos || []).map((h, i) => <div key={i} className="flex justify-between text-sm py-1"><span><b>{h.nombre}</b> · {edad(h.nacimiento)} años</span><button className="text-xs font-bold text-red-700" onClick={() => upd("hijos", p.hijos.filter((_, j) => j !== i))}>Borrar</button></div>)}
          <form onSubmit={(e) => { e.preventDefault(); if (hijo.nombre) { upd("hijos", [...(p.hijos || []), hijo]); setHijo({ nombre: "", nacimiento: "" }); } }} className="flex flex-wrap gap-2">
            <input value={hijo.nombre} onChange={(e) => setHijo({ ...hijo, nombre: e.target.value })} placeholder="Nombre" className={inp + " flex-1"} />
            <input type="date" value={hijo.nacimiento} onChange={(e) => setHijo({ ...hijo, nacimiento: e.target.value })} className={inp} />
            <button className={btn()}>Agregar</button>
          </form>
          <label className="flex items-center gap-2 text-sm pt-2"><input type="checkbox" checked={!!p.noPreguntar} onChange={(e) => upd("noPreguntar", e.target.checked || undefined)} /> No me hagas más preguntas</label>
        </Card>
      </div>

      <Card title="Tus datos">
        <div className="flex flex-wrap gap-2 items-center">
          <button className={btn(false)} onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: "application/json" })); a.download = "mis-datos-salud-argentina.json"; a.click(); }}>Descargar mis datos</button>
          <button className="h-10 px-4 rounded-xl text-sm font-bold text-red-700 border border-red-200" onClick={() => { if (window.confirm("¿Borrar todo tu perfil y hábitos de este dispositivo?")) { borrarTodo(); setP({}); } }}>Borrar todo</button>
        </div>
      </Card>
    </PanelLayout>
  );
}
