import { SECCIONES } from "../../../../lib/superadminNav";
import Seccion from "./Seccion";

export function generateStaticParams() {
  return Object.keys(SECCIONES).map((seccion) => ({ seccion }));
}

export default function Page({ params }) {
  return <Seccion slug={params.seccion} />;
}
