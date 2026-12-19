"use client";

import Link from "next/link";
import { SECCIONES, SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";

export default function Seccion({ slug }) {
  const s = SECCIONES[slug];
  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title={s.t}>
      <Card>
        <div><Tag tone={s.now ? "menta" : "celeste"}>{s.now ? "Disponible" : "Próximamente"}</Tag></div>
        <p className="text-sm text-slate-600 dark:text-slate-300">{s.d}</p>
        {!s.now && <p className="text-sm text-slate-500">Esta pantalla llega con la base de datos.{s.edit && " Mientras tanto, podés cargar y corregir fichas desde Directorio → Profesionales, Instituciones o Comercios."}</p>}
        {s.edit && (
          <Link href={s.editHref || "/panel/superadmin/instituciones/"} className="self-start h-10 px-4 rounded-xl text-sm font-bold bg-noche text-white dark:bg-menta dark:text-noche flex items-center">
            {s.editLabel || "Ir a las fichas"}
          </Link>
        )}
      </Card>
    </PanelLayout>
  );
}
