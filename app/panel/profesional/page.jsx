"use client";

import AgendaEditor from "../../../components/AgendaEditor";
import SolicitudesTurno from "../../../components/SolicitudesTurno";
import PanelLayout, { Card, Row, Tag, Btn, Stat } from "../../../components/PanelLayout";

const TURNOS = [
  ["09:30", "Sofía R. · control niño sano", "OSEP", "Historia compartida"],
  ["10:15", "Tomás P. · vacunas", "OSDE", "Primera vez"],
  ["11:00", "Libre", "", "Publicado en el mapa"],
  ["17:30", "Martina G. · teleconsulta", "Particular", "Video"]
];
const TAGS = ["Pediatría", "Neonatología", "Control niño sano", "Vacunación", "Adolescencia", "Lactancia"];

export default function PanelProfesional() {
  return (
    <PanelLayout role="Profesional" who="Dra. Lucía Benítez"
      nav={["Agenda|#agenda", "Solicitudes de turno|#solicitudes", "Mi agenda: días y horarios|#mi-agenda", "Mi ficha, CV y especialidades|/panel/mi-ficha/#datos", "Dónde atiendo|/panel/mi-ficha/#donde", "Estadísticas|#estadisticas"]}
      title="Agenda de hoy" action={<div className="flex flex-wrap gap-2">
      <a href="/panel/mi-ficha/" className="bg-menta text-noche rounded-2xl p-4 font-extrabold flex items-center justify-between">Editar mi ficha: textos, ubicación, horarios, fotos y productos <span>→</span></a><Btn ghost href="#mi-agenda">Mis días y horarios</Btn></div>}>
      <div id="estadisticas" className="scroll-mt-20 grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat label="Turnos hoy" value="12" />
        <Stat label="Vistas de mi ficha" value="1.840" note="Este mes" />
        <Stat label="Puntuación" value="★ 5.0" note="128 reseñas verificadas" />
        <Stat label="Tocaron Llamar" value="96" />
      </div>
      <div className="grid lg:grid-cols-[2fr_1fr] gap-5">
        <Card id="agenda" title="Turnos · Consultorio Luján">
          {TURNOS.map(([h, p, os, n]) => (
            <div key={h} className="flex items-center gap-3 text-sm py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <b className="w-12">{h}</b><span className="flex-1">{p}</span>{os && <Tag tone="celeste">{os}</Tag>}<span className="text-slate-500 hidden sm:inline">{n}</span>
            </div>
          ))}
        </Card>
        <Card title="Mi ficha">
          <div className="h-2 rounded bg-slate-200 dark:bg-slate-800"><div className="h-2 rounded bg-menta-700 w-4/5" /></div>
          <p className="text-sm text-slate-500">80% · falta foto y video de presentación</p>
          <Row a="Matrícula MP 12105" b={<Tag>Verificada</Tag>} />
          <Row a="Atiende en" b="2 lugares" />
          <Btn ghost href="/panel/mi-ficha/#datos">Editar CV y formación</Btn>
        </Card>
      </div>
      <SolicitudesTurno />
      <AgendaEditor />
      <Card id="especialidades" title="Mis especialidades (etiquetas)">
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => <span key={t} className="h-9 px-4 rounded-full bg-noche text-white dark:bg-menta dark:text-noche text-sm font-bold flex items-center">{t} ✓</span>)}
          <a href="/panel/mi-ficha/#datos" className="h-9 px-4 rounded-full border border-dashed border-slate-400 text-sm font-bold flex items-center">+ Agregar</a>
        </div>
        <p className="text-xs text-slate-500">Elegís de una lista fija. Así los hospitales y clínicas donde atendés te muestran cuando un paciente toca esa especialidad.</p>
      </Card>
    </PanelLayout>
  );
}
