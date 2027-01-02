"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { pushSoportado, pushActivo, activarPush, desactivarPush, probarPush } from "../../../../lib/push";
import { api } from "../../../../lib/api";
import { DIAS, getRemedios, saveRemedios, horariosDe, diasDe, diasRestantes, tomasDeHoy, marcarToma, icsDe, avisar, fechaKey, historial, avisoPeso } from "../../../../lib/remedios";
import CargarRemedio, { abrirCarga, momentoDe } from "../../../../components/CargarRemedio";
import { getHijos, actualizarHijo } from "../../../../lib/familia";

const inp = "h-12 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base";
const T = "[&>h2]:text-xl"; // títulos de tarjeta más grandes
const btn = (on = true) => `min-h-[44px] px-4 rounded-xl text-base font-bold ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`;
const vacio = () => ({ para: "", pesoIndicado: "", fechaIndicado: "", nombre: "", dosis: "", porToma: 1, horarios: [], dias: [0, 1, 2, 3, 4, 5, 6], hasta: "", compra: fechaKey(), unidades: "", notas: "" });
import { NAV_PACIENTE } from "../../../../lib/navPaciente";

export default function Remedios() {
  const [lista, setLista] = useState([]);
  const [hijos, setHijos] = useState([]);
  const [filtro, setFiltro] = useState("todos"); // todos | yo | id de un hijo
  const hijoDe = (m) => (m.para ? hijos.find((h) => h.id === m.para) : null);
  const quien = (m) => { const h = hijoDe(m); return h ? h.nombre : m.para ? "Hijo borrado" : "Vos"; };
  const [carga, setCarga] = useState(null); // pantalla de carga abierta: { id, paso, f }
  const [editando, setEditando] = useState(null);
  const [listo, setListo] = useState(null); // recién guardado: { nombre, nuevo }. Con nuevo se pregunta si hay otro para cargar
  const [vista, setVista] = useState("hoy"); // hoy | todos
  const [abierto, setAbierto] = useState(null); // remedio de la lista con sus botones a la vista
  const [permiso, setPermiso] = useState("default");
  const [verHist, setVerHist] = useState(null);
  const [rango, setRango] = useState(7);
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

  const guardar = (f) => {
    const limpio = { ...f, nombre: f.nombre.trim(), horarios: [...new Set(f.horarios.filter(Boolean))].sort(), unidades: f.unidades ? Number(f.unidades) : "", porToma: Number(f.porToma) || 1 };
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
    saveRemedios(nueva); setLista(nueva); setCarga(null); setEditando(null); setListo({ nombre: limpio.nombre, nuevo: !editando }); setFiltro("todos"); setAbierto(null);
    if (mail.estado === "on") enviarMail(true, nueva);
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
  const agregar = () => { setListo(null); setEditando(null); setCarga(abrirCarga(vacio(), hijos.length ? "para" : "nombre")); };
  const editar = (m) => { setListo(null); setEditando(m.id); setCarga(abrirCarga({ ...vacio(), ...m, horarios: horariosDe(m), dias: diasDe(m) }, "revisar")); };
  const borrar = (id) => { const n = lista.filter((m) => m.id !== id); saveRemedios(n); setLista(n); if (mail.estado === "on") enviarMail(n.length > 0, n); setListo(null); };
  const bajarIcs = () => {
    const url = URL.createObjectURL(new Blob([icsDe(lista)], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "mis-remedios.ics" });
    a.click(); URL.revokeObjectURL(url);
  };

  const deFiltro = (m) => filtro === "todos" || (filtro === "yo" ? !m.para : m.para === filtro);
  const hoy = tomasDeHoy(lista.filter(deFiltro));
  const horasHoy = [...new Set(hoy.map((t) => t.h))].map((h) => ({ h, tomas: hoy.filter((t) => t.h === h) }));
  const marcarTodas = (tomas) => { let l = lista; tomas.forEach(({ m, clave }) => { l = marcarToma(m.id, clave); }); setLista(l); };
  // Todos juntos, por la primera hora del día; los tratamientos terminados, al final
  const terminado = (m) => !!m.hasta && m.hasta < fechaKey();
  const todos = lista.filter(deFiltro).sort((a, b) => terminado(a) - terminado(b) || horariosDe(a)[0].localeCompare(horariosDe(b)[0]) || a.nombre.localeCompare(b.nombre));
  const avisosOn = push.on || (permiso === "granted" && !push.ok);
  const activarAvisos = () => (push.ok ? cambiarPush(true) : pedirPermiso());
  const grande = "min-h-[60px] px-6 py-2 rounded-2xl text-xl font-extrabold w-full sm:w-fit";

  if (carga) return (
    <PanelLayout role="Paciente" who="Tu perfil" nav={NAV_PACIENTE} title={editando ? "Cambiar remedio" : "Agregar un remedio"} enfocado>
      <CargarRemedio key={carga.id} inicio={carga} editando={!!editando} hijos={hijos} onGuardar={guardar} onCerrar={() => { setCarga(null); setEditando(null); }} />
    </PanelLayout>
  );

  return (
    <PanelLayout role="Paciente" who="Tu perfil" nav={NAV_PACIENTE} title="Mis remedios">
      {listo && <div role="status" className="rounded-2xl bg-menta-50 text-noche border-2 border-menta-700 p-5 grid gap-3">
        <p className="text-2xl font-extrabold">✓ Listo, guardamos {listo.nombre}</p>
        {listo.nuevo
          ? <>
            <p className="text-xl font-bold">{lista.length === 1 ? "Ya cargaste 1 remedio." : `Ya cargaste ${lista.length} remedios.`} ¿Hay otro para agregar?</p>
            <button className={grande + " bg-menta-700 text-white"} onClick={agregar}>Sí, agregar otro</button>
            <button className={grande + " border-2 border-noche bg-white text-noche"} onClick={() => { setListo({ ...listo, nuevo: false }); setVista("todos"); }}>No, ya están todos</button>
          </>
          : avisosOn
            ? <p className="text-lg">Te vamos a avisar a la hora de cada toma.</p>
            : permiso === "default" && <>
              <p className="text-lg">¿Querés que el teléfono te avise a la hora de cada remedio? Si te pregunta, tocá «Permitir».</p>
              <button className={grande + " bg-noche text-white"} disabled={push.cargando} onClick={activarAvisos}>Sí, avisarme</button>
            </>}
        {push.msg && <p className="text-lg font-bold">{push.msg}</p>}
      </div>}

      {!listo?.nuevo && <button onClick={agregar} className={grande + " bg-menta-700 text-white"}>+ Agregar {lista.length ? "otro" : "un"} remedio</button>}
      {!lista.length && <p className="text-lg -mt-2">Te hacemos unas preguntas cortas, de a una: qué remedio es, cuánto tomás y a qué hora.</p>}

      {lista.length > 0 && <div className="grid grid-cols-2 gap-2 sm:max-w-md" role="group" aria-label="Qué ver">
        {[["hoy", "Los de hoy"], ["todos", `Ver todos (${lista.length})`]].map(([k, l]) => <button key={k} aria-pressed={vista === k} onClick={() => setVista(k)} className={`min-h-[60px] px-2 rounded-2xl text-lg font-extrabold leading-tight border-2 ${vista === k ? "bg-noche border-noche text-white dark:bg-menta dark:border-menta dark:text-noche" : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700"}`}>{l}</button>)}
      </div>}

      {hijos.length > 0 && <div className="flex flex-wrap gap-2" role="group" aria-label="Ver remedios de">
        {[["todos", "Todos"], ["yo", "Míos"], ...hijos.map((h) => [h.id, h.nombre])].map(([k, l]) => <button key={k} aria-pressed={filtro === k} onClick={() => setFiltro(k)} className={`min-h-[44px] px-4 rounded-full text-base font-bold ${filtro === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{l}</button>)}
      </div>}

      {lista.length > 0 && vista === "hoy" && <Card title="Para tomar hoy" className={T}>
        {!hoy.length && <p className="text-lg">No tenés tomas para hoy.</p>}
        {horasHoy.map(({ h, tomas }) => {
          const faltan = tomas.filter((t) => !t.tomada);
          return (
            <section key={h} className="border-b border-slate-200 dark:border-slate-700 last:border-0 pb-3">
              <h3 className="text-xl font-extrabold tabular-nums">{h} <span className="text-lg font-normal">{momentoDe(h)}</span></h3>
              {tomas.map(({ m, clave, tomada }) => (
                <div key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg py-2">
                  <span className="flex-[1_1_140px] min-w-0 break-words font-bold leading-snug">{hijos.length > 0 && <Tag tone={m.para ? "celeste" : "menta"}>{quien(m)}</Tag>} {m.nombre}{m.dosis && <span className="block font-normal">{m.dosis}</span>}</span>
                  {tomada
                    ? <button className="min-h-[52px] px-3 rounded-xl text-lg font-bold text-menta-700 dark:text-menta" aria-label={`Deshacer ${m.nombre}: no ${m.para ? "se lo di" : "lo tomé"}`} onClick={() => setLista(marcarToma(m.id, clave, false))}>{m.para ? "✓ Dado" : "✓ Tomado"}</button>
                    : <button className="min-h-[52px] px-5 rounded-xl text-lg font-extrabold bg-menta text-noche" onClick={() => setLista(marcarToma(m.id, clave))}>{m.para ? "Ya se lo di" : "Ya lo tomé"}</button>}
                </div>
              ))}
              {faltan.length > 1 && <button className="mt-1 w-full min-h-[52px] px-4 rounded-xl text-lg font-extrabold border-2 border-menta-700 text-menta-700 dark:border-menta dark:text-menta" onClick={() => marcarTodas(faltan)}>✓ Ya {faltan.some((t) => t.m.para) ? "están" : "tomé"} todos los de las {h}</button>}
            </section>
          );
        })}
      </Card>}

      {lista.length > 0 && vista === "todos" && <Card title="Todos los remedios" className={T}>
        <p className="text-base">Tocá un remedio para cambiarlo o borrarlo.</p>
        {todos.map((m) => {
          const r = diasRestantes(m);
          const aviso = avisoPeso(m, hijoDe(m));
          const dias = diasDe(m);
          const H = historial(m, rango);
          const ver = abierto === m.id;
          return (
            <div key={m.id} className="border-b border-slate-200 dark:border-slate-700 last:border-0">
            <button aria-expanded={ver} onClick={() => { setAbierto(ver ? null : m.id); setVerHist(null); }} className="w-full min-h-[60px] py-2 text-left flex items-center gap-2 text-lg leading-snug">
              <span className="flex-1 min-w-0 break-words">
                {hijos.length > 0 && <><Tag tone={m.para ? "celeste" : "menta"}>{quien(m)}</Tag> </>}<b className="text-xl">{m.nombre}</b>{m.dosis && `, ${m.dosis}`}
                <span className="block font-bold tabular-nums">{horariosDe(m).join(" · ")}</span>
                {(dias.length < 7 || m.hasta || m.notas) && <span className="block text-base">{[dias.length < 7 && dias.map((d) => DIAS[d]).join(", "), m.hasta && `${terminado(m) ? "Terminó" : "Hasta"} el ${m.hasta.split("-").reverse().join("/")}`, m.notas].filter(Boolean).join(" · ")}</span>}
                {r !== null && !terminado(m) && <span className="block"><Tag tone={r <= 5 ? "red" : "menta"}>{r <= 0 ? "Se terminó: reponer" : `Te quedan ~${r} días`}</Tag></span>}
              </span>
              <span aria-hidden="true" className="text-2xl">{ver ? "▴" : "▾"}</span>
            </button>
            {aviso && <p className="mb-2 text-base font-bold text-amber-800 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-200 rounded-lg px-2 py-1">⚠ {aviso}</p>}
            {ver && <div className="flex flex-wrap items-center gap-2 pb-3">
              {m.pesoIndicado ? <p className="w-full text-base">Indicado con {m.pesoIndicado} kg</p> : null}
              <button className={btn() + " min-h-[52px]"} onClick={() => editar(m)}>Cambiar</button>
              <button className={btn(false) + " min-h-[52px]"} onClick={() => setVerHist(verHist === m.id ? null : m.id)}>{m.para ? "Ver si se lo di" : "Ver si lo tomé"}</button>
              <button className={btn(false) + " min-h-[52px] text-red-700 dark:text-red-300"} onClick={() => { if (confirm(`¿Borrar ${m.nombre}?`)) borrar(m.id); }}>Borrar</button>
            </div>}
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
        <p className="text-base text-slate-600 dark:text-slate-300">Para que te avisemos cuando te queden 5 días de una caja, tocá «Cambiar» y poné cuántas unidades trae.</p>
      </Card>}

      <Card title="Avisarme a la hora" className={T}>
          {avisosOn
            ? <><p className="text-base"><Tag tone="menta">Avisos activados</Tag> Te avisamos a la hora de cada remedio.</p>
              <button className={btn(false) + " w-full sm:w-fit"} onClick={probarTodo}>Probar los avisos ahora</button></>
            : permiso === "denied"
              ? <p className="text-base text-red-700 dark:text-red-300">Los avisos están bloqueados en este teléfono. Tocá el candado junto a la dirección y permití las notificaciones.</p>
              : <><p className="text-base">Te avisamos con un mensaje en el teléfono a la hora de cada remedio.</p>
                <button className="min-h-[52px] px-6 rounded-xl text-lg font-extrabold bg-noche text-white dark:bg-menta dark:text-noche w-full sm:w-fit" disabled={push.cargando || !lista.length} onClick={activarAvisos}>{lista.length ? "Avisarme" : "Primero cargá un remedio"}</button></>}
          {push.msg && <p className="text-sm">{push.msg}</p>}
          <p className="text-base">¿Usás reloj inteligente? <a href="/panel/paciente/reloj" className="font-bold text-celeste-600">Que el aviso también te llegue al reloj</a></p>
          <div className="border-t border-slate-100 dark:border-slate-800 pt-3 text-base">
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

      <p className="text-base">Tus remedios quedan guardados solo en este dispositivo. Si activás los avisos con la app cerrada o por mail, al servidor van solo tus horarios, nunca los nombres. Esto no reemplaza la indicación de tu médico.</p>
    </PanelLayout>
  );
}
