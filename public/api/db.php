<?php
// Conexión y utilidades. config.php lo escribe el deploy con los secretos de GitHub.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$CFG = @include __DIR__ . '/config.php';
set_exception_handler(function (Throwable $e) { error_log((string)$e); http_response_code(500); echo json_encode(['ok' => false, 'error' => 'Error interno. Si recién se instaló, tocá "Instalar o actualizar tablas" en el superadmin.']); });
function out($data, int $code = 200): void { http_response_code($code); echo json_encode($data, JSON_UNESCAPED_UNICODE); exit; }
function fail(string $msg, int $code = 400): void { out(['ok' => false, 'error' => $msg], $code); }
if (!is_array($CFG) || empty($CFG['db_name'])) fail('La base de datos todavía no está configurada', 503);

function db(): PDO {
  static $pdo = null; global $CFG;
  if ($pdo) return $pdo;
  try {
    $pdo = new PDO("mysql:host={$CFG['db_host']};dbname={$CFG['db_name']};charset=utf8mb4", $CFG['db_user'], $CFG['db_pass'], [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false,
    ]);
  } catch (Throwable $e) { fail('No se pudo conectar a la base de datos', 503); }
  return $pdo;
}
function body(): array { $b = json_decode(file_get_contents('php://input') ?: '[]', true); return is_array($b) ? $b : []; }
function token(): string {
  $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
  // Respaldo: algunos hostings borran Authorization, así que el sitio también manda X-Sa-Token
  if (!$h && !empty($_SERVER['HTTP_X_SA_TOKEN'])) $h = 'Bearer ' . $_SERVER['HTTP_X_SA_TOKEN'];
  return preg_match('/Bearer\s+([a-f0-9]{64})/i', $h, $m) ? $m[1] : '';
}
function nueva_sesion(?int $uid, string $rol): string {
  $t = bin2hex(random_bytes(32));
  db()->prepare('INSERT INTO sesiones (token_hash, usuario_id, rol, expira) VALUES (?,?,?, DATE_ADD(NOW(), INTERVAL 30 DAY))')
    ->execute([hash('sha256', $t), $uid, $rol]);
  return $t;
}
function sesion(): ?array {
  $t = token(); if (!$t) return null;
  $s = db()->prepare('SELECT s.usuario_id, s.rol, u.nombre, u.email FROM sesiones s LEFT JOIN usuarios u ON u.id = s.usuario_id WHERE s.token_hash = ? AND s.expira > NOW()');
  $s->execute([hash('sha256', $t)]);
  return $s->fetch() ?: null;
}
function solo_admin(): void { $s = sesion(); if (!$s || $s['rol'] !== 'superadmin') fail('Solo superadmin', 403); }

// Envío de mails del sitio. Con remitente de sobre (-f) del dominio: muchos hostings descartan los mails sin él.
const MAIL_DE = 'no-responder@saludargentina.com.ar';
function enviar_mail(string $para, string $asunto, string $texto): bool {
  if (!function_exists('mail')) { error_log('enviar_mail: la función mail() está deshabilitada'); return false; }
  $asunto = preg_match('/[^\x20-\x7e]/', $asunto) ? '=?UTF-8?B?' . base64_encode($asunto) . '?=' : $asunto;
  $h = "From: Salud Argentina <" . MAIL_DE . ">\r\nReply-To: " . MAIL_DE . "\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit";
  $ok = @mail($para, $asunto, $texto, $h, '-f' . MAIL_DE);
  if (!$ok) $ok = @mail($para, $asunto, $texto, $h); // algunos hostings no aceptan -f
  if (!$ok) error_log("enviar_mail: falló el envío a $para");
  return $ok;
}
