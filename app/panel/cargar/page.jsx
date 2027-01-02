"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, HeartPulse, Package, Plus } from "lucide-react";
import AdminAvisoIngreso from "../../../components/AdminAvisoIngreso";
import CargaRapida from "../../../components/CargaRapida";
import { ElegirFicha } from "../../../components/ElegirFicha";
import SiteHeader from "../../../components/SiteHeader";
import { api, hasAdminToken, logueado } from "../../../lib/api";

const card = "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-3";
const btn = "min-h-12 px-5 rounded-xl text-base font-bold inline-flex items-center justify-center gap-2";
const lleno = `${btn} bg-noche text-white dark:bg-menta dark:text-noche`;
const borde = `${btn} border border-slate-300 dark:border-slate-700`;
const TIPOS = [["producto", "Producto", "Anteojos, bastones, tensiómetros...", Package], ["servicio", "Servicio", "Consultas, estudios, vacunación...", HeartPulse]];

// Sumar un producto o un servicio, un paso por pantalla: qué es → de quién es → sus datos → listo.
// La usan el superadmin (cualquier ficha) y cada negocio (las suyas). Con ?id= la ficha ya viene elegida.
export default function Page() {
  const [admin, setAdmin] = useState(null); // null: todavía no se sabe
  const [tipo, setTipo] = useState("");
  const [ficha, setFicha] = useState(null);
  const [fija, setFija] = useState(false); // vino en el link o es la única: no se pregunta
  const [mias, setMias] = useState([]);
  const [cupo, setCupo] = useState(Infinity);
  const [listos, setListos] = useState(null);
  const [quedan, setQuedan] = useState(false); // algo no se pudo publicar: el formulario sigue abierto
  const [err, setErr] = useState("");
  const [cargando, setCargando] = useState(true);

  // Cuántos más entran en el plan. El superadmin no tiene tope.
  const abrir = async (id, a) => {
    const r = await api(`mi/ficha&id=${id}`, { admin: a });
    setFicha({ id: Number(id), nombre: r.ficha.name });
    setCupo(a ? Infinity : Math.max(0, r.limites.productos - r.productos.length));
  };
  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get("id")) || 0, a = hasAdminToken();
    setAdmin(a);
    (async () => {
      if (a) { if (id) { await abrir(id, true); setFija(true); } return; }
      if (!logueado()) { setErr("login"); return; }
      const { fichas } = await api("mi/fichas");
      setMias(fichas);
      const una = fichas.find((f) => Number(f.id) === id) || (fichas.length === 1 ? fichas[0] : null);
      if (una) { await abrir(una.id, false); setFija(true); } else if (!fichas.length) setErr("sin-ficha");
    })().catch((x) => setErr(x.message)).finally(() => setCargando(false));
  }, []);

  const elegirMia = async (id) => { setCargando(true); try { await abrir(id, false); } catch (x) { setErr(x.message); } setCargando(false); };
  const listo = (ok, fallas) => { setListos(ok); setQuedan(fallas > 0); if (cupo !== Infinity) setCupo((c) => Math.max(0, c - ok.length)); };
  const otro = (t) => { setListos(null); setTipo(t); window.scrollTo(0, 0); };
  const panel = admin ? "/panel/superadmin/productos/" : ficha ? `/panel/mi-ficha/?id=${ficha.id}#productos` : "/panel/mi-ficha/";
  const terminado = listos && !quedan;
  const paso = terminado ? "listo" : !tipo ? "tipo" : !ficha ? "quien" : "datos";
  const hayEscrito = () => paso === "datos" && !!document.querySelector("[data-escrito=si]");
  const volver = () => {
    if (hayEscrito() && !window.confirm("Todavía no lo publicaste. ¿Volver y perder lo que escribiste?")) return;
    setListos(null); setQuedan(false);
    if (paso === "datos" && !fija) setFicha(null); else setTipo("");
  };
  const lista = listos?.map((p, i) => <span key={p.id}>{i > 0 && ", "}<a href={`/mercado/producto?id=${p.id}`} target="_blank" rel="noopener noreferrer" className="underline font-bold">{p.nombre}</a></span>);

  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100 pb-28">
      <SiteHeader subtitle="Sumar" />
      <AdminAvisoIngreso />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4">
        {paso === "tipo" || paso === "listo"
          ? <a href={panel} className="self-start min-h-11 text-base font-bold text-celeste-600 dark:text-celeste flex items-center gap-1"><ArrowLeft className="w-5 h-5" /> {admin ? "Ir a la lista de productos" : "Ir a mi ficha"}</a>
          : <button type="button" onClick={volver} className="self-start min-h-11 text-base font-bold text-celeste-600 dark:text-celeste flex items-center gap-1"><ArrowLeft className="w-5 h-5" /> Volver</button>}

        {cargando ? <p className="text-base">Cargando...</p>
          : err === "login" ? <div className={card}><h1 className="text-xl font-extrabold">Ingresá para sumar un producto o servicio</h1><a href="/registro/?modo=ingresar" className={lleno}>Ingresar o crear cuenta</a><button type="button" onClick={() => window.dispatchEvent(new Event("sa:pedir-ingreso"))} className="text-sm font-bold underline self-start">Soy superadmin</button></div>
          : err === "sin-ficha" ? <div className={card}><h1 className="text-xl font-extrabold">Todavía no administrás ninguna ficha</h1><p className="text-base">Buscá tu negocio en la guía, entrá a la ficha y tocá «Pedir administrar esta ficha».</p><a href="/buscar/" className={lleno}>Buscar mi ficha</a></div>
          : err ? <div className={card}><p role="alert" className="font-bold">{err}</p>{admin && <button type="button" onClick={() => window.dispatchEvent(new Event("sa:pedir-ingreso"))} className={borde}>Volver a ingresar</button>}</div>
          : cupo === 0 && paso !== "listo" && ficha ? <div className={card}><h1 className="text-xl font-extrabold">Tu plan no permite sumar más</h1><p className="text-base">Podés borrar alguno desde tu ficha para hacer lugar, o pasar a un plan con más productos y servicios.</p><a href={panel} className={lleno}>Ver los que tengo</a></div>
          : <>
            {paso === "tipo" && <>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">¿Qué querés sumar?</h1>
              {fija && <p className="text-base -mt-2">En <b>{ficha.nombre}</b></p>}
              <div className="grid sm:grid-cols-2 gap-3">{TIPOS.map(([k, l, ej, Icono]) => (
                <button key={k} type="button" onClick={() => setTipo(k)} className="min-h-32 rounded-2xl border-2 border-slate-200 dark:border-slate-700 hover:border-celeste-600 bg-white dark:bg-slate-900 p-5 flex sm:flex-col items-center gap-4 text-left sm:text-center">
                  <Icono className="w-12 h-12 shrink-0 text-celeste-600 dark:text-celeste" aria-hidden="true" />
                  <span><b className="block text-xl font-extrabold">{l}</b><span className="text-sm text-slate-500">{ej}</span></span>
                </button>
              ))}</div>
            </>}
            {paso === "quien" && <>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{tipo === "servicio" ? "¿Quién lo ofrece?" : "¿De qué tienda es?"}</h1>
              <div className={card}>
                {admin ? <ElegirFicha servicio={tipo === "servicio"} value={null} onChange={setFicha} />
                  : mias.map((f) => <button key={f.id} type="button" onClick={() => elegirMia(f.id)} className={`${borde} !justify-start text-left`}>{f.nombre}</button>)}
              </div>
            </>}
            {paso === "datos" && <>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Sumar {tipo}</h1>
                <p className="text-base">En <b>{ficha.nombre}</b></p>
                {ficha.aviso && <p className="text-sm font-bold text-amber-800 dark:text-amber-300">{ficha.aviso}</p>}
                {(ficha.sinContacto || ficha.aviso) && <p className="text-sm">{ficha.sinContacto && "Todavía no tiene WhatsApp ni teléfono para que la consulten. "}<a href={`/panel/mi-ficha/?id=${ficha.id}`} target="_blank" rel="noopener noreferrer" className="font-bold text-celeste-600 underline">Completar sus datos</a></p>}
              </div>
              {quedan && listos.length > 0 && <p role="status" className="text-sm bg-menta-50 text-menta-700 rounded-xl p-3"><b>Ya se publicó:</b> {lista}</p>}
              <CargaRapida key={`${tipo}-${ficha.id}`} tipo={tipo} ficha={ficha} admin={admin} cupo={cupo} onListo={listo} />
            </>}
            {paso === "listo" && <div className={card}>
              <h1 className="text-2xl font-extrabold">¡Listo! Ya está publicado</h1>
              <p role="status" className="text-base">{lista} en <b>{ficha.nombre}</b>.</p>
              {cupo > 0 && <div className="flex flex-col sm:flex-row gap-2">
                <button type="button" onClick={() => otro(tipo)} className={lleno}><Plus className="w-5 h-5" /> Sumar otro {tipo}</button>
                <button type="button" onClick={() => { otro(""); if (!fija) setFicha(null); }} className={borde}>Sumar otra cosa</button>
              </div>}
            </div>}
          </>}
      </main>
    </div>
  );
}
