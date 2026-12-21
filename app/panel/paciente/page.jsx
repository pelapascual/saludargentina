"use client";
import { useEffect, useState } from "react";
import { getRemedios, tomasDeHoy, diasRestantes } from "../../../lib/remedios";
import Deslizar from "../../../components/Deslizar";
import { Pill, Search, MapPin, Bell, Baby } from "lucide-react";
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
  const proximas = tomasDeHoy(meds).filter((t) => !t.tomada);
  return (
    <PanelLayout role="Paciente" who="Tu perfil"
      nav={NAV_PACIENTE}
      title="Tu cuenta">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[["Mis remedios", "/panel/paciente/remedios", Pill], ["Mis hijos: vacunas, peso y talla", "/panel/paciente/hijos", Baby], ["Buscar un médico", "/buscar", Search], ["Farmacias cerca", "/mapa/?capa=farmacia", MapPin], ["Mis alertas", "/panel/alertas", Bell]].map(([l, h, I]) => (
          <a key={h} href={h} className="min-h-[96px] rounded-2xl bg-noche text-white dark:bg-menta dark:text-noche p-4 flex flex-col justify-between text-lg font-extrabold leading-tight">
            <I className="w-7 h-7" />{l}
          </a>
        ))}
      </div>
      <p className="text-base font-bold text-slate-500 mt-2">Así se va a ver tu cuenta más adelante (ejemplo):</p>
      <div className="grid md:grid-cols-3 gap-5">
        <Card title="Próximo turno">
          <p className="font-bold">Dra. Lucía Benítez · Pediatría</p>
          <p className="text-sm text-slate-500">Mañana 10:15 · Sáenz Peña 410, Luján · OSEP</p>
          <div className="flex gap-2"><Btn>Cómo llegar</Btn><Btn ghost>Reprogramar</Btn></div>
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
                  <td className="py-3 pr-3 text-celeste-600 font-semibold">{e.quien}</td>
                  <td className="py-3 pr-3 text-celeste-600 font-semibold">{e.donde}</td>
                  <td className="py-3">{e.link ? <a href="#" className="font-bold text-menta-700">Ver link →</a> : <span className="text-slate-400">Sin link</span>}</td>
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
      <div className="grid md:grid-cols-2 gap-5">
        <Card title="Puntuá tus últimas atenciones">
          <Row a="Clínica Chacras Salud · Guardia 14/12" b={<span className="text-xl text-slate-300">★★★★★</span>} />
          <Row a="Farmacia Chacras Centro · 10/12" b={<span className="text-xl text-amber-500">★★★★<span className="text-slate-300">★</span></span>} />
        </Card>
        <Card title="Market: cerca tuyo">
          <Row a="Silla de ruedas plegable · usada" b="$180.000" />
          <Row a="Tensiómetro digital · Ortopedia Cuyo" b="$48.500" />
          <Btn ghost>Publicar algo que ya no uso</Btn>
        </Card>
      </div>
    </PanelLayout>
  );
}
