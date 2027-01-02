"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Lightbulb, X } from "lucide-react";
import { guiaPendiente } from "../lib/guia";

// «¿Sabías esto?»: un consejo por día, abajo. Se cierra con la X y ese no vuelve.
// "No mostrar más" (o el botón de Ajustes) los apaga todos.
const KEY = "salud_argentina_consejos_v1";
export const CONSEJOS = [
  ["letra", "Podés agrandar la letra con el botón de la «T», abajo a la izquierda: tiene tres tamaños. En el celular está en Ajustes, en el menú de abajo."],
  ["remedios", "Cargá tus remedios y te avisamos a la hora de tomarlos.", "/panel/paciente/remedios", "Cargar mis remedios"],
  ["turno", "Podés ver qué farmacias están de turno hoy, mañana o el día que elijas, en tu zona.", "/buscar/?tipo=farmacias&turno=1", "Ver farmacias de turno"],
  ["app", "Podés instalar Salud Argentina en tu teléfono como una app. En la compu, el botón está arriba de todo; en el celular, tocá Ajustes y después «App»."],
  ["drsal", "Si no querés buscar, tocá a Dr. Sal y decile en voz alta lo que necesitás."],
  ["oscuro", "Si la pantalla te encandila, probá el modo oscuro con el botón de la luna (en el celular, dentro de Ajustes)."],
  ["compartir", "Cada ficha tiene un botón para compartirla por WhatsApp con tu familia."]
];
export const leerConsejos = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
export const guardarConsejos = (n) => { try { localStorage.setItem(KEY, JSON.stringify({ ...leerConsejos(), ...n })); } catch {} };

export default function Consejo() {
  const path = usePathname() || "/";
  const [c, setC] = useState(null);
  useEffect(() => {
    if (/^\/(admin|panel\/superadmin|sumate|panel\/paciente\/remedios)/.test(path)) { setC(null); return; } // en el alta y al cargar un remedio taparía los botones
    if (guiaPendiente()) return; // primero la guía de bienvenida
    const s = leerConsejos();
    const hoy = new Date().toISOString().slice(0, 10);
    if (s.off || (s.dia === hoy && s.cerrado)) return;
    const vistos = s.vistos || [];
    const sig = CONSEJOS.find(([id]) => !vistos.includes(id));
    if (!sig) return;
    const t = setTimeout(() => setC(sig), 4000);
    return () => clearTimeout(t);
  }, [path]);
  if (!c) return null;
  const [id, texto, href, boton] = c;
  const cerrar = (todo) => {
    const s = leerConsejos();
    guardarConsejos({ vistos: [...new Set([...(s.vistos || []), id])], dia: new Date().toISOString().slice(0, 10), cerrado: true, ...(todo ? { off: true } : {}) });
    setC(null);
  };
  return (
    <div role="dialog" aria-label="¿Sabías esto?" className="fixed z-50 left-3 right-3 bottom-[84px] sm:bottom-20 sm:left-auto sm:right-5 sm:w-[380px] rounded-2xl bg-white dark:bg-noche-2 border-2 border-menta shadow-2xl p-4 text-noche dark:text-white">
      <div className="flex items-start gap-3">
        <Lightbulb className="w-7 h-7 text-menta-700 dark:text-menta shrink-0" />
        <div className="flex-1">
          <p className="text-lg font-extrabold">¿Sabías esto?</p>
          <p className="text-base mt-1">{texto}</p>
        </div>
        <button onClick={() => cerrar(false)} aria-label="Cerrar" className="w-11 h-11 -mt-2 -mr-2 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-noche-3"><X className="w-6 h-6" /></button>
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        {href && <a href={href} onClick={() => cerrar(false)} className="min-h-[44px] px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche text-base font-bold flex items-center">{boton}</a>}
        <button onClick={() => cerrar(false)} className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-noche-3 text-base font-bold">Entendido</button>
        <button onClick={() => cerrar(true)} className="min-h-[44px] px-2 text-sm font-semibold text-slate-500 underline">No mostrar más consejos</button>
      </div>
    </div>
  );
}
