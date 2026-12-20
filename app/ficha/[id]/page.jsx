import { DEFAULT_SALUD_DATA } from "../../../data/seedData";
import FichaView from "./FichaView";

// Una página por cada profesional, centro, farmacia o negocio (link propio para compartir)
export function generateStaticParams() {
  return [
    { id: "e0" }, // plantilla neutra que usa api/seo.php para las fichas de la base (sin datos de ejemplo en el HTML)
    ...DEFAULT_SALUD_DATA.entities.map((e) => ({ id: `e${e.id}` })),
    ...DEFAULT_SALUD_DATA.pharmacies.map((p) => ({ id: `f${p.id}` }))
  ];
}

export default function FichaPage({ params }) {
  return <FichaView id={params.id} />;
}
