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

const PASOS = [
  ["Logo y foto del local", true], ["Dirección y pin en el mapa", true], ["Horarios", true],
  ["WhatsApp y redes", false], ["Medios de pago y envíos", false]
];

export default function PanelComercio() {
  return (
    <PanelLayout role="Comercio" who="Ortopedia Cuyo · plan Full"
      nav={["Inicio|/panel/comercio", "# Catálogo", "Productos|/panel/comercio/productos", "Stock por sucursal", "# Clientes", "Consultas", "Pedidos", "Opiniones", "# Mi negocio", "Mi ficha", "Estadísticas", "Publicitar", "# Cuenta", "Pagos", "Mi plan"]}
      title="Hola, Ortopedia Cuyo" action={<Btn>
      <a href="/panel/mi-ficha/" className="bg-menta text-noche rounded-2xl p-4 font-extrabold flex items-center justify-between">Editar mi ficha: textos, ubicación, horarios, fotos y productos <span>→</span></a>Publicar producto</Btn>}>
      <Card title="Completá tu perfil (cuando quieras)">
        <div className="h-2 rounded bg-slate-200 dark:bg-slate-800"><div className="h-2 rounded bg-menta-700" style={{ width: "60%" }} /></div>
        <div className="grid sm:grid-cols-2 gap-2 text-sm">
          {PASOS.map(([t, ok]) => (
            <span key={t} className={`flex items-center gap-2 ${ok ? "text-slate-400 line-through" : "font-semibold"}`}><span className={ok ? "text-menta-700" : "text-slate-400"}>{ok ? "✓" : "○"}</span>{t}</span>
          ))}
        </div>
      </Card>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat label="Productos publicados" value="42 de 50" note="Límite de tu plan Full · pasate a Tienda para ilimitados" />
        <Stat label="Consultas esta semana" value="18" />
        <Stat label="Puntuación" value="★ 4.6" />
        <Stat label="Búsquedas que te mostraron" value="610" />
      </div>
      <Card title="Catálogo y stock">
        <a href="/panel/comercio/productos" className="text-sm font-bold text-celeste-600">Carga masiva, edición en tabla, fotos y conectar tienda →</a>
        <div className="flex gap-2 flex-wrap">
          {["Todos (42)", "Activos (38)", "Sin stock (3)", "Pausados (1)", "En revisión (0)"].map((f, i) => (
            <span key={f} className={`h-8 px-3 rounded-full text-xs font-bold flex items-center ${i === 0 ? "bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-slate-700"}`}>{f}</span>
          ))}
        </div>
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
