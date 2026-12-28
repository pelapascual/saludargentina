<?php
// Qué puede cargar cada plan en su ficha (lo mismo que lib/planes.js en el sitio).
const PLANES = [
  'Básico'     => ['fotos' => 1,  'productos' => 0],
  'Intermedio' => ['fotos' => 5,  'productos' => 5],
  'Pro'        => ['fotos' => 10, 'productos' => 10],
  'Full'       => ['fotos' => 20, 'productos' => 50],
  'Tienda'     => ['fotos' => 30, 'productos' => 100],
];
function limites(?string $plan): array { return PLANES[$plan ?? ''] ?? PLANES['Básico']; }

// Cómo vende un negocio: si tiene local, a dónde envía y su tienda online (se lee en lib/venta.js)
function venta_limpia(array $v): array {
  $envio = in_array($v['envio'] ?? '', ['zonas', 'pais'], true) ? $v['envio'] : '';
  return ['local' => ($v['local'] ?? true) !== false, 'envio' => $envio,
    'zonas' => $envio === 'zonas' ? array_values(array_intersect(DEPARTAMENTOS, (array)($v['zonas'] ?? []))) : [],
    'costo' => $envio && is_scalar($v['costo'] ?? null) ? mb_substr(trim((string)$v['costo']), 0, 120) : '',
    'tienda' => link_web($v['tienda'] ?? '')];
}
// Solo direcciones http(s). «mitienda.com.ar» se completa con https://
function link_web($u): string {
  $u = is_scalar($u) ? trim((string)$u) : '';
  if ($u === '') return '';
  if (!preg_match('#^https?://#i', $u)) $u = 'https://' . $u;
  $host = (string)parse_url($u, PHP_URL_HOST);
  return strlen($u) <= 500 && str_contains($host, '.') && !preg_match('/[\s"<>]/', $u) ? $u : '';
}

// Atributos de texto que puede tener cualquier producto o servicio (nombre => largo máximo)
const ATRIBUTOS_PRODUCTO = ['descripcion' => 3000, 'marca' => 80, 'modelo' => 80, 'presentacion' => 120, 'medidas' => 120, 'talle' => 40, 'color' => 40,
  'condicion' => 20, 'alquilerPeriodo' => 20, 'garantia' => 80, 'codigo' => 60, 'foto' => 255, 'link' => 500];
