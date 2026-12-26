"use client";

import { useEffect, useRef, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { NAV_PACIENTE } from "../../../../lib/navPaciente";
import { getRemedios, avisar } from "../../../../lib/remedios";
import { pushSoportado, pushActivo, activarPush, probarPush } from "../../../../lib/push";
import { getReloj, borrarReloj, leerZepp, guardarDias, horas, FaltaClave, bluetoothSoportado, conectarPulso } from "../../../../lib/reloj";

const T = "[&>h2]:text-xl";
const btn = (on = true) => `min-h-[52px] px-6 rounded-xl text-lg font-extrabold w-full sm:w-fit disabled:opacity-60 ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border-2 border-slate-300 dark:border-slate-700"}`;
const nf = (n) => n.toLocaleString("es-AR");
const promedio = (l) => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0);
const Pasos = ({ children }) => <ol className="list-decimal pl-6 grid gap-2 text-base">{children}</ol>;

export default function MiReloj() {
  return (
    <PanelLayout role="Paciente" who="Tu perfil" nav={NAV_PACIENTE} title="Mi reloj">
      <p className="text-lg -mt-2">Para relojes Amazfit que usan la app Zepp, como el GTS 3. Son tres cosas separadas: usá la que te sirva.</p>
      <Avisos />
      <Datos />
      <PulsoEnVivo />
    </PanelLayout>
  );
}

function Avisos() {
  const [permiso, setPermiso] = useState("default");
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState("");
  const [esperando, setEsperando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => { setPermiso(typeof Notification === "undefined" ? "no" : Notification.permission); setOn(pushActivo()); }, []);

  // El aviso de prueba sale cuando la persona bloquea el teléfono: con la pantalla prendida, el reloj puede no mostrarlo
  useEffect(() => {
    if (!esperando) return;
    const alOcultar = async () => {
      if (document.visibilityState !== "hidden") return;
      setEsperando(false);
      try {
        if (on) await probarPush();
        else if (!(await avisar("Salud Argentina", "Prueba: así te llega el aviso al reloj."))) throw new Error("El teléfono no dejó mostrar el aviso.");
        setMsg("Aviso de prueba enviado. Si llegó al teléfono pero no al reloj, revisá los pasos de Zepp.");
      } catch (x) { setMsg(x.message); }
    };
    document.addEventListener("visibilitychange", alOcultar);
    return () => document.removeEventListener("visibilitychange", alOcultar);
  }, [esperando, on]);

  const activar = async () => {
    setMsg(""); setOcupado(true);
    try {
      if (pushSoportado()) { await activarPush(getRemedios()); setOn(true); } else await Notification.requestPermission();
    } catch (x) { setMsg(x.message); }
    setPermiso(typeof Notification === "undefined" ? "no" : Notification.permission); setOcupado(false);
  };
  const listo = permiso === "granted" && (on || !pushSoportado());

  return (
    <Card title="1. Avisos de tus remedios en el reloj" className={T}>
      <p className="text-base">El reloj repite los avisos que llegan al teléfono. Primero se activan acá y después en Zepp.</p>
      {listo ? <p className="text-base"><Tag tone="menta">Avisos activados</Tag> Este teléfono ya recibe los avisos.</p>
        : permiso === "denied" ? <p className="text-base font-bold text-red-700 dark:text-red-300">Los avisos están bloqueados en este teléfono. Tocá el candado junto a la dirección y permití las notificaciones.</p>
          : permiso === "no" ? <p className="text-base font-bold">Este navegador no permite avisos. En iPhone, abrí la web en Safari, tocá Compartir y «Agregar a inicio», y entrá desde ese ícono.</p>
            : <button className={btn()} disabled={ocupado} onClick={activar}>Activar los avisos</button>}
      {listo && <button className={btn(false)} disabled={esperando} onClick={() => { setMsg(""); setEsperando(true); }}>Mandar un aviso de prueba</button>}
      {esperando && <p role="status" className="text-lg font-bold">Ahora bloqueá el teléfono y mirá el reloj.</p>}
      {msg && <p role="status" className="text-base font-bold">{msg}</p>}
      <b className="text-base">En la app Zepp</b>
      <Pasos>
        <li>Mandá primero el aviso de prueba: la app aparece en la lista de Zepp recién después de su primer aviso.</li>
        <li>Abrí Zepp, entrá a <b>Perfil</b> y tocá tu reloj.</li>
        <li>Entrá a <b>Notificaciones y recordatorios</b> y después a <b>Alertas de apps</b>.</li>
        <li>Prendé <b>Salud Argentina</b> si instalaste la app, o <b>Chrome</b> (o tu navegador) si usás la web.</li>
      </Pasos>
      <p className="text-base text-slate-600 dark:text-slate-300">Con la app cerrada, el aviso dice «Hora de tu medicación», sin el nombre del remedio.</p>
      <a href="/panel/paciente/remedios" className="text-base font-bold text-celeste-600 w-fit">Ver mis remedios y horarios</a>
    </Card>
  );
}

function Datos() {
  const [reloj, setReloj] = useState(null);
  const [archivos, setArchivos] = useState(null); // esperando la clave
  const [clave, setClave] = useState("");
  const [msg, setMsg] = useState(null); // { ok, t }
  const [leyendo, setLeyendo] = useState(false);
  const entrada = useRef(null);
  useEffect(() => setReloj(getReloj()), []);

  const leer = async (lista, pass = "") => {
    setLeyendo(true); setMsg(null);
    try {
      const nuevos = await leerZepp(lista, pass);
      setReloj(guardarDias(nuevos));
      const n = Object.keys(nuevos).length;
      setMsg({ ok: true, t: `Listo: leímos ${n} ${n === 1 ? "día" : "días"} de tu reloj.` }); setArchivos(null); setClave("");
    } catch (x) {
      setArchivos(x instanceof FaltaClave ? lista : null);
      setMsg({ t: x.message });
    }
    setLeyendo(false);
  };

  const dias = Object.entries(reloj?.dias || {});
  const ultimos = dias.slice(-7).reverse();
  const de = (k) => ultimos.map(([, d]) => d[k]).filter(Boolean);
  const resumen = [["Pasos por día", de("pasos").length && nf(promedio(de("pasos")))], ["Sueño por noche", de("sueno").length && horas(promedio(de("sueno")))], ["Pulso promedio", de("pulso").length && `${promedio(de("pulso"))} lpm`]].filter((x) => x[1]);

  return (
    <Card title="2. Tus pasos, tu sueño y tu pulso" className={T}>
      <p className="text-base">Bajás tus datos desde Zepp y los elegís acá. Se guardan solo en este dispositivo: no los mandamos a ningún lado. No se actualizan solos; cuando quieras sumar días, repetí los pasos.</p>
      {resumen.length > 0 && <>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {resumen.map(([l, v]) => <div key={l} className="rounded-2xl bg-menta-50 dark:bg-slate-800 p-4"><span className="block text-base">{l}</span><b className="text-2xl">{v}</b></div>)}
        </div>
        <p className="text-base text-slate-600 dark:text-slate-300">Promedio de los últimos {ultimos.length} días con datos. Es orientativo y no reemplaza una consulta.</p>
        <div>
          {ultimos.map(([f, d]) => (
            <div key={f} className="py-2 border-b border-slate-200 dark:border-slate-700 last:border-0 text-base">
              <b>{f.split("-").reverse().join("/")}</b>
              <span className="block">{[d.pasos && `${nf(d.pasos)} pasos`, d.km && `${nf(d.km)} km`, d.min && `${d.min} min de deporte`, d.sueno && `dormiste ${horas(d.sueno)}`, d.pulso && `pulso de ${d.pulsoMin} a ${d.pulsoMax}`].filter(Boolean).join(" · ")}</span>
            </div>
          ))}
        </div>
      </>}
      <b className="text-base">Cómo bajarlos de Zepp</b>
      <Pasos>
        <li>En Zepp entrá a <b>Perfil</b>, <b>Configuración</b>, <b>Ejercer derechos del usuario</b> y <b>Exportar datos</b>. Los nombres pueden cambiar un poco según la versión.</li>
        <li>Elegí las fechas y bajá el archivo <b>.zip</b>. Si te da una clave, copiala.</li>
        <li>Volvé acá y elegí ese archivo.</li>
      </Pasos>
      <input ref={entrada} type="file" accept=".zip,.csv,application/zip,text/csv" multiple className="hidden" aria-label="Archivo de Zepp"
        onChange={(e) => { const l = [...e.target.files]; e.target.value = ""; if (l.length) leer(l); }} />
      <button className={btn()} disabled={leyendo} onClick={() => entrada.current.click()}>{leyendo ? "Leyendo…" : "Elegir el archivo de Zepp"}</button>
      {archivos && <form className="grid gap-2 sm:max-w-md" onSubmit={(e) => { e.preventDefault(); leer(archivos, clave.trim()); }}>
        <label className="grid gap-1 text-base font-bold">Clave del archivo
          <input value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="off" autoCapitalize="none" className="h-12 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base font-normal" /></label>
        <button className={btn()} disabled={leyendo || !clave.trim()}>Abrir el archivo</button>
      </form>}
      {msg && <p role="status" className={`text-base font-bold ${msg.ok ? "text-menta-700 dark:text-menta" : "text-red-700 dark:text-red-300"}`}>{msg.t}</p>}
      {reloj && <button className="min-h-[44px] w-fit text-base font-bold text-red-700 dark:text-red-300" onClick={() => { if (window.confirm("¿Borrar los datos del reloj de este dispositivo?")) { borrarReloj(); setReloj(null); setMsg(null); } }}>Borrar los datos del reloj</button>}
    </Card>
  );
}

function PulsoEnVivo() {
  const [puede, setPuede] = useState(true);
  const [estado, setEstado] = useState("no"); // no | conectando | si
  const [nombre, setNombre] = useState("");
  const [pulso, setPulso] = useState(0);
  const [msg, setMsg] = useState("");
  const con = useRef(null);
  useEffect(() => { setPuede(bluetoothSoportado()); return () => con.current?.cortar(); }, []);
  // Hay relojes que se conectan pero no comparten el pulso
  useEffect(() => {
    if (estado !== "si" || pulso) return;
    const t = setTimeout(() => setMsg("El reloj se conectó pero no manda el pulso. Abrí la medición de pulso o empezá un entrenamiento en el reloj."), 20000);
    return () => clearTimeout(t);
  }, [estado, pulso]);

  const conectar = async () => {
    setMsg(""); setPulso(0); setEstado("conectando");
    try {
      con.current = await conectarPulso({
        alPulso: (n) => { setPulso(n); setMsg(""); },
        alCortar: () => { con.current = null; setEstado("no"); setPulso(0); setMsg("Se cortó la conexión con el reloj."); }
      });
      setNombre(con.current.nombre); setEstado("si");
    } catch (x) {
      setEstado("no");
      setMsg(x.name === "NotFoundError" ? "No se eligió ningún reloj. Si no aparece en la lista, revisá los pasos de abajo." : "No pudimos leer el pulso de ese reloj. Puede que no lo comparta con otras apps; los avisos y los datos de Zepp funcionan igual.");
    }
  };

  return (
    <Card title="3. Pulso en vivo (a prueba)" className={T}>
      <p className="text-base">Muestra el pulso en esta pantalla mientras la tengas abierta. No todos los relojes lo comparten, y no se guarda. No sirve para emergencias ni para diagnosticar.</p>
      {!puede ? <p className="text-base font-bold">Este navegador no puede conectarse por Bluetooth. Probá con Chrome en Android o en la computadora. En iPhone no se puede.</p> : <>
        {estado === "si" && <div className="rounded-2xl bg-menta-50 dark:bg-slate-800 p-5"><span className="block text-base">{nombre}</span><b className="text-5xl tabular-nums">{pulso || "—"}</b> <span className="text-lg">latidos por minuto</span></div>}
        <button className={btn(estado !== "si")} disabled={estado === "conectando"} onClick={estado === "si" ? () => con.current?.cortar() : conectar}>{estado === "si" ? "Desconectar" : estado === "conectando" ? "Conectando…" : "Conectar el reloj"}</button>
        {msg && <p role="status" className="text-base font-bold">{msg}</p>}
        <details className="text-base"><summary className="cursor-pointer min-h-[44px] flex items-center font-bold">¿No aparece tu reloj?</summary>
          <Pasos>
            <li>Prendé el Bluetooth y acercá el reloj.</li>
            <li>En Zepp, entrá a tu reloj y, si están, prendé <b>Visible</b> y <b>Compartir pulso</b>.</li>
            <li>En el reloj, abrí la medición de pulso o empezá un entrenamiento.</li>
          </Pasos>
        </details>
      </>}
    </Card>
  );
}
