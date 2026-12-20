"use client";

import { useEffect } from "react";

// El viejo editor (/admin) se reemplazó por el superadmin, que guarda todo en la base.
export default function AdminPage() {
  useEffect(() => { window.location.replace("/panel/superadmin/"); }, []);
  return (
    <main className="min-h-screen grid place-items-center p-6 text-center">
      <p>El panel de administración ahora está en <a href="/panel/superadmin/" className="font-bold underline">/panel/superadmin</a>.</p>
    </main>
  );
}
