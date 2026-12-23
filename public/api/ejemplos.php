<?php
// Fichas inventadas que se cargaron al instalar el sitio o para probar (o marcadas demo). Se reconocen por su teléfono de relleno,
// así que si alguien completa una con datos reales vuelve a verse. El sitio, las guías y el sitemap no las muestran;
// se borran desde Superadmin → Sistema y mantenimiento.
declare(strict_types=1);
const ES_DEMO = "COALESCE(JSON_UNQUOTE(JSON_EXTRACT(datos, '$.demo')), '') IN ('true', '1')";
const EJEMPLOS = [
  'entidades' => "(COALESCE(telefono, '') = '5492610000000' OR " . ES_DEMO . ')',
  'farmacias' => "(CONCAT(nombre, '|', COALESCE(telefono, '')) IN ('Farmacia Chacras Centro|261 496-1120', 'Farmacia del Puente Luján|261 498-2240', 'Farmacia Arístides|261 429-8810') OR " . ES_DEMO . ')',
  'productos' => "((comercio_id IS NULL AND nombre IN ('Tensiómetro Digital de Brazo', 'Oxímetro de Pulso LED', 'Nebulizador Ultrasónico Silencioso', 'Termómetro Infrarrojo Sin Contacto')) OR (comercio_id = 1005 AND nombre = 'Curitas x 40' AND precio = 0) OR " . ES_DEMO . ')',
];
