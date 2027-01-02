"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Moon, Pill, ShoppingBag, Stethoscope } from "lucide-react";
import { ABRIR_GUIA, avisarGuiaCerrada, guiaPendiente, marcarGuiaVista } from "../lib/guia";
import { useT } from "../lib/i18n";
import { URL_TURNOS } from "../lib/turnos";
import { guardarConsejos } from "./Consejo";

// [ícono, fondo, título, texto, dirección, enlace]
const PASOS = [
  [Moon, "bg-celeste-50", "Farmacias de turno", "Mirá cuáles están de turno en Mendoza hoy, mañana o el día que elijas.", URL_TURNOS, "Ver farmacias de turno"],
  [Pill, "bg-menta-50", "Tus remedios, a horario", "Cargá tus remedios, activá los avisos y te recordamos cada toma.", "/panel/paciente/remedios/", "Cargar mis remedios"],
  [Stethoscope, "bg-celeste-50", "Médicos y profesionales", "Buscá por especialidad, zona u obra social, y contactalos directo.", "/buscar/?tipo=profesionales", "Buscar profesionales"],
  [ShoppingBag, "bg-amber-50", "Tienda de salud", "Encontrá productos para cuidarte y consultale directo a quien los vende.", "/mercado/", "Ver la tienda"]
];

export default function GuiaBienvenida() {
  const path = usePathname() || "/";
  const [abierta, setAbierta] = useState(false);
  const [paso, setPaso] = useState(0);
  const ref = useRef(null);
  const seguir = useRef(null);
  const { t } = useT();

  useEffect(() => {
    const abrir = () => { setPaso(0); setAbierta(true); };
    window.addEventListener(ABRIR_GUIA, abrir);
    return () => window.removeEventListener(ABRIR_GUIA, abrir);
  }, []);
  useEffect(() => { if (guiaPendiente()) { setPaso(0); setAbierta(true); } }, [path]);

  // showModal deja el resto de la página quieto: el foco no se escapa y Escape cierra
  useEffect(() => {
    if (!abierta) return;
    const html = document.documentElement, antes = html.style.overflow;
    ref.current?.showModal();
    seguir.current?.focus({ preventScroll: true }); // si no, el foco cae en «Saltear» y Enter cierra la guía
    html.style.overflow = "hidden";
    return () => { html.style.overflow = antes; };
  }, [abierta]);

  if (!abierta) return null;
  const guardar = () => {
    marcarGuiaVista();
    // El primer «¿Sabías esto?» queda para otro día
    guardarConsejos({ dia: new Date().toISOString().slice(0, 10), cerrado: true });
  };
  const cerrar = () => { guardar(); ref.current?.close(); setAbierta(false); avisarGuiaCerrada(); };
  const [Icono, fondo, titulo, texto, href, enlace] = PASOS[paso];
  const ultimo = paso === PASOS.length - 1;

  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); cerrar(); }} onClose={() => abierta && cerrar()} aria-labelledby="guia-titulo"
      className="m-auto p-0 w-[calc(100vw-24px)] max-w-md max-h-[calc(100dvh-24px)] rounded-3xl bg-white dark:bg-noche-2 text-noche dark:text-white shadow-2xl backdrop:bg-black/60">
      <div className="px-5 sm:px-6 pt-4 flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-menta-700 dark:text-menta">{t("Conocé Salud Argentina")}</p>
        <button type="button" onClick={cerrar} className="min-h-11 px-2 -mr-2 text-base font-bold underline underline-offset-4">{t("Saltear")}</button>
      </div>
      <div aria-live="polite" className="px-5 sm:px-6 pt-2 flex flex-col gap-3">
        <div className={`${fondo} rounded-2xl h-36 [@media(max-height:640px)]:h-20 flex items-center justify-center text-noche`}><Icono className="w-16 h-16" strokeWidth={1.75} aria-hidden="true" /></div>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">{t("Paso {n} de {total}", { n: paso + 1, total: PASOS.length })}</p>
        <h2 id="guia-titulo" className="text-2xl font-extrabold leading-tight">{t(titulo)}</h2>
        {/* Alto parejo: los botones no se mueven de lugar entre un paso y otro */}
        <p className="text-lg leading-snug min-h-[5.25rem] sm:min-h-[3.5rem]">{t(texto)}</p>
      </div>
      <div className="px-5 sm:px-6">
        <a href={href} onClick={guardar} className="min-h-11 w-fit text-base font-extrabold text-menta-700 dark:text-menta inline-flex items-center gap-1.5">{t(enlace)} <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
      </div>
      <div className="p-5 sm:p-6 pt-3 sm:pt-3 flex gap-3">
        {paso > 0 && <button type="button" onClick={() => setPaso(paso - 1)} className="min-h-[52px] px-5 rounded-2xl border border-slate-300 dark:border-slate-500 text-base font-bold">{t("Atrás")}</button>}
        <button ref={seguir} type="button" onClick={() => (ultimo ? cerrar() : setPaso(paso + 1))} className="flex-1 min-h-[52px] px-5 rounded-2xl bg-menta text-[#0B1A30] text-lg font-extrabold">{ultimo ? t("Empezar") : t("Siguiente")}</button>
      </div>
    </dialog>
  );
}
