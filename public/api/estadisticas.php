<?php
// Estadísticas de visitas. Las manda medir.js desde cada página y las muestra el superadmin en Estadísticas.
// Privacidad: no hay cookies ni se guarda la IP (solo la ciudad aproximada, que se calcula acá mismo con api/ip/) y
// las páginas de la cuenta se anotan sin el detalle. Lo que se busca se cuenta aparte, sin saber de qué visita vino.
declare(strict_types=1);

const VISITAS_MESES = 24; // después se borran
const VISITA_ACCIONES = ['whatsapp', 'llamar', 'mapa', 'mail', 'sitio'];

function tablas_visitas(): void {
  // previa: día de la visita anterior de ese dispositivo (NULL = primera vez). Con eso se cuentan personas sin identificar a nadie.
  db()->exec("CREATE TABLE IF NOT EXISTS visitas (id CHAR(20) CHARACTER SET ascii PRIMARY KEY, inicio DATETIME NOT NULL, ultima DATETIME NOT NULL, previa DATE NULL, paginas SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    pais CHAR(2) NOT NULL DEFAULT '', provincia VARCHAR(60) NOT NULL DEFAULT '', ciudad VARCHAR(80) NOT NULL DEFAULT '', dispositivo VARCHAR(12) NOT NULL, sistema VARCHAR(12) NOT NULL, navegador VARCHAR(20) NOT NULL,
    origen VARCHAR(80) NOT NULL DEFAULT '', campania VARCHAR(80) NOT NULL DEFAULT '', entrada VARCHAR(190) NOT NULL, app TINYINT(1) NOT NULL DEFAULT 0, INDEX (inicio), INDEX (ultima)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  db()->exec("CREATE TABLE IF NOT EXISTS visitas_paginas (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, clave CHAR(20) CHARACTER SET ascii NOT NULL UNIQUE, visita CHAR(20) CHARACTER SET ascii NOT NULL,
    ruta VARCHAR(190) NOT NULL, momento DATETIME NOT NULL, segundos SMALLINT UNSIGNED NOT NULL DEFAULT 0, INDEX (momento)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  db()->exec("CREATE TABLE IF NOT EXISTS visitas_acciones (dia DATE NOT NULL, accion VARCHAR(12) NOT NULL, ruta VARCHAR(190) NOT NULL, n INT UNSIGNED NOT NULL DEFAULT 1, PRIMARY KEY (dia, accion, ruta)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  db()->exec("CREATE TABLE IF NOT EXISTS visitas_busquedas (dia DATE NOT NULL, termino VARCHAR(80) NOT NULL, n INT UNSIGNED NOT NULL DEFAULT 1, PRIMARY KEY (dia, termino)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
}

function visitas_corte(): string { return date('Y-m-d', strtotime('-' . VISITAS_MESES . ' months')); }

// Borra lo que ya cumplió los 24 meses, una vez por día. La llama la ronda de avisos (avisos.php), que corre con el cron o con cualquier visita.
function borrar_visitas_viejas(): void {
  $f = __DIR__ . '/visitas-borrado.txt';
  if (is_file($f) && time() - (int)@filemtime($f) < 86400) return;
  @touch($f);
  date_default_timezone_set('America/Argentina/Buenos_Aires');
  tablas_visitas();
  foreach (['visitas' => 'inicio', 'visitas_paginas' => 'momento', 'visitas_acciones' => 'dia', 'visitas_busquedas' => 'dia'] as $tabla => $col) db()->prepare("DELETE FROM $tabla WHERE $col < ?")->execute([visitas_corte()]);
}

// ---------- Anotar (lo llama medir.js) ----------
function medir_visita(): void {
  $ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
  $desde = (string)parse_url((string)($_SERVER['HTTP_ORIGIN'] ?? ''), PHP_URL_HOST);
  $propio = (string)parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
  // Buscadores, robots y pedidos hechos desde otro sitio no son visitas
  if ($ua === '' || preg_match('/bot\b|bot[\/;]|crawl|spider|slurp|headless|lighthouse|pagespeed|facebookexternalhit|preview|monitor|curl|wget|python|axios|node-fetch/i', $ua) || ($desde !== '' && strcasecmp($desde, $propio) !== 0)) out(['ok' => true]);
  date_default_timezone_set('America/Argentina/Buenos_Aires');
  $b = body();
  try { anotar_visita($b, $ua); }
  catch (PDOException $e) {
    if (($e->errorInfo[1] ?? 0) !== 1146) throw $e; // 1146: falta la tabla (la primera visita de todas)
    tablas_visitas(); anotar_visita($b, $ua);
  }
  out(['ok' => true]);
}

function anotar_visita(array $b, string $ua): void {
  $t = fn($k, $n) => mb_substr(trim(is_scalar($b[$k] ?? null) ? (string)$b[$k] : ''), 0, $n);
  $clave = fn($k) => preg_match('/^[a-z0-9]{20}$/', $t($k, 21)) ? $t($k, 21) : fail('Pedido inválido');
  $ahora = date('Y-m-d H:i:s'); $hoy = date('Y-m-d');

  if ($t('t', 10) === 'buscar') {
    $q = mb_strtolower((string)preg_replace('/\s+/u', ' ', $t('q', 80)));
    // Un mail o un número largo (teléfono, documento) no es una búsqueda para mirar en una lista
    if (mb_strlen($q) >= 3 && !str_contains($q, '@') && strlen((string)preg_replace('/\D/', '', $q)) < 7)
      db()->prepare('INSERT INTO visitas_busquedas (dia, termino) VALUES (?,?) ON DUPLICATE KEY UPDATE n = n + 1')->execute([$hoy, $q]);
    return;
  }
  if ($t('t', 10) === 'tiempo') {
    // Llega varias veces por página con el total hasta ese momento: vale el más alto
    db()->prepare('UPDATE visitas_paginas SET segundos = GREATEST(segundos, ?) WHERE clave = ? AND visita = ?')->execute([max(0, min(7200, (int)$t('s', 6))), $clave('p'), $clave('v')]);
    db()->prepare('UPDATE visitas SET ultima = ? WHERE id = ?')->execute([$ahora, $clave('v')]);
    return;
  }
  $ruta = ruta_visita($t('r', 300), $t('id', 12)); if ($ruta === null) return;
  if ($t('t', 10) === 'accion') {
    if (in_array($t('a', 12), VISITA_ACCIONES, true)) db()->prepare('INSERT INTO visitas_acciones (dia, accion, ruta) VALUES (?,?,?) ON DUPLICATE KEY UPDATE n = n + 1')->execute([$hoy, $t('a', 12), $ruta]);
    return;
  }
  if ($t('t', 10) !== 'ver') fail('Pedido inválido');

  $v = $clave('v'); $p = $clave('p');
  $s = db()->prepare('UPDATE visitas SET ultima = ?, paginas = paginas + 1 WHERE id = ? AND paginas < 300'); $s->execute([$ahora, $v]);
  if (!$s->rowCount()) {
    $l = lugar_de_ip((string)($_SERVER['REMOTE_ADDR'] ?? '')) ?? ['', '', ''];
    [$disp, $sis, $nav] = equipo($ua, !empty($b['tactil']));
    $previa = $t('previa', 10); if (!preg_match('/^20\d\d-[01]\d-[0-3]\d$/', $previa) || $previa > $hoy || !strtotime($previa)) $previa = null;
    $i = db()->prepare('INSERT IGNORE INTO visitas (id, inicio, ultima, previa, pais, provincia, ciudad, dispositivo, sistema, navegador, origen, campania, entrada, app) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
    $i->execute([$v, $ahora, $ahora, $previa, $l[0], $l[1], $l[2], $disp, $sis, $nav, origen_visita($t('origen', 80), $ua, $t('pago', 10)), $t('campania', 80), $ruta, (int)!empty($b['app'])]);
    if (!$i->rowCount()) return; // llegó al tope de páginas: no es una persona
  }
  db()->prepare('INSERT IGNORE INTO visitas_paginas (clave, visita, ruta, momento) VALUES (?,?,?,?)')->execute([$p, $v, $ruta, $ahora]);
}

// Dirección prolija, sin lo que va después del «?». null: no se cuenta
function ruta_visita(string $r, string $id): ?string {
  $r = mb_strtolower(rawurldecode($r));
  if (!preg_match('#^/[a-z0-9/_.-]*$#', $r)) return null;
  $r = '/' . trim((string)preg_replace('#/+#', '/', $r), '/'); if ($r !== '/') $r .= '/';
  if (preg_match('#^/(panel/superadmin|admin|clave|api)/#', $r)) return null;
  if (preg_match('#^/panel/([a-z-]+)/#', $r, $m)) return "/panel/$m[1]/"; // en su cuenta: sin decir si miró remedios, hijos, etc.
  if ($r === '/mercado/producto/') return ctype_digit($id) ? "$r?id=$id" : $r;
  return mb_substr($r, 0, 190);
}

function origen_visita(string $host, string $ua, string $pago): string {
  $host = (string)preg_replace('/^(www|m|l|lm|out)\./', '', mb_strtolower($host));
  // Las apps de Instagram y Facebook abren el link sin decir de dónde viene, pero se nombran en el navegador
  if (stripos($ua, 'Instagram') !== false) $host = 'instagram.com'; elseif (preg_match('/FBAN|FBAV/', $ua)) $host = 'facebook.com';
  foreach (['Google' => '/(^|\.)google\.|googlequicksearchbox/', 'Gmail' => '/^mail\.google|android\.gm$/', 'Instagram' => '/instagram|^ig$/', 'Facebook' => '/facebook|^fb$|^fb\./', 'WhatsApp' => '/whatsapp|^wa$/', 'Bing' => '/(^|\.)bing\./',
    'Yahoo' => '/yahoo\./', 'DuckDuckGo' => '/duckduckgo/', 'X (Twitter)' => '/^t\.co$|twitter|^x\.com$/', 'YouTube' => '/youtube|youtu\.be/', 'TikTok' => '/tiktok/', 'LinkedIn' => '/linkedin|lnkd/', 'ChatGPT' => '/chatgpt|openai/'] as $n => $re) if (preg_match($re, $host)) { $nombre = $n; break; }
  if ($pago === 'google') return 'Google (anuncio)';
  return mb_substr($nombre ?? $host, 0, 80);
}

// [dispositivo, sistema, navegador]
function equipo(string $ua, bool $tactil): array {
  $ipad = str_contains($ua, 'iPad') || ($tactil && str_contains($ua, 'Macintosh')); // los iPad nuevos dicen ser una Mac
  $es = function (array $l, string $si) use ($ua) { foreach ($l as $n => $re) if (preg_match($re, $ua)) return $n; return $si; };
  $sis = $ipad ? 'iPad' : $es(['iPhone' => '/iPhone|iPod/', 'Android' => '/Android/', 'Windows' => '/Windows/', 'Mac' => '/Macintosh/', 'ChromeOS' => '/CrOS/', 'Linux' => '/Linux/'], 'Otro');
  $disp = $ipad || ($sis === 'Android' && !str_contains($ua, 'Mobile')) ? 'tablet' : (in_array($sis, ['iPhone', 'Android'], true) || str_contains($ua, 'Mobile') ? 'celular' : 'computadora');
  return [$disp, $sis, $es(['Instagram' => '/Instagram/', 'Facebook' => '/FBAN|FBAV/', 'Edge' => '/Edg(e|A|iOS)?\//', 'Opera' => '/OPR\/|Opera/', 'Samsung Internet' => '/SamsungBrowser/', 'Firefox' => '/Firefox|FxiOS/', 'Chrome' => '/Chrome|CriOS/', 'Safari' => '/Safari|iPhone|iPad/'], 'Otro')];
}

// [país, provincia, ciudad] aproximados de una conexión, o null. Los archivos los arma scripts/ubicacion_ip.py
function lugar_de_ip(string $ip): ?array {
  $bin = @inet_pton($ip); if ($bin === false) return null;
  if (strlen($bin) === 16 && str_starts_with($bin, str_repeat("\0", 10) . "\xff\xff")) $bin = substr($bin, 12); // IPv4 escrita como IPv6
  [$archivo, $n] = strlen($bin) === 4 ? ['ip4.bin', 4] : ['ip6.bin', 8];
  $busca = substr($bin, 0, $n); $paso = $n + 2;
  $f = @fopen(__DIR__ . "/ip/$archivo", 'rb'); if (!$f) return null;
  $a = 0; $z = intdiv((int)fstat($f)['size'], $paso) - 1; $lugar = 0;
  while ($a <= $z) {
    $m = intdiv($a + $z, 2); fseek($f, $m * $paso); $reg = (string)fread($f, $paso);
    if (strcmp(substr($reg, 0, $n), $busca) <= 0) { $lugar = unpack('n', substr($reg, $n))[1]; $a = $m + 1; } else $z = $m - 1;
  }
  fclose($f);
  return $lugar ? (json_decode((string)file_get_contents(__DIR__ . '/ip/lugares.json'), true)[$lugar] ?? null) : null;
}

// ---------- Mostrar (superadmin) ----------
function ver_estadisticas(): void {
  date_default_timezone_set('America/Argentina/Buenos_Aires');
  tablas_visitas();
  $corte = visitas_corte();

  $hoy = new DateTimeImmutable('today');
  $fecha = function (string $k) use ($hoy) { $d = DateTimeImmutable::createFromFormat('!Y-m-d', is_string($_GET[$k] ?? null) ? $_GET[$k] : ''); return $d ? min($d, $hoy) : $hoy; };
  $d = max($fecha('desde'), new DateTimeImmutable($corte)); $h = max($d, $fecha('hasta'));
  $dias = (int)$d->diff($h)->days + 1;
  $fin = min($h->modify('+1 day'), new DateTimeImmutable()); // si el período incluye hoy, se compara hasta esta misma hora
  $f = fn(DateTimeImmutable $x) => $x->format('Y-m-d H:i:s');
  $rango = [$f($d), $f($fin)];

  $todo = function (string $sql, array $a) { $s = db()->prepare($sql); $s->execute($a); return array_map(fn($r) => array_map(fn($v) => is_string($v) && preg_match('/^-?\d{1,15}(\.\d+)?$/', $v) ? $v + 0 : $v, $r), $s->fetchAll()); };
  $resumen = function (array $r) use ($todo) {
    $v = $todo('SELECT COUNT(*) visitas, COALESCE(SUM(previa IS NULL OR previa < DATE(?)), 0) personas, COALESCE(SUM(previa IS NULL), 0) nuevas, COALESCE(SUM(paginas = 1), 0) una FROM visitas WHERE inicio >= ? AND inicio < ?', [$r[0], ...$r])[0];
    $p = $todo('SELECT COUNT(*) paginas, COALESCE(SUM(segundos), 0) segundos FROM visitas_paginas WHERE momento >= ? AND momento < ?', $r)[0];
    return $v + $p;
  };
  $por = fn(string $cols, int $max = 30) => $todo("SELECT $cols, COUNT(*) n FROM visitas WHERE inicio >= ? AND inicio < ? GROUP BY $cols ORDER BY n DESC LIMIT $max", $rango);

  // Un punto por hora, por día o por mes, también los que no tuvieron visitas
  [$forma, $sqlF, $salto] = $dias === 1 ? ['H', '%H', '+1 hour'] : ($dias <= 92 ? ['Y-m-d', '%Y-%m-%d', '+1 day'] : ['Y-m', '%Y-%m', 'first day of next month']);
  $sv = array_column($todo("SELECT CONCAT('k', DATE_FORMAT(inicio, '$sqlF')) k, COUNT(*) v, SUM(previa IS NULL OR previa < DATE(" . ($dias <= 92 ? 'inicio' : "DATE_FORMAT(inicio, '%Y-%m-01')") . ")) p FROM visitas WHERE inicio >= ? AND inicio < ? GROUP BY k", $rango), null, 'k');
  $sp = array_column($todo("SELECT CONCAT('k', DATE_FORMAT(momento, '$sqlF')) k, COUNT(*) n, SUM(segundos) s FROM visitas_paginas WHERE momento >= ? AND momento < ? GROUP BY k", $rango), null, 'k');
  $serie = [];
  for ($x = $d; $x < $fin; $x = $x->modify($salto)) {
    $k = $x->format($forma); $v = $sv["k$k"] ?? ['v' => 0, 'p' => 0]; $p = $sp["k$k"] ?? ['n' => 0, 's' => 0];
    $serie[] = ['k' => $k, 'visitas' => $v['v'], 'personas' => $v['p'], 'paginas' => $p['n'], 'tiempo' => $v['v'] ? (int)round($p['s'] / $v['v']) : 0];
  }

  // Páginas: las 50 más vistas de cada grupo, con nombre
  $dia = [$d->format('Y-m-d'), $h->format('Y-m-d')];
  $contactos = [];
  foreach ($todo('SELECT ruta, SUM(n) n FROM visitas_acciones WHERE dia BETWEEN ? AND ? GROUP BY ruta', $dia) as $a) $contactos[$a['ruta']] = $a['n'];
  $grupos = [];
  foreach ($todo('SELECT ruta, COUNT(*) vistas, COALESCE(ROUND(AVG(NULLIF(segundos, 0))), 0) tiempo FROM visitas_paginas WHERE momento >= ? AND momento < ? GROUP BY ruta ORDER BY vistas DESC, ruta', $rango) as $p) {
    $g = str_starts_with($p['ruta'], '/ficha/') ? 'fichas' : (str_starts_with($p['ruta'], '/mercado/producto/') ? 'productos' : (str_starts_with($p['ruta'], '/guia/') ? 'guias' : 'secciones'));
    $p['contactos'] = $contactos[$p['ruta']] ?? 0;
    foreach (['todas', $g] as $x) if (count($grupos[$x] ?? []) < 50) $grupos[$x][] = $p;
  }
  $entradas = $por('entrada', 15);
  $nombres = nombres_de_rutas(array_merge(...array_map(fn($g) => array_column($g, 'ruta'), array_values($grupos)), ...[array_column($entradas, 'entrada')]));

  out(['ok' => true, 'desde' => $dia[0], 'hasta' => $dia[1], 'por' => $dias === 1 ? 'hora' : ($dias <= 92 ? 'dia' : 'mes'),
    'primera' => db()->query('SELECT DATE(MIN(inicio)) FROM visitas')->fetchColumn() ?: null,
    'ahora' => (int)$todo('SELECT COUNT(*) n FROM visitas WHERE ultima >= ?', [date('Y-m-d H:i:s', time() - 300)])[0]['n'],
    'total' => $resumen($rango), 'antes' => $resumen([$f($d->modify("-$dias days")), $f($fin->modify("-$dias days"))]),
    'serie' => $serie, 'paginas' => (object)$grupos, 'nombres' => (object)$nombres, 'entradas' => $entradas,
    'provincias' => $todo("SELECT provincia, COUNT(*) n FROM visitas WHERE inicio >= ? AND inicio < ? AND pais = 'AR' GROUP BY provincia ORDER BY n DESC", $rango),
    'ciudades' => $todo("SELECT ciudad, provincia, COUNT(*) n FROM visitas WHERE inicio >= ? AND inicio < ? AND pais = 'AR' AND ciudad <> '' GROUP BY ciudad, provincia ORDER BY n DESC LIMIT 30", $rango),
    'paises' => $por('pais'), 'origenes' => $por('origen'), 'campanias' => array_values(array_filter($por('campania'), fn($c) => $c['campania'] !== '')),
    'dispositivos' => $por('dispositivo'), 'sistemas' => $por('sistema'), 'navegadores' => $por('navegador'), 'app' => (int)$todo('SELECT COALESCE(SUM(app), 0) n FROM visitas WHERE inicio >= ? AND inicio < ?', $rango)[0]['n'],
    'horarios' => $todo('SELECT WEEKDAY(inicio) dia, HOUR(inicio) hora, COUNT(*) n FROM visitas WHERE inicio >= ? AND inicio < ? GROUP BY 1, 2', $rango),
    'acciones' => $todo('SELECT accion, SUM(n) n FROM visitas_acciones WHERE dia BETWEEN ? AND ? GROUP BY accion ORDER BY n DESC', $dia),
    'busquedas' => $todo("SELECT CONCAT(termino, '') termino, SUM(n) n FROM visitas_busquedas WHERE dia BETWEEN ? AND ? GROUP BY termino ORDER BY n DESC, termino LIMIT 30", $dia)]);
}

// Nombre de las fichas y productos que aparecen en las listas: ['/ficha/e12/' => 'Hospital Central', ...]
function nombres_de_rutas(array $rutas): array {
  $ids = ['e' => [], 'f' => [], 'p' => []];
  foreach (array_unique($rutas) as $r) if (preg_match('#^/(?:ficha/([ef])(\d{1,9})/|mercado/producto/\?id=(\d{1,9}))$#', $r, $m)) $ids[$m[1] ?: 'p'][(int)($m[2] ?: $m[3])] = $r;
  $res = [];
  foreach (['e' => 'entidades', 'f' => 'farmacias', 'p' => 'productos'] as $k => $tabla)
    if ($ids[$k]) foreach (db()->query("SELECT id, nombre FROM $tabla WHERE id IN (" . implode(',', array_keys($ids[$k])) . ')') as $x) $res[$ids[$k][(int)$x['id']]] = $x['nombre'];
  return $res;
}
