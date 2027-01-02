import PaginaLegal, { WhatsApp, Seccion, Nombre, Domicilio, Mail } from "../../components/PaginaLegal";

export const metadata = {
  title: "Política de privacidad | Salud Argentina",
  description: "Qué datos guarda Salud Argentina, para qué los usa y cómo pedir verlos, corregirlos o borrarlos.",
  alternates: { canonical: "https://saludargentina.com.ar/privacidad/" }
};

export default function Privacidad() {
  return (
    <PaginaLegal titulo="Política de privacidad" intro="Podés buscar en Salud Argentina sin crear una cuenta. Acá te contamos qué datos guardamos cuando usás el resto, para qué, y cómo pedir que los corrijamos o los borremos.">
      <Seccion titulo="Quién es responsable de tus datos">
        <p>El responsable es <Nombre />, con domicilio en <Domicilio />. Para cualquier consulta sobre tus datos, escribí a <Mail /> o por WhatsApp.</p>
        <WhatsApp texto="Hola, tengo una consulta sobre mis datos en Salud Argentina." />
      </Seccion>

      <Seccion titulo="Qué queda solo en tu dispositivo">
        <p>Estos datos se guardan en el navegador de tu celular o computadora. No los recibimos ni podemos verlos:</p>
        <ul>
          <li>Tu perfil y tus hábitos: fecha de nacimiento, peso, altura, actividad física y las demás respuestas que cargues.</li>
          <li>Los datos de tus hijos: nombre, fecha de nacimiento, vacunas, peso y talla.</li>
          <li>Tus remedios: nombre, dosis y tomas.</li>
          <li>Si traés datos de tu reloj: un resumen por día de pasos, distancia, sueño, pulso y deporte. El archivo de tu reloj se lee en tu dispositivo.</li>
          <li>Tus alertas y preferencias, como el idioma, el tamaño de letra o la provincia.</li>
          <li>Tu ubicación, si la autorizás. Se usa en tu dispositivo para ordenar los resultados por cercanía.</li>
        </ul>
        <p>Si borrás los datos del navegador o cambiás de dispositivo, se pierden. Si compartís el dispositivo, otra persona podría verlos.</p>
      </Seccion>

      <Seccion titulo="Qué guardamos en nuestra base">
        <ul>
          <li><b>Si creás una cuenta:</b> tu nombre, tu mail, el tipo de cuenta y tu contraseña, guardada de una forma que no podemos leer.</li>
          <li><b>Si activás el ingreso con huella, cara o PIN:</b> una clave técnica que crea tu dispositivo, el tipo de dispositivo y la fecha de uso. Tu huella, tu cara y tu PIN no salen del dispositivo: no los recibimos. Podés quitarlo cuando quieras desde tu cuenta.</li>
          <li><b>Si activás los avisos de remedios:</b> los horarios y días y, según el aviso, tu mail o la dirección técnica que da tu navegador para mandarte notificaciones. No recibimos el nombre del remedio ni la dosis.</li>
          <li><b>Si pedís un turno:</b> el profesional, el día y la hora, y el nombre, el teléfono, la obra social y si es la primera consulta de quien se atiende. Los ve solo quien administra la ficha de ese profesional. No te pedimos el motivo de la consulta. Te avisamos por mail si lo confirma, lo rechaza o lo cancela.</li>
          <li><b>Si dejás una reseña:</b> el puntaje y el comentario. Cuando se aprueba, el comentario se publica con tu primer nombre.</li>
          <li><b>Si sos profesional y te sumás:</b> tu nombre, especialidad, matrícula, teléfono, lugar de atención, obras sociales y mail. Cuando aprobamos la ficha, esos datos se publican, salvo el mail. Tu WhatsApp se muestra solo si lo aceptás, y podés cambiarlo cuando quieras.</li>
          <li><b>Si pedís administrar una ficha:</b> tu nombre, mail, teléfono, relación con el lugar y el mensaje que escribas. No se publican.</li>
          <li><b>Si administrás una ficha:</b> los datos y fotos que cargues. La ficha es pública.</li>
        </ul>
        <p>El servidor donde está alojado el sitio también puede registrar datos técnicos de cada visita, como la dirección IP, la fecha y la página pedida. De los anuncios y avisos en pantalla contamos cuántas veces se ven y se tocan, sin registrar quién lo hizo.</p>
        <p>Para saber cuánto se usa el sitio, de cada visita anotamos las páginas, el tiempo, la ciudad aproximada, desde qué sitio llegó, y el tipo de equipo y navegador. La ciudad se calcula en nuestro servidor con la dirección IP, que no guardamos en estas estadísticas. No usamos cookies ni servicios de terceros para esto. En tu navegador queda un número al azar que vence a los 30 minutos sin uso y la fecha de tu última visita. De tu cuenta anotamos que entraste al panel, sin decir qué sección miraste. También contamos qué se busca y cuántas veces se tocan los botones de contacto, sin saber de qué visita vino. Estos datos se borran a los 24 meses.</p>
        <p>Ningún dato es obligatorio para buscar. Si no completás los que pide un formulario, no vamos a poder darte ese servicio puntual. Te pedimos que sean verdaderos y que no escribas datos de salud, tuyos o de otras personas, en reseñas ni mensajes.</p>
      </Seccion>

      <Seccion titulo="Para qué los usamos">
        <ul>
          <li>Darte acceso a tu cuenta y mandarte los avisos que actives.</li>
          <li>Pasarle al profesional tu pedido de turno y avisarte qué respondió.</li>
          <li>Verificar que quien pide una ficha es el profesional o responsable del lugar.</li>
          <li>Publicar las fichas y las reseñas.</li>
          <li>Saber cuánta gente usa el sitio y qué le sirve.</li>
          <li>Responder consultas, cuidar la seguridad del sitio y corregir errores.</li>
        </ul>
        <p>No vendemos tus datos personales ni los usamos para mostrarte publicidad según tu salud.</p>
      </Seccion>

      <Seccion titulo="De dónde salen las fichas">
        <p>La mayoría de los hospitales, clínicas y centros viene del registro público de establecimientos de salud del Ministerio de Salud (REFES). Las farmacias de turno salen del cronograma del Ministerio de Salud de Mendoza. Otras fichas las carga nuestro equipo, el profesional o el lugar. Si una ficha es tuya y querés corregirla o sacarla, escribinos.</p>
      </Seccion>

      <Seccion titulo="Con quién se comparten">
        <p>Usamos una empresa de alojamiento web para guardar el sitio, la base y los mails. Además, tu navegador se conecta con otros servicios que reciben datos técnicos, como tu dirección IP:</p>
        <ul>
          <li><b>OpenStreetMap</b>, para dibujar el mapa. Puede saber qué zona estás mirando.</li>
          <li><b>Google Fonts</b> y <b>unpkg</b>, para la tipografía y el funcionamiento del mapa.</li>
          <li><b>El servicio de notificaciones de tu navegador</b>, si activás los avisos.</li>
          <li><b>El servicio de dictado de tu navegador</b>, si buscás por voz. Según el navegador, el audio puede procesarse en los servidores de esa empresa.</li>
        </ul>
        <p>Si escribís una dirección en un formulario, nuestro servidor la consulta en OpenStreetMap y en Georef, el servicio oficial de direcciones, para ubicarla en el mapa. Les llega la dirección, sin tu nombre ni tu dirección IP.</p>
        <p>Algunos de estos servicios pueden estar fuera de la Argentina. Si tocás un enlace a WhatsApp, Google Maps, Instagram u otro sitio, vale la política de ese servicio. También podemos entregar datos si una autoridad competente lo exige legalmente.</p>
      </Seccion>

      <Seccion titulo="Cuánto tiempo los guardamos">
        <p>Guardamos los datos de tu cuenta mientras la tengas. Los avisos se borran cuando los desactivás. Los turnos se borran a los 12 meses. La sesión iniciada vence a los 30 días. Cuando pedís que borremos tus datos lo hacemos, salvo los que una ley nos obligue a conservar.</p>
      </Seccion>

      <Seccion titulo="Tus derechos">
        <p>Podés pedir ver, corregir, actualizar o borrar tus datos, y retirar tu consentimiento, escribiendo a <Mail />. Podemos pedirte que confirmes tu identidad. Respondemos los pedidos de acceso dentro de los 10 días corridos, y los de corrección o borrado dentro de los 5 días hábiles.</p>
        <p>El titular de los datos personales puede ejercer el derecho de acceso en forma gratuita a intervalos no inferiores a seis meses, salvo que acredite un interés legítimo, según el artículo 14, inciso 3, de la Ley 25.326.</p>
        <p>La Agencia de Acceso a la Información Pública, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.</p>
      </Seccion>

      <Seccion titulo="Menores de edad">
        <p>Las cuentas son para mayores de 18 años. Los datos de chicos los carga su madre, padre o responsable, y quedan solo en su dispositivo. Si pedís un turno para un chico, guardamos los datos de ese turno.</p>
      </Seccion>

      <Seccion titulo="Cambios">
        <p>Si cambiamos esta política, publicamos la nueva versión acá con su fecha. Si el cambio es importante, lo avisamos en el sitio.</p>
      </Seccion>
    </PaginaLegal>
  );
}
