"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import SiteHeader from "./SiteHeader";

const ROLES = [
  { href: "/panel/paciente", label: "Paciente" },
  { href: "/panel/profesional", label: "Profesional" },
  { href: "/panel/institucion", label: "Institución" },
  { href: "/panel/comercio", label: "Comercio" },
  { href: "/panel/superadmin", label: "Superadmin" }
];

export default function PanelLayout({ role, who, nav, title, action, children }) {
  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100">
      <SiteHeader subtitle={`Modo ${role}`} />
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-4 flex gap-2 flex-wrap" aria-label="Cambiar de modo">
        {ROLES.map((r) => (
          <Link key={r.href} href={r.href}
            className={`h-9 px-4 rounded-full text-sm font-semibold flex items-center ${r.label.toLowerCase() === role.toLowerCase() ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"}`}>
            {r.label}
          </Link>
        ))}
        <span className="text-xs text-slate-500 self-center">Vista de ejemplo: los datos todavía no se guardan.</span>
      </div>
      {nav?.groups && <TopMenu groups={nav.groups} />}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-wrap gap-6">
        {!nav?.groups && <aside className="flex-[1_1_200px] max-w-[240px] bg-noche text-white rounded-3xl p-4 self-start">
          <div className="text-xs text-celeste px-3 pb-3">{who}</div>
          <nav className="flex flex-col gap-1">
            {nav.map((n, i) =>
              n.startsWith("# ") ? (
                <span key={n} className="px-3 pt-4 pb-1 text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">{n.slice(2)}</span>
              ) : (
                (() => {
                  const [label, href] = n.split("|");
                  const cls = `px-3 py-2.5 rounded-xl text-sm ${label === title || (i === 0 && !nav.some((x) => x.split("|")[0] === title)) ? "bg-menta-700 font-bold" : "text-slate-300"} ${href ? "hover:bg-noche-2" : ""}`;
                  return href ? <a key={n} href={href} className={cls}>{label}</a> : <span key={n} className={cls}>{label}</span>;
                })()
              )
            )}
          </nav>
        </aside>}
        <main className="flex-[999_1_560px] min-w-0 flex flex-col gap-5">
          <div className="flex justify-between items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{title}</h1>
            {action}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export function Card({ title, children, className = "" }) {
  return (
    <section className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3 ${className}`}>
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

export function Btn({ children, ghost }) {
  return (
    <button className={`h-10 px-4 rounded-xl text-sm font-bold ${ghost ? "border border-slate-300 dark:border-slate-700" : "bg-noche text-white dark:bg-menta dark:text-noche"}`}>
      {children}
    </button>
  );
}

export function Stat({ label, value, note }) {
  return (
    <Card><span className="text-sm text-slate-500 dark:text-slate-400">{label}</span><span className="text-3xl font-extrabold">{value}</span>{note && <span className="text-xs text-slate-500">{note}</span>}</Card>
  );
}

// Menú horizontal en dos niveles (grupos arriba, secciones abajo). Funciona igual
// en celular: cada fila se desliza de costado, sin menús flotantes que se corten.
function TopMenu({ groups }) {
  const path = (usePathname() || "").replace(/\/$/, "");
  const clean = (h) => h.split("#")[0].replace(/\/$/, "");
  const isActive = (h) => !h.includes("#") && clean(h) === path;
  const current = groups.find((g) => (g.items ? g.items.some(([, h]) => isActive(h)) : isActive(g.href)));
  const [open, setOpen] = useState(current?.label);
  useEffect(() => setOpen(current?.label), [current?.label]);
  const shown = groups.find((g) => g.label === open && g.items);

  const tab = (on) => `shrink-0 h-10 px-4 rounded-xl text-sm font-bold flex items-center gap-1.5 transition ${on ? "bg-celeste text-[#0B1A30]" : "text-slate-200 hover:bg-noche-2"}`;
  return (
    <nav aria-label="Menú del superadmin" className="sticky top-0 z-30 mt-4 bg-noche text-white shadow-md">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2 flex gap-1 overflow-x-auto">
        {groups.map((g) =>
          g.items ? (
            <button key={g.label} onClick={() => setOpen(open === g.label ? current?.label : g.label)} aria-expanded={open === g.label}
              className={tab(current?.label === g.label || open === g.label)}>
              {g.label} <ChevronDown className={`w-4 h-4 transition ${open === g.label ? "rotate-180" : ""}`} />
            </button>
          ) : (
            <Link key={g.label} href={g.href} className={tab(current?.label === g.label)}>{g.label}</Link>
          )
        )}
      </div>
      {shown && (
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-noche dark:text-slate-100">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2 flex gap-1 overflow-x-auto">
            {shown.items.map(([label, href]) => (
              <a key={label} href={href} aria-current={isActive(href) ? "page" : undefined}
                className={`shrink-0 h-9 px-3.5 rounded-lg text-sm flex items-center border-b-2 ${isActive(href) ? "border-celeste-600 font-bold text-celeste-600 dark:text-celeste" : "border-transparent hover:bg-celeste-50 dark:hover:bg-slate-800"}`}>
                {label}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
