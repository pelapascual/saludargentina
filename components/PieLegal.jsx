"use client";

import { usePathname } from "next/navigation";

// Enlaces legales al pie de todas las páginas. En el celular deja lugar para el menú fijo de abajo.
export default function PieLegal() {
  const path = usePathname() || "/";
  if (path.startsWith("/admin") || path.startsWith("/panel/superadmin")) return null;
  return (
    <nav aria-label="Información legal" className="bg-noche text-slate-300 text-sm">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-4 pb-24 sm:pb-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
        <a href="/privacidad/" className="hover:text-white underline underline-offset-4">Política de privacidad</a>
        <a href="/terminos/" className="hover:text-white underline underline-offset-4">Términos de uso</a>
        <a href="/arrepentimiento/" className="hover:text-white underline underline-offset-4 font-bold text-white">Botón de arrepentimiento</a>
      </div>
    </nav>
  );
}
