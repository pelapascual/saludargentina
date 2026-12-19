"use client";

import PanelLayout, { Card, Row, Tag, Btn } from "../../../components/PanelLayout";

const SERVICIOS = ["Guardia", "Clínica médica", "Pediatría", "Traumatología", "Laboratorio", "Ecografías", "Kinesiología"];
const PROS = [
  ["Dra. Valentina Morales", "Clínica médica", "Lun a Vie 8–13", "Vinculada"],
  ["Dr. Pablo Ortiz", "Traumatología", "Mar y Jue 15–20", "Vinculado"],
  ["Lic. Ana Gil", "Kinesiología", "Invitación enviada", "Pendiente"]
];

export default function PanelInstitucion() {
  return (
    <PanelLayout role="Institución" who="Clínica Chacras Salud"
      nav={["Resumen", "Datos y contacto", "Servicios", "Profesionales", "Agendas", "Guardia", "Obras sociales", "Reseñas", "Equipo"]}
      title="Clínica Chacras Salud" action={<Btn>
      <a href="/panel/mi-ficha/" className="bg-menta text-noche rounded-2xl p-4 font-extrabold flex items-center justify-between">Editar mi ficha: textos, ubicación, horarios, fotos y productos <span>→</span></a>Ver mi ficha pública</Btn>}>
      <div className="grid md:grid-cols-3 gap-5">
        <Card title="Datos y contacto">
          <Row a="Tipo" b="Clínica privada" />
          <Row a="Dirección" b="Viamonte 5120, Chacras" />
          <Row a="Teléfono / WhatsApp" b="[TELÉFONO]" />
          <Row a="Habilitación" b={<Tag>Verificada</Tag>} />
          <Btn ghost>Editar</Btn>
        </Card>
        <Card title="Servicios y especialidades">
          <div className="flex flex-wrap gap-1.5">{SERVICIOS.map((s) => <Tag key={s}>{s}</Tag>)}</div>
          <Row a="Obras sociales" b="OSDE, OSEP, Swiss, Galeno" />
          <Btn ghost>Agregar servicio</Btn>
        </Card>
        <Card title="Guardia">
          <span className="text-3xl font-extrabold text-menta-700">Abierta</span>
          <p className="text-sm text-slate-500">Espera estimada 25 min, se muestra en el mapa.</p>
          <Btn ghost>Actualizar espera</Btn>
        </Card>
      </div>
      <Card title="Profesionales que atienden acá">
        {PROS.map(([n, e, h, s]) => (
          <div key={n} className="flex items-center gap-3 text-sm py-2 border-b border-slate-100 dark:border-slate-800 last:border-0 flex-wrap">
            <b className="flex-1 min-w-[180px]">{n}</b><span>{e}</span><span className="text-slate-500">{h}</span><Tag tone={s === "Pendiente" ? "amber" : "menta"}>{s}</Tag>
          </div>
        ))}
        <div><Btn ghost>Invitar profesional</Btn></div>
      </Card>
    </PanelLayout>
  );
}
