import PaginaLegal, { Mail, Nombre, Seccion, WhatsApp } from "../../components/PaginaLegal";
import { RESPONSABLE } from "../../lib/legal";

export const metadata = {
  title: "Botón de arrepentimiento | Salud Argentina",
  description: "Cómo cancelar una compra hecha a distancia en la Tienda Salud Argentina.",
  alternates: { canonical: "https://saludargentina.com.ar/arrepentimiento/" }
};

const PEDIDO = "Quiero arrepentirme de una compra en la Tienda Salud Argentina.\nMi nombre:\nProducto:\nFecha de compra o de entrega:";

export default function Arrepentimiento() {
  return (
    <PaginaLegal titulo="Botón de arrepentimiento" intro="Si compraste a distancia en la Tienda Salud Argentina, podés cancelar la compra dentro de los 10 días corridos, sin dar motivos.">
      <Seccion titulo="Pedir la cancelación">
        <p>No hace falta tener una cuenta. Mandanos tu nombre, el producto y la fecha:</p>
        <div className="flex flex-wrap gap-3">
          <WhatsApp texto={PEDIDO}>Pedir por WhatsApp</WhatsApp>
          {RESPONSABLE.mail && <a href={`mailto:${RESPONSABLE.mail}?subject=${encodeURIComponent("Arrepentimiento de compra")}&body=${encodeURIComponent(PEDIDO)}`} className="min-h-[48px] px-5 rounded-xl border-2 border-slate-300 dark:border-slate-700 inline-flex items-center !no-underline">Pedir por mail</a>}
        </div>
        <p>Dentro de las 24 horas te confirmamos que lo recibimos y te damos un código para seguirlo.</p>
      </Seccion>

      <Seccion titulo="Qué tener en cuenta">
        <ul>
          <li>Los 10 días se cuentan desde que recibís el producto o desde que se cierra la compra, lo que ocurra último.</li>
          <li>La devolución no tiene costo para vos.</li>
          <li>No vale para productos ya usados ni en los demás casos que exceptúa la ley.</li>
          <li>Los productos de la Tienda Salud Argentina los vende <Nombre />. Si le compraste a otro comercio, hacé el pedido directamente ahí.</li>
        </ul>
        <p>Si tenés dudas, escribí a <Mail />.</p>
      </Seccion>
    </PaginaLegal>
  );
}
