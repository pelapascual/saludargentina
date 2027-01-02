import FichaView from "./FichaView";

// Una sola plantilla neutra: api/seo.php la sirve para todas las fichas de la base y la página lee el id de la URL
export function generateStaticParams() {
  return [{ id: "e0" }];
}

export default function FichaPage({ params }) {
  return <FichaView id={params.id} />;
}
