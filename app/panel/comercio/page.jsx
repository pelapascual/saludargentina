"use client";

import PanelLayout, { Card, Row, Tag, Btn, Stat } from "../../../components/PanelLayout";

const PLANES = [
  ["Básico", "Gratis", "Nombre, imagen y pin en el mapa"],
  ["Intermedio", "[PRECIO]", "Fotos y botones: WhatsApp, web, redes"],
  ["Pro", "[PRECIO]", "Hasta 10 productos o servicios"],
  ["Full", "[PRECIO]", "Hasta 50 productos o servicios"],
  ["Tienda", "[PRECIO]", "Ilimitados, con stock y búsqueda por cercanía"]
];
const PRODUCTOS = [
  ["Bota Walker ortopédica", "$72.000", 3],
  ["Tensiómetro digital de brazo", "$48.500", 12],
  ["Silla de ruedas plegable", "$310.000", 1],
  ["Concentrador de oxígeno (alquiler)", "$95.000/mes", 0]
];

export default function PanelComercio() {
  return (
    <PanelLayout role="Comercio" who="Ortopedia Cuyo · plan Tienda"
      nav={["Productos", "Publicar", "Stock por sucursal", "Mensajes", "Ventas", "Mi ficha", "Mi plan", "Estadísticas"]}
      title="Mis productos" action={<Btn>Publicar producto</Btn>}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat label="Productos activos" value="42" note="Sin límite en plan Tienda" />
        <Stat label="Consultas esta semana" value="18" />
        <Stat label="Puntuación" value="★ 4.6" />
        <Stat label="Búsquedas que te mostraron" value="610" />
      </div>
      <Card title="Catálogo y stock">
        {PRODUCTOS.map(([n, p, s]) => (
          <div key={n} className="flex items-center gap-3 text-sm py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
            <span className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0" />
            <b className="flex-1">{n}</b><span className="font-bold">{p}</span>
            <Tag tone={s === 0 ? "red" : s < 3 ? "amber" : "menta"}>{s === 0 ? "Sin stock" : `${s} en stock`}</Tag>
          </div>
        ))}
      </Card>
      <Card title="Planes">
        <div className="grid sm:grid-cols-5 gap-3">
          {PLANES.map(([n, p, d]) => (
            <div key={n} className={`rounded-xl p-4 flex flex-col gap-1 ${n === "Tienda" ? "bg-noche text-white" : "border border-slate-200 dark:border-slate-700"}`}>
              <b>{n}</b><span className="text-xs opacity-75">{p}</span><span className="text-sm">{d}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500">Los particulares también pueden publicar cosas usadas en el Mercado gratis. No se publican medicamentos con receta ni productos sin aprobación de ANMAT.</p>
      </Card>
    </PanelLayout>
  );
}
