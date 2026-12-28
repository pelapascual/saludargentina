"use client";

import { useEffect, useRef, useState } from "react";
import { fechaKey } from "../lib/remedios";
import { edadTexto, ultimoPeso } from "../lib/familia";

// Cargar o cambiar un remedio de a una pregunta por pantalla, con botones grandes.
// Pensado para gente mayor: nada viene elegido de antes en la dosis ni en la hora, y al final se revisa todo.
// Cada paso es una entrada del historial: el botón «atrás» del teléfono vuelve al paso anterior.

const inp = "w-full min-h-[60px] px-4 rounded-2xl border-2 border-slate-400 dark:border-slate-600 bg-white dark:bg-slate-900 dark:[color-scheme:dark] text-xl";
const grande = "min-h-[60px] px-5 py-2 rounded-2xl text-xl font-extrabold";
const principal = `${grande} w-full bg-noche text-white dark:bg-menta dark:text-noche`;
const secundario = "min-h-[52px] px-5 py-2 rounded-2xl text-lg font-bold border-2 border-slate-300 dark:border-slate-700";

const DOSIS = [["Media pastilla", 0.5], ["1 pastilla", 1], ["2 pastillas", 2]];
// [cómo se lee, hora que propone, desde, hasta]
const MOMENTOS = [["A la mañana", "08:00", "05:00", "11:00"], ["Al mediodía", "13:00", "11:00", "15:00"], ["A la tarde", "17:00", "15:00", "20:00"], ["A la noche", "21:00", "20:00", "24:00"]];
const enMomento = (h, [, , desde, hasta]) => !!h && h >= desde && h < hasta;
export const momentoDe = (h) => (MOMENTOS.find((m) => enMomento(h, m))?.[0] || "De madrugada").toLowerCase();
const DIAS_LARGOS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const cadaTantas = (n) => Array.from({ length: 24 / n }, (_, k) => `${String((8 + k * n) % 24).padStart(2, "0")}:00`).sort();
const enDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n - 1); return fechaKey(d); }; // contando hoy
const horasOk = (l) => [...new Set(l.filter(Boolean))].sort();

function Opcion({ on, children, ...p }) {
  return (
    <button type="button" aria-pressed={on} {...p} className={`${grande} w-full text-left flex items-center gap-3 border-2 ${on ? "bg-menta-700 border-menta-700 text-white" : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700"}`}>
      <span aria-hidden="true" className={`w-8 h-8 shrink-0 rounded-full border-2 grid place-items-center text-lg ${on ? "border-white" : "border-slate-400"}`}>{on ? "✓" : ""}</span>
      <span className="flex-1">{children}</span>
    </button>
  );
}

// inicio: { id, paso, f }. Quien lo abre ya puso la primera entrada en el historial (ver abrirCarga)
export default function CargarRemedio({ inicio, editando, hijos, onGuardar, onCerrar }) {
  const [f, setF] = useState(inicio.f);
  const [paso, setPaso] = useState(inicio.paso);
  const [cambio, setCambio] = useState(false); // vino desde «Cambiar» en la revisión: al terminar vuelve ahí
  const [error, setError] = useState("");
  const [otraDosis, setOtraDosis] = useState(!!inicio.f.dosis && !DOSIS.some(([d]) => d === inicio.f.dosis));
  const [algunosDias, setAlgunosDias] = useState(inicio.f.dias.length < 7);
  const [conFecha, setConFecha] = useState(!!inicio.f.hasta);
  const [conStock, setConStock] = useState(!!inicio.f.unidades);
  const n = useRef(1);
  const titulo = useRef(null);
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;

  const pasos = [...(hijos.length ? ["para"] : []), "nombre", "dosis", "hora", "dias", "revisar"];
  const i = pasos.indexOf(paso);
  const hijo = f.para ? hijos.find((h) => h.id === f.para) : null;
  const poner = (x) => { setError(""); setF((a) => ({ ...a, ...x })); };

  useEffect(() => {
    const pop = (e) => {
      const s = e.state || {};
      if (s.saId !== inicio.id) return cerrar.current();
      n.current = s.saN; setPaso(s.saPaso); setCambio(!!s.saCambio); setError("");
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [inicio.id]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); titulo.current?.focus({ preventScroll: true }); }, [paso]);

  const ir = (p, esCambio = false) => {
    n.current += 1;
    window.history.pushState({ saId: inicio.id, saN: n.current, saPaso: p, saCambio: esCambio }, "");
    setPaso(p); setCambio(esCambio); setError("");
  };
  const falta = () => {
    if (paso === "nombre" && !f.nombre.trim()) return "Escribí el nombre del remedio.";
    if (paso === "hora" && f.horarios.some((h) => !h)) return "Falta poner una hora. Completala o tocá «Quitar».";
    if (paso === "hora" && !f.horarios.length) return "Elegí al menos un momento del día.";
    if (paso === "dias" && !f.dias.length) return "Elegí al menos un día.";
    if (paso === "dias" && conFecha && !f.hasta) return "Elegí hasta qué día.";
    return "";
  };
  const salir = () => { if (window.confirm("¿Salir sin guardar?")) window.history.go(-n.current); };
  const seguir = (e) => {
    e.preventDefault();
    const x = falta();
    if (x) return setError(x);
    if (paso === "revisar") {
      // Volvemos al listado sin dejar los pasos en el historial
      window.addEventListener("popstate", () => setTimeout(() => window.scrollTo({ top: 0, behavior: "instant" }), 60), { once: true });
      window.history.go(-n.current);
      return onGuardar(f);
    }
    if (cambio) return window.history.back();
    ir(pasos[i + 1]);
  };

  const TITULOS = {
    para: "¿Para quién es el remedio?",
    nombre: "¿Cómo se llama el remedio?",
    dosis: hijo ? `¿Cuánto le das a ${hijo.nombre} cada vez?` : "¿Cuánto tomás cada vez?",
    hora: hijo ? "¿A qué hora se lo das?" : "¿A qué hora lo tomás?",
    dias: hijo ? "¿Qué días se lo das?" : "¿Qué días lo tomás?",
    revisar: "Revisá si está bien"
  };
  const horas = horasOk(f.horarios);
  const fecha = (x) => x.split("-").reverse().join("/");
  const resumen = [
    ...(hijos.length ? [["para", "Para", hijo ? hijo.nombre : "Mí"]] : []),
    ["nombre", "Remedio", f.nombre],
    ["dosis", "Cuánto", f.dosis || "Sin anotar"],
    ["hora", "A qué hora", horas.map((h) => <span key={h} className="block">{h} <span className="font-normal">({momentoDe(h)})</span></span>)],
    ["dias", "Qué días", `${f.dias.length === 7 ? "Todos los días" : f.dias.map((d) => DIAS_LARGOS[d]).join(", ")}${f.hasta ? `, hasta el ${fecha(f.hasta)}` : ""}`]
  ];

  return (
    <form onSubmit={seguir} noValidate className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col gap-4 text-lg">
      <div className="flex justify-between items-center gap-3">
        <button type="button" onClick={() => window.history.back()} className={secundario}>← Atrás</button>
        {!editando && !cambio && <span className="font-bold text-slate-600 dark:text-slate-300">Paso {i + 1} de {pasos.length}</span>}
      </div>
      <h2 ref={titulo} tabIndex={-1} className="text-2xl sm:text-3xl font-extrabold leading-tight outline-none">{TITULOS[paso]}</h2>

      {paso === "para" && <>
        {[["", "Para mí"], ...hijos.map((h) => [h.id, h.nombre])].map(([k, l]) => (
          <Opcion key={k || "yo"} on={f.para === k} onClick={() => poner({ para: k, pesoIndicado: k ? (k === f.para && f.pesoIndicado) || ultimoPeso(hijos.find((h) => h.id === k))?.kg || "" : "" })}>{l}</Opcion>
        ))}
      </>}

      {paso === "nombre" && <>
        <input value={f.nombre} onChange={(e) => poner({ nombre: e.target.value })} aria-label="Nombre del remedio" autoComplete="off" enterKeyHint="next" className={inp} />
        <p>Copialo de la caja. Por ejemplo: <b>Enalapril 10 mg</b>.</p>
        {!hijos.length && <p className="text-base">¿Es para un hijo? <a href="/panel/paciente/hijos/" className="font-bold underline">Primero agregalo acá</a>.</p>}
      </>}

      {paso === "dosis" && !hijo && <>
        {DOSIS.map(([d, u]) => <Opcion key={d} on={!otraDosis && f.dosis === d} onClick={() => { setOtraDosis(false); poner({ dosis: d, porToma: u }); }}>{d}</Opcion>)}
        <Opcion on={otraDosis} onClick={() => { if (!otraDosis) poner({ dosis: "", porToma: 1 }); setOtraDosis(true); }}>Otra cantidad</Opcion>
        {otraDosis && <label className="grid gap-1">Escribila como te la indicaron<input value={f.dosis} onChange={(e) => poner({ dosis: e.target.value })} placeholder="Ej: 10 gotas" className={inp} /></label>}
      </>}
      {paso === "dosis" && hijo && <>
        <p>Poné la dosis <b>tal como la indicó el pediatra</b>. En los chicos depende del peso, y esta app no la calcula ni la cambia.</p>
        <input value={f.dosis} onChange={(e) => poner({ dosis: e.target.value })} aria-label="Dosis que indicó el pediatra" placeholder="Ej: 5 ml" className={inp} />
        <label className="grid gap-1">Peso de {hijo.nombre} cuando se lo indicaron, en kg (si lo sabés)<input type="number" inputMode="decimal" min="0.5" max="150" step="0.1" value={f.pesoIndicado} onChange={(e) => poner({ pesoIndicado: e.target.value })} className={inp} /></label>
        {f.pesoIndicado && <label className="grid gap-1">Fecha de la indicación<input type="date" value={f.fechaIndicado || fechaKey()} onChange={(e) => poner({ fechaIndicado: e.target.value })} className={inp} /></label>}
        <p className="text-base">{hijo.nacimiento && `${hijo.nombre} tiene ${edadTexto(hijo.nacimiento)}. `}Si después cargás un peso que cambió más de un 10 %, te avisamos que le preguntes al pediatra si la dosis sigue igual.</p>
      </>}

      {paso === "hora" && <>
        <p>Podés tocar más de una.</p>
        {MOMENTOS.map((m) => {
          const on = f.horarios.some((h) => enMomento(h, m));
          return <Opcion key={m[0]} on={on} onClick={() => poner({ horarios: on ? f.horarios.filter((h) => !enMomento(h, m)) : [...f.horarios, m[1]].sort() })}>{m[0]}</Opcion>;
        })}
        {f.horarios.length > 0 && <div className="grid gap-2">
          <p className="font-bold">La hora exacta (tocala si querés cambiarla):</p>
          {f.horarios.map((h, j) => (
            <div key={j} className="flex flex-wrap items-center gap-2">
              <input type="time" value={h} onChange={(e) => poner({ horarios: f.horarios.map((x, k) => (k === j ? e.target.value : x)) })} aria-label={`Hora ${j + 1}`} className={inp + " flex-[1_1_10rem] min-w-0 !w-auto font-bold"} />
              <button type="button" className={secundario + " min-h-[60px]"} aria-label={`Quitar la hora ${h || j + 1}`} onClick={() => poner({ horarios: f.horarios.filter((_, k) => k !== j) })}>Quitar</button>
            </div>
          ))}
        </div>}
        <button type="button" className={secundario} onClick={() => poner({ horarios: [...f.horarios, ""] })}>+ Agregar otra hora</button>
        <details>
          <summary className="cursor-pointer min-h-[48px] flex items-center font-bold underline">Me dijeron «cada tantas horas»</summary>
          <div className="grid grid-cols-3 gap-2 mt-2">{[6, 8, 12].map((x) => <button type="button" key={x} className={secundario + " px-2"} onClick={() => poner({ horarios: cadaTantas(x) })}>Cada {x} horas</button>)}</div>
          <p className="text-base mt-2">Ponemos los horarios desde las 08:00. Después los podés cambiar.</p>
        </details>
      </>}

      {paso === "dias" && <>
        <Opcion on={!algunosDias} onClick={() => { setAlgunosDias(false); poner({ dias: [0, 1, 2, 3, 4, 5, 6] }); }}>Todos los días</Opcion>
        <Opcion on={algunosDias} onClick={() => { if (!algunosDias) poner({ dias: [] }); setAlgunosDias(true); }}>Solo algunos días</Opcion>
        {algunosDias && <div className="grid grid-cols-2 gap-2">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => <button type="button" key={d} aria-pressed={f.dias.includes(d)} onClick={() => poner({ dias: f.dias.includes(d) ? f.dias.filter((x) => x !== d) : [...f.dias, d].sort() })} className={`min-h-[56px] px-2 rounded-2xl text-lg font-bold border-2 ${f.dias.includes(d) ? "bg-menta-700 border-menta-700 text-white" : "border-slate-300 dark:border-slate-700"}`}>{f.dias.includes(d) && "✓ "}{DIAS_LARGOS[d]}</button>)}
        </div>}
        <h3 className="text-xl font-extrabold mt-2">¿Hasta cuándo?</h3>
        <Opcion on={!conFecha} onClick={() => { setConFecha(false); poner({ hasta: "" }); }}>Siempre</Opcion>
        <Opcion on={conFecha} onClick={() => { setConFecha(true); setError(""); }}>Hasta un día</Opcion>
        {conFecha && <>
          <div className="grid grid-cols-3 gap-2">{[5, 7, 10].map((x) => <button type="button" key={x} aria-pressed={f.hasta === enDias(x)} className={`min-h-[56px] px-2 rounded-2xl text-lg font-bold border-2 ${f.hasta === enDias(x) ? "bg-menta-700 border-menta-700 text-white" : "border-slate-300 dark:border-slate-700"}`} onClick={() => poner({ hasta: enDias(x) })}>{x} días</button>)}</div>
          <label className="grid gap-1">Último día (los días se cuentan desde hoy)<input type="date" value={f.hasta} onChange={(e) => poner({ hasta: e.target.value })} className={inp} /></label>
        </>}
      </>}

      {paso === "revisar" && <>
        <dl className="border-y border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700">
          {resumen.map(([k, l, v]) => (
            <div key={k} className="py-3 flex items-center gap-3">
              <div className="flex-1 min-w-0"><dt className="text-base text-slate-600 dark:text-slate-300">{l}</dt><dd className="text-xl font-extrabold break-words">{v}</dd></div>
              <button type="button" onClick={() => ir(k, true)} className={secundario + " px-4"} aria-label={`Cambiar: ${l}`}>Cambiar</button>
            </div>
          ))}
        </dl>
        <details open={!!(inicio.f.notas || inicio.f.unidades)}>
          <summary className="cursor-pointer min-h-[48px] flex items-center font-bold underline">Agregar una nota o avisarme si se termina la caja</summary>
          <div className="grid gap-3 mt-2">
            <label className="grid gap-1">Nota<input value={f.notas} onChange={(e) => poner({ notas: e.target.value })} placeholder="Ej: con comida" className={inp} /></label>
            <Opcion on={conStock} onClick={() => { if (conStock) poner({ unidades: "" }); setConStock(!conStock); }}>Avisarme cuando se esté por terminar la caja</Opcion>
            {conStock && <>
              <label className="grid gap-1">¿Cuántas unidades trae la caja?<input type="number" inputMode="numeric" min="0" value={f.unidades} onChange={(e) => poner({ unidades: e.target.value })} className={inp} /></label>
              <label className="grid gap-1">¿Cuántas usás cada vez?<input type="number" inputMode="decimal" min="0.25" step="0.25" value={f.porToma} onChange={(e) => poner({ porToma: e.target.value })} className={inp} /></label>
              <label className="grid gap-1">¿Qué día la compraste?<input type="date" value={f.compra} onChange={(e) => poner({ compra: e.target.value })} className={inp} /></label>
            </>}
          </div>
        </details>
      </>}

      {error && <p role="alert" className="font-bold text-red-700 dark:text-red-300">{error}</p>}
      <button className={principal}>{paso === "revisar" ? "✓ Guardar" : cambio ? "Listo" : paso === "dosis" && !f.dosis.trim() ? "Seguir sin anotarla" : "Seguir"}</button>
      <button type="button" onClick={salir} className="min-h-[48px] text-lg font-bold underline">Salir sin guardar</button>
    </form>
  );
}

// Abre la carga: deja la entrada en el historial para que «atrás» cierre en vez de irse de la página
export function abrirCarga(f, paso) {
  const id = Date.now();
  window.history.pushState({ saId: id, saN: 1, saPaso: paso }, "");
  return { id, paso, f };
}
