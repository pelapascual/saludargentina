"use client";

import { useEffect, useState } from "react";
import AdminIngreso from "./AdminIngreso";

// Se monta una vez en el panel: cuando una sección del superadmin necesita la sesión, muestra el ingreso ahí mismo.
export default function AdminAvisoIngreso() {
  const [abierto, setAbierto] = useState(false);
  useEffect(() => {
    const on = () => setAbierto(true);
    window.addEventListener("sa:pedir-ingreso", on);
    return () => window.removeEventListener("sa:pedir-ingreso", on);
  }, []);
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-[70] bg-noche/60 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && setAbierto(false)}>
      <div className="w-full max-w-md">
        <AdminIngreso onOk={() => window.location.reload()} />
        <button onClick={() => setAbierto(false)} className="mt-3 text-white text-sm font-bold underline">Cerrar</button>
      </div>
    </div>
  );
}
