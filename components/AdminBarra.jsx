"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Pencil, LayoutDashboard, X } from "lucide-react";
import { hasAdminToken } from "../lib/api";
import { loadAppData } from "../lib/store";

// Con la sesión de superadmin abierta, arriba de cualquier ficha o producto aparece "Editar".
export default function AdminBarra() {
  const path = usePathname() || "";
  const [admin, setAdmin] = useState(false);
  const [editar, setEditar] = useState(null); // { href, que }
  const [oculta, setOculta] = useState(false);

  useEffect(() => {
    const a = hasAdminToken(); setAdmin(a);
    if (!a) return;
    let visto = null; // el producto que está en pantalla: pasar a otro desde la misma página no cambia la ruta
    const calcular = () => {
      const q = visto || new URLSearchParams(window.location.search).get("id");
      const m = path.match(/^\/ficha\/([ef])(\d+)/);
      if (m) return setEditar(m[1] === "e"
        ? { href: `/panel/mi-ficha/?id=${m[2]}`, que: "esta ficha" }
        : { href: "/panel/superadmin/comercios/", que: "en Comercios" });
      if (path.startsWith("/mercado/producto")) {
        const p = (loadAppData().products || []).find((x) => String(x.id) === String(q));
        if (p && p.comercioId != null) return setEditar({ href: `/panel/mi-ficha/?id=${p.comercioId}&producto=${p.id}`, que: "este producto" });
        if (p && p.demo) return setEditar({ href: "/panel/superadmin/", que: "", demo: true });
        return setEditar({ href: `/panel/superadmin/productos/${p ? `?q=${encodeURIComponent(p.name)}` : ""}`, que: "productos" });
      }
      setEditar(null);
    };
    calcular();
    const otro = (e) => { visto = e.detail; calcular(); };
    window.addEventListener("salud:data", calcular);
    window.addEventListener("sa:producto", otro);
    return () => { window.removeEventListener("salud:data", calcular); window.removeEventListener("sa:producto", otro); };
  }, [path]);

  if (!admin || oculta || path.startsWith("/panel") || path.startsWith("/admin")) return null;
  // En el celular solo aparece si hay algo para editar: el acceso al panel está en Ajustes
  // En Buscar, en el celular, no queda fija: tapaba los filtros al bajar
  return (
    <div className={`${path.startsWith("/buscar") ? "sm:sticky" : "sticky"} ${editar ? "" : "hidden sm:block"} top-0 z-[55] bg-menta text-noche text-sm font-bold`}>
      <div className="max-w-6xl mx-auto px-4 h-11 flex items-center gap-2">
        <span className="hidden sm:inline">Superadmin</span>
        {editar && !editar.demo && <a href={editar.href} className="h-8 px-3 rounded-lg bg-noche text-white flex items-center gap-1.5"><Pencil className="w-4 h-4" /> Editar {editar.que}</a>}
        {editar?.demo && <span className="text-xs">Es un dato de prueba: pasalo a la base desde el panel para editarlo.</span>}
        <a href="/panel/superadmin/" className="h-8 px-3 rounded-lg bg-white/60 flex items-center gap-1.5 ml-auto"><LayoutDashboard className="w-4 h-4" /> Panel</a>
        <button onClick={() => setOculta(true)} aria-label="Ocultar barra de superadmin" className="w-8 h-8 grid place-items-center rounded-lg hover:bg-white/40"><X className="w-4 h-4" /></button>
      </div>
    </div>
  );
}
