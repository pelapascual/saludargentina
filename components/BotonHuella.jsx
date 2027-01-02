"use client";

import { useEffect, useState } from "react";
import { Fingerprint } from "lucide-react";
import { entrarConHuella, hayHuella, huellasDeAca } from "../lib/huella";

// Botón para entrar con huella, cara o PIN. Va destacado si ya se activó en este dispositivo, y no aparece si el dispositivo no puede.
// `entrar` recibe la función que pide el ingreso y se ocupa de la sesión y los errores.
export default function BotonHuella({ entrar, admin = false, disabled }) {
  const [hay, setHay] = useState(false);
  const [activa, setActiva] = useState(false);
  useEffect(() => { setActiva(huellasDeAca(admin).length > 0 || (!admin && huellasDeAca(true).length > 0)); hayHuella().then(setHay); }, [admin]);
  if (!hay) return null;
  return (
    <button type="button" disabled={disabled} onClick={() => entrar(() => entrarConHuella(admin))}
      className={`min-h-[48px] px-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-60 ${activa ? "order-first bg-noche text-white dark:bg-menta dark:text-noche" : "border border-slate-300 dark:border-noche-3"}`}>
      <Fingerprint className="w-5 h-5 shrink-0" /> Entrar con huella, cara o PIN
    </button>
  );
}
