"use client";

import { useEffect, useState } from "react";

// Banners propios de Salud Argentina: se muestran cuando el espacio no tiene publicidad paga.
const PROPIOS = [
  { titulo: "¿Tenés una farmacia?", texto: "Sumá tu farmacia a Salud Argentina y aparecé en el mapa, con tus horarios y turnos.", cta: "Sumá tu farmacia", href: "/registro/?rol=comercio", fondo: "from-noche to-celeste-600" },
  { titulo: "Sumá tus productos", texto: "Publicá tus productos y servicios en el Market y que te encuentren cerca.", cta: "Empezar gratis", href: "/registro/?rol=comercio", fondo: "from-menta-700 to-noche" },
  { titulo: "¿Sos profesional de la salud?", texto: "Sumate a Salud Argentina: tu ficha, tus turnos y tus obras sociales en un solo lugar.", cta: "Sumate", href: "/registro/?rol=profesional", fondo: "from-celeste-600 to-menta-700" },
  { titulo: "Sumate a Salud Argentina", texto: "Clínicas, centros médicos y comercios de salud: que la gente te encuentre cerca.", cta: "Quiero sumarme", href: "/registro/?rol=institucion", fondo: "from-noche to-menta-700" },
];

function Propio({ className }) {
  const [b, setB] = useState(null);
  useEffect(() => { setB(PROPIOS[Math.floor(Math.random() * PROPIOS.length)]); }, []);
  if (!b) return null;
  return (
    <a href={b.href} className={`block rounded-2xl overflow-hidden bg-gradient-to-br ${b.fondo} text-white p-5 sm:p-6 ${className}`}>
      <p className="font-serif italic text-celeste text-sm">Salud Argentina</p>
      <p className="text-xl sm:text-2xl font-extrabold leading-tight mt-1">{b.titulo}</p>
      <p className="text-sm text-white/85 mt-1.5">{b.texto}</p>
      <span className="inline-flex mt-3 h-10 px-4 rounded-xl bg-white text-noche text-sm font-extrabold items-center">{b.cta} →</span>
    </a>
  );
}

// Muestra un banner activo del espacio (si hay). El clic pasa por /api para contarlo. Si no hay, un banner propio.
export default function Banner({ espacio, zona = "", className = "" }) {
  const [a, setA] = useState(undefined);
  useEffect(() => {
    fetch(`/api/?r=anuncios&espacio=${encodeURIComponent(espacio)}&zona=${encodeURIComponent(zona)}`)
      .then((r) => r.json()).then((r) => setA(r.anuncios?.[0] || null)).catch(() => setA(null));
  }, [espacio, zona]);
  if (a === undefined) return null;
  if (!a) return <Propio className={className} />;
  return (
    <a href={`/api/?r=clic&id=${a.id}`} rel="sponsored noopener" className={`block relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 ${className}`}>
      <img src={a.imagen} alt={a.titulo || a.anunciante} className="w-full h-auto block" loading="lazy" />
      <span className="absolute top-2 right-2 text-[10px] font-bold uppercase tracking-wider bg-black/50 text-white px-2 py-0.5 rounded-md">Publicidad</span>
    </a>
  );
}
