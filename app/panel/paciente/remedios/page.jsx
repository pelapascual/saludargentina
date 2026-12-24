"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { pushSoportado, pushActivo, activarPush, desactivarPush, probarPush } from "../../../../lib/push";
import { api } from "../../../../lib/api";
import { DIAS, getRemedios, saveRemedios, horariosDe, diasDe, diasRestantes, tomasDeHoy, marcarToma, icsDe, avisar, fechaKey, historial, avisoPeso } from "../../../../lib/remedios";
import { getHijos, actualizarHijo, edadTexto, ultimoPeso } from "../../../../lib/familia";

const inp = "h-12 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base";
const btn = (on = true) => `min-h-[44px] px-4 rounded-xl text-base font-bold ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`;
const VACIO = { para: "", pesoIndicado: "", fechaIndicado: "", nombre: "", dosis: "", porToma: 1, horarios: ["08:00"], dias: [0, 1, 2, 3, 4, 5, 6], hasta: "", compra: fechaKey(), unidades: "", notas: "" };
import { NAV_PACIENTE } from "../../../../lib/navPaciente";

export default function Remedios() {
  const [lista, setLista] = useState([]);
  const [hijos, setHijos] = useState([]);
  const [filtro, setFiltro] = useState("todos"); // todos | yo | id de un hijo
  const hijoDe = (m) => (m.para ? hijos.find((h) => h.id === m.para) : null);
  const quien = (m) => { const h = hijoDe(m); return h ? h.nombre : m.para ? "Hijo borrado" : "Vos"; };
  const [f, setF] = useState(VACIO);
  const [editando, setEditando] = useState(null);
  const [permiso, setPermiso] = useState("default");
  const [verHist, setVerHist] = useState(null);
  const [rango, setRango] = useState(7);
  const [conStock, setConStock] = useState(false);
  const [mail, setMail] = useState({ estado: "cargando" }); // sin-cuenta | off | on | error | baja
  const horariosParaMail = (l) => l.flatMap((m) => horariosDe(m).map((h) => ({ h, dias: diasDe(m), hasta: m.hasta || "" })));
  // El superadmin no tiene cuenta de usuario: usa su sesión de superadmin y su propio mail
  const esAdmin = () => !localStorage.getItem("salud_argentina_token_v1") && !!localStorage.getItem("salud_argentina_admin_token_v1");
  const [mailAdmin, setMailAdmin] = useState("");
  const enviarMail = async (activo, l = lista) => {
    try { const r = await api("mi/recordatorios-mail", { method: "POST", admin: esAdmin(), body: { activo, horarios: horariosParaMail(l), email: mail.email || mailAdmin } }); setMail({ ...mail, estado: r.activo ? "on" : "off", email: r.email || mail.email, prueba: "" }); }
    catch (e) { setMail({ ...mail, estado: "error", error: e.message }); }
  };
  const probarMail = async () => {
    setMail((m) => ({ ...m, prueba: "Enviando…" }));
    try { const r = await api("mi/recordatorios-mail/probar", { method: "POST", admin: esAdmin(), body: { email: mail.email || mailAdmin } }); setMail((m) => ({ ...m, prueba: r.enviado ? `Listo: mandamos un aviso de prueba a ${r.email}. Si no llega en unos minutos, mirá en spam.` : "El servidor no pudo mandar el mail. Avisale al equipo de Salud Argentina." })); }
    catch (e) { setMail((m) => ({ ...m, prueba: e.message })); }
  };
  // Prueba todo junto: aviso en este teléfono, aviso con la app cerrada (si está activado) y mail (si está activado)
  const probarTodo = async () => {
    const partes = [];
    if (permiso === "granted") partes.push((await avisar("Prueba de aviso", `Así te va a llegar el recordatorio · ${new Date().toTimeString().slice(0, 5)}`)) ? "aviso en el teléfono enviado" : "el teléfono no dejó mostrar el aviso");
    if (push.on) { try { await probarPush(); partes.push("aviso con la app cerrada enviado (cerrá la app y esperá unos segundos)"); } catch (x) { partes.push(`app cerrada: ${x.message}`); } }
    if (mail.estado === "on") { await probarMail(); partes.push("mail de prueba enviado"); }
    setPush((p) => ({ ...p, msg: partes.length ? `Prueba: ${partes.join(" · ")}.` : "Primero activá algún aviso." }));
  };
  const [, tick] = useState(0);
  const [push, setPush] = useState({ ok: false, on: false, msg: "", cargando: false });

  useEffect(() => {
    const cargar = () => { setLista(getRemedios()); setHijos(getHijos()); };
    cargar();
    setPermiso(typeof Notification === "undefined" ? "no" : Notification.permission);
    setPush((p) => ({ ...p, ok: pushSoportado(), on: pushActivo() }));
    window.addEventListener("perfil:cambio", cargar);
    const t = setInterval(() => tick((x) => x + 1), 60000);
    const baja = new URLSearchParams(location.search).get("baja");
    if (baja) api("recordatorios-baja", { method: "POST", body: { t: baja } }).then(() => setMail({ estado: "baja" })).catch(() => setMail({ estado: "error", error: "No pudimos dar de baja los avisos. Probá desde acá abajo." }));
    else if (!localStorage.getItem("salud_argentina_token_v1") && !esAdmin()) setMail({ estado: "sin-cuenta" });
    else api("mi/recordatorios-mail", { admin: esAdmin() }).then((r) => setMail({ estado: r.activo ? "on" : "off", email: r.email, superadmin: r.superadmin })).catch((e) => setMail({ estado: /cuenta|Sin sesi/.test(e.message) ? "sin-cuenta" : "error", error: e.message }));
    return () => { window.removeEventListener("perfil:cambio", cargar); clearInterval(t); };
  }, []);

  const guardar = (e) => {
    e.preventDefault();
    if (!f.nombre.trim()) return;
    const limpio = { ...f, nombre: f.nombre.trim(), horarios: [...new Set(f.horarios.filter(Boolean))].sort(), unidades: f.unidades ? Number(f.unidades) : "" };
    if (!limpio.para) { limpio.pesoIndicado = ""; limpio.fechaIndicado = ""; }
    else if (limpio.pesoIndicado) {
      limpio.pesoIndicado = Number(limpio.pesoIndicado); limpio.fechaIndicado = limpio.fechaIndicado || fechaKey();
      // El peso de ese día también queda en los controles del chico
      const h = hijos.find((x) => x.id === limpio.para);
      if (h) {
        const otras = (h.medidas || []).filter((x) => x.fecha !== limpio.fechaIndicado);
        const ese = (h.medidas || []).find((x) => x.fecha === limpio.fechaIndicado) || { fecha: limpio.fechaIndicado };
        setHijos(actualizarHijo(h.id, { medidas: [...otras, { ...ese, kg: limpio.pesoIndicado }] }));
      }
    }
    delete limpio.cadaHoras; delete limpio.desde;
    const nueva = editando ? lista.map((m) => (m.id === editando ? { ...m, ...limpio } : m)) : [...lista, { ...limpio, id: `r${Date.now()}` }];
    saveRemedios(nueva); setLista(nueva); setF(VACIO); setEditando(null); setConStock(false);
    if (mail.estado === "on") enviarMail(true, nueva);
    if (permiso === "default") pedirPermiso();
  };
  const cambiarPush = async (on) => {
    setPush((p) => ({ ...p, cargando: true, msg: "" }));
    try {
      if (on) { await activarPush(lista); setPermiso("granted"); } else await desactivarPush();
      setPush((p) => ({ ...p, on, cargando: false, msg: on ? "Listo: te avisamos aunque la app esté cerrada." : "Avisos con la app cerrada desactivados." }));
    } catch (x) { setPush((p) => ({ ...p, cargando: false, msg: x.message })); }
  };
  const probar = async () => { try { await probarPush(); setPush((p) => ({ ...p, msg: "Enviado. Cerrá o minimizá la app: llega en unos segundos." })); } catch (x) { setPush((p) => ({ ...p, msg: x.message })); } };
  const pedirPermiso = async () => { if (typeof Notification === "undefined") return; setPermiso(await Notification.requestPermission()); };
  const editar = (m) => { setEditando(m.id); setF({ ...VACIO, ...m, horarios: horariosDe(m), dias: diasDe(m) }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const borrar = (id) => { const n = lista.filter((m) => m.id !== id); saveRemedios(n); setLista(n); if (mail.estado === "on") enviarMail(n.length > 0, n); if (editando === id) { setEditando(null); setF(VACIO); } };
  const toggleDia = (d) => setF({ ...f, dias: f.dias.includes(d) ? f.dias.filter((x) => x !== d) : [...f.dias, d].sort() });
  const setHora = (i, v) => setF({ ...f, horarios: f.horarios.map((h, j) => (j === i ? v : h)) });
  const bajarIcs = () => {
    const url = URL.createObjectURL(new Blob([icsDe(lista)], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "mis-remedios.ics" });
    a.click(); URL.revokeObjectURL(url);
  };

  const deFiltro = (m) => filtro === "todos" || (filtro === "yo" ? !m.para : m.para === filtro);
  const hoy = tomasDeHoy(lista.filter(deFiltro));
  const hijoForm = f.para ? hijos.find((h) => h.id === f.para) : null;
  const ahora = new Date().toTimeString().slice(0, 5);

  return (
    <PanelLayout role="Paciente" who="Tu perfil" nav={NAV_PACIENTE} title="Mis remedios">
      <p className="text-sm text-slate-500 -mt-2">Cargá qué tomás, la dosis, a qué hora y qué días. Queda guardado solo en este dispositivo. Si activás los avisos con la app cerrada o por mail, al servidor van solo tus horarios, nunca los nombres. Esto no reemplaza la indicación de tu médico.</p>

      {hijos.length > 0 && <div className="flex flex-wrap gap-2" role="group" aria-label="Ver remedios de">
        {[["todos", "Todos"], ["yo", "Míos"], ...hijos.map((h) => [h.id, h.nombre])].map(([k, l]) => <button key={k} aria-pressed={filtro === k} onClick={() => setFiltro(k)} className={`min-h-[44px] px-4 rounded-full text-base font-bold ${filtro === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{l}</button>)}
      </div>}

      <div className="grid lg:grid-cols-2 gap-5">
        <Card title="Hoy">
          {!hoy.length && <p className="text-sm text-slate-500">No tenés tomas para hoy.</p>}
          {hoy.map(({ m, h, clave, tomada }) => (
            <div key={m.id + h} className="flex items-center gap-3 text-base py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <b className="w-16 text-lg tabular-nums">{h}</b>
              <span className="flex-1">{hijos.length > 0 && <Tag tone={m.para ? "celeste" : "menta"}>{quien(m)}</Tag>} {m.nombre}{m.dosis && <span className="text-slate-500"> · {m.dosis}</span>}</span>
              {tomada
                ? <button className="min-h-[44px] px-3 rounded-xl text-base font-bold text-menta-700" aria-label="Deshacer: no lo tomé" onClick={() => setLista(marcarToma(m.id, clave, false))}>{m.para ? "✓ Dado" : "✓ Tomado"}</button>
                : <button className="min-h-[48px] px-5 rounded-xl text-base font-extrabold bg-menta text-noche" onClick={() => setLista(marcarToma(m.id, clave))}>{m.para ? "Ya se lo di" : "Ya lo tomé"}</button>}
            </div>
          ))}
        </Card>

        <Card title="Avisarme a la hora">
          {(push.on || (permiso === "granted" && !push.ok))
            ? <><p className="text-base"><Tag tone="menta">Avisos activados</Tag> Te avisamos a la hora de cada remedio.</p>
              <button className={btn(false) + " w-full sm:w-fit"} onClick={probarTodo}>Probar los avisos ahora</button></>
            : permiso === "denied"
              ? <p className="text-base text-red-700">Los avisos están bloqueados en este teléfono. Tocá el candado junto a la dirección y permití las notificaciones.</p>
              : <><p className="text-base">Te avisamos con un mensaje en el teléfono a la hora de cada remedio.</p>
                <button className="min-h-[52px] px-6 rounded-xl text-lg font-extrabold bg-noche text-white dark:bg-menta dark:text-noche w-full sm:w-fit" disabled={push.cargando || !lista.length} onClick={() => (push.ok ? cambiarPush(true) : pedirPermiso())}>{lista.length ? "Avisarme" : "Primero cargá un remedio"}</button></>}
          {push.msg && <p className="text-sm">{push.msg}</p>}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-3 text-sm">
            <b>Avisos por mail</b> <span className="text-slate-500">(se activan aparte de los del teléfono)</span>
            {mail.estado === "sin-cuenta" && <p>Para recibirlos por mail, <a href="/registro/" className="font-bold text-celeste-600">creá una cuenta o ingresá</a>.</p>}
            {mail.estado === "off" && <><p>Te mandamos un mail a la hora de cada toma{mail.email ? ` a ${mail.email}` : ""}. El mail no dice qué remedio es: al servidor solo llegan tus horarios, nunca los nombres.</p>
              {mail.superadmin && !mail.email && <label className="grid gap-1 mt-2">Estás como superadmin: escribí tu mail<input type="email" value={mailAdmin} onChange={(e) => setMailAdmin(e.target.value)} className={inp} placeholder="tu mail" /></label>}
              <div className="flex flex-wrap gap-2 mt-2"><button className={btn()} disabled={!lista.length || (mail.superadmin && !mail.email && !mailAdmin)} onClick={() => enviarMail(true)}>{lista.length ? "Activar avisos por mail" : "Primero cargá un remedio"}</button>
              <button className={btn(false)} disabled={mail.superadmin && !mail.email && !mailAdmin} onClick={probarMail}>Mandarme un mail de prueba</button></div></>}
            {mail.estado === "on" && <><p><Tag tone="menta">Activados</Tag> Te llegan a {mail.email}. Si cambiás un horario se actualiza solo.</p><div className="flex flex-wrap gap-2 mt-2"><button className={btn()} onClick={probarMail}>Mandarme un mail de prueba</button><button className={btn(false)} onClick={() => enviarMail(false)}>Desactivar y borrar mis horarios del servidor</button></div></>}
            {mail.prueba && <p className="mt-2 font-bold">{mail.prueba}</p>}
            {mail.estado === "baja" && <p><Tag tone="celeste">Listo</Tag> Ya no te vamos a mandar avisos por mail.</p>}
            {mail.estado === "error" && <p className="text-red-700">{mail.error}</p>}
          </div>
          <details className="border-t border-slate-100 dark:border-slate-800 pt-3">
            <summary className="cursor-pointer text-base font-bold text-celeste-600 min-h-[44px] flex items-center">Más opciones de aviso</summary>
            <div className="mt-3 space-y-3">
          {permiso === "granted" && <p className="text-sm">Con la web o la app abiertas te avisamos a cada hora, y otra vez a los 15 minutos si no lo marcaste.</p>}
          {permiso === "default" && !push.ok && <button className={btn(false)} onClick={pedirPermiso}>Activar avisos con la app abierta</button>}
          {permiso === "no" && <p className="text-sm text-slate-500">Este navegador no permite notificaciones. Usá la opción del calendario.</p>}
          {permiso === "granted" && <button className={btn(false)} onClick={async () => {
            const ok = await avisar("Prueba de aviso", `Así te va a llegar el recordatorio · ${new Date().toTimeString().slice(0, 5)}`);
            setPush((p) => ({ ...p, msg: ok ? "Aviso enviado. Si no lo ves, revisá que el teléfono permita notificaciones del navegador y que no esté en «No molestar»." : "El navegador no dejó mostrar el aviso. Revisá el permiso de notificaciones del sitio (el candado junto a la dirección)." }));
          }}>Probar un aviso</button>}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
            <p className="text-sm"><b>Avisos con la app cerrada</b> {push.on && <Tag tone="menta">Activados</Tag>}</p>
            {push.ok ? <>
              <p className="text-xs text-slate-500 mt-1">Para esto guardamos en nuestro servidor solo los horarios y la dirección de aviso de este celular. No guardamos el nombre del remedio, la dosis ni tus datos: el aviso dice «Hora de tu medicación». En iPhone funciona con la app instalada (Compartir → Agregar a inicio).</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <button className={btn(!push.on)} disabled={push.cargando || (!push.on && !lista.length)} onClick={() => cambiarPush(!push.on)}>{push.on ? "Desactivar" : "Activar avisos con la app cerrada"}</button>
                {push.on && <button className={btn(false)} onClick={probar}>Probar</button>}
              </div>
            </> : <p className="text-xs text-slate-500 mt-1">Este navegador no lo permite. En iPhone, instalá la app (Compartir → Agregar a inicio) y abrila desde ahí.</p>}
                      </div>
          <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
            <p className="text-sm"><b>Otra opción, sin internet:</b> agregá tus remedios al calendario del teléfono (Google Calendar o Calendario de iPhone). Se repiten solos con alarma.</p>
            <button className={btn(false) + " mt-2"} disabled={!lista.length} onClick={bajarIcs}>Agregar al calendario (.ics)</button>
            <p className="text-sm text-slate-500 mt-1">Si cambiás un horario, volvé a descargarlo y borrá los eventos viejos.</p>
          </div>
            </div>
          </details>
        </Card>
      </div>

      <Card title={editando ? "Editar remedio" : "Agregar un remedio"}>
        <form onSubmit={guardar} className="grid gap-3 text-sm">
          <div>
            <span className="font-semibold">¿Para quién es?</span>
            <div className="flex flex-wrap gap-2 mt-1 items-center">
              {[["", "Para mí"], ...hijos.map((h) => [h.id, h.nombre])].map(([k, l]) => <button type="button" key={k || "yo"} aria-pressed={f.para === k} onClick={() => setF({ ...f, para: k, pesoIndicado: k ? (f.pesoIndicado || ultimoPeso(hijos.find((h) => h.id === k))?.kg || "") : "" })} className={`h-10 px-4 rounded-xl text-sm font-bold ${f.para === k ? "bg-menta-700 text-white" : "border border-slate-300 dark:border-slate-700"}`}>{l}</button>)}
              <a href="/panel/paciente/perfil/#familia" className="text-sm font-bold text-celeste-600 px-2">+ Agregar un hijo</a>
            </div>
          </div>
          {hijoForm && <div className="rounded-xl bg-celeste/10 border border-celeste/40 p-3 grid gap-2">
            <p>Poné la dosis <b>tal como la indicó el pediatra</b> (por ejemplo «5 ml»). En los chicos la dosis depende del peso, y esta app no la calcula ni la cambia.</p>
            <div className="flex flex-wrap gap-2 items-end">
              <label className="grid">Peso de {hijoForm.nombre} cuando se lo indicaron (kg)<input type="number" min="0.5" max="150" step="0.1" value={f.pesoIndicado} onChange={(e) => setF({ ...f, pesoIndicado: e.target.value })} className={inp + " w-32"} /></label>
              <label className="grid">Fecha de la indicación<input type="date" value={f.fechaIndicado || fechaKey()} onChange={(e) => setF({ ...f, fechaIndicado: e.target.value })} className={inp} /></label>
              {hijoForm.nacimiento && <span className="h-12 flex items-center text-slate-500">{hijoForm.nombre} tiene {edadTexto(hijoForm.nacimiento)}</span>}
            </div>
            <p className="text-xs text-slate-500">Si después cargás un peso que cambió más de un 10 %, te avisamos que le preguntes al pediatra si la dosis sigue igual.</p>
          </div>}
          <div className="flex flex-wrap gap-2">
            <input required value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} placeholder="Remedio (ej: Enalapril 10 mg)" className={inp + " flex-[1_1_220px]"} />
            <input value={f.dosis} onChange={(e) => setF({ ...f, dosis: e.target.value })} placeholder={f.para ? "Dosis que indicó el pediatra (ej: 5 ml)" : "Dosis (ej: 1 comprimido)"} className={inp + " flex-[1_1_180px]"} />
          </div>
          <div>
            <span className="font-semibold">Horarios</span>
            <div className="flex flex-wrap gap-2 mt-1 items-center">
              {f.horarios.map((h, i) => (
                <span key={i} className="flex items-center gap-1">
                  <input type="time" value={h} onChange={(e) => setHora(i, e.target.value)} className={inp} aria-label={`Horario ${i + 1}`} />
                  {f.horarios.length > 1 && <button type="button" aria-label="Quitar horario" className="text-red-700 font-bold px-1" onClick={() => setF({ ...f, horarios: f.horarios.filter((_, j) => j !== i) })}>×</button>}
                </span>
              ))}
              <button type="button" className={btn(false)} onClick={() => setF({ ...f, horarios: [...f.horarios, "20:00"] })}>+ Otro horario</button>
            </div>
          </div>
          <div>
            <span className="font-semibold">Días</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {DIAS.map((d, i) => <button type="button" key={d} aria-pressed={f.dias.includes(i)} onClick={() => toggleDia(i)} className={`h-9 w-12 rounded-xl text-sm font-bold ${f.dias.includes(i) ? "bg-menta-700 text-white" : "border border-slate-300 dark:border-slate-700"}`}>{d}</button>)}
              <button type="button" className="text-xs font-bold text-celeste-600 ml-2" onClick={() => setF({ ...f, dias: [0, 1, 2, 3, 4, 5, 6] })}>Todos los días</button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 items-end">
            <span className="flex flex-wrap gap-1">
              <button type="button" aria-pressed={!f.hasta} onClick={() => setF({ ...f, hasta: "" })} className={`h-10 px-3 rounded-xl text-sm font-bold ${!f.hasta ? "bg-menta-700 text-white" : "border border-slate-300 dark:border-slate-700"}`}>Lo tomo siempre</button>
              <button type="button" aria-pressed={!!f.hasta} onClick={() => setF({ ...f, hasta: f.hasta || fechaKey(new Date(Date.now() + 7 * 864e5)) })} className={`h-10 px-3 rounded-xl text-sm font-bold ${f.hasta ? "bg-menta-700 text-white" : "border border-slate-300 dark:border-slate-700"}`}>Hasta una fecha</button>
            </span>
            {f.hasta && <label className="grid">Hasta<input type="date" value={f.hasta} onChange={(e) => setF({ ...f, hasta: e.target.value })} className={inp} /></label>}
            <label className="flex items-center gap-2 h-10"><input type="checkbox" checked={conStock || !!f.unidades} onChange={(e) => { setConStock(e.target.checked); if (!e.target.checked) setF({ ...f, unidades: "" }); }} />Avisarme cuando se termine la caja</label>
          </div>
          {(conStock || !!f.unidades) && <div className="flex flex-wrap gap-2 items-end">
            <label className="grid">Comprado el<input type="date" value={f.compra} onChange={(e) => setF({ ...f, compra: e.target.value })} className={inp} /></label>
            <label className="grid">Unidades en la caja<input type="number" min="0" value={f.unidades} onChange={(e) => setF({ ...f, unidades: e.target.value })} className={inp + " w-28"} /></label>
            <label className="grid">Unidades por toma<input type="number" min="0.25" step="0.25" value={f.porToma} onChange={(e) => setF({ ...f, porToma: Number(e.target.value) })} className={inp + " w-24"} /></label>
          </div>}
          <input value={f.notas} onChange={(e) => setF({ ...f, notas: e.target.value })} placeholder="Notas (ej: con comida, en ayunas)" className={inp} />
          <div className="flex gap-2">
            <button className={btn()} disabled={!f.dias.length}>{editando ? "Guardar cambios" : "Agregar"}</button>
            {editando && <button type="button" className={btn(false)} onClick={() => { setEditando(null); setF(VACIO); }}>Cancelar</button>}
          </div>
        </form>
      </Card>

      <Card title="Mis remedios">
        {!lista.length && <p className="text-sm text-slate-500">Todavía no cargaste ninguno.</p>}
        {lista.filter(deFiltro).map((m) => {
          const r = diasRestantes(m);
          const aviso = avisoPeso(m, hijoDe(m));
          const dias = diasDe(m);
          const H = historial(m, rango);
          return (
            <div key={m.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0">
            <div className="text-base py-3 flex flex-wrap justify-between gap-2">
              <div>
                {hijos.length > 0 && <><Tag tone={m.para ? "celeste" : "menta"}>{quien(m)}</Tag> </>}<b>{m.nombre}</b>{m.dosis && ` · ${m.dosis}`}
                <div className="text-sm text-slate-500">{horariosDe(m).join(", ")} · {dias.length === 7 ? "todos los días" : dias.map((d) => DIAS[d]).join(", ")}{m.hasta ? ` · hasta ${m.hasta.split("-").reverse().join("/")}` : " · siempre"}{m.notas && ` · ${m.notas}`}{m.pesoIndicado ? ` · indicado con ${m.pesoIndicado} kg` : ""}</div>
                {aviso && <p className="mt-1 text-sm font-bold text-amber-800 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-200 rounded-lg px-2 py-1">⚠ {aviso}</p>}
              </div>
              <div className="flex items-center gap-3">
                {r !== null && <Tag tone={r <= 5 ? "red" : "menta"}>{r <= 0 ? "Se terminó: reponer" : `Te quedan ~${r} días`}</Tag>}
                <button className={btn(false)} onClick={() => editar(m)}>Editar</button>
                <button className={btn(false)} onClick={() => setVerHist(verHist === m.id ? null : m.id)}>{H.previstas ? `${H.tomadas} de ${H.previstas} tomadas` : "Historial"}</button>
                <button className={btn(false) + " text-red-700"} onClick={() => { if (confirm(`¿Borrar ${m.nombre}?`)) borrar(m.id); }}>Borrar</button>
              </div>
            </div>
            {verHist === m.id && (
              <div className="text-sm pb-3 grid gap-1">
                <div className="flex gap-2 items-center text-xs">Ver últimos {[7, 30, 90].map((n) => <button key={n} onClick={() => setRango(n)} className={`px-2 py-1 rounded-lg font-bold ${rango === n ? "bg-menta-700 text-white" : "border border-slate-300 dark:border-slate-700"}`}>{n} días</button>)}</div>
                <p><b>{H.tomadas} de {H.previstas}</b> tomas marcadas{H.previstas ? ` (${Math.round((H.tomadas / H.previstas) * 100)}%)` : ""}. Si te olvidaste de marcar una, tocala para corregirla.</p>
                {!H.filas.length && <p className="text-slate-500">Todavía no hay tomas para revisar.</p>}
                {H.filas.map((x) => (
                  <div key={x.fecha} className="flex gap-3"><span className="w-24 text-slate-500">{x.fecha.split("-").reverse().join("/")}</span>
                    {x.tomas.map((t) => <button key={t.h} title={t.tomada ? "Desmarcar" : "Marcar como tomada"} onClick={() => setLista(marcarToma(m.id, `${x.fecha} ${t.h}`, !t.tomada))} className={t.tomada ? "text-menta-700 font-bold" : "text-red-700"}>{t.tomada ? "✓" : "✗"} {t.h}</button>)}
                  </div>
                ))}
              </div>
            )}
            </div>
          );
        })}
        <p className="text-xs text-slate-500">Si cargás cuántas unidades trae la caja, te avisamos cuando te queden 5 días para reponer.</p>
      </Card>
    </PanelLayout>
  );
}
