"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// Campo de contraseña con "ojito" para ver lo que se escribió.
export default function Clave({ className = "", wrap = "", ...props }) {
  const [ver, setVer] = useState(false);
  return (
    <span className={`relative grid ${wrap}`}>
      {/* Con el ojito prendido es un campo de texto: que el teclado del celular no ponga mayúsculas ni corrija */}
      <input autoCapitalize="none" autoCorrect="off" spellCheck={false} {...props} type={ver ? "text" : "password"} className={`${className} w-full pr-11`} />
      <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={ver}
        className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 grid place-items-center rounded-lg text-slate-500 hover:text-noche dark:hover:text-white">
        {ver ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </span>
  );
}
