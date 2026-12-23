"use client";

import { useEffect } from "react";
import SiteHeader from "../../../components/SiteHeader";
import { api, logueado } from "../../../lib/api";

// Lleva a cada profesional a lo suyo: su ficha si ya la administra, o el alta si todavía no la tiene.
export default function PanelProfesional() {
  useEffect(() => {
    const ir = (a) => window.location.replace(a);
    if (!logueado()) { ir("/sumate/"); return; }
    api("mi/fichas").then((r) => ir(r.fichas?.length ? "/panel/mi-ficha/" : "/sumate/")).catch(() => ir("/sumate/"));
  }, []);
  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100">
      <SiteHeader />
      <p className="max-w-xl mx-auto px-4 py-10">Abriendo tu ficha… Si no pasa nada, <a href="/sumate/" className="font-bold underline">entrá acá</a>.</p>
    </div>
  );
}
