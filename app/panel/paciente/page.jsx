"use client";
import { useEffect, useState } from "react";
import { logueado, salir } from "../../../lib/api";
import { getRemedios, tomasDeHoy, diasRestantes } from "../../../lib/remedios";
import Deslizar from "../../../components/Deslizar";
import { Pill, Search, MapPin, Bell, Baby, User } from "lucide-react";
import { NAV_PACIENTE } from "../../../lib/navPaciente";

import PanelLayout, { Card, Row, Tag, Btn } from "../../../components/PanelLayout";

const ESTUDIOS = [
  { fecha: "02/12/2026", tipo: "Análisis de sangre", valor: "Glucemia 92 mg/dL · Colesterol 185 mg/dL", quien: "Dra. Valentina Morales", donde: "Laboratorio Andes", link: true },
  { fecha: "15/10/2026", tipo: "Radiografía de rodilla", valor: "Sin lesiones óseas", quien: "Dr. Pablo Ortiz", donde: "Clínica Chacras Salud", link: true },
  { fecha: "03/08/2026", tipo: "Electrocardiograma", valor: "Normal", quien: "Dr. Martín Echegaray", donde: "Consultorio Av. España", link: false }
];

const CONTROLES = [
  ["Odontólogo", "03/2026", "Vence en marzo", false],
  ["Análisis de sangre", "12/2026", "Diciembre 2027", false],
  ["Oculista", "05/2024", "Atrasado", true],
  ["Cardiólogo", "08/2026", "Agosto 2027", false]
];

export default function PanelPaciente() {
  const [meds, setMeds] = useState([]);
  useEffect(() => { const c = () => setMeds(getRemedios()); c(); window.addEventListener("perfil:cambio", c); return () => window.removeEventListener("perfil:cambio", c); }, []);
  const [conSesion, setConSesion] = useState(null); // null: todavía no se sabe
  useEffect(() => setConSesion(logueado()), []);
  const proximas = tomasDeHoy(meds).filter((t) => !t.tomada);
  return (
    <PanelLayout role="Paciente" who="Tu perfil"
      nav={NAV_PACIENTE}
      title="Tu cuenta"
      action={conSesion && <button onClick={salir} className="lg:hidden min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-base font-bold">Cerrar sesión</button>}>
      {conSesion === false && (
        <div className="flex gap-2">
          <a href="/registro/?modo=ingresar" className="flex-1 min-h-[52px] rounded-2xl bg-menta text-noche text-lg font-extrabold flex items-center justify-center">Ingresar</a>
          <a href="/registro/" className="flex-1 min-h-[52px] rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-lg font-bold flex items-center justify-center">Crear cuenta</a>
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[["Mis remedios", "/panel/paciente/remedios", Pill], ["Mis hijos: vacunas, peso y talla", "/panel/paciente/hijos", Baby], ["Buscar un médico", "/buscar", Search], ["Farmacias cerca", "/mapa/?capa=farmacia", MapPin], ["Mis alertas", "/panel/alertas", Bell], ["Mi perfil y hábitos", "/panel/paciente/perfil", User]].map(([l, h, I]) => (
          <a key={h} href={h} className="min-h-[96px] rounded-2xl bg-noche text-white dark:bg-menta dark:text-noche p-4 flex flex-col justify-between gap-2 text-lg font-extrabold leading-tight">
            <I className="w-7 h-7" />{l}
          </a>
        ))}
      </div>
      <p className="text-base font-bold text-slate-500 mt-2">Así se va a ver tu cuenta más adelante (ejemplo):</p>
      <div className="grid md:grid-cols-3 gap-5">
        <Card title="Próximo turno">
          <p className="font-bold">Dra. Lucía Benítez · Pediatría</p>
          <p className="text-sm text-slate-500">Mañana 10:15 · Sáenz Peña 410, Luján · OSEP</p>
        </Card>
        <Card title="Mi cobertura">
          <Row a="Obra social" b="OSEP" />
          <Row a="N° de afiliado" b="[NÚMERO]" />
          <Row a="Plan" b="[PLAN]" />
        </Card>
        <Card title="Ficha de emergencia" className="border-red-200">
          <Row a="Contacto" b="María P. · [TELÉFONO]" />
          <Row a="Grupo sanguíneo" b="0+" />
          <Row a="Alergias" b={<Tag tone="red">Penicilina</Tag>} />
          <p className="text-xs text-slate-500">Se abre desde la pantalla de inicio del celular sin mostrar tu historia clínica. Vos elegís qué datos aparecen.</p>
        </Card>
      </div>
      <Card title="Mis estudios">
        <Deslizar>
          <table className="w-full text-sm min-w-[720px]">
            <thead><tr className="text-left text-slate-500">{["Fecha", "Estudio", "Valor o resultado", "Lo pidió", "Dónde", "Resultado"].map((h) => <th key={h} className="py-2 pr-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {ESTUDIOS.map((e) => (
                <tr key={e.fecha} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-3 pr-3 whitespace-nowrap">{e.fecha}</td>
                  <td className="py-3 pr-3 font-bold">{e.tipo}</td>
                  <td className="py-3 pr-3">{e.valor}</td>
                  <td className="py-3 pr-3">{e.quien}</td>
                  <td className="py-3 pr-3">{e.donde}</td>
                  <td className="py-3"><span className="text-slate-500">{e.link ? "Con link" : "Sin link"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Deslizar>
        <p className="text-xs text-slate-500">Guardás el link que te da el laboratorio en vez del archivo, así no ocupa espacio. El especialista y el centro quedan vinculados a sus fichas. Fase 2: si ellos usan la app, el estudio les llega solo.</p>
      </Card>
      <div className="grid md:grid-cols-2 gap-5">
        <Card title="Mis controles">
          {CONTROLES.map(([t, u, n, late]) => (
            <div key={t} className="flex items-center gap-3 text-sm py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <b className="flex-1">{t}</b><span className="text-slate-500">Última: {u}</span><Tag tone={late ? "red" : "celeste"}>{n}</Tag>
            </div>
          ))}
          <p className="text-xs text-slate-500">Te avisamos con una notificación cuando te toque volver.</p>
        </Card>
        <Card title="Mis remedios">
          {!meds.length && <p className="text-sm text-slate-500">Cargá los remedios que tomás y te avisamos a cada hora.</p>}
          {proximas.slice(0, 4).map(({ m, h }) => (
            <div key={m.id + h} className="flex items-center gap-3 text-sm py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <b className="w-14">{h}</b><span className="flex-1">{m.nombre}{m.dosis && <span className="text-slate-500"> · {m.dosis}</span>}</span>
              {(() => { const r = diasRestantes(m); return r !== null && r <= 5 ? <Tag tone="amber">{r <= 0 ? "Reponer" : `Quedan ${r} días`}</Tag> : null; })()}
            </div>
          ))}
          {meds.length > 0 && !proximas.length && <p className="text-sm"><Tag tone="menta">✓</Tag> No te quedan tomas pendientes hoy.</p>}
          <a href="/panel/paciente/remedios" className="h-10 px-4 rounded-xl text-sm font-bold bg-noche text-white dark:bg-menta dark:text-noche inline-flex items-center w-fit">{meds.length ? "Ver y editar mis remedios" : "Cargar mis remedios"}</a>
        </Card>
      </div>
      <div className="grid gap-5">
        <Card title="Market: cerca tuyo">
          <Row a="Silla de ruedas plegable · usada" b="$180.000" />
          <Row a="Tensiómetro digital · Ortopedia Cuyo" b="$48.500" />
          <Btn ghost href="/mercado/">Ver todo el Market</Btn>
        </Card>
      </div>
    </PanelLayout>
  );
}
