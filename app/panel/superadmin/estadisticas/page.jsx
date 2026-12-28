"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import PanelLayout, { Card } from "../../../../components/PanelLayout";
import AdminIngreso from "../../../../components/AdminIngreso";
import GraficoLinea from "../../../../components/GraficoLinea";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken } from "../../../../lib/api";
import { ACCIONES, DIAS_SEMANA, DISPOSITIVOS, PERIODOS, duracion, etiquetaSerie, fechaLarga, hoyAR, nombreOrigen, nombrePais, nombreRuta, num, pct, restarDias } from "../../../../lib/estadisticas";

const pastilla = (on) => `h-10 px-4 rounded-full text-sm font-bold ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"}`;
const chica = (on) => `h-9 px-3 rounded-full text-sm font-bold ${on ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`;
const campo = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm";
const MEDIDAS = [["visitas", "Visitas"], ["personas", "Personas"], ["paginas", "Páginas vistas"], ["tiempo", "Tiempo de estadía"]];
const GRUPOS = [["todas", "Todas"], ["secciones", "Secciones"], ["fichas", "Fichas"], ["productos", "Productos"], ["guias", "Guías"]];

// Superadmin: cuánta gente entra al sitio, qué mira, cuánto se queda y desde dónde entra (api/estadisticas.php)
export default function Estadisticas() {
  const [admin, setAdmin] = useState(null);
  const [periodo, setPeriodo] = useState("30");
  const [rango, setRango] = useState(null); // { desde, hasta } elegidos a mano
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [vez, setVez] = useState(0);
  const [medida, setMedida] = useState("visitas");
  const [grupo, setGrupo] = useState("todas");
  const [lugar, setLugar] = useState("ciudades");

  useEffect(() => setAdmin(hasAdminToken()), []);
  useEffect(() => {
    if (!admin) return;
    const hoy = hoyAR(), r = periodo === "otro" ? rango : { desde: restarDias(hoy, PERIODOS.find(([k]) => k === periodo)[2]), hasta: hoy };
    if (!r?.desde || !r?.hasta) return;
    let vigente = true; setCargando(true); setError("");
    api(`admin/estadisticas&desde=${r.desde}&hasta=${r.hasta}`, { admin: true })
      .then((x) => vigente && setD(x)).catch((x) => vigente && setError(x.message)).finally(() => vigente && setCargando(false));
    return () => { vigente = false; };
  }, [admin, periodo, rango, vez]);

  const puntos = useMemo(() => (d?.serie || []).map((s) => ({ ...etiquetaSerie(s.k, d.por), y: s[medida] })), [d, medida]);

  if (admin === null) return null;
  if (!admin) return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Estadísticas">
      <div className="max-w-md"><AdminIngreso onOk={() => setAdmin(true)} texto="Ingresá con la contraseña de superadmin para ver las estadísticas." /></div>
    </PanelLayout>
  );

  const t = d?.total, a = d?.antes;
  const porVisita = (x, k) => (x.visitas ? x[k] / x.visitas : 0);
  const datos = t && [
    ["Visitas", num(t.visitas), t.visitas, a.visitas],
    ["Personas", num(t.personas), t.personas, a.personas, `${num(t.nuevas)} por primera vez`],
    ["Páginas vistas", num(t.paginas), t.paginas, a.paginas, `${porVisita(t, "paginas").toLocaleString("es-AR", { maximumFractionDigits: 1 })} por visita`],
    ["Tiempo de estadía", duracion(porVisita(t, "segundos")), porVisita(t, "segundos"), porVisita(a, "segundos"), "promedio por visita"]
  ];
  const fmt = medida === "tiempo" ? duracion : num;
  const lugares = d && (lugar === "ciudades" ? d.ciudades.map((x) => [x.ciudad === x.provincia || x.provincia === "CABA" ? x.ciudad : `${x.ciudad}, ${x.provincia}`, x.n])
    : lugar === "provincias" ? d.provincias.map((x) => [x.provincia || "Argentina, sin provincia", x.n]) : d.paises.map((x) => [nombrePais(x.pais), x.n]));

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Estadísticas"
      action={d && <span className="text-sm font-bold flex items-center gap-2"><span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-menta" />{d.ahora === 1 ? "1 persona" : `${num(d.ahora)} personas`} en el sitio ahora</span>}>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Período">
        {PERIODOS.map(([k, l]) => <button key={k} type="button" aria-pressed={periodo === k} onClick={() => { setPeriodo(k); setVez(vez + 1); }} className={pastilla(periodo === k)}>{l}</button>)}
        <button type="button" aria-pressed={periodo === "otro"} onClick={() => { setRango(rango || (d && { desde: d.desde, hasta: d.hasta })); setPeriodo("otro"); }} className={pastilla(periodo === "otro")}>Elegir fechas</button>
        {periodo === "otro" && (
          <span className="flex flex-wrap items-center gap-2 text-sm">
            <label className="flex items-center gap-1.5">Del <input type="date" max={rango?.hasta || hoyAR()} value={rango?.desde || ""} onChange={(e) => setRango({ ...rango, desde: e.target.value })} className={campo} /></label>
            <label className="flex items-center gap-1.5">al <input type="date" min={rango?.desde} max={hoyAR()} value={rango?.hasta || ""} onChange={(e) => setRango({ ...rango, hasta: e.target.value })} className={campo} /></label>
          </span>
        )}
      </div>
      {error && <p role="alert" className="text-sm font-bold text-red-700 dark:text-red-400">{error}</p>}
      {!d && !error && <Card><p className="text-sm">Cargando...</p></Card>}

      {d && !d.primera && <Card title="Todavía no hay visitas anotadas"><p className="text-sm">Se empieza a contar desde que se publicó esta sección. Las tuyas, con el superadmin abierto, no se cuentan.</p></Card>}
      {d && d.primera && (
        <div className={`flex flex-col gap-5 transition-opacity ${cargando ? "opacity-50" : ""}`} aria-busy={cargando}>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {datos.map(([l, v, n, antes, nota]) => (
              <div key={l} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-1">
                <span className="text-sm text-slate-500 dark:text-slate-400">{l}</span>
                <span className="text-2xl sm:text-3xl font-extrabold">{v}</span>
                {nota && <span className="text-xs text-slate-500 dark:text-slate-400">{nota}</span>}
                <Cambio n={n} antes={antes} completo={d.primera <= restarDias(d.desde, Math.round((new Date(d.hasta) - new Date(d.desde)) / 864e5) + 1)} />
              </div>
            ))}
          </div>

          <Card title={d.desde === d.hasta ? `El ${fechaLarga(d.desde)}, hora por hora` : `Del ${fechaLarga(d.desde)} al ${fechaLarga(d.hasta)}`}>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Qué mostrar en el gráfico">
              {MEDIDAS.map(([k, l]) => <button key={k} type="button" aria-pressed={medida === k} onClick={() => setMedida(k)} className={chica(medida === k)}>{l}</button>)}
            </div>
            {puntos.length > 0 && <GraficoLinea puntos={puntos} nombre={MEDIDAS.find(([k]) => k === medida)[1]} fmt={fmt} tiempo={medida === "tiempo"} />}
            {d.primera > d.desde && <p className="text-xs text-slate-500 dark:text-slate-400">Se cuenta desde el {fechaLarga(d.primera)}: antes no hay datos.</p>}
            <details>
              <summary className="cursor-pointer text-sm font-bold min-h-[40px] flex items-center">Ver los números en una tabla</summary>
              <div className="overflow-x-auto max-h-96"><table className="w-full text-sm tabular-nums">
                <thead><tr className="text-left text-slate-500 dark:text-slate-400"><th className="py-2 pr-3 font-semibold">{{ hora: "Hora", dia: "Día", mes: "Mes" }[d.por]}</th>{MEDIDAS.map(([k, l]) => <th key={k} className="py-2 px-2 text-right font-semibold">{l}</th>)}</tr></thead>
                <tbody>{d.serie.map((s) => <tr key={s.k} className="border-t border-slate-100 dark:border-slate-800"><td className="py-2 pr-3 whitespace-nowrap">{etiquetaSerie(s.k, d.por).largo}</td><td className="px-2 text-right">{num(s.visitas)}</td><td className="px-2 text-right">{num(s.personas)}</td><td className="px-2 text-right">{num(s.paginas)}</td><td className="px-2 text-right whitespace-nowrap">{duracion(s.tiempo)}</td></tr>)}</tbody>
              </table></div>
            </details>
          </Card>

          <Card title="Páginas más vistas">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Qué páginas mostrar">
              {GRUPOS.map(([k, l]) => <button key={k} type="button" aria-pressed={grupo === k} onClick={() => setGrupo(k)} className={chica(grupo === k)}>{l}</button>)}
            </div>
            <Paginas key={grupo} filas={d.paginas[grupo] || []} nombres={d.nombres} />
            <p className="text-xs text-slate-500 dark:text-slate-400">Tiempo: promedio que la página estuvo a la vista. Contactos: veces que tocaron WhatsApp, llamar, cómo llegar, mail u otro sitio.</p>
          </Card>

          <div className="grid lg:grid-cols-2 gap-5 items-start">
            <Card title="Desde dónde entran">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Ver por">
                {[["ciudades", "Ciudad"], ["provincias", "Provincia"], ["paises", "País"]].map(([k, l]) => <button key={k} type="button" aria-pressed={lugar === k} onClick={() => setLugar(k)} className={chica(lugar === k)}>{l}</button>)}
              </div>
              <Barras key={lugar} filas={lugares} total={t.visitas} />
              <p className="text-xs text-slate-500 dark:text-slate-400">Es aproximado: sale de la conexión a internet. Con datos del celular muchas veces figura otra ciudad, sobre todo Buenos Aires. <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer" className="underline">IP Geolocation by DB-IP</a></p>
            </Card>
            <Card title="Cómo llegaron">
              <Barras filas={d.origenes.map((x) => [nombreOrigen(x.origen), x.n])} total={t.visitas} />
              <p className="text-xs text-slate-500 dark:text-slate-400">Directo: escribieron la dirección, la tenían guardada o tocaron un link que no dice de dónde viene, como los de WhatsApp.</p>
              {d.campanias.length > 0 && <><h3 className="font-bold text-sm">Campañas</h3><Barras filas={d.campanias.map((x) => [x.campania, x.n])} total={t.visitas} /></>}
            </Card>
            <Card title="Con qué entran">
              <Barras filas={d.dispositivos.map((x) => [DISPOSITIVOS[x.dispositivo] || x.dispositivo, x.n])} total={t.visitas} />
              {d.app > 0 && <p className="text-sm">{num(d.app)} {d.app === 1 ? "visita fue" : "visitas fueron"} desde la app instalada ({pct(d.app, t.visitas)}).</p>}
              <h3 className="font-bold text-sm">Sistema</h3><Barras filas={d.sistemas.map((x) => [x.sistema, x.n])} total={t.visitas} />
              <h3 className="font-bold text-sm">Navegador</h3><Barras filas={d.navegadores.map((x) => [x.navegador, x.n])} total={t.visitas} />
            </Card>
            <div className="flex flex-col gap-5">
              <Card title="Contactos que generó el sitio">
                <Barras filas={d.acciones.map((x) => [ACCIONES[x.accion] || x.accion, x.n])} vacio="Nadie tocó un botón de contacto en estas fechas." />
              </Card>
              <Card title="Qué buscan">
                <Barras filas={d.busquedas.map((x) => [String(x.termino), x.n])} vacio="Nadie buscó nada en estas fechas." />
              </Card>
            </div>
            <Card title="Por qué página entran">
              <Barras filas={d.entradas.map((x) => [nombreRuta(x.entrada, d.nombres), x.n, x.entrada])} total={t.visitas} />
              <p className="text-sm">{pct(t.una, t.visitas)} de las visitas miró una sola página.</p>
            </Card>
            <Card title="Días y horarios"><Horarios filas={d.horarios} /></Card>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">No se cuentan robots ni las visitas hechas con el superadmin abierto. No se guarda quién es cada persona ni su dirección de internet. Los datos se borran a los 24 meses.</p>
        </div>
      )}
    </PanelLayout>
  );
}

// Comparación con el período anterior de igual largo. Si no se midió entero, no se compara.
function Cambio({ n, antes, completo }) {
  if (!completo || !antes) return null;
  const c = Math.round(((n - antes) / antes) * 100);
  return <span className="text-xs font-bold">{c === 0 ? "Igual que" : <><span aria-hidden="true">{c > 0 ? "▲" : "▼"} </span>{num(Math.abs(c))}% {c > 0 ? "más" : "menos"} que</>} el período anterior</span>;
}

// filas: [[nombre, cantidad, link]]. Con total muestra también el porcentaje.
function Barras({ filas, total, vacio = "No hay datos en estas fechas." }) {
  const [todas, setTodas] = useState(false);
  if (!filas.length) return <p className="text-sm text-slate-500 dark:text-slate-400">{vacio}</p>;
  const max = Math.max(...filas.map((f) => f[1]));
  return (
    <>
      <ul className="flex flex-col gap-2.5">
        {(todas ? filas : filas.slice(0, 8)).map(([l, n, href], i) => (
          <li key={i} className="text-sm">
            <div className="flex justify-between gap-3">
              {href ? <a href={href} target="_blank" rel="noreferrer" className="min-w-0 break-words underline underline-offset-2 decoration-slate-300">{l}</a> : <span className="min-w-0 break-words">{l}</span>}
              <span className="whitespace-nowrap tabular-nums"><b>{num(n)}</b>{total ? <span className="inline-block w-12 text-right text-slate-500 dark:text-slate-400">{pct(n, total)}</span> : null}</span>
            </div>
            <div className="mt-1 h-2"><div className="h-2 min-w-[3px] rounded-r bg-celeste-600 dark:bg-celeste" style={{ width: `${(n / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
      {filas.length > 8 && <button type="button" onClick={() => setTodas(!todas)} className="self-start min-h-[40px] text-sm font-bold underline underline-offset-2">{todas ? "Ver menos" : `Ver ${filas.length - 8} más`}</button>}
    </>
  );
}

function Paginas({ filas, nombres }) {
  const [todas, setTodas] = useState(false);
  if (!filas.length) return <p className="text-sm text-slate-500 dark:text-slate-400">No hay visitas a estas páginas en estas fechas.</p>;
  return (
    <>
      <table className="w-full text-sm">
        <thead><tr className="text-left text-slate-500 dark:text-slate-400"><th className="py-2 font-semibold">Página</th><th className="py-2 px-2 text-right font-semibold">Vistas</th><th className="py-2 px-2 text-right font-semibold">Tiempo</th><th className="py-2 pl-2 text-right font-semibold">Contactos</th></tr></thead>
        <tbody>
          {(todas ? filas : filas.slice(0, 10)).map((p) => (
            <tr key={p.ruta} className="border-t border-slate-100 dark:border-slate-800">
              <td className="py-2.5 pr-2"><a href={p.ruta} target="_blank" rel="noreferrer" className="font-semibold break-words underline underline-offset-2 decoration-slate-300">{nombreRuta(p.ruta, nombres)}</a></td>
              <td className="px-2 text-right tabular-nums font-bold">{num(p.vistas)}</td>
              <td className="px-2 text-right tabular-nums">{p.tiempo ? duracion(p.tiempo) : "–"}</td>
              <td className="pl-2 text-right tabular-nums">{p.contactos ? num(p.contactos) : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {filas.length > 10 && <button type="button" onClick={() => setTodas(!todas)} className="self-start min-h-[40px] text-sm font-bold underline underline-offset-2">{todas ? "Ver menos" : `Ver ${filas.length - 10} más`}</button>}
    </>
  );
}

// Una fila por día y una columna por hora: más oscuro, más visitas
function Horarios({ filas }) {
  const [sel, setSel] = useState(null);
  if (!filas.length) return <p className="text-sm text-slate-500 dark:text-slate-400">No hay datos en estas fechas.</p>;
  const n = {}; filas.forEach((f) => { n[`${f.dia}-${f.hora}`] = f.n; });
  const pico = filas.reduce((x, f) => (f.n > x.n ? f : x)), v = sel || pico, cuantas = n[`${v.dia}-${v.hora}`] || 0;
  return (
    <>
      <p className="text-sm" role="status">{sel ? "" : "El momento con más visitas: "}<b>{DIAS_SEMANA[v.dia].toLowerCase()} de {v.hora} a {v.hora + 1} h</b> ({cuantas === 1 ? "1 visita" : `${num(cuantas)} visitas`})</p>
      <div className="grid gap-[2px] items-center" style={{ gridTemplateColumns: "2.4rem repeat(24, minmax(0, 1fr))" }} onPointerLeave={() => setSel(null)}>
        {DIAS_SEMANA.map((l, dia) => (
          <Fragment key={l}>
            <span className="text-xs text-slate-500 dark:text-slate-400">{l.slice(0, 3)}</span>
            {Array.from({ length: 24 }, (_, hora) => {
              const c = n[`${dia}-${hora}`] || 0;
              return (
                <span key={hora} onPointerEnter={() => setSel({ dia, hora })} onPointerDown={() => setSel({ dia, hora })} title={`${l} ${hora} h: ${num(c)}`}
                  className="relative h-6 rounded-[3px] bg-slate-100 dark:bg-slate-800 overflow-hidden hover:ring-2 hover:ring-noche dark:hover:ring-white">
                  {c > 0 && <span className="absolute inset-0 bg-celeste-600 dark:bg-celeste" style={{ opacity: 0.2 + 0.8 * (c / pico.n) }} />}
                </span>
              );
            })}
          </Fragment>
        ))}
        <span />
        {[0, 6, 12, 18].map((h) => <span key={h} className="text-xs text-slate-500 dark:text-slate-400" style={{ gridColumn: "span 6" }}>{h} h</span>)}
      </div>
    </>
  );
}
