<?php
// Traer los datos de un lugar desde un link o buscándolo por nombre. No guarda nada: devuelve una propuesta para revisar.
// - Web propia (o una guía): se leen sus datos públicos (leer_negocio_link).
// - Google Maps, Instagram y Facebook: solo lo que trae escrito el link. Sus condiciones no dejan copiar las fichas.
// - Dirección y punto del mapa: OpenStreetMap (Nominatim), gratis y sin clave.
//   Condiciones: https://operations.osmfoundation.org/policies/nominatim/
//   Una búsqueda por segundo como máximo, sin autocompletar mientras se escribe, guardando las respuestas y citando la fuente.
declare(strict_types=1);

const GUIAS_PROPIAS = ['enmendoza.ar']; // la página es una ficha de la guía, no la web del negocio
const SIN_LUGAR = ['nombre' => '', 'telefono' => '', 'web' => '', 'email' => '', 'instagram' => '', 'horario' => '', 'clase' => ''];
const LINKS_CORTOS = ['maps.app.goo.gl', 'goo.gl', 'g.co', 'share.google'];

function traer_lugar(string $linea): array {
  $linea = trim($linea);
  if ($linea === '') throw new RuntimeException('Pegá un link o escribí el nombre del lugar');
  $esLink = (bool)preg_match('#^https?://\S+$|^(?:[a-z0-9-]+\.)+[a-z]{2,}(?:/\S*)?$#i', $linea);
  if (!$esLink) {
    $nombre = mb_substr($linea, 0, 190);
    $op = buscar_osm($nombre);
    return ['origen' => 'nombre', 'datos' => ['nombre' => $nombre] + datos_de_su_web($op), 'opciones' => $op];
  }
  $url = preg_match('#^https?://#i', $linea) ? $linea : 'https://' . $linea;
  $host = preg_replace('/^(www|m)\./', '', strtolower((string)parse_url($url, PHP_URL_HOST)));

  if ($host === 'instagram.com') {
    $u = explode('/', trim((string)parse_url($url, PHP_URL_PATH), '/'))[0];
    if ($u === '' || in_array(strtolower($u), ['p', 'reel', 'reels', 'stories', 'explore'], true)) throw new RuntimeException('Ese link es de una publicación: pegá el del perfil');
    return ['origen' => 'instagram', 'datos' => ['instagram' => '@' . $u], 'opciones' => []];
  }
  if (in_array($host, ['facebook.com', 'fb.com'], true)) return ['origen' => 'facebook', 'datos' => ['facebook' => $url], 'opciones' => []];

  if (in_array($host, LINKS_CORTOS, true) || es_maps($url)) {
    $largo = in_array($host, LINKS_CORTOS, true) ? destino_corto($url) : $url;
    [$nombre, $direccion] = texto_de_maps($largo);
    // Las coordenadas del link sirven solo para buscar en esa cuadra de OpenStreetMap: no se devuelven ni se guardan
    $punto = punto_de_maps($largo);
    if ($nombre === '' && !$punto) throw new RuntimeException('Ese link de Google Maps no dice qué lugar es. Abrí la ficha del lugar en Maps, tocá «Compartir» y copiá ese link');
    $op = $punto ? lugar_en($nombre, $punto) : probar_osm($nombre);
    if (!$op && $direccion !== '') $op = solo_direccion(probar_osm($direccion));
    if (!$op && $punto) $op = calle_en($punto);
    return ['origen' => 'maps', 'datos' => ['nombre' => $nombre, 'direccion' => explode(',', $direccion)[0], 'localidad' => localidad_de($direccion), 'maps' => $url] + datos_de_su_web($op), 'opciones' => $op];
  }

  $guia = in_array($host, GUIAS_PROPIAS, true);
  $d = leer_negocio_link($url, $guia);
  $op = [];
  if ($d['lat'] === '') {
    if ($d['direccion'] !== '') $op = solo_direccion(probar_osm($d['direccion'] . ($d['localidad'] !== '' ? ', ' . $d['localidad'] : '')));
    if (!$op) $op = probar_osm($d['nombre']);
  }
  return ['origen' => $guia ? 'guia' : 'web', 'datos' => $d, 'opciones' => $op];
}

// Si el lugar quedó identificado y tiene web propia, de ahí salen el teléfono, los horarios y las redes que falten
function datos_de_su_web(array $op): array {
  $web = count($op) === 1 ? $op[0]['web'] : '';
  if ($web === '' || preg_match('#(instagram|facebook|google|goo\.gl|wa\.me|linktr\.ee)#i', $web)) return [];
  try { $d = leer_negocio_link(preg_match('#^https?://#i', $web) ? $web : 'https://' . $web); } catch (Throwable $e) { return []; }
  // Nombre, dirección y punto no: la web puede ser de una cadena y hablar de otra sucursal. Lo mismo el teléfono y los horarios si el mapa ya los tiene.
  $d = array_intersect_key($d, array_flip(['telefono', 'horario', 'email', 'instagram', 'facebook', 'whatsapp', 'descripcion']));
  foreach (['telefono', 'horario'] as $k) if ($op[0][$k] !== '') unset($d[$k]);
  return $d;
}

function es_maps(string $url): bool { return (bool)preg_match('#^https?://(?:(?:www\.)?google\.[a-z.]+/maps|maps\.google\.[a-z.]+)#i', $url); }

// A dónde lleva un link corto: se mira solo la redirección, sin abrir la página de Google
function destino_corto(string $url): string {
  for ($i = 0; $i < 3; $i++) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_FOLLOWLOCATION => false, CURLOPT_NOBODY => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 5,
      CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS, CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; SaludArgentinaBot/1.0)']);
    curl_exec($ch); $loc = (string)curl_getinfo($ch, CURLINFO_REDIRECT_URL); curl_close($ch);
    if ($loc === '') return $url;
    $url = $loc;
    if (!in_array(strtolower((string)parse_url($url, PHP_URL_HOST)), LINKS_CORTOS, true)) return $url;
  }
  return $url;
}

// Nombre y dirección escritos en un link largo de Maps
function texto_de_maps(string $url): array {
  if (preg_match('#/maps/place/([^/@?]+)#', $url, $m)) $t = urldecode($m[1]);
  else { parse_str((string)parse_url($url, PHP_URL_QUERY), $q); $t = $q['q'] ?? $q['query'] ?? ''; }
  $t = is_string($t) ? trim(strip_tags($t)) : '';
  if ($t === '' || !mb_check_encoding($t, 'UTF-8') || preg_match('/^[-\d.,\s°\'"NSEWO]+$/u', $t)) return ['', '']; // solo coordenadas
  $p = array_map('trim', explode(',', $t, 2));
  return [mb_substr($p[0], 0, 190), mb_substr(preg_replace('/,?\s*Argentina$/i', '', $p[1] ?? ''), 0, 190)];
}

function punto_de_maps(string $url): ?array {
  return preg_match('/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/', $url, $c) || preg_match('/@(-?\d+\.\d+),(-?\d+\.\d+)/', $url, $c) ? [(float)$c[1], (float)$c[2]] : null;
}
// «Av. Colón 539, M5500 Ciudad, Mendoza»: lo que sigue a la calle, sin código postal ni provincia
function localidad_de(string $dir): string {
  $p = array_map(fn($x) => trim((string)preg_replace('/\b[A-Z]?\d{4}[A-Z]{0,3}\b/', '', $x)), array_slice(explode(',', $dir), 1));
  $p = array_values(array_filter($p, fn($x) => $x !== ''));
  if (count($p) > 1 && preg_match('/^mendoza$/i', end($p))) array_pop($p);
  return $p[0] ?? '';
}

// De una búsqueda por dirección sirven la calle y el punto, no el nombre ni el teléfono de lo que haya en esa puerta
function solo_direccion(array $op): array {
  $op = array_values(array_filter($op, fn($o) => $o['altura']));
  return array_map(fn($o) => array_merge($o, SIN_LUGAR), $op);
}

// El lugar de OpenStreetMap que está en el punto del link. Los nombres no siempre coinciden («Farmacity Mitre 25» es «Farmacia Mitre 25»),
// así que después se prueba sin la primera palabra y con la primera sola, pero ahí tiene que estar casi en el mismo punto.
function lugar_en(string $nombre, array $punto): array {
  $p = preg_split('/\s+/', $nombre, -1, PREG_SPLIT_NO_EMPTY);
  $pruebas = [$nombre => 300];
  foreach (count($p) > 1 ? [implode(' ', array_slice($p, 1)), $p[0]] : [] as $t) if (mb_strlen($t) > 3) $pruebas += [$t => 60];
  $m = fn($o) => hypot(($o['lat'] - $punto[0]) * 111320, ($o['lng'] - $punto[1]) * 111320 * cos(deg2rad($punto[0])));
  foreach ($pruebas as $t => $max) {
    $op = array_values(array_filter(probar_osm((string)$t, $punto), fn($o) => $o['nombre'] !== '' && $m($o) <= $max));
    usort($op, fn($a, $b) => $m($a) <=> $m($b));
    if ($op) return [$op[0]];
  }
  return [];
}
// Si el lugar no está en OpenStreetMap: la calle, el departamento y un punto en esa cuadra, para revisar
function calle_en(array $punto): array {
  try { $x = nominatim('reverse', ['lat' => $punto[0], 'lon' => $punto[1], 'zoom' => 18]); } catch (RuntimeException $e) { return []; }
  $o = opcion_osm($x);
  if (!$o || $o['direccion'] === '') return [];
  return [array_merge($o, SIN_LUGAR, ['direccion' => (string)($x['address']['road'] ?? ''), 'aprox' => true])]; // la altura es del vecino
}

// Cuando el link ya trajo datos, que falle el buscador de direcciones no los tira
function probar_osm(string $texto, ?array $punto = null): array { try { return buscar_osm($texto, $punto); } catch (RuntimeException $e) { return []; } }

function buscar_osm(string $texto, ?array $punto = null): array {
  $texto = trim((string)preg_replace('/\b[A-Z]\d{4}[A-Z]{0,3}\b/', '', $texto)); // código postal
  if (!$punto && !preg_match('/mendoza/i', $texto)) $texto .= ', Mendoza';
  $zona = $punto ? ['bounded' => 1, 'viewbox' => implode(',', [$punto[1] - .003, $punto[0] - .003, $punto[1] + .003, $punto[0] + .003])] : []; // unos 300 metros
  $res = array_map('opcion_osm', array_values(array_filter(nominatim('search', ['q' => $texto, 'countrycodes' => 'ar', 'limit' => 6] + $zona), 'is_array')));
  return array_values(array_filter($res, fn($o) => $o && !preg_match('#^(boundary|highway|waterway|natural|landuse)/#', $o['clase'])));
}

// Un resultado de Nominatim con los nombres que usamos acá; null si no es de Mendoza
function opcion_osm(array $x): ?array {
  $a = $x['address'] ?? []; $e = $x['extratags'] ?? [];
  if (!is_array($a) || ($a['state'] ?? '') !== 'Mendoza' || !is_numeric($x['lat'] ?? null) || !is_numeric($x['lon'] ?? null)) return null;
  $e = is_array($e) ? $e : [];
  $t = fn(string ...$k) => (string)(array_values(array_filter(array_map(fn($y) => $e[$y] ?? '', $k)))[0] ?? '');
  $ig = $t('contact:instagram', 'instagram');
  if ($ig !== '') $ig = '@' . ltrim(basename(rtrim((string)preg_replace('/\?.*/', '', $ig), '/')), '@');
  return ['nombre' => (string)($x['name'] ?? ''), 'clase' => ($x['category'] ?? '') . '/' . ($x['type'] ?? ''),
    'direccion' => trim(($a['road'] ?? '') . ' ' . ($a['house_number'] ?? '')), 'altura' => isset($a['house_number']),
    'partes' => array_values(array_filter($a, 'is_string')),
    'telefono' => trim(explode(';', $t('phone', 'contact:phone'))[0]), 'web' => $t('website', 'contact:website'), 'email' => $t('email', 'contact:email'),
    'instagram' => $ig, 'horario' => $t('opening_hours'), 'lat' => round((float)$x['lat'], 6), 'lng' => round((float)$x['lon'], 6)];
}

function nominatim(string $ruta, array $params): array {
  $dir = sys_get_temp_dir() . '/sa-lugares'; if (!is_dir($dir)) @mkdir($dir, 0700, true);
  $cache = $dir . '/' . md5(mb_strtolower($ruta . json_encode($params))) . '.json';
  if (is_file($cache) && filemtime($cache) > time() - 30 * 86400) return json_decode((string)file_get_contents($cache), true) ?: [];
  // De a una y con más de un segundo entre cada una, aunque haya dos personas cargando
  $f = @fopen($dir . '/turno', 'c+'); if (!$f || !flock($f, LOCK_EX)) throw new RuntimeException('El buscador de direcciones no está disponible');
  $espera = (float)stream_get_contents($f) + 1.1 - microtime(true);
  if ($espera > 0) usleep((int)(min($espera, 1.1) * 1e6));
  $ch = curl_init("https://nominatim.openstreetmap.org/$ruta?" . http_build_query($params + ['format' => 'jsonv2', 'addressdetails' => 1, 'extratags' => 1, 'accept-language' => 'es']));
  curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_USERAGENT => 'SaludArgentina/1.0 (+https://saludargentina.com.ar)']);
  $r = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE); curl_close($ch);
  ftruncate($f, 0); rewind($f); fwrite($f, (string)microtime(true)); flock($f, LOCK_UN); fclose($f);
  $j = $code === 200 ? json_decode((string)$r, true) : null;
  if (!is_array($j)) error_log("nominatim: respondió $code");
  if (!is_array($j)) throw new RuntimeException('El buscador de direcciones no respondió. Probá en un rato');
  @file_put_contents($cache, (string)$r);
  return $j;
}

// Horarios de schema.org en el mismo formato que usa OpenStreetMap: «Mo,Tu 09:00-13:00; Sa 09:00-12:00»
function horario_schema(array $o): string {
  $D = ['monday' => 'Mo', 'tuesday' => 'Tu', 'wednesday' => 'We', 'thursday' => 'Th', 'friday' => 'Fr', 'saturday' => 'Sa', 'sunday' => 'Su'];
  $spec = $o['openingHoursSpecification'] ?? null; $r = [];
  if (is_array($spec)) {
    foreach (array_is_list($spec) ? $spec : [$spec] as $s) {
      if (!is_array($s) || isset($s['validFrom'])) continue;
      $dias = []; foreach ((array)($s['dayOfWeek'] ?? []) as $d) if (is_string($d) && isset($D[strtolower(basename($d))])) $dias[] = $D[strtolower(basename($d))];
      $h = fn($k) => is_string($s[$k] ?? null) && preg_match('/^(\d{1,2}):(\d{2})/', $s[$k], $m) ? sprintf('%02d:%s', $m[1], $m[2]) : '';
      if ($dias && $h('opens') !== '' && $h('closes') !== '' && $h('opens') !== $h('closes')) $r[] = implode(',', $dias) . ' ' . $h('opens') . '-' . $h('closes');
    }
    return implode('; ', $r);
  }
  return implode('; ', array_filter((array)($o['openingHours'] ?? []), 'is_string'));
}

// «Está dentro de…»: { id, nombre, detalle } listo para guardar, o null si no está dentro de otro lugar.
// $propia: la ficha que se está editando. No puede estar adentro de sí misma, ni de algo que está adentro de ella.
function dentro_limpio($x, int $propia = 0): ?array {
  if (!is_array($x)) return null;
  $t = fn($k, $n) => mb_substr(trim(is_scalar($x[$k] ?? null) ? (string)$x[$k] : ''), 0, $n);
  $nombre = $t('nombre', 190); $id = is_numeric($x['id'] ?? null) ? (int)$x['id'] : 0;
  if ($id) {
    $q = db()->prepare("SELECT nombre, datos FROM entidades WHERE id = ? AND tipo <> 'profesional'");
    $q->execute([$id]); $lugar = $q->fetch();
    if ($lugar) $nombre = $lugar['nombre'];
    for ($sube = $id, $fila = $lugar, $i = 0; $propia && $sube && $i < 10; $i++) {
      if ($sube === $propia) fail($i ? "«{$nombre}» ya figura dentro de esta ficha: no puede ser al revés también" : 'Un lugar no puede estar dentro de sí mismo');
      $sube = $fila ? (int)((json_decode((string)$fila['datos'], true) ?: [])['dentro']['id'] ?? 0) : 0;
      if ($sube) { $q->execute([$sube]); $fila = $q->fetch(); }
    }
    if (!$lugar) $id = 0; // esa ficha ya no existe: queda el nombre
  }
  return $nombre === '' ? null : ['id' => $id ?: null, 'nombre' => $nombre, 'detalle' => $t('detalle', 120)];
}
