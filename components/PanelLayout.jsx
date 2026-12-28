"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import SiteHeader from "./SiteHeader";
import AdminAvisoIngreso from "./AdminAvisoIngreso";
import { logueado, salir } from "../lib/api";

const ROLES = [
  { href: "/panel/paciente", label: "Paciente" },
  { href: "/panel/profesional", label: "Profesional" },
  { href: "/panel/institucion", label: "Institución" },
  { href: "/panel/comercio", label: "Comercio" },
  { href: "/panel/superadmin", label: "Superadmin" }
];

export default function PanelLayout({ role, who, nav, title, action, enfocado, children }) {
  // La cuenta de paciente tiene el menú más corto posible: sin la fila de paneles arriba y, en el celular,
  // un solo botón para volver (los botones grandes de «Tu cuenta» ya son el menú). `enfocado` saca también ese.
  const paciente = role === "Paciente";
  const path = (usePathname() || "").replace(/\/$/, "");
  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100">
      <SiteHeader subtitle={`Modo ${role}`} />
      <AdminAvisoIngreso />
      {role === "Superadmin" ? (
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-4 flex justify-end">
          <select aria-label="Ver otro panel" value="" onChange={(e) => e.target.value && (window.location.href = e.target.value)}
            className="h-9 px-3 rounded-full text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
            <option value="">Ver panel de ejemplo de…</option>
            {ROLES.filter((r) => r.label !== "Superadmin").map((r) => <option key={r.href} value={r.href}>{r.label}</option>)}
          </select>
        </div>
      ) : !paciente && <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-4 flex gap-2 flex-wrap" aria-label="Cambiar de modo">
        {ROLES.map((r) => (
          <Link key={r.href} href={r.href}
            className={`h-9 px-4 rounded-full text-sm font-semibold flex items-center ${r.label.toLowerCase() === role.toLowerCase() ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"}`}>
            {r.label}
          </Link>
        ))}
        <span className="text-xs text-slate-500 self-center">Vista de ejemplo: los datos todavía no se guardan.</span>
      </div>}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-wrap gap-6">
        {nav?.groups && <SideMenu groups={nav.groups} who={who} role={role} />}
        {!nav?.groups && !enfocado && <aside className={`${paciente ? "hidden lg:block" : ""} flex-[1_1_200px] max-w-[240px] bg-noche text-white rounded-3xl p-4 self-start`}>
          <div className="text-xs text-celeste px-3 pb-3">{who}</div>
          <nav className="flex flex-col gap-1">
            {nav.map((n) =>
              n.startsWith("# ") ? (
                <span key={n} className="px-3 pt-4 pb-1 text-xs font-extrabold tracking-wider text-slate-400 uppercase">{n.slice(2)}</span>
              ) : n.startsWith("~ ") ? (
                <span key={n} className="px-3 py-1 text-xs text-slate-300">{n.slice(2)}</span>
              ) : (
                (() => {
                  const [label, href] = n.split("|");
                  if (!href) return null; // Sin pantalla todavía: no se muestra
                  const actual = label === title || (n === nav[0] && !nav.some((x) => x.split("|")[0] === title));
                  return <a key={n} href={href} className={`px-3 py-2.5 rounded-xl text-base hover:bg-noche-2 ${actual ? "bg-menta-700 font-bold" : "text-slate-300"}`}>{label}</a>;
                })()
              )
            )}
          </nav>
          <BotonSalir />
        </aside>}
        <main className="flex-1 basis-[560px] min-w-0 flex flex-col gap-5">
          {paciente && !enfocado && path !== "/panel/paciente" && <a href="/panel/paciente/" className="lg:hidden w-fit min-h-[52px] px-5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-lg font-bold flex items-center">← Volver a tu cuenta</a>}
          <div className="flex justify-between items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{title}</h1>
            {action}
          </div>
          {children}
          {paciente && !enfocado && <details className="mt-4 text-base">
            <summary className="cursor-pointer min-h-[44px] flex items-center font-bold text-slate-600 dark:text-slate-300">¿Sos profesional o tenés un comercio?</summary>
            <div className="flex flex-wrap gap-2 mt-2">{ROLES.filter((r) => r.label !== role).map((r) => <Link key={r.href} href={r.href} className="min-h-[44px] px-4 rounded-full font-semibold flex items-center bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">Panel de {r.label.toLowerCase()}</Link>)}</div>
          </details>}
        </main>
      </div>
    </div>
  );
}

export function Card({ title, children, className = "", id }) {
  return (
    <section id={id} className={`scroll-mt-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3 ${className}`}>
      {title && <h2 className="font-extrabold text-base">{title}</h2>}
      {children}
    </section>
  );
}

export function Row({ a, b }) {
  return (
    <div className="flex justify-between items-center gap-3 text-sm py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
      <span>{a}</span><span className="text-slate-500 dark:text-slate-400 text-right">{b}</span>
    </div>
  );
}

export function Tag({ children, tone = "menta" }) {
  const t = { menta: "bg-menta-50 text-menta-700", celeste: "bg-celeste-50 text-celeste-600", amber: "bg-amber-50 text-amber-800", red: "bg-red-50 text-red-700" }[tone];
  return <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${t}`}>{children}</span>;
}

// Con href es un enlace. Sin href ni onClick no se muestra: nada de botones que no hacen nada.
export function Btn({ children, ghost, href, onClick }) {
  const cls = `h-10 px-4 rounded-xl text-sm font-bold inline-flex items-center ${ghost ? "border border-slate-300 dark:border-slate-700" : "bg-noche text-white dark:bg-menta dark:text-noche"}`;
  if (href) return <a href={href} className={cls}>{children}</a>;
  if (!onClick) return null;
  return <button onClick={onClick} className={cls}>{children}</button>;
}

export function Stat({ label, value, note }) {
  return (
    <Card><span className="text-sm text-slate-500 dark:text-slate-400">{label}</span><span className="text-3xl font-extrabold">{value}</span>{note && <span className="text-xs text-slate-500">{note}</span>}</Card>
  );
}

// Menú lateral agrupado (como el panel de inmoya): buscador arriba, grupos con
// título y secciones en pastillas. En el celular se abre y cierra con "Menú".
const ICONOS = {
  Inicio: "🏠", Estadísticas: "📊", Importar: "📥", "Editar datos": "✏️", Profesionales: "🩺", Instituciones: "🏥", Comercios: "🏪",
  Moderación: "🛡️", "Altas de profesionales": "🙋", "Pedidos para administrar": "🔑", Reseñas: "⭐", Destacados: "✨", Especialidades: "🏷️", Categorías: "🗂️", CRM: "👥", Cobros: "💵",
  "Planes y precios": "💎", Facturación: "🧾", "Portada y textos": "🖼️", "SEO y Google": "🔎", "Pop-ups": "🪟", Publicidad: "📣", "Zonas y mapa": "📍",
  "Farmacias de turno": "💊", "Actualizar sitio": "🔄", "Notificaciones push": "🔔", Mensajes: "✉️"
};

function SideMenu({ groups, who, role }) {
  const path = (usePathname() || "").replace(/\/$/, "");
  const isActive = (h) => !h.includes("#") && h.split("#")[0].replace(/\/$/, "") === path;
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState(false);
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const ok = (l) => !q || norm(l).includes(norm(q));
  const pill = (on) => `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-semibold transition ${on ? "bg-menta text-noche" : "bg-white/5 text-slate-100 hover:bg-white/10"}`;
  const item = (label, href) => (
    <a key={label} href={href} aria-current={isActive(href) ? "page" : undefined} className={pill(isActive(href))}>
      <span aria-hidden="true" className="text-[12px]">{ICONOS[label] || "•"}</span>{label}
    </a>
  );
  return (
    <aside className="w-full lg:w-[250px] lg:shrink-0 self-start lg:sticky lg:top-4 bg-noche text-white rounded-3xl p-4 flex flex-col gap-3">
      <div className="flex items-center gap-3 pb-3 border-b border-white/10">
        <span className="w-10 h-10 rounded-xl bg-white text-noche grid place-items-center font-extrabold text-sm">SA</span>
        <div className="flex-1 min-w-0"><b className="block text-sm">{role}</b><span className="block text-xs text-slate-300 truncate">{who}</span></div>
        <button onClick={() => setAbierto(!abierto)} aria-expanded={abierto} className="lg:hidden h-9 px-3 rounded-lg bg-white/10 text-sm font-bold flex items-center gap-1">
          Menú <ChevronDown className={`w-4 h-4 transition ${abierto ? "rotate-180" : ""}`} />
        </button>
      </div>
      {role === "Superadmin" && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-extrabold tracking-wider text-menta uppercase">+ Publicar</span>
          <div className="grid grid-cols-2 gap-1.5">
            {[["Profesional", "/panel/superadmin/profesionales/?nuevo=profesional"], ["Institución", "/panel/superadmin/instituciones/?nuevo=hospital"], ["Farmacia", "/panel/superadmin/comercios/?nuevo=farmacia"], ["Negocio", "/panel/superadmin/comercios/?nuevo=otro"], ["Producto o servicio", "/panel/superadmin/productos/#cargar"]].map(([l, h], i) => (
              <a key={l} href={h} className={`h-9 px-2 rounded-lg bg-menta text-noche text-[13px] font-extrabold flex items-center justify-center gap-1 ${i === 4 ? "col-span-2" : ""}`}>+ {l}</a>
            ))}
          </div>
        </div>
      )}
      <div className={`${abierto ? "flex" : "hidden"} lg:flex flex-col gap-3`}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="¿Qué buscás? Ej: reseñas" aria-label="Buscar en el menú"
          className="h-10 px-3 rounded-xl bg-white/10 placeholder:text-slate-400 text-sm outline-none focus:ring-2 focus:ring-menta" />
        <nav aria-label="Menú del superadmin" className="flex flex-col gap-3">
          {groups.map((g) => {
            if (!g.items) return ok(g.label) && <div key={g.label}>{item(g.label, g.href)}</div>;
            const vis = g.items.filter(([l]) => ok(l));
            if (!vis.length) return null;
            return (
              <div key={g.label} className="flex flex-col gap-1.5">
                <span className="text-xs font-extrabold tracking-wider text-slate-400 uppercase">{g.label}</span>
                <div className="flex flex-wrap gap-1.5">{vis.map(([l, h]) => item(l, h))}</div>
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

function BotonSalir() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(logueado()), []);
  if (!on) return null;
  return <button onClick={salir} className="mt-4 w-full text-left px-3 py-2.5 rounded-xl text-sm text-slate-300 hover:bg-noche-2 border-t border-noche-2">Cerrar sesión</button>;
}
