<?php
// Ingreso opcional con huella, cara o PIN del dispositivo (passkeys / WebAuthn).
// La huella, la cara y el PIN nunca salen del teléfono o la compu: acá se guarda solo una clave pública.
declare(strict_types=1);

const HUELLA_RP = 'saludargentina.com.ar';
const HUELLA_HOSTS = ['saludargentina.com.ar', 'www.saludargentina.com.ar', 'beta.saludargentina.com.ar'];
const HUELLA_TOPE = 10; // dispositivos por cuenta

function tablas_huella(): void {
  db()->exec("CREATE TABLE IF NOT EXISTS huellas (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, cred_hash CHAR(64) NOT NULL UNIQUE, cred_id VARCHAR(1400) NOT NULL, publica TEXT NOT NULL, usuario_id INT UNSIGNED NULL, dispositivo VARCHAR(60) NOT NULL, contador INT UNSIGNED NOT NULL DEFAULT 0, creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP, usado DATETIME NULL, INDEX (usuario_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  db()->exec("CREATE TABLE IF NOT EXISTS huellas_retos (reto_hash CHAR(64) PRIMARY KEY, sesion_hash CHAR(64) NOT NULL DEFAULT '', expira DATETIME NOT NULL, INDEX (expira)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
}

function de_b64u($t): string { return is_string($t) ? (string)base64_decode(strtr($t, '-_', '+/'), true) : ''; }

// Dominio de las huellas y dirección exacta desde la que se aceptan
function sitio_huella(): array {
  $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
  if (in_array($host, HUELLA_HOSTS, true)) return [HUELLA_RP, "https://$host"];
  if (preg_match('/^localhost(:\d+)?$/', $host)) return ['localhost', "http://$host"]; // pruebas en la compu
  fail('El ingreso con huella no está disponible en esta dirección');
}

// Número al azar que el dispositivo firma: vence a los 5 minutos y sirve una sola vez
function nuevo_reto(string $sesion = ''): string {
  db()->exec('DELETE FROM huellas_retos WHERE expira < NOW()');
  $r = random_bytes(32);
  db()->prepare('INSERT INTO huellas_retos (reto_hash, sesion_hash, expira) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE))')->execute([hash('sha256', $r), $sesion]);
  return b64u($r);
}

// Revisa lo que firmó el navegador: el tipo, la dirección del sitio y el reto (que se gasta acá)
function revisar_cliente(string $json, string $tipo, string $sesion = ''): void {
  [, $origen] = sitio_huella();
  $c = json_decode($json, true);
  if (!is_array($c) || ($c['type'] ?? '') !== $tipo || ($c['origin'] ?? '') !== $origen || !empty($c['crossOrigin'])) fail('No pudimos comprobar tu dispositivo');
  $d = db()->prepare('DELETE FROM huellas_retos WHERE reto_hash = ? AND sesion_hash = ? AND expira > NOW()');
  $d->execute([hash('sha256', de_b64u($c['challenge'] ?? '')), $sesion]);
  if ($d->rowCount() !== 1) fail('Pasó mucho tiempo. Probá de nuevo');
}

// Datos del autenticador: dominio, que la persona se identificó (huella, cara o PIN) y el contador de usos
function revisar_autenticador(string $a): int {
  [$rp] = sitio_huella();
  if (strlen($a) < 37 || !hash_equals(hash('sha256', $rp, true), substr($a, 0, 32))) fail('No pudimos comprobar tu dispositivo');
  if ((ord($a[32]) & 0x05) !== 0x05) fail('Tu dispositivo no confirmó la huella, la cara o el PIN');
  return unpack('N', substr($a, 33, 4))[1];
}

function nombre_dispositivo(): string {
  $ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
  foreach (['iPhone' => 'iPhone', 'iPad' => 'iPad', 'Android' => 'Celular Android', 'CrOS' => 'Chromebook', 'Windows' => 'Computadora con Windows', 'Macintosh' => 'Mac', 'Linux' => 'Computadora con Linux'] as $k => $n) if (strpos($ua, $k) !== false) return $n;
  return 'Dispositivo';
}

// La cuenta con sesión. usuario_id vacío = superadmin.
function quien_huella(): array {
  $s = sesion(); if (!$s) fail('Ingresá con tu cuenta', 401);
  if ($s['usuario_id'] === null && $s['rol'] !== 'superadmin') fail('Ingresá con tu cuenta', 401);
  tablas_huella();
  return [$s['usuario_id'] !== null ? (int)$s['usuario_id'] : null, $s, hash('sha256', token())];
}

// Activar pide haber entrado recién (15 minutos) o escribir la contraseña: una sesión olvidada abierta no alcanza.
function puede_activar(?int $uid, string $sesion, string $pass): bool {
  $q = db()->prepare('SELECT 1 FROM sesiones WHERE token_hash = ? AND expira > DATE_ADD(DATE_SUB(NOW(), INTERVAL 15 MINUTE), INTERVAL 30 DAY)'); $q->execute([$sesion]);
  if ($q->fetchColumn()) return true;
  if ($pass === '') return false;
  if ($uid === null) $ok = clave_admin_ok($pass);
  else { $q = db()->prepare('SELECT pass_hash FROM usuarios WHERE id = ?'); $q->execute([$uid]); $ok = password_verify($pass, (string)$q->fetchColumn()); }
  if (!$ok) { usleep(800000); fail('Contraseña incorrecta', 403); }
  return true;
}

function huellas_de(?int $uid): array {
  $q = db()->prepare('SELECT id, cred_id, dispositivo, creado, usado FROM huellas WHERE usuario_id <=> ? ORDER BY id'); $q->execute([$uid]);
  return $q->fetchAll();
}

// Al cambiar la contraseña se quitan todas, igual que se cierran las sesiones
function borrar_huellas(?int $uid): void { tablas_huella(); db()->prepare('DELETE FROM huellas WHERE usuario_id <=> ?')->execute([$uid]); }

function huella_mias(): void {
  [$uid] = quien_huella();
  out(['ok' => true, 'huellas' => array_map(fn($h) => ['id' => (int)$h['id'], 'dispositivo' => $h['dispositivo'], 'creado' => $h['creado'], 'usado' => $h['usado']], huellas_de($uid))]);
}

function huella_activar_opciones(): void {
  [$uid, $s, $ses] = quien_huella(); [$rp] = sitio_huella();
  if (!puede_activar($uid, $ses, (string)(body()['password'] ?? ''))) out(['ok' => true, 'pideClave' => true]);
  $mias = huellas_de($uid);
  if (count($mias) >= HUELLA_TOPE) fail('Ya tenés ' . HUELLA_TOPE . ' dispositivos. Quitá uno para sumar otro');
  $nombre = $uid === null ? 'Superadmin' : (string)$s['email'];
  out(['ok' => true, 'opciones' => [
    'challenge' => nuevo_reto($ses),
    'rp' => ['id' => $rp, 'name' => 'Salud Argentina'],
    'user' => ['id' => b64u(hash('sha256', $uid === null ? 'superadmin' : "usuario:$uid", true)), 'name' => $nombre, 'displayName' => $uid === null ? 'Superadmin de Salud Argentina' : (string)$s['nombre']],
    'pubKeyCredParams' => [['type' => 'public-key', 'alg' => -7], ['type' => 'public-key', 'alg' => -257]],
    'authenticatorSelection' => ['authenticatorAttachment' => 'platform', 'residentKey' => 'required', 'requireResidentKey' => true, 'userVerification' => 'required'],
    'excludeCredentials' => array_map(fn($h) => ['type' => 'public-key', 'id' => $h['cred_id']], $mias),
    'attestation' => 'none', 'timeout' => 120000,
  ]]);
}

function huella_activar(): void {
  [$uid, , $ses] = quien_huella(); $b = body();
  revisar_cliente(de_b64u($b['cliente'] ?? ''), 'webauthn.create', $ses);
  $a = de_b64u($b['autenticador'] ?? '');
  $cont = revisar_autenticador($a);
  // Después de los 37 bytes: 16 del modelo, 2 con el largo y la identificación de la llave
  if (!(ord($a[32]) & 0x40) || strlen($a) < 55) fail('No pudimos activar este dispositivo');
  $largo = unpack('n', substr($a, 53, 2))[1]; $id = substr($a, 55, $largo);
  if ($largo < 1 || $largo > 1023 || strlen($id) !== $largo) fail('No pudimos activar este dispositivo');
  $pem = "-----BEGIN PUBLIC KEY-----\n" . chunk_split(base64_encode(de_b64u($b['publica'] ?? '')), 64, "\n") . "-----END PUBLIC KEY-----\n";
  $k = @openssl_pkey_get_public($pem); $d = $k ? openssl_pkey_get_details($k) : null;
  $sirve = $d && (($d['type'] === OPENSSL_KEYTYPE_EC && ($d['ec']['curve_name'] ?? '') === 'prime256v1') || ($d['type'] === OPENSSL_KEYTYPE_RSA && $d['bits'] >= 2048));
  if (!$sirve) fail('Este dispositivo usa un formato que todavía no aceptamos');
  $q = db()->prepare('INSERT IGNORE INTO huellas (cred_hash, cred_id, publica, usuario_id, dispositivo, contador) VALUES (?,?,?,?,?,?)');
  $q->execute([hash('sha256', $id), b64u($id), $d['key'], $uid, nombre_dispositivo(), $cont]);
  if ($q->rowCount() !== 1) fail('Este dispositivo ya estaba activado', 409);
  out(['ok' => true, 'id' => (int)db()->lastInsertId()]);
}

function huella_quitar(): void {
  [$uid] = quien_huella();
  db()->prepare('DELETE FROM huellas WHERE id = ? AND usuario_id <=> ?')->execute([(int)(body()['id'] ?? 0), $uid]);
  out(['ok' => true]);
}

function huella_entrar_opciones(): void {
  tablas_huella(); [$rp] = sitio_huella();
  out(['ok' => true, 'opciones' => ['challenge' => nuevo_reto(), 'rpId' => $rp, 'userVerification' => 'required', 'timeout' => 120000]]);
}

function huella_entrar(): void {
  tablas_huella(); $b = body();
  $cliente = de_b64u($b['cliente'] ?? ''); $a = de_b64u($b['autenticador'] ?? '');
  revisar_cliente($cliente, 'webauthn.get');
  $cont = revisar_autenticador($a);
  $q = db()->prepare('SELECT * FROM huellas WHERE cred_hash = ?'); $q->execute([hash('sha256', de_b64u($b['id'] ?? ''))]); $h = $q->fetch();
  if (!$h) fail('Este ingreso ya no está activo. Entrá con tu contraseña y volvé a activarlo', 401);
  if (openssl_verify($a . hash('sha256', $cliente, true), de_b64u($b['firma'] ?? ''), $h['publica'], OPENSSL_ALGO_SHA256) !== 1) { usleep(600000); fail('No pudimos comprobar tu dispositivo', 401); }
  // Un contador que no avanza es señal de una llave copiada (los que se sincronizan mandan siempre 0)
  if (($cont || $h['contador']) && $cont <= (int)$h['contador']) fail('No pudimos comprobar tu dispositivo. Entrá con tu contraseña', 401);
  $usado = function () use ($cont, $h) { db()->prepare('UPDATE huellas SET contador = ?, usado = NOW() WHERE id = ?')->execute([$cont, (int)$h['id']]); };
  if ($h['usuario_id'] === null) { $usado(); out(['ok' => true, 'superadmin' => true, 'huella' => (int)$h['id'], 'token' => nueva_sesion(null, 'superadmin')]); }
  if (!empty($b['admin'])) fail('Elegiste una cuenta común. Para el panel, elegí «Superadmin»', 403);
  $q = db()->prepare('SELECT id, nombre, email, rol FROM usuarios WHERE id = ?'); $q->execute([(int)$h['usuario_id']]); $u = $q->fetch();
  if (!$u) fail('Esa cuenta ya no existe', 401);
  $usado();
  out(['ok' => true, 'huella' => (int)$h['id'], 'token' => nueva_sesion((int)$u['id'], $u['rol']), 'usuario' => ['id' => (int)$u['id'], 'nombre' => $u['nombre'], 'email' => $u['email'], 'rol' => $u['rol']]]);
}
