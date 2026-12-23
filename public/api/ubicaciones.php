<?php
// Ubicación en el mapa de los lugares del REFES, que vienen con dirección pero sin coordenadas.
// ubicaciones.json: { refes_id: [lat, lng, aproximada (0/1), marca de la dirección] }
// No se guarda en la base: si alguien marca el punto a mano en la ficha, vale ese; y si la dirección cambia, este deja de usarse.
declare(strict_types=1);

// $fila: fila de "entidades" tal como sale de la base. Devuelve la fila con lat y lng (y ubicacion_aprox si corresponde).
function ubicar(array $fila): array {
  static $lista = null;
  if (($fila['lat'] ?? null) !== null && ($fila['lng'] ?? null) !== null) return $fila;
  $lista ??= json_decode((string)@file_get_contents(__DIR__ . '/ubicaciones.json'), true) ?: [];
  $id = $fila['refes_id'] ?? null;
  if ($id === null && is_string($fila['datos'] ?? null)) $id = (json_decode($fila['datos'], true) ?: [])['refes_id'] ?? null;
  $u = is_scalar($id) ? ($lista[(string)$id] ?? null) : null;
  if (!$u || $u[3] !== substr(md5(trim((string)($fila['direccion'] ?? ''))), 0, 8)) return $fila;
  $fila['lat'] = $u[0]; $fila['lng'] = $u[1];
  if ($u[2]) $fila['ubicacion_aprox'] = true;
  return $fila;
}

// Cuántas fichas siguen sin ubicación en el mapa
function contar_sin_mapa(PDO $pdo): int {
  $n = 0;
  foreach ($pdo->query('SELECT lat, lng, direccion, datos FROM entidades WHERE lat IS NULL OR lng IS NULL') as $f) if ((ubicar($f)['lat'] ?? null) === null) $n++;
  return $n;
}
