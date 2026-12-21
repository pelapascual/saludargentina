"use client";
// Mis hijos: vacunas según el Calendario Nacional (y, más adelante, peso y talla).
// Todo queda solo en este dispositivo, dentro del perfil.
import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { NAV_PACIENTE } from "../../../../lib/navPaciente";
import { getHijos, saveHijos, actualizarHijo, edadTexto } from "../../../../lib/familia";
import { FUENTE, VACUNAS, calendarioDe, edadLabel, icsVacunas } from "../../../../lib/vacunas";
import { FUENTE_OMS, INDICADORES, percentil, mesesEntre, MESES_MAX } from "../../../../lib/curvasOMS";
import CurvaCrecimiento from "../../../../components/CurvaCrecimiento";

const inp = "h-12 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base";
const btn = (on = true) => `min-h-[44px] px-4 rounded-xl text-base font-bold ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`;
const fecha = (f) => (f ? f.split("-").reverse().join("/") : "");
const hoyIso = () => new Date().toISOString().slice(0, 10);

export default function MisHijos() {
  const [hijos, setHijos] = useState([]);
  const [sel, setSel] = useState("");
  const [nuevo, setNuevo] = useState({ nombre: "", nacimiento: "" });
  const [verTiene, setVerTiene] = useState(false);
  const [tab, setTab] = useState("vacunas");
  const [ind, setInd] = useState("peso");
  const [med, setMed] = useState({ fecha: "", kg: "", cm: "", pc: "" });

  useEffect(() => {
    const cargar = () => { const h = getHijos(); setHijos(h); setSel((s) => s || (h[0] && h[0].id) || ""); };
    cargar();
    const sp = new URLSearchParams(location.search); if (sp.get("hijo")) setSel(sp.get("hijo")); if (sp.get("ver") === "crecimiento") setTab("crecimiento");
    window.addEventListener("perfil:cambio", cargar);
    return () => window.removeEventListener("perfil:cambio", cargar);
  }, []);

  const hijo = hijos.find((h) => h.id === sel);
  const cal = hijo ? calendarioDe(hijo) : [];
  const toca = cal.filter((d) => d.estado === "toca" && !d.revisar);
  const revisar = cal.filter((d) => d.estado === "toca" && d.revisar);
  const proximas = cal.filter((d) => d.estado === "proxima");
  const tiene = cal.filter((d) => d.estado === "tiene");
  const paso = cal.filter((d) => d.estado === "paso");
  const marcar = (ids, valor) => {
    const v = { ...(hijo.vacunas || {}) };
    ids.forEach((id) => { if (valor === null) delete v[id]; else v[id] = valor; });
    setHijos(actualizarHijo(hijo.id, { vacunas: v }));
  };
  const agregar = (e) => {
    e.preventDefault();
    if (!nuevo.nombre.trim() || !nuevo.nacimiento) return;
    const h = { nombre: nuevo.nombre.trim(), nacimiento: nuevo.nacimiento, id: `h${Date.now()}` };
    saveHijos([...hijos, h]); setHijos([...hijos, h]); setSel(h.id); setNuevo({ nombre: "", nacimiento: "" });
  };
  const guardarMedida = (e) => {
    e.preventDefault();
    const f = med.fecha || hoyIso();
    const nueva = Object.fromEntries(Object.entries({ kg: med.kg, cm: med.cm, pc: med.pc }).filter(([, v]) => Number(v) > 0).map(([k, v]) => [k, Number(v)]));
    if (!Object.keys(nueva).length) return;
    const ese = (hijo.medidas || []).find((x) => x.fecha === f) || { fecha: f };
    setHijos(actualizarHijo(hijo.id, { medidas: [...(hijo.medidas || []).filter((x) => x.fecha !== f), { ...ese, ...nueva }].sort((a, b) => a.fecha.localeCompare(b.fecha)) }));
    setMed({ fecha: "", kg: "", cm: "", pc: "" });
  };
  const borrarMedida = (f) => setHijos(actualizarHijo(hijo.id, { medidas: (hijo.medidas || []).filter((x) => x.fecha !== f) }));
  const pc = (i, x) => { if (!hijo.sexo || !(Number(x[INDICADORES[i].campo]) > 0)) return null; const r = percentil(hijo.sexo, i, mesesEntre(hijo.nacimiento, x.fecha), Number(x[INDICADORES[i].campo])); return r ? Math.round(r.p) : null; };
  const bajarIcs = () => {
    const url = URL.createObjectURL(new Blob([icsVacunas(hijos)], { type: "text/calendar" }));
    Object.assign(document.createElement("a"), { href: url, download: "vacunas-de-mis-hijos.ics" }).click(); URL.revokeObjectURL(url);
  };

  const Fila = ({ d }) => (
    <div className="py-3 border-b border-slate-100 dark:border-slate-800 last:border-0 flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0 basis-[14rem] grow">
        <b>{VACUNAS[d.v].nombre}</b> · {d.dosis}{d.riesgo && <> <Tag tone="celeste">Zona de riesgo</Tag></>}
        <div className="text-sm text-slate-500">{edadLabel(d)} · {d.estado === "tiene" ? (d.aplicada === true || !d.aplicada ? "aplicada" : `aplicada el ${fecha(d.aplicada)}`) : d.estado === "paso" ? "ya pasó la edad de esta dosis" : d.estado === "toca" ? `le toca desde el ${fecha(d.desde)}` : `a partir del ${fecha(d.desde)}`}</div>
        <details className="text-sm text-slate-600 dark:text-slate-300"><summary className="cursor-pointer text-celeste-600 font-bold">Para qué es</summary>{VACUNAS[d.v].previene}{d.nota && <> {d.nota}</>}</details>
      </div>
      {d.estado === "tiene"
        ? <button className="min-h-[44px] px-3 rounded-xl text-base font-bold text-menta-700" onClick={() => marcar([d.id], null)} aria-label="Deshacer">✓ Ya la tiene</button>
        : (d.estado === "toca" || d.estado === "paso") && <span className="flex flex-wrap gap-2 items-center">
            <input type="date" aria-label="Fecha en que se la aplicaron" defaultValue={hoyIso()} id={`f-${d.id}`} className={inp + " h-10 text-sm"} />
            <button className="min-h-[44px] px-4 rounded-xl text-base font-extrabold bg-menta text-noche" onClick={() => marcar([d.id], document.getElementById(`f-${d.id}`)?.value || true)}>Ya la tiene</button>
          </span>}
    </div>
  );

  return (
    <PanelLayout role="Paciente" who="Tu perfil" nav={NAV_PACIENTE} title="Mis hijos">
      <p className="text-sm text-slate-500 -mt-2">Las vacunas de tus hijos según el Calendario Nacional de Vacunación, y su peso y talla en las curvas de la OMS. Queda guardado solo en este dispositivo. Lo que vale es la libreta o el carnet de vacunación: si tenés dudas, consultá en el vacunatorio o con el pediatra.</p>

      <div className="flex flex-wrap gap-2 items-center">
        {hijos.map((h) => <button key={h.id} aria-pressed={sel === h.id} onClick={() => setSel(h.id)} className={`min-h-[44px] px-4 rounded-full text-base font-bold ${sel === h.id ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{h.nombre}{h.nacimiento && <span className="font-normal opacity-80"> · {edadTexto(h.nacimiento)}</span>}</button>)}
      </div>

      <Card title={hijos.length ? "Agregar otro hijo" : "Agregá a tu hijo o hija"}>
        <form onSubmit={agregar} className="flex flex-wrap gap-2 items-end">
          <label className="grid text-sm flex-[1_1_160px]">Nombre<input value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} className={inp} /></label>
          <label className="grid text-sm">Fecha de nacimiento<input type="date" max={hoyIso()} value={nuevo.nacimiento} onChange={(e) => setNuevo({ ...nuevo, nacimiento: e.target.value })} className={inp} /></label>
          <button className={btn()}>Agregar</button>
        </form>
      </Card>

      {hijo && !hijo.nacimiento && <Card title={hijo.nombre}>
        <label className="grid text-sm gap-1">Para ver sus vacunas necesitamos su fecha de nacimiento<input type="date" max={hoyIso()} onChange={(e) => e.target.value && setHijos(actualizarHijo(hijo.id, { nacimiento: e.target.value }))} className={inp + " w-fit"} /></label>
      </Card>}

      {hijo && hijo.nacimiento && <div className="flex gap-2" role="tablist">
        {[["vacunas", "Vacunas"], ["crecimiento", "Peso y talla"]].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-[44px] px-5 rounded-xl text-base font-bold ${tab === k ? "bg-celeste text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{l}</button>)}
      </div>}

      {hijo && hijo.nacimiento && tab === "crecimiento" && <>
        <Card title={`Cargar una medida de ${hijo.nombre}`}>
          <form onSubmit={guardarMedida} className="flex flex-wrap gap-2 items-end text-sm">
            <label className="grid">Fecha<input type="date" max={hoyIso()} min={hijo.nacimiento} value={med.fecha || hoyIso()} onChange={(e) => setMed({ ...med, fecha: e.target.value })} className={inp} /></label>
            <label className="grid">Peso (kg)<input type="number" step="0.01" min="0.5" max="150" value={med.kg} onChange={(e) => setMed({ ...med, kg: e.target.value })} className={inp + " w-28"} /></label>
            <label className="grid">Talla (cm)<input type="number" step="0.1" min="30" max="220" value={med.cm} onChange={(e) => setMed({ ...med, cm: e.target.value })} className={inp + " w-28"} /></label>
            <label className="grid">Perímetro de la cabeza (cm)<input type="number" step="0.1" min="20" max="70" value={med.pc} onChange={(e) => setMed({ ...med, pc: e.target.value })} className={inp + " w-28"} /></label>
            <button className={btn()}>Guardar</button>
          </form>
          <p className="text-sm text-slate-500">Copiá las medidas que te anotó el pediatra en la libreta. No hace falta completar las tres.</p>
        </Card>

        <Card title="Curva de crecimiento">
          {!hijo.sexo ? <div className="grid gap-2 text-base">
            <p>Las curvas de la OMS son distintas para varones y mujeres. ¿Cuál usamos para {hijo.nombre}?</p>
            <div className="flex gap-2">{[["v", "Varón"], ["m", "Mujer"]].map(([k, l]) => <button key={k} className={btn(false)} onClick={() => setHijos(actualizarHijo(hijo.id, { sexo: k }))}>{l}</button>)}</div>
          </div> : mesesEntre(hijo.nacimiento, (hijo.medidas || [])[0]?.fecha || hoyIso()) > MESES_MAX
            ? <p className="text-base">Las curvas que mostramos son las de la OMS de 0 a 5 años. Para más grandes, el pediatra usa otras tablas: igual podés guardar las medidas acá abajo.</p>
            : <>
              <div className="flex flex-wrap gap-2">{Object.entries(INDICADORES).map(([k, x]) => <button key={k} aria-pressed={ind === k} onClick={() => setInd(k)} className={`h-10 px-4 rounded-full text-sm font-bold ${ind === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{x.nombre}</button>)}
                <button className="text-xs font-bold text-celeste-600 ml-auto" onClick={() => setHijos(actualizarHijo(hijo.id, { sexo: hijo.sexo === "v" ? "m" : "v" }))}>Curva de {hijo.sexo === "v" ? "varones" : "mujeres"} · cambiar</button></div>
              <CurvaCrecimiento hijo={hijo} ind={ind} />
            </>}
        </Card>

        <Card title="Medidas guardadas">
          {!(hijo.medidas || []).length && <p className="text-sm text-slate-500">Todavía no cargaste ninguna.</p>}
          {(hijo.medidas || []).length > 0 && <div className="overflow-x-auto"><table className="w-full text-sm min-w-[520px]">
            <thead><tr className="text-left text-slate-500"><th className="py-2 pr-3">Fecha</th><th className="pr-3">Edad</th><th className="pr-3">Peso</th><th className="pr-3">Talla</th><th className="pr-3">Cabeza</th><th></th></tr></thead>
            <tbody>{[...hijo.medidas].reverse().map((x) => (
              <tr key={x.fecha} className="border-t border-slate-100 dark:border-slate-800">
                <td className="py-2 pr-3">{fecha(x.fecha)}</td><td className="pr-3">{edadTexto(hijo.nacimiento, new Date(x.fecha + "T12:00"))}</td>
                {Object.keys(INDICADORES).map((i) => { const c = INDICADORES[i].campo, p = pc(i, x); return <td key={i} className="pr-3">{x[c] ? <>{x[c]} {INDICADORES[i].unidad}{p != null && <span className={`block text-xs ${p < 3 || p > 97 ? "text-amber-700 font-bold" : "text-slate-500"}`}>percentil {p}</span>}</> : "—"}</td>; })}
                <td><button className="text-xs font-bold text-red-700" onClick={() => { if (confirm("¿Borrar esta medida?")) borrarMedida(x.fecha); }}>Borrar</button></td>
              </tr>))}</tbody>
          </table></div>}
          <p className="text-sm text-slate-500">El percentil dice cómo se compara con otros chicos de su edad y sexo: percentil 50 es el del medio. Un número solo no dice si está bien o mal: lo que importa es cómo sigue la curva en el tiempo, y eso lo evalúa el pediatra. Si una medida queda fuera de la zona gris (debajo de 3 o arriba de 97), mostrásela en el próximo control.</p>
          <p className="text-xs text-slate-500">Fuente: <a href={FUENTE_OMS.url} target="_blank" rel="noopener" className="font-bold underline">{FUENTE_OMS.titulo}</a>, Organización Mundial de la Salud. Tablas de <a href={FUENTE_OMS.tablas.peso} target="_blank" rel="noopener" className="underline">peso</a>, <a href={FUENTE_OMS.tablas.talla} target="_blank" rel="noopener" className="underline">talla</a> y <a href={FUENTE_OMS.tablas.cabeza} target="_blank" rel="noopener" className="underline">perímetro de la cabeza</a>.</p>
        </Card>
      </>}

      {hijo && hijo.nacimiento && tab === "vacunas" && <>
        <div className="grid lg:grid-cols-2 gap-5">
          <Card title={`Le toca ahora a ${hijo.nombre}`}>
            {!toca.length && <p className="text-base"><Tag tone="menta">Al día</Tag> No tiene vacunas pendientes según lo que marcaste.</p>}
            {toca.length > 1 && <div className="rounded-xl bg-celeste/10 border border-celeste/40 p-3 mb-2 text-base">¿Tenés la libreta a mano? Si ya tiene todas estas, marcalas de una vez.
              <button className={btn() + " mt-2 block"} onClick={() => { if (confirm(`¿Marcar las ${toca.length} vacunas como aplicadas? Hacelo solo si están en la libreta.`)) marcar(toca.map((d) => d.id), true); }}>Ya tiene todas estas ({toca.length})</button></div>}
            {toca.map((d) => <Fila key={d.id} d={d} />)}
            {toca.length > 0 && <p className="text-sm text-slate-500 mt-2">Las vacunas del calendario son gratis en centros de salud y hospitales públicos de todo el país y no requieren orden médica. <a href="/mapa/?capa=vacunatorio" className="font-bold text-celeste-600">Ver vacunatorios cerca</a></p>}
          </Card>
          <Card title="Próximas">
            {!proximas.length && <p className="text-sm text-slate-500">No hay más vacunas del calendario para su edad.</p>}
            {proximas.slice(0, 6).map((d) => <Fila key={d.id} d={d} />)}
            {proximas.length > 6 && <p className="text-sm text-slate-500">Y {proximas.length - 6} más adelante.</p>}
            {proximas.length > 0 && <button className={btn(false) + " mt-2"} onClick={bajarIcs}>Agregar al calendario del teléfono (.ics)</button>}
          </Card>
        </div>

        {revisar.length > 0 && <Card title="Si le falta alguna">
          {revisar.map((d) => <Fila key={d.id} d={d} />)}
        </Card>}

        {paso.length > 0 && <Card title="Ya pasó la edad">
          <p className="text-sm text-slate-500">Estas dosis tienen una edad o una temporada límite en el calendario. Si no las tiene marcadas, consultá en el vacunatorio o con el pediatra qué corresponde ahora.</p>
          {paso.map((d) => <Fila key={d.id} d={d} />)}
        </Card>}

        <Card title={`Ya tiene (${tiene.length})`}>
          <button className="text-base font-bold text-celeste-600 text-left" onClick={() => setVerTiene(!verTiene)}>{verTiene ? "Ocultar" : "Ver las vacunas marcadas"}</button>
          {verTiene && tiene.map((d) => <Fila key={d.id} d={d} />)}
        </Card>

        <Card title="Zonas de riesgo">
          <label className="flex items-start gap-3 text-base"><input type="checkbox" className="mt-1.5 w-5 h-5" checked={!!hijo.zonaRiesgo} onChange={(e) => setHijos(actualizarHijo(hijo.id, { zonaRiesgo: e.target.checked || undefined }))} />
            <span>Vive en una zona de riesgo de fiebre amarilla o fiebre hemorrágica argentina. <span className="text-sm text-slate-500 block">Si no sabés, preguntá en el vacunatorio o en el centro de salud. La vacuna de fiebre amarilla tiene contraindicaciones: se consulta antes con el equipo de salud.</span></span></label>
        </Card>
      </>}

      {tab === "vacunas" && <p className="text-xs text-slate-500">Fuente: <a href={FUENTE.url} target="_blank" rel="noopener" className="font-bold underline">{FUENTE.titulo}</a>, {FUENTE.organismo} (publicado el {fecha(FUENTE.publicado)}). Más información en <a href={FUENTE.pagina} target="_blank" rel="noopener" className="underline">argentina.gob.ar/salud/vacunas</a> o al {FUENTE.telefono}. Esta página no reemplaza la indicación del equipo de salud.</p>}
    </PanelLayout>
  );
}
