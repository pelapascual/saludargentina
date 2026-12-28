<?php
// Del texto de una dirección al punto del mapa, para los formularios que cargan una ubicación. No guarda nada.
// Primero OpenStreetMap (nominatim(), en lugares.php, con su cola y su caché); si ahí está la calle pero no la altura, Georef (datos.gob.ar).
declare(strict_types=1);

const DIRECCIONES_POR_HORA = 60; // por conexión: el alta de /sumate/ se completa sin haber ingresado

// tipo: 'exacta' (calle y altura), 'calle' (solo la calle: el punto es aproximado) o '' (no se encontró)
function ubicar_direccion(string $direccion, string $zona, string $provincia): array {
  $dir = limpiar_direccion($direccion);
  if (mb_strlen($dir) < 4) throw new RuntimeException('Escribí la calle y el número');
  $provincia = trim($provincia) ?: 'Mendoza';
  $zona = trim($zona); $num = altura_de($dir);
  $dir = (string)preg_replace('/[\s,]+(ciudad|cdad\.?|centro|capital)$/iu', ', Ciudad de Mendoza', $dir);
  $lugar = in_array(norm_dir($zona), ['capital', 'ciudad', 'mendoza', 'mendoza capital'], true) ? 'Ciudad de Mendoza' : $zona;

  $caido = false; $hay = [];
  try {
    $hay = direcciones_osm(implode(', ', array_filter([$dir, $lugar, $provincia])), $dir, $provincia);
    // La localidad puede venir escrita en la dirección y no coincidir con la zona
    if (!$hay && $lugar !== '') $hay = direcciones_osm("$dir, $provincia", $dir, $provincia);
  } catch (RuntimeException $e) { $caido = true; }

  if ($num !== '' && ($ex = array_filter($hay, fn($x) => $x['altura'] === $num))) return respuesta_dir('exacta', $ex, $num);

  $calles = array_values(array_filter($hay, fn($x) => $x['calle'] !== ''));
  if ($num !== '') {
    $corta = trim(mb_substr($dir, 0, (int)mb_strpos($dir, $num, max(0, (int)mb_strlen((string)strstr($dir, " $num", true)))) + strlen($num)));
    $ex = [];
    if ($calles) {
      foreach (array_slice(array_unique(array_filter(array_column($calles, 'departamento'))), 0, 3) as $dep) {
        // Tiene que caer cerca de la calle encontrada: el mismo nombre se repite en otras localidades del departamento
        foreach (direcciones_georef($corta, $dep, $provincia) as $g) foreach ($calles as $c) if ($c['departamento'] === $dep && metros_dir($g, $c) < 3000) { $ex[] = array_merge($g, ['partes' => $c['partes'], 'localidad' => $c['localidad']]); break; }
      }
    } else {
      $resto = trim(mb_substr($dir, mb_strlen($corta)), ' ,');
      $dep = departamento_en("$zona, $resto");
      // Si nombra un lugar que no conocemos no se adivina el departamento
      if ($dep !== '' || ($zona === '' && $resto === '')) $ex = direcciones_georef($corta, $dep, $provincia);
    }
    if ($ex) return respuesta_dir('exacta', $ex, $num);
  }
  if (!$calles && $caido) throw new RuntimeException('El buscador de direcciones no respondió. Marcá el punto en el mapa');
  return respuesta_dir($calles ? 'calle' : '', $calles, $num);
}

// Una opción por cada calle y localidad (la misma calle viene en varios tramos)
function respuesta_dir(string $tipo, array $lista, string $num): array {
  $op = [];
  foreach ($lista as $x) {
    foreach ($op as $y) if (metros_dir($x, $y) < 300 || ($tipo === 'calle' && $x['calle'] === $y['calle'] && $x['localidad'] === $y['localidad'])) continue 2;
    $op[] = $x;
  }
  return ['tipo' => $tipo, 'numero' => $num, 'opciones' => array_slice($op, 0, 6)];
}

// Sin código postal, piso, local ni «s/n», que confunden al buscador
function limpiar_direccion(string $t): string {
  $t = (string)preg_replace(['/\b[A-Z]\d{4}[A-Z]{0,3}\b/u', '/\bs\/n\b\.?/iu', '/[\s,(-]*\b(piso|p\.?\s?b\.?|planta baja|dpto|depto|departamento|dto|of|oficina|local|loc|consultorio|cons|galer[ií]a)\b\.?\s*(n[°º.]?\s*)?[\w°º]{0,4}\)?(?=$|[\s,])/iu', '/\bn[°º]\s*(?=\d)|\bnro\.?\s*(?=\d)/iu', '/\s+/u'], ['', '', '', '', ' '], ' ' . $t);
  return trim($t, " ,.-");
}

// «25 de Mayo 340»: la altura es 340, no el 25 del nombre
function altura_de(string $dir): string {
  if (preg_match('/\b(ruta|km)\b/iu', $dir)) return ''; // en una ruta el número no es la puerta
  return preg_match('/[\p{L}.\d]\s+(\d{1,5})(?![\p{L}\d])(?!\s+de\s)/u', $dir, $m) ? ltrim($m[1], '0') : '';
}

function norm_dir(string $t): string {
  $t = strtr(mb_strtolower($t), ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n']);
  return trim((string)preg_replace('/[^a-z0-9]+/', ' ', $t));
}
// ¿La calle encontrada es la que se escribió? Alcanza con que compartan el apellido o una palabra propia
function misma_calle(string $calle, string $dir): bool {
  $p = array_diff(array_filter(explode(' ', norm_dir($calle)), fn($x) => strlen($x) > 2 || ctype_digit($x)), ['avenida', 'calle', 'general', 'gral', 'grl', 'doctor', 'presidente', 'pres', 'del', 'los', 'las', 'pasaje', 'norte', 'sur', 'este', 'oeste', 'san', 'santa']);
  return !$p || (bool)array_intersect($p, explode(' ', norm_dir($dir)));
}

function departamento_en(string $t): string {
  $t = ' ' . norm_dir($t) . ' ';
  if (str_contains($t, ' lujan ')) return 'Luján de Cuyo';
  if (str_contains($t, ' ciudad de mendoza ')) return 'Capital';
  foreach (DEPARTAMENTOS as $d) if (str_contains($t, ' ' . norm_dir($d) . ' ')) return $d;
  return '';
}

function metros_dir(array $a, array $b): float {
  return 111320 * hypot($a['lat'] - $b['lat'], ($a['lng'] - $b['lng']) * cos(deg2rad($a['lat'])));
}

function direcciones_osm(string $texto, string $dir, string $provincia): array {
  $res = []; $prov = $provincia === 'CABA' ? 'Ciudad Autónoma de Buenos Aires' : $provincia;
  foreach (nominatim('search', ['q' => $provincia === 'CABA' ? str_replace('CABA', $prov, $texto) : $texto, 'countrycodes' => 'ar', 'limit' => 6]) as $x) {
    $a = $x['address'] ?? null;
    if (!is_array($a) || !str_starts_with(norm_dir((string)($a['state'] ?? '')), norm_dir($prov)) || !is_numeric($x['lat'] ?? null) || !is_numeric($x['lon'] ?? null)) continue;
    $calle = (string)($a['road'] ?? ''); $altura = (string)($a['house_number'] ?? '');
    if ($calle === '' || !misma_calle($calle, $dir) || ($altura === '' && ($x['category'] ?? '') !== 'highway')) continue;
    $partes = array_values(array_filter($a, 'is_string'));
    $loc = '';
    foreach (['town', 'village', 'city', 'municipality', 'suburb', 'county', 'state_district'] as $k) if ($loc === '' && isset($a[$k])) $loc = trim((string)preg_replace('/^(Distrito|Departamento|Municipio de)\s+/u', '', (string)$a[$k]));
    $dep = '';
    foreach ($partes as $p) if ($dep === '' && str_starts_with($p, 'Departamento ')) $dep = mb_substr($p, 13);
    $res[] = ['lat' => round((float)$x['lat'], 6), 'lng' => round((float)$x['lon'], 6), 'calle' => $calle, 'altura' => $altura, 'localidad' => $loc, 'departamento' => $dep, 'partes' => $partes];
  }
  return $res;
}

function direcciones_georef(string $calle, string $dep, string $provincia): array {
  $q = array_filter(['direccion' => $calle, 'departamento' => $dep, 'provincia' => $provincia === 'CABA' ? 'Ciudad Autónoma de Buenos Aires' : $provincia, 'max' => 5]);
  $dir = sys_get_temp_dir() . '/sa-lugares'; if (!is_dir($dir)) @mkdir($dir, 0700, true);
  $cache = $dir . '/g' . md5(json_encode($q)) . '.json';
  if (is_file($cache) && filemtime($cache) > time() - 30 * 86400) $r = (string)file_get_contents($cache);
  else {
    $ch = curl_init('https://apis.datos.gob.ar/georef/api/direcciones?' . http_build_query($q));
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 6, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_USERAGENT => 'SaludArgentina/1.0 (+https://saludargentina.com.ar)']);
    $r = (string)curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE); curl_close($ch);
    if ($code !== 200) return [];
    @file_put_contents($cache, $r);
  }
  $res = [];
  foreach ((json_decode($r, true) ?: [])['direcciones'] ?? [] as $x) {
    $lat = $x['ubicacion']['lat'] ?? null; $lng = $x['ubicacion']['lon'] ?? null; $n = (string)($x['calle']['nombre'] ?? '');
    if (!is_numeric($lat) || !is_numeric($lng) || !misma_calle($n, $calle)) continue;
    $d = (string)($x['departamento']['nombre'] ?? '');
    $res[] = ['lat' => round((float)$lat, 6), 'lng' => round((float)$lng, 6), 'calle' => mb_convert_case($n, MB_CASE_TITLE), 'altura' => (string)($x['altura']['valor'] ?? ''), 'localidad' => $d, 'departamento' => $d, 'partes' => ["Departamento $d"]];
  }
  return $res;
}

// ['lat' => ..., 'lng' => ...] si lo que mandó el formulario es un punto de Argentina; si no, []
function punto_valido(array $x): array {
  $a = $x['lat'] ?? null; $b = $x['lng'] ?? null;
  return is_numeric($a) && is_numeric($b) && $a < -21 && $a > -56 && $b < -53 && $b > -74 ? ['lat' => round((float)$a, 6), 'lng' => round((float)$b, 6)] : [];
}

// Freno para que nadie use el buscador de forma masiva
function cupo_direcciones(string $ip): bool {
  $dir = sys_get_temp_dir() . '/sa-lugares'; if (!is_dir($dir)) @mkdir($dir, 0700, true);
  $f = @fopen($dir . '/cupo-' . md5($ip), 'c+'); if (!$f || !flock($f, LOCK_EX)) return true;
  [$hora, $n] = array_map('intval', explode(' ', (string)stream_get_contents($f)) + [0, 0]);
  $ahora = intdiv(time(), 3600); $n = $hora === $ahora ? $n + 1 : 1;
  ftruncate($f, 0); rewind($f); fwrite($f, "$ahora $n"); fclose($f);
  return $n <= DIRECCIONES_POR_HORA;
}
