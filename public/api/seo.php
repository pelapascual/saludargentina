<?php
// SEO del sitio: títulos y datos estructurados de cada ficha, sitemap, robots y guías por especialidad y zona.
// Si algo falla (por ejemplo, la base no responde), sirve la página tal cual, sin romper el sitio.
declare(strict_types=1);
require __DIR__ . '/ubicaciones.php';

require __DIR__ . '/ejemplos.php';
$RAIZ = dirname(__DIR__);
$CFG = @include __DIR__ . '/config.php';

function S(): array {
  static $s = null;
  if ($s !== null) return $s;
  $def = [
    'dominio' => 'https://saludargentina.com.ar',
    'titulo' => 'Salud Argentina | Médicos, clínicas y farmacias cerca tuyo',
    'descripcion' => 'Encontrá profesionales, clínicas, hospitales, farmacias de turno y comercios de salud cerca tuyo, en toda la Argentina.',
    'imagen' => '', 'google' => '', 'bing' => '', 'paginas' => [],
  ];
  $j = @json_decode((string)@file_get_contents(__DIR__ . '/seo.json'), true);
  return $s = array_merge($def, is_array($j) ? $j : []);
}
function e(?string $t): string { return htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8'); }
function corto(string $t, int $n): string { $t = trim(preg_replace('/\s+/', ' ', $t)); return mb_strlen($t) > $n ? rtrim(mb_substr($t, 0, $n - 1)) . '…' : $t; }
function slug(?string $t): string {
  $t = mb_strtolower(trim((string)$t));
  $t = strtr($t, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n']);
  return trim(preg_replace('/[^a-z0-9]+/', '-', $t), '-');
}
function base(): string { return rtrim(S()['dominio'], '/'); }
// El sitio solo se indexa en el dominio principal (la beta y otras copias no compiten con él)
function principal(): bool {
  $h = strtolower(preg_replace('/^www\./', '', $_SERVER['HTTP_HOST'] ?? ''));
  $p = strtolower(preg_replace('/^www\./', '', (string)parse_url(base(), PHP_URL_HOST)));
  return $h !== '' && $h === $p;
}
function db(): ?PDO {
  static $pdo = false; global $CFG;
  if ($pdo !== false) return $pdo;
  $pdo = null;
  if (is_array($CFG) && !empty($CFG['db_name'])) {
    try {
      $pdo = new PDO("mysql:host={$CFG['db_host']};dbname={$CFG['db_name']};charset=utf8mb4", $CFG['db_user'], $CFG['db_pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT => 5,
      ]);
    } catch (Throwable $x) { $pdo = null; }
  }
  return $pdo;
}
function archivo(string $rel): string { global $RAIZ; $f = $RAIZ . '/' . ltrim($rel, '/'); return is_file($f) ? (string)file_get_contents($f) : ''; }
function html_out(string $html, int $code = 200): void {
  http_response_code($code);
  header('Content-Type: text/html; charset=utf-8');
  header('Cache-Control: public, max-age=300');
  echo $html; exit;
}

// Reemplaza título y descripción de una página del sitio y agrega canonical, redes, verificación y JSON-LD
function inyectar(string $html, array $m): string {
  if ($html === '') return $html;
  $s = S();
  $titulo = $m['titulo'] ?? $s['titulo'];
  $desc = $m['descripcion'] ?? $s['descripcion'];
  $img = $m['imagen'] ?? ($s['imagen'] ?: base() . '/og.png'); // Facebook, WhatsApp y X no muestran SVG
  $robots = (!principal() || !empty($m['noindex'])) ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  $head = '<meta name="robots" content="' . $robots . '"/>'
    . (!empty($m['canonical']) ? '<link rel="canonical" href="' . e($m['canonical']) . '"/>' : '')
    . '<meta property="og:type" content="' . e($m['og'] ?? 'website') . '"/><meta property="og:site_name" content="Salud Argentina"/><meta property="og:locale" content="es_AR"/>'
    . '<meta property="og:title" content="' . e($titulo) . '"/><meta property="og:description" content="' . e($desc) . '"/>'
    . (!empty($m['canonical']) ? '<meta property="og:url" content="' . e($m['canonical']) . '"/>' : '')
    . '<meta property="og:image" content="' . e($img) . '"/><meta name="twitter:card" content="summary_large_image"/>'
    . ($s['google'] ? '<meta name="google-site-verification" content="' . e($s['google']) . '"/>' : '')
    . ($s['bing'] ? '<meta name="msvalidate.01" content="' . e($s['bing']) . '"/>' : '');
  foreach ($m['jsonld'] ?? [] as $j) $head .= '<script type="application/ld+json">' . json_encode($j, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) . '</script>';
  $html = preg_replace('#<title>.*?</title>#s', '<title>' . e($titulo) . '</title>', $html, 1);
  $html = preg_replace('#<meta name="description" content="[^"]*"\s*/?>#', '<meta name="description" content="' . e($desc) . '"/>', $html, 1);
  return preg_replace('#</head>#', $head . '</head>', $html, 1);
}

// ---------- Datos de una ficha ----------
const DIAS_EN = ['Lun' => 'Monday', 'Mar' => 'Tuesday', 'Mié' => 'Wednesday', 'Jue' => 'Thursday', 'Vie' => 'Friday', 'Sáb' => 'Saturday', 'Dom' => 'Sunday'];
function tipo_schema(array $e): string {
  $t = $e['tipo'] ?? ''; $s = slug(($e['subtipo'] ?? '') . ' ' . ($e['categoria'] ?? ''));
  if ($t === 'farmacia' || str_contains($s, 'farmacia')) return 'Pharmacy';
  if ($t === 'profesional') return 'Physician';
  if (str_contains($s, 'hospital')) return 'Hospital';
  if (str_contains($s, 'optic')) return 'Optician';
  if ($t === 'centro') return 'MedicalClinic';
  return 'MedicalBusiness';
}
function ficha(string $id): ?array {
  $pdo = db(); if (!$pdo) return null;
  $n = (int)substr($id, 1);
  if ($id[0] === 'f') {
    $q = $pdo->prepare('SELECT * FROM farmacias WHERE id = ? AND ' . SIN_EJEMPLOS_F); $q->execute([$n]); $f = $q->fetch(); if (!$f) return null;
    $d = json_decode((string)($f['datos'] ?? ''), true) ?: [];
    return $d + ['tipo' => 'farmacia', 'subtipo' => 'farmacia', 'nombre' => $f['nombre'], 'categoria' => 'Farmacia', 'telefono' => $f['telefono'],
      'direccion' => $f['direccion'], 'zona' => $f['zona'], 'provincia' => $d['provincia'] ?? null, 'lat' => $f['lat'], 'lng' => $f['lng'], 'hours' => stripos((string)$f['horario'], 'turno') !== false ? '' : $f['horario']];
  }
  $q = $pdo->prepare('SELECT * FROM entidades WHERE id = ? AND ' . SIN_EJEMPLOS); $q->execute([$n]); $f = $q->fetch(); if (!$f) return null;
  $f = ubicar($f);
  $d = json_decode((string)($f['datos'] ?? ''), true) ?: [];
  unset($f['datos']);
  $f = array_merge($d, $f);
  // Dentro de otro lugar: el nombre y el link salen de la ficha de ese lugar, si tiene
  if ($f['tipo'] === 'profesional' || !is_array($f['dentro'] ?? null) || ($f['venta']['local'] ?? null) === false) unset($f['dentro']);
  elseif (!empty($f['dentro']['id'])) {
    $q = $pdo->prepare('SELECT nombre FROM entidades WHERE id = ?'); $q->execute([(int)$f['dentro']['id']]); $l = $q->fetchColumn();
    if ($l !== false) $f['dentro']['nombre'] = $l; else $f['dentro']['id'] = null;
  }
  return $f;
}
const SIN_EJEMPLOS = 'NOT ' . EJEMPLOS['entidades'];
const SIN_EJEMPLOS_F = 'NOT ' . EJEMPLOS['farmacias'];
function ficha_meta(string $id, array $e): array {
  $url = base() . "/ficha/$id/";
  $lugar = implode(', ', array_filter([$e['zona'] ?? '', $e['provincia'] ?? '']));
  $cat = $e['categoria'] ?: (SUBTIPOS[$e['subtipo'] ?? ''][1] ?? ($e['tipo'] === 'profesional' ? 'Profesional de la salud' : 'Salud'));
  $guia = $e['tipo'] === 'farmacia' ? 'Farmacias' : (SUBTIPOS[$e['subtipo'] ?? ''][0] ?? $e['categoria']);
  $titulo = corto($e['nombre'] . ' · ' . $cat . ($e['zona'] ? ' en ' . $e['zona'] : ''), 60) . ' | Salud Argentina';
  $extra = [];
  if (!empty($e['dentro']['nombre'])) $extra[] = 'en ' . implode(', ', array_filter([$e['dentro']['nombre'], $e['dentro']['detalle'] ?? '']));
  if (!empty($e['direccion'])) $extra[] = 'Dirección: ' . $e['direccion'];
  if (!empty($e['horarios']) || !empty($e['hours'])) $extra[] = 'horarios';
  if (!empty($e['insurances'])) $extra[] = 'obras sociales';
  $desc = corto(($e['bio'] ?? '') ?: ($e['nombre'] . ': ' . mb_strtolower($cat) . ($lugar ? " en $lugar" : '') . '. ' . ($extra ? ucfirst(implode(', ', $extra)) . ', ' : '') . 'teléfono y cómo llegar.'), 155);
  $j = ['@context' => 'https://schema.org', '@type' => tipo_schema($e), '@id' => $url . '#lugar', 'name' => $e['nombre'], 'url' => $url];
  if ($e['tipo'] === 'profesional' && $e['categoria']) $j['medicalSpecialty'] = $e['categoria'];
  if (!empty($e['bio'])) $j['description'] = corto((string)$e['bio'], 300);
  if (!empty($e['telefono'])) $j['telephone'] = $e['telefono'];
  if (!empty($e['direccion']) || $lugar) $j['address'] = array_filter(['@type' => 'PostalAddress', 'streetAddress' => $e['direccion'] ?? null,
    'addressLocality' => $e['zona'] ?? null, 'addressRegion' => $e['provincia'] ?? null, 'addressCountry' => 'AR']);
  if (is_numeric($e['lat'] ?? null) && is_numeric($e['lng'] ?? null)) $j['geo'] = ['@type' => 'GeoCoordinates', 'latitude' => (float)$e['lat'], 'longitude' => (float)$e['lng']];
  if (!empty($e['dentro']['nombre'])) $j['containedInPlace'] = ['@type' => 'Place', 'name' => $e['dentro']['nombre']] + (!empty($e['dentro']['id']) ? ['url' => base() . '/ficha/e' . (int)$e['dentro']['id'] . '/'] : []);
  $fotos = array_values(array_filter((array)($e['fotos'] ?? []), 'is_string'));
  if ($fotos) $j['image'] = array_map(fn($f) => str_starts_with($f, 'http') ? $f : base() . $f, array_slice($fotos, 0, 5));
  if (preg_match('/24\s*h/i', (string)($e['hours'] ?? ''))) {
    $j['openingHoursSpecification'] = [['@type' => 'OpeningHoursSpecification', 'dayOfWeek' => array_values(DIAS_EN), 'opens' => '00:00', 'closes' => '23:59']];
  } elseif (is_array($e['horarios'] ?? null)) {
    foreach (DIAS_EN as $es => $en) {
      $v = $e['horarios'][$es] ?? null; if (!$v) continue;
      foreach (is_array($v[0] ?? null) ? $v : [$v] as $fr) if (count($fr) === 2) $j['openingHoursSpecification'][] = ['@type' => 'OpeningHoursSpecification', 'dayOfWeek' => $en, 'opens' => $fr[0], 'closes' => $fr[1]];
    }
  }
  if (!empty($e['insurances'])) $j['paymentAccepted'] = implode(', ', array_slice((array)$e['insurances'], 0, 20));
  $same = array_values(array_filter([$e['web'] ?? null, !empty($e['instagram']) ? 'https://www.instagram.com/' . ltrim((string)$e['instagram'], '@') . '/' : null],
    fn($u) => is_string($u) && preg_match('#^https?://#', $u)));
  if ($same) $j['sameAs'] = $same;
  $migas = [['Inicio', base() . '/']];
  if ($guia) $migas[] = [$guia, base() . '/guia/' . slug($guia) . '/'];
  if ($guia && $e['zona']) $migas[] = [$e['zona'], base() . '/guia/' . slug($guia) . '/' . slug($e['provincia'] ?: 'Mendoza') . '/' . slug($e['zona']) . '/'];
  $migas[] = [$e['nombre'], $url];
  return ['titulo' => $titulo, 'descripcion' => $desc, 'canonical' => $url, 'og' => 'profile', 'imagen' => $j['image'][0] ?? null, 'jsonld' => [$j, migas($migas)]];
}
function migas(array $m): array {
  return ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => array_map(fn($x, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $x[0], 'item' => $x[1]], $m, array_keys($m))];
}

// ---------- Guías: /guia/{categoria}/{provincia}/{zona}/ ----------
const SUBTIPOS = ['hospital' => ['Hospitales', 'Hospital'], 'clinica' => ['Clínicas', 'Clínica'], 'salita' => ['Salitas y centros de salud', 'Centro de salud'],
  'centro' => ['Centros médicos', 'Centro médico'], 'vacunatorio' => ['Vacunatorios', 'Vacunatorio'], 'geriatrico' => ['Geriátricos y residencias', 'Geriátrico'], 'maternidad' => ['Maternidades', 'Maternidad'], 'consultorio' => ['Consultorios', 'Consultorio'], 'guardia' => ['Guardias', 'Guardia']];
// Farmacias de turno de hoy por zona, del cronograma oficial (turnos.json, lo arma scripts/turnos.py)
function turnos_de_hoy(): array {
  static $t = null; if ($t !== null) return $t;
  $hoy = new DateTime('now', new DateTimeZone('America/Argentina/Buenos_Aires'));
  $j = json_decode((string)@file_get_contents(__DIR__ . '/../turnos.json'), true) ?: [];
  $t = [];
  foreach ($j['meses'][$hoy->format('Y-m')] ?? [] as $z)
    if ($f = $z['dias'][$hoy->format('j')] ?? []) $t[] = ['zona' => $z['departamento'], 'lugar' => $z['zona'], 'nota' => $z['nota'], 'farmacias' => $f];
  return $t;
}
function grupos(): array {
  static $g = null; if ($g !== null) return $g;
  $pdo = db(); if (!$pdo) return $g = [];
  $g = $pdo->query("SELECT categoria, provincia, zona, COUNT(*) n, SUM(tipo = 'profesional') prof FROM entidades WHERE " . SIN_EJEMPLOS . " AND categoria <> '' AND categoria IS NOT NULL GROUP BY categoria, provincia, zona")->fetchAll();
  // Profesionales por especialidad general: «Cardiología y vascular» reúne a todos los cardiólogos (aunque su subcategoría sea otra)
  foreach ($pdo->query("SELECT SUBSTRING_INDEX(categoria, ' / ', 1) categoria, provincia, zona, COUNT(*) n, COUNT(*) prof FROM entidades WHERE " . SIN_EJEMPLOS . " AND tipo = 'profesional' AND categoria <> '' AND categoria IS NOT NULL GROUP BY 1, provincia, zona") as $r) $g[] = $r;
  // Por tipo de lugar: «Hospitales en Maipú», «Clínicas en Godoy Cruz»
  foreach ($pdo->query("SELECT subtipo, provincia, zona, COUNT(*) n FROM entidades WHERE " . SIN_EJEMPLOS . " AND subtipo IS NOT NULL AND subtipo <> '' GROUP BY subtipo, provincia, zona") as $r)
    if (isset(SUBTIPOS[$r['subtipo']])) $g[] = ['categoria' => SUBTIPOS[$r['subtipo']][0], 'provincia' => $r['provincia'], 'zona' => $r['zona'], 'n' => $r['n'], 'prof' => 0, 'sub' => $r['subtipo']];
  // Farmacias (y las de turno) también tienen su guía por zona
  $prov = "COALESCE(JSON_UNQUOTE(JSON_EXTRACT(datos, '$.provincia')), 'Mendoza')";
  foreach ($pdo->query("SELECT 'Farmacias' categoria, $prov provincia, zona, COUNT(*) n, 0 prof FROM farmacias WHERE " . SIN_EJEMPLOS_F . " AND zona <> '' GROUP BY 2, zona") as $r) $g[] = $r;
  foreach (turnos_de_hoy() as $z) $g[] = ['categoria' => 'Farmacias de turno', 'provincia' => 'Mendoza', 'zona' => $z['zona'], 'n' => count($z['farmacias']), 'prof' => 0];
  return $g;
}
// Cómo lo busca la gente: «Cardiología» → «Cardiólogos», «Pediatría» → «Pediatras»
function como_se_busca(string $cat, bool $prof): string {
  if (!$prof) return $cat;
  $fijos = ['pediatria' => 'Pediatras', 'psiquiatria' => 'Psiquiatras', 'nutricion' => 'Nutricionistas', 'clinica-medica' => 'Médicos clínicos',
    'medicina-general' => 'Médicos generalistas', 'medicina-familiar' => 'Médicos de familia', 'obstetricia' => 'Obstetras', 'ginecologia-y-obstetricia' => 'Ginecólogos y obstetras',
    'cirugia-general' => 'Cirujanos generales', 'cirugia-plastica' => 'Cirujanos plásticos', 'kinesiologia-y-fisiatria' => 'Kinesiólogos', 'odontologia' => 'Odontólogos (dentistas)',
    'cardiologia-y-vascular' => 'Cardiólogos', 'enfermeria' => 'Enfermeros', 'fonoaudiologia' => 'Fonoaudiólogos', 'psicopedagogia' => 'Psicopedagogos', 'terapia-ocupacional' => 'Terapistas ocupacionales'];
  $k = slug($cat);
  if (isset($fijos[$k])) return $fijos[$k];
  if (preg_match('/^(\S+)olog[ií]a$/u', trim($cat), $m)) return $m[1] . 'ólogos';
  return $cat;
}
function guia(string $ruta): void {
  $p = array_values(array_filter(explode('/', trim($ruta, '/'))));
  $p = array_map('slug', $p);
  $cats = []; $sel = [];
  foreach (grupos() as $g) {
    $cs = slug($g['categoria']); $ps = slug($g['provincia']); $zs = slug($g['zona']);
    $cats[$cs] = ['nombre' => como_se_busca($g['categoria'], ($cats[$cs]['prof'] ?? 0) + $g['prof'] > 0), 'n' => ($cats[$cs]['n'] ?? 0) + $g['n'], 'prof' => ($cats[$cs]['prof'] ?? 0) + $g['prof']];
    if (isset($p[0]) && $cs === $p[0] && (!isset($p[1]) || $ps === $p[1]) && (!isset($p[2]) || $zs === $p[2])) $sel[] = $g;
  }
  $s = S();
  if (!$p) { // índice de guías
    uasort($cats, fn($a, $b) => $b['n'] <=> $a['n']);
    $links = array_map(fn($k, $c) => ['/guia/' . $k . '/', $c['nombre'], $c['n']], array_keys($cats), $cats);
    pagina_guia('Guía de salud de Argentina: especialidades y lugares', 'Todas las especialidades, clínicas, hospitales, centros de salud y farmacias, ordenados por provincia y zona.',
      'Guía de salud', '/guia/', [['Inicio', '/'], ['Guía', '/guia/']], [], ['Especialidades y tipos de lugar' => $links], count($cats) > 0);
  }
  if (!$sel && ($p[0] ?? '') === 'farmacias-de-turno') pagina_guia('Farmacias de turno en Mendoza', 'Elegí el día y tu zona en el buscador para ver las farmacias de turno.', 'Farmacias de turno', '/guia/farmacias-de-turno/',
    [['Inicio', '/'], ['Guía', '/guia/'], ['Farmacias de turno', '/guia/farmacias-de-turno/']], [], [], false);
  if (!$sel && $p[0] === 'farmacias') pagina_guia('Farmacias', 'Todavía no hay farmacias cargadas acá. Las estamos sumando.', 'Farmacias', '/guia/' . $p[0] . '/', [['Inicio', '/'], ['Guía', '/guia/']], [], [], false);
  if (!$sel) pagina_guia('No encontramos esta guía', 'Probá con el buscador.', 'No encontramos esta guía', '/guia/', [['Inicio', '/'], ['Guía', '/guia/']], [], [], false, 404);
  $cat = $sel[0]['categoria']; $prov = isset($p[1]) ? $sel[0]['provincia'] : null; $zona = isset($p[2]) ? $sel[0]['zona'] : null;
  $donde = $zona ? "$zona, $prov" : ($prov ?: 'Argentina');
  $total = array_sum(array_column($sel, 'n'));
  $migas = [['Inicio', '/'], ['Guía', '/guia/'], [$cat, '/guia/' . $p[0] . '/']];
  if ($prov) $migas[] = [$prov, '/guia/' . $p[0] . '/' . $p[1] . '/'];
  if ($zona) $migas[] = [$zona, '/guia/' . $p[0] . '/' . $p[1] . '/' . $p[2] . '/'];
  $listas = [];
  if (!$zona) { // subzonas
    $sub = [];
    foreach ($sel as $g) {
      $k = $prov ? $g['zona'] : $g['provincia']; if (!$k) continue;
      $u = '/guia/' . $p[0] . '/' . slug($g['provincia']) . '/' . ($prov ? slug($g['zona']) . '/' : '');
      $sub[$u] = [$u, $k, ($sub[$u][2] ?? 0) + $g['n']];
    }
    uasort($sub, fn($a, $b) => $b[2] <=> $a[2]);
    $listas[$prov ? "Por zona en $prov" : 'Por provincia'] = array_values($sub);
  }
  // Fichas del lugar (hasta 60, primero las verificadas y con más datos)
  $farm = in_array($cat, ['Farmacias', 'Farmacias de turno'], true);
  $items = [];
  if ($cat === 'Farmacias de turno') {
    $q = null;
    foreach (turnos_de_hoy() as $z) if (!$zona || $z['zona'] === $zona) foreach ($z['farmacias'] as $f)
      $items[] = ['pre' => '', 'id' => 0, 'nombre' => "Farmacia {$f['n']}", 'direccion' => ['noche' => 'Día y noche', '24' => 'Hasta las 24 hs', '22' => 'Hasta las 22 hs'][$f['h']] ?? $z['nota'], 'zona' => $z['lugar'], 'telefono' => '', 'verificado' => 1];
  } elseif ($farm) {
    $w = ['1'];
    $a = [];
    if ($prov) { $w[] = "COALESCE(JSON_UNQUOTE(JSON_EXTRACT(datos, '$.provincia')), 'Mendoza') = ?"; $a[] = $prov; }
    if ($zona) { $w[] = 'zona = ?'; $a[] = $zona; }
    $q = db()->prepare("SELECT 'f' pre, id, nombre, direccion, zona, telefono, 0 verificado FROM farmacias WHERE " . SIN_EJEMPLOS_F . ' AND ' . implode(' AND ', $w) . ' ORDER BY nombre LIMIT 60');
  } else {
    // Una categoría general («Cardiología y vascular») incluye sus subcategorías («Cardiología / …») y las fichas con varias especialidades («… · …»)
    $w = !empty($sel[0]['sub']) ? ['subtipo = ?'] : ['(categoria = ? OR categoria LIKE ? OR categoria LIKE ?)']; $a = !empty($sel[0]['sub']) ? [$sel[0]['sub']] : [$cat, $cat . ' / %', '% · ' . $cat . '%'];
    if ($prov) { $w[] = 'provincia = ?'; $a[] = $prov; }
    if ($zona) { $w[] = 'zona = ?'; $a[] = $zona; }
    $q = db()->prepare("SELECT 'e' pre, id, nombre, direccion, zona, telefono, verificado FROM entidades WHERE " . SIN_EJEMPLOS . ' AND ' . implode(' AND ', $w)
      . ' ORDER BY verificado DESC, (telefono IS NOT NULL AND telefono <> \'\') DESC, nombre LIMIT 60');
  }
  if ($q) { $q->execute($a); $items = $q->fetchAll(); }
  if ($zona) { // otras especialidades en la misma zona
    $otras = [];
    foreach (grupos() as $g) if ($g['zona'] === $zona && $g['provincia'] === $prov && $g['categoria'] !== $cat)
      $otras[] = ['/guia/' . slug($g['categoria']) . '/' . $p[1] . '/' . $p[2] . '/', como_se_busca($g['categoria'], $g['prof'] > 0), $g['n']];
    usort($otras, fn($a, $b) => $b[2] <=> $a[2]);
    if ($otras) $listas["Más en $zona"] = array_slice($otras, 0, 30);
  }
  $prof = array_sum(array_column($sel, 'prof')) > 0;
  $busca = como_se_busca($cat, $prof);
  $titulo = "$busca en $donde";
  if ($cat === 'Farmacias de turno') $desc = corto("Farmacias de turno hoy en $donde, por zona, según el cronograma del Ministerio de Salud de Mendoza.", 155);
  elseif ($farm) $desc = corto("$total farmacias en $donde con dirección, teléfono, horarios y mapa en Salud Argentina.", 155);
  else $desc = corto("$total " . ($prof ? ($total === 1 ? 'profesional' : 'profesionales') : ($total === 1 ? 'lugar' : 'lugares')) . " de " . mb_strtolower($cat)
    . " en $donde: " . ($prof ? 'matrícula, obras sociales, horarios, dónde atiende' : 'dirección, teléfono, horarios, obras sociales') . ' y mapa. Encontrá el más cerca tuyo.', 155);
  pagina_guia($titulo, $desc, $titulo, end($migas)[1], $migas, $items, $listas, $total >= 2 || !$zona || $farm);
}
function pagina_guia(string $titulo, string $desc, string $h1, string $ruta, array $migas, array $items, array $listas, bool $indexar, int $code = 200): void {
  $s = S(); $canon = base() . $ruta;
  $ld = [migas(array_map(fn($m) => [$m[0], base() . $m[1]], $migas))];
  if ($items && $items[0]['id']) $ld[] = ['@context' => 'https://schema.org', '@type' => 'ItemList', 'name' => $h1, 'numberOfItems' => count($items),
    'itemListElement' => array_map(fn($it, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'url' => base() . '/ficha/' . $it['pre'] . $it['id'] . '/', 'name' => $it['nombre']], $items, array_keys($items))];
  $robots = (!principal() || !$indexar) ? 'noindex, follow' : 'index, follow';
  ob_start(); ?>
<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title><?= e(corto($titulo, 60)) ?> | Salud Argentina</title><meta name="description" content="<?= e($desc) ?>"/><meta name="robots" content="<?= $robots ?>"/>
<link rel="canonical" href="<?= e($canon) ?>"/><meta property="og:title" content="<?= e($titulo) ?>"/><meta property="og:description" content="<?= e($desc) ?>"/><meta property="og:url" content="<?= e($canon) ?>"/><meta property="og:locale" content="es_AR"/><meta property="og:image" content="<?= e($s['imagen'] ?: base() . '/og.png') ?>"/>
<?= $s['google'] ? '<meta name="google-site-verification" content="' . e($s['google']) . '"/>' : '' ?><?= $s['bing'] ? '<meta name="msvalidate.01" content="' . e($s['bing']) . '"/>' : '' ?>
<script src="/medir.js" defer></script><link rel="manifest" href="/manifest.webmanifest"/><link rel="icon" href="/icon.svg"/><meta name="theme-color" content="#13213B"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Fraunces:ital,wght@1,500&display=swap" rel="stylesheet"/>
<?php foreach ($ld as $j) echo '<script type="application/ld+json">' . json_encode($j, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) . '</script>'; ?>
<style>
:root{--n:#13213B;--m:#3DDC97;--c:#1C8FC7;--bg:#f8fafc;--tx:#0f172a;--card:#fff;--mu:#64748b;--bd:#e2e8f0}
.dark{--bg:#020617;--tx:#f1f5f9;--card:#0f172a;--mu:#94a3b8;--bd:#1e293b}
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;background:var(--bg);color:var(--tx);line-height:1.5}
a{color:inherit}header{background:var(--n);color:#fff}header .w{display:flex;align-items:center;justify-content:space-between;gap:8px}
.w{max-width:1100px;margin:0 auto;padding:14px 18px}.logo img{display:block;height:40px;width:auto}
.bt{background:none;border:1px solid #ffffff44;color:#fff;border-radius:10px;padding:6px 10px;font-weight:700;cursor:pointer}
nav.m{font-size:.85em;color:var(--mu)}nav.m a{text-decoration:none}h1{font-size:1.9em;line-height:1.15;margin:.3em 0}h1 i{font-family:Fraunces,serif;color:var(--c)}
.lead{color:var(--mu);max-width:65ch}.cta{display:inline-block;margin:6px 6px 0 0;padding:10px 16px;border-radius:12px;background:var(--m);color:var(--n);font-weight:800;text-decoration:none}
.cta.s{background:var(--card);color:var(--tx);border:1px solid var(--bd)}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin:18px 0}
.it{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:14px}.it h3{margin:0 0 4px;font-size:1em}.it p{margin:2px 0;color:var(--mu);font-size:.9em}
.ok{color:#059669;font-weight:700;font-size:.8em}h2{font-size:1.15em;margin-top:28px}
.ch{display:flex;flex-wrap:wrap;gap:8px}.ch a{background:var(--card);border:1px solid var(--bd);border-radius:999px;padding:6px 12px;text-decoration:none;font-size:.9em}.ch small{color:var(--mu)}
footer{margin-top:40px;border-top:1px solid var(--bd);color:var(--mu);font-size:.85em}
</style>
<script>try{var d=localStorage.getItem("sa_guia_dark");if(d==="1"||(d===null&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark");document.documentElement.style.fontSize=(localStorage.getItem("sa_guia_aa")||"16")+"px"}catch(e){}</script>
</head><body>
<header><div class="w"><a class="logo" href="/"><img src="/logo.svg" alt="Salud Argentina" height="40"/></a><span>
<button class="bt" aria-label="Achicar texto" onclick="aa(-1)">A−</button> <button class="bt" aria-label="Agrandar texto" onclick="aa(1)">A+</button> <button class="bt" aria-label="Modo claro u oscuro" onclick="tema()">◐</button></span></div></header>
<main class="w">
<nav class="m" aria-label="Migas"><?= implode(' › ', array_map(fn($m) => '<a href="' . e($m[1]) . '">' . e($m[0]) . '</a>', $migas)) ?></nav>
<h1><?= e($h1) ?></h1>
<p class="lead"><?= e($desc) ?></p>
<?php if (str_starts_with($ruta, '/guia/farmacias-de-turno/')): ?><a class="cta" href="/buscar/?tipo=farmacias&amp;turno=1">Elegir día y zona</a><?php else: ?><a class="cta" href="/mapa/?q=<?= rawurlencode($migas[2][0] ?? '') ?>">Ver en el mapa cerca mío</a><a class="cta s" href="/buscar/?q=<?= rawurlencode($migas[2][0] ?? '') ?>">Buscar y filtrar</a><?php endif; ?>
<?php if ($items): ?><div class="g">
<?php foreach ($items as $it): ?><article class="it"><h3><?php if ($it['id']): ?><a href="/ficha/<?= $it['pre'] . (int)$it['id'] ?>/"><?= e($it['nombre']) ?></a><?php else: ?><a href="https://www.google.com/maps/search/?api=1&amp;query=<?= rawurlencode($it['nombre'] . ', ' . $it['zona'] . ', Mendoza') ?>" target="_blank" rel="noopener"><?= e($it['nombre']) ?></a><?php endif; ?></h3>
<?php if ($it['verificado']): ?><span class="ok"><?= $it['id'] ? '✓ Verificado' : '● De turno hoy' ?></span><?php endif; ?>
<p><?= e(implode(' · ', array_filter([$it['direccion'], $it['zona']]))) ?></p><?php if ($it['telefono']): ?><p>Tel. <?= e($it['telefono']) ?></p><?php endif; ?></article>
<?php endforeach; ?></div><?php endif; ?>
<?php foreach ($listas as $t => $ls): if (!$ls) continue; ?><h2><?= e($t) ?></h2><div class="ch">
<?php foreach ($ls as $l): ?><a href="<?= e($l[0]) ?>"><?= e($l[1]) ?> <small><?= (int)$l[2] ?></small></a><?php endforeach; ?></div><?php endforeach; ?>
</main>
<footer><div class="w">Datos públicos del Ministerio de Salud (REFES) y de cada profesional o lugar. ¿Es tu lugar? Entrá a su ficha y tocá "Pedir administrar". · <a href="/privacidad/">Privacidad</a> · <a href="/terminos/">Términos</a> · <a href="/arrepentimiento/">Botón de arrepentimiento</a> · <a href="/">Salud Argentina</a></div></footer>
<script>function aa(d){var r=document.documentElement,v=Math.min(22,Math.max(13,parseInt(r.style.fontSize||16)+d));r.style.fontSize=v+"px";try{localStorage.setItem("sa_guia_aa",v)}catch(e){}}
function tema(){var r=document.documentElement;r.classList.toggle("dark");try{localStorage.setItem("sa_guia_dark",r.classList.contains("dark")?"1":"0")}catch(e){}}</script>
</body></html>
<?php html_out((string)ob_get_clean(), $code);
}

// ---------- Sitemap y robots ----------
function xml(string $x): void { header('Content-Type: application/xml; charset=utf-8'); header('Cache-Control: public, max-age=3600'); echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . $x; exit; }
const POR_MAPA = 40000;
function guias_indexables(): array {
  $u = []; $cats = []; $provs = [];
  foreach (grupos() as $g) {
    $c = slug($g['categoria']); $cats[$c] = 1;
    if ($g['provincia']) $provs["$c/" . slug($g['provincia'])] = 1;
    if ($g['provincia'] && $g['zona'] && ($g['n'] >= 2 || str_starts_with($c, 'farmacias'))) $u[] = "$c/" . slug($g['provincia']) . '/' . slug($g['zona']);
  }
  return array_merge(['', ...array_keys($cats)], array_keys($provs), $u);
}
function sitemap(string $cual, int $p): void {
  $b = base(); $pdo = db();
  if ($cual === 'index') {
    $n = $pdo ? (int)$pdo->query('SELECT COUNT(*) FROM entidades')->fetchColumn() : 0;
    $x = '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>' . $b . '/sitemap-paginas.xml</loc></sitemap><sitemap><loc>' . $b . '/sitemap-guias.xml</loc></sitemap>';
    for ($i = 1; $i <= max(1, (int)ceil($n / POR_MAPA)); $i++) $x .= "<sitemap><loc>$b/sitemap-fichas-$i.xml</loc></sitemap>";
    if ($pdo && (int)$pdo->query('SELECT COUNT(*) FROM farmacias WHERE ' . SIN_EJEMPLOS_F)->fetchColumn()) $x .= "<sitemap><loc>$b/sitemap-farmacias.xml</loc></sitemap>";
    xml($x . '</sitemapindex>');
  }
  $urls = [];
  if ($cual === 'paginas') foreach (['', 'buscar/', 'mapa/', 'mercado/', 'profesionales/', 'guia/', 'privacidad/', 'terminos/', 'arrepentimiento/'] as $r) $urls[] = "$b/$r";
  elseif ($cual === 'guias') foreach (guias_indexables() as $r) $urls[] = "$b/guia/" . ($r === '' ? '' : "$r/");
  elseif ($cual === 'fichas' && $pdo) {
    $q = $pdo->query('SELECT id, DATE(creado) d FROM entidades WHERE ' . SIN_EJEMPLOS . ' ORDER BY id LIMIT ' . POR_MAPA . ' OFFSET ' . (max(0, $p - 1) * POR_MAPA));
    foreach ($q as $r) $urls[] = [$b . '/ficha/e' . $r['id'] . '/', $r['d']];
  } elseif ($cual === 'farmacias' && $pdo) foreach ($pdo->query('SELECT id FROM farmacias WHERE ' . SIN_EJEMPLOS_F . ' ORDER BY id') as $r) $urls[] = $b . '/ficha/f' . $r['id'] . '/';
  $x = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
  foreach ($urls as $u) $x .= is_array($u) ? '<url><loc>' . e($u[0]) . '</loc>' . ($u[1] ? '<lastmod>' . $u[1] . '</lastmod>' : '') . '</url>' : '<url><loc>' . e($u) . '</loc></url>';
  xml($x . '</urlset>');
}

// ---------- Rutas ----------
try {
  if (isset($_GET['robots'])) {
    header('Content-Type: text/plain; charset=utf-8');
    if (!principal()) { echo "User-agent: *\nDisallow: /\n"; exit; }
    echo "User-agent: *\nAllow: /\nDisallow: /panel/\nDisallow: /admin/\nDisallow: /api/\nDisallow: /clave/\nDisallow: /registro/\n\nSitemap: " . base() . "/sitemap.xml\n"; exit;
  }
  if (isset($_GET['sitemap'])) sitemap(preg_replace('/[^a-z]/', '', (string)$_GET['sitemap']), (int)($_GET['p'] ?? 1));
  if (isset($_GET['guia'])) guia((string)$_GET['guia']);
  if (isset($_GET['ficha']) && preg_match('/^[ef]\d{1,9}$/', (string)$_GET['ficha'])) {
    $id = (string)$_GET['ficha'];
    $tpl = archivo("ficha/$id/index.html") ?: archivo('ficha/e0/index.html');
    $e = null; try { $e = ficha($id); } catch (Throwable $x) { error_log((string)$x); }
    if (!$e) html_out(inyectar($tpl, ['noindex' => true]), archivo("ficha/$id/index.html") || !db() ? 200 : 404);
    // Las fichas de la base usan la plantilla neutra: así Google no lee en el HTML los datos de una ficha de ejemplo
    $tpl = archivo('ficha/e0/index.html') ?: $tpl;
    $m = ficha_meta($id, $e);
    html_out(inyectar($tpl, $m));
  }
  if (isset($_GET['pagina'])) {
    $pg = preg_replace('/[^a-z]/', '', (string)$_GET['pagina']);
    $rutas = ['inicio' => '', 'buscar' => 'buscar/', 'mapa' => 'mapa/', 'mercado' => 'mercado/', 'profesionales' => 'profesionales/'];
    if (!isset($rutas[$pg])) html_out(archivo('404.html'), 404);
    $s = S(); $o = $s['paginas'][$pg] ?? [];
    $def = [
      'inicio' => [$s['titulo'], $s['descripcion']],
      'buscar' => ['Buscar médicos, clínicas, farmacias y productos de salud | Salud Argentina', 'Buscá profesionales, especialidades, clínicas, hospitales, farmacias y productos. Ordená por más cerca, abiertos ahora, de turno y con stock.'],
      'mapa' => ['Mapa de salud: médicos, guardias y farmacias de turno cerca tuyo | Salud Argentina', 'Mirá en el mapa los profesionales, clínicas, hospitales, salitas y farmacias de turno más cerca tuyo, en toda la Argentina.'],
      'mercado' => ['Market de salud: farmacia, ortopedia e insumos | Salud Argentina', 'Productos de farmacia, ortopedia, óptica e insumos médicos de comercios cerca tuyo. Compará precios, stock y quién está abierto.'],
      'profesionales' => ['Profesionales de la salud por especialidad y zona | Salud Argentina', 'Médicos, psicólogos, kinesiólogos y más profesionales de la salud, con matrícula, obras sociales, horarios y dónde atienden.'],
    ][$pg];
    $m = ['canonical' => base() . '/' . $rutas[$pg], 'titulo' => ($o['titulo'] ?? '') ?: $def[0], 'descripcion' => ($o['descripcion'] ?? '') ?: $def[1]];
    if ($pg === 'inicio') $m['jsonld'] = [
      ['@context' => 'https://schema.org', '@type' => 'WebSite', 'name' => 'Salud Argentina', 'url' => base() . '/', 'inLanguage' => 'es-AR',
        'potentialAction' => ['@type' => 'SearchAction', 'target' => base() . '/buscar/?q={search_term_string}', 'query-input' => 'required name=search_term_string']],
      ['@context' => 'https://schema.org', '@type' => 'Organization', 'name' => 'Salud Argentina', 'url' => base() . '/', 'logo' => base() . '/icon.svg',
        'sameAs' => ['https://www.instagram.com/saludargentina.com.ar/']],
    ];
    html_out(inyectar(archivo($rutas[$pg] . 'index.html'), $m));
  }
  html_out(archivo('index.html'));
} catch (Throwable $x) {
  error_log((string)$x);
  $id = preg_replace('/[^a-z0-9]/', '', (string)($_GET['ficha'] ?? ''));
  $pg = preg_replace('/[^a-z]/', '', (string)($_GET['pagina'] ?? ''));
  if ($id !== '') html_out(archivo("ficha/$id/index.html") ?: archivo('ficha/e0/index.html'));
  html_out(archivo(in_array($pg, ['buscar', 'mapa', 'mercado', 'profesionales'], true) ? "$pg/index.html" : 'index.html'));
}
