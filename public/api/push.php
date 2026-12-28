<?php
// Avisos push (Web Push con VAPID) para los recordatorios de remedios.
// Privacidad: guardamos solo la dirección de aviso del navegador y los horarios (hora, días, hasta cuándo).
// Nunca el nombre del remedio ni datos de la persona. El aviso se manda VACÍO (sin contenido) y el
// service worker del sitio muestra un texto genérico: "Hora de tu medicación".
declare(strict_types=1);

// Solo aceptamos direcciones de los servicios de push de los navegadores (Chrome, Firefox, Edge, Safari)
const PUSH_HOSTS = '/^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.apple\.com)$/i';

function push_tablas(): void {
  static $ok = false; if ($ok) return; $ok = true;
  db()->exec("CREATE TABLE IF NOT EXISTS push_subs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    endpoint_hash CHAR(64) NOT NULL UNIQUE,
    endpoint VARCHAR(800) NOT NULL,
    horarios VARCHAR(4000) NOT NULL DEFAULT '[]',
    tz VARCHAR(40) NOT NULL DEFAULT 'America/Argentina/Buenos_Aires',
    enviados VARCHAR(4000) NOT NULL DEFAULT '[]',
    actualizado TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  // Tablas creadas antes: más lugar para las tomas ya avisadas (de ayer y de hoy)
  $c = db()->query("SHOW COLUMNS FROM push_subs LIKE 'enviados'")->fetch();
  if ($c && strtolower($c['Type']) === 'varchar(2000)') db()->exec("ALTER TABLE push_subs MODIFY enviados VARCHAR(4000) NOT NULL DEFAULT '[]'");
  db()->exec("CREATE TABLE IF NOT EXISTS push_claves (
    id TINYINT UNSIGNED PRIMARY KEY,
    privada TEXT NOT NULL,
    publica VARCHAR(120) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
}

function b64u(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }

// Claves VAPID: se crean solas la primera vez y quedan en la base (nunca en el repositorio, que es público)
function push_claves(): array {
  push_tablas();
  $k = db()->query('SELECT privada, publica FROM push_claves WHERE id = 1')->fetch();
  if ($k) return $k;
  $p = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]);
  openssl_pkey_export($p, $pem);
  $d = openssl_pkey_get_details($p)['ec'];
  $pub = b64u("\x04" . str_pad($d['x'], 32, "\0", STR_PAD_LEFT) . str_pad($d['y'], 32, "\0", STR_PAD_LEFT));
  db()->prepare('INSERT IGNORE INTO push_claves (id, privada, publica) VALUES (1, ?, ?)')->execute([$pem, $pub]);
  return db()->query('SELECT privada, publica FROM push_claves WHERE id = 1')->fetch();
}

function push_endpoint_ok(string $e): bool {
  $u = parse_url($e);
  return strlen($e) <= 800 && ($u['scheme'] ?? '') === 'https' && preg_match(PUSH_HOSTS, $u['host'] ?? '') === 1;
}

// Limpia los horarios que manda el sitio: [{h:"08:00", d:[0..6], hasta:"2027-01-31"}]
function push_horarios($lista): array {
  $out = [];
  foreach (array_slice(is_array($lista) ? $lista : [], 0, 60) as $x) {
    if (!is_array($x) || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', (string)($x['h'] ?? ''))) continue;
    $d = array_values(array_unique(array_filter(array_map('intval', (array)($x['d'] ?? [])), fn($n) => $n >= 0 && $n <= 6)));
    sort($d);
    $hasta = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($x['hasta'] ?? '')) ? $x['hasta'] : '';
    $out[] = ['h' => $x['h'], 'd' => $d ?: [0, 1, 2, 3, 4, 5, 6], 'hasta' => $hasta];
  }
  return array_values(array_unique($out, SORT_REGULAR));
}

function push_guardar(array $b): void {
  push_tablas();
  $e = (string)($b['endpoint'] ?? '');
  if (!push_endpoint_ok($e)) fail('Dirección de aviso no válida');
  $tz = in_array($b['tz'] ?? '', timezone_identifiers_list(), true) ? $b['tz'] : 'America/Argentina/Buenos_Aires';
  $nuevos = push_horarios($b['horarios'] ?? []);
  $q = db()->prepare('SELECT horarios, enviados FROM push_subs WHERE endpoint_hash = ?'); $q->execute([hash('sha256', $e)]); $antes = $q->fetch() ?: [];
  // Horario recién agregado cuya hora ya pasó: el primer aviso es el de la próxima toma, no el de hace un rato
  $horas = array_column(json_decode($antes['horarios'] ?? '[]', true) ?: [], 'h');
  $hechos = json_decode($antes['enviados'] ?? '[]', true) ?: [];
  $ahora = new DateTimeImmutable('now', new DateTimeZone($tz));
  foreach ($nuevos as $x) {
    if (in_array($x['h'], $horas, true)) continue;
    $hechos[] = $ahora->modify('-1 day')->format('Y-m-d') . " {$x['h']}";
    if ($x['h'] < $ahora->format('H:i')) $hechos[] = $ahora->format('Y-m-d') . " {$x['h']}";
  }
  db()->prepare('INSERT INTO push_subs (endpoint_hash, endpoint, horarios, tz, enviados) VALUES (?,?,?,?,?)
    ON DUPLICATE KEY UPDATE horarios = VALUES(horarios), tz = VALUES(tz), enviados = VALUES(enviados)')
    ->execute([hash('sha256', $e), $e, json_encode($nuevos), $tz, json_encode(array_values(array_unique($hechos)))]);
}

function push_borrar(string $e): void {
  push_tablas();
  db()->prepare('DELETE FROM push_subs WHERE endpoint_hash = ?')->execute([hash('sha256', $e)]);
}

// Firma VAPID (JWT ES256). openssl devuelve la firma en DER; JWT la quiere como r||s de 32 bytes cada uno.
function push_jwt(string $aud, array $k): string {
  $h = b64u(json_encode(['typ' => 'JWT', 'alg' => 'ES256']));
  $p = b64u(json_encode(['aud' => $aud, 'exp' => time() + 12 * 3600, 'sub' => 'https://saludargentina.com.ar']));
  openssl_sign("$h.$p", $der, $k['privada'], OPENSSL_ALGO_SHA256);
  $o = 3; // 0x30 len 0x02
  $rl = ord($der[$o]); $r = substr($der, $o + 1, $rl); $o += 1 + $rl + 1;
  $sl = ord($der[$o]); $s = substr($der, $o + 1, $sl);
  $fix = fn($n) => str_pad(ltrim($n, "\0"), 32, "\0", STR_PAD_LEFT);
  return "$h.$p." . b64u($fix($r) . $fix($s));
}

// Manda un aviso vacío. Devuelve el código HTTP (201 = ok; 404/410 = la suscripción ya no existe)
function push_enviar(string $endpoint, array $k): int {
  $u = parse_url($endpoint);
  $c = curl_init($endpoint);
  curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => '', CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10,
    CURLOPT_HTTPHEADER => ['TTL: 900', 'Urgency: high', 'Content-Length: 0',
      'Authorization: vapid t=' . push_jwt("{$u['scheme']}://{$u['host']}", $k) . ', k=' . $k['publica']]]);
  curl_exec($c);
  $code = (int)curl_getinfo($c, CURLINFO_RESPONSE_CODE);
  curl_close($c);
  return $code;
}

// Hasta cuántos minutos después de la hora todavía se manda el aviso
const PUSH_VENTANA = 60;

// Avisa las tomas de la última hora que no se avisaron. Si el envío falla, se reintenta en la próxima ronda.
function push_ronda(): array {
  push_tablas(); $k = push_claves();
  $env = 0; $bajas = 0; $fallos = 0;
  foreach (db()->query('SELECT * FROM push_subs')->fetchAll() as $s) {
    $now = new DateTimeImmutable('now', new DateTimeZone($s['tz']));
    // La toma puede ser de hoy o, pasada la medianoche, de anoche
    $dias = [$now->format('Y-m-d') => $now, $now->modify('-1 day')->format('Y-m-d') => $now->modify('-1 day')];
    $hechos = array_values(array_filter(json_decode($s['enviados'], true) ?: [], fn($x) => isset($dias[substr($x, 0, 10)])));
    $toca = false;
    foreach (json_decode($s['horarios'], true) ?: [] as $x) {
      [$hh, $mm] = array_map('intval', explode(':', $x['h']));
      foreach ($dias as $f => $d) {
        if (!in_array((int)$d->format('w'), $x['d'], true) || ($x['hasta'] && $f > $x['hasta'])) continue;
        $atraso = intdiv($now->getTimestamp() - $d->setTime($hh, $mm)->getTimestamp(), 60);
        if ($now < $d->setTime($hh, $mm) || $atraso >= PUSH_VENTANA || in_array("$f {$x['h']}", $hechos, true)) continue;
        $hechos[] = "$f {$x['h']}"; $toca = true;
      }
    }
    if (!$toca) continue;
    $code = push_enviar($s['endpoint'], $k);
    if ($code === 404 || $code === 410) { db()->prepare('DELETE FROM push_subs WHERE id = ?')->execute([$s['id']]); $bajas++; continue; }
    if ($code < 200 || $code >= 300) { $fallos++; error_log("push_ronda: el aviso no salió (código $code)"); continue; }
    db()->prepare('UPDATE push_subs SET enviados = ? WHERE id = ?')->execute([json_encode(array_values(array_unique($hechos))), $s['id']]);
    $env++;
  }
  return ['enviados' => $env, 'bajas' => $bajas, 'fallos' => $fallos];
}
