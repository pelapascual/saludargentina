import PaginaLegal, { WhatsApp, Seccion, Nombre, Mail } from "../../components/PaginaLegal";

export const metadata = {
  title: "Términos de uso | Salud Argentina",
  description: "Las reglas para usar Salud Argentina: qué ofrece el sitio, qué no, y qué pedimos a quienes publican.",
  alternates: { canonical: "https://saludargentina.com.ar/terminos/" }
};

export default function Terminos() {
  return (
    <PaginaLegal titulo="Términos de uso" intro="Estas son las reglas para usar saludargentina.com.ar. Al usar el sitio o crear una cuenta, las aceptás.">
      <Seccion titulo="Qué es Salud Argentina">
        <p>Es una guía para encontrar profesionales, centros de salud, farmacias y comercios. El sitio lo administra <Nombre />. No prestamos atención médica, no somos una obra social ni una farmacia, y no intervenimos en lo que acordás con los profesionales, centros y comercios que figuran en el sitio.</p>
      </Seccion>

      <Seccion titulo="En una emergencia">
        <p><b>Si es una urgencia, llamá al <a href="tel:107">107</a> o andá a la guardia más cercana.</b> No uses el sitio para resolver una emergencia.</p>
      </Seccion>

      <Seccion titulo="La información no reemplaza una consulta">
        <p>Las fichas, los calendarios de vacunas, las curvas de crecimiento, los índices y el buscador Dr. Sal son orientativos. No son un diagnóstico ni una indicación médica. No empieces, cambies ni dejes un tratamiento sin consultar a un profesional.</p>
        <p>Los avisos de remedios son una ayuda y pueden fallar, por ejemplo si no hay conexión o el teléfono está apagado. No dependas solo de ellos.</p>
      </Seccion>

      <Seccion titulo="Los datos de las fichas">
        <p>Trabajamos para que la información esté bien, pero puede haber errores o cambios. Antes de ir, confirmá por teléfono la dirección, los horarios, la cobertura y los precios. Que una ficha aparezca en el sitio no significa que recomendemos ese lugar o profesional.</p>
        <p>Si ves un dato incorrecto, avisanos en <Mail /> o por WhatsApp.</p>
        <WhatsApp texto="Hola, vi un dato incorrecto en Salud Argentina." />
      </Seccion>

      <Seccion titulo="Tu cuenta">
        <p>Tenés que ser mayor de 18 años, usar datos verdaderos y cuidar tu contraseña. Podés pedir que borremos tu cuenta cuando quieras.</p>
      </Seccion>

      <Seccion titulo="Si publicás o administrás una ficha">
        <ul>
          <li>Tenés que ser el profesional o estar autorizado por el lugar. Podemos pedirte que lo demuestres.</li>
          <li>La matrícula, las especialidades y las habilitaciones tienen que ser reales y estar vigentes.</li>
          <li>Tenés que tener derecho a usar las fotos y los textos que subas, y nos autorizás a mostrarlos en el sitio. No subas fotos de pacientes sin su permiso.</li>
          <li>Sos responsable de lo que ofrecés, de tus precios y de cumplir las normas de tu actividad.</li>
        </ul>
      </Seccion>

      <Seccion titulo="Comercios y productos">
        <p><b>Tienda Salud Argentina:</b> los productos que figuran en esta tienda los vende y los cobra <Nombre />, que responde por el precio, el stock, la entrega y la garantía. Si el producto dice «Consultar precio», te lo confirmamos antes de que compres.</p>
        <p>Si comprás a distancia en esta tienda, podés arrepentirte dentro de los 10 días corridos desde que recibís el producto o desde que se cierra la compra, lo que ocurra último, sin dar motivos y sin gastos de devolución. No vale para productos ya usados ni en los demás casos que exceptúa la ley. Hacelo desde el <a href="/arrepentimiento/">botón de arrepentimiento</a>.</p>
        <p><b>Otros comercios:</b> cada uno publica, vende y cobra sus productos, y responde por el precio, el stock, la entrega y la garantía. Salud Argentina no cobra ni entrega esas compras.</p>
        <p>Los medicamentos que requieren receta se consultan en la farmacia.</p>
      </Seccion>

      <Seccion titulo="Reseñas">
        <p>Contá tu experiencia con respeto. No se permiten insultos, datos de salud de otras personas, publicidad ni reseñas falsas. Revisamos los comentarios antes de publicarlos y podemos ocultar los que no cumplan estas reglas.</p>
      </Seccion>

      <Seccion titulo="Qué no se puede hacer">
        <p>No está permitido hacerse pasar por otra persona, publicar datos falsos, copiar el directorio de forma masiva sin autorización ni intentar dañar el sitio o entrar a cuentas ajenas. Podemos dar de baja las fichas o cuentas que lo hagan.</p>
      </Seccion>

      <Seccion titulo="Nuestra responsabilidad">
        <p>El sitio puede tener errores o interrupciones. No respondemos por la atención, los productos o los servicios que prestan terceros. Nada de esto limita los derechos que te da la ley, incluida la de defensa del consumidor.</p>
      </Seccion>

      <Seccion titulo="Tus datos y la ley que se aplica">
        <p>Cómo cuidamos tus datos está en la <a href="/privacidad/">política de privacidad</a>. Estos términos se rigen por las leyes de la República Argentina. Si los cambiamos, publicamos la nueva versión acá con su fecha.</p>
      </Seccion>
    </PaginaLegal>
  );
}
