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
// WhatsApp distinto para los productos de una marca o de un rubro
function wa_reglas_limpias(array $reglas): array {
  $ok = [];
  foreach (array_slice($reglas, 0, 50) as $x) {
    if (!is_array($x) || !in_array($x['por'] ?? '', ['marca', 'rubro'], true) || !is_scalar($x['valor'] ?? null) || !is_scalar($x['numero'] ?? null)) continue;
    $valor = mb_substr(trim((string)$x['valor']), 0, 120); $numero = mb_substr(trim((string)$x['numero']), 0, 40);
    if ($valor !== '' && $numero !== '') $ok[] = ['por' => $x['por'], 'valor' => $valor, 'numero' => $numero];
  }
  return $ok;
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
  'peso' => 40, 'unidades' => 40, 'material' => 80, 'tipoLente' => 80, 'graduacion' => 60, 'armazon' => 80, 'pesoMaximo' => 40, 'lado' => 40,
  'principioActivo' => 120, 'concentracion' => 60, 'forma' => 60, 'laboratorio' => 80, 'uso' => 200, 'alimentacion' => 80,
  'condicion' => 20, 'alquilerPeriodo' => 20, 'garantia' => 80, 'codigo' => 60, 'foto' => 255, 'link' => 500];

// Fotos de un producto: hasta 8, la primera es la portada
function fotos_producto($xs): array {
  $ok = array_filter(is_array($xs) ? $xs : [], fn($u) => is_string($u) && strlen($u) <= ATRIBUTOS_PRODUCTO['foto'] && preg_match('#^(https?://|/)[^\s"\'<>]+$#', $u));
  return array_slice(array_values(array_unique($ok)), 0, 8);
}
// Datos que inventa quien carga el producto: { "Sabor": "Frutilla" }. Hasta 10.
function otros_datos($xs): array {
  $r = [];
  foreach (is_array($xs) ? $xs : [] as $k => $v) {
    $k = mb_substr(trim((string)$k), 0, 40); $v = is_scalar($v) ? mb_substr(trim((string)$v), 0, 120) : '';
    if ($k !== '' && $v !== '' && count($r) < 10) $r[$k] = $v;
  }
  return $r;
}
