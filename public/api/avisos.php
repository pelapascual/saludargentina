<?php
// Avisos de remedios: mails y push. Las rondas las corre el cron del hosting (cron-remedios.php y push-cron.php)
// y, como respaldo por si el cron no está configurado o se atrasa, también la propia API una vez por minuto
// como máximo, después de responder a cualquier visita (avisos_al_salir).
declare(strict_types=1);

function tabla_recordatorios(): void {
  db()->exec("CREATE TABLE IF NOT EXISTS recordatorios_mail (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, usuario_id INT UNSIGNED NOT NULL, email VARCHAR(190) NULL, hora CHAR(5) NOT NULL, dias VARCHAR(20) NOT NULL, hasta DATE NULL, ultimo DATE NULL, baja CHAR(32) NOT NULL, INDEX (usuario_id), INDEX (hora), INDEX (baja)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  // Tablas creadas antes: sumamos la columna email (la usa el superadmin, que no tiene cuenta de usuario)
  if (!db()->query("SHOW COLUMNS FROM recordatorios_mail LIKE 'email'")->fetch()) db()->exec('ALTER TABLE recordatorios_mail ADD COLUMN email VARCHAR(190) NULL AFTER usuario_id');
}

// El mail del aviso: nunca dice qué remedio es. $atraso: minutos que pasaron desde la hora de la toma.
function mail_recordatorio(string $email, string $nombre, string $hora, string $baja, bool $prueba = false, int $atraso = 0): bool {
  date_default_timezone_set('America/Argentina/Buenos_Aires');
  $nombre = trim($nombre) ?: 'Hola';
  $dias = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  $toma = time() - $atraso * 60;
  $texto = ($prueba ? "Este es un aviso de PRUEBA. Así te van a llegar los recordatorios.\n\n" : '')
    . ($atraso > 5
      ? "$nombre, a las $hora tenías un remedio para tomar. Este aviso salió con demora: si ya lo tomaste, no lo tomes de nuevo.\n\n"
      : "$nombre, son las $hora: tenés un remedio para tomar.\n\n")
    . "Marcalo como tomado en https://saludargentina.com.ar/panel/paciente/remedios/\n\n"
    . "Por tu privacidad, este mail no dice qué remedio es.\n"
    . ($baja ? "Para dejar de recibir estos avisos: https://saludargentina.com.ar/panel/paciente/remedios/?baja=$baja\n" : '');
  // Asunto distinto en cada mail (hora y fecha) para que no se agrupen en una sola conversación
  return enviar_mail($email, ($prueba ? '[Prueba] ' : '') . "💊 Hora de tu remedio · $hora · {$dias[(int)date('w', $toma)]} " . date('d/m', $toma), $texto);
}

// Hasta cuántos minutos después de la hora todavía se manda el aviso
const MAIL_VENTANA = 60;

// Manda los mails de las tomas de la última hora que todavía no se avisaron. «ultimo» es el día de la última toma avisada.
function mail_ronda(string $via = 'cron'): array {
  date_default_timezone_set('America/Argentina/Buenos_Aires');
  tabla_recordatorios();
  $ahora = new DateTimeImmutable(date('Y-m-d H:i')); $hoy = $ahora->format('Y-m-d'); $ayer = $ahora->modify('-1 day')->format('Y-m-d');
  $q = db()->prepare('SELECT r.id, r.hora, r.dias, r.hasta, r.ultimo, r.baja, COALESCE(r.email, u.email) email, COALESCE(u.nombre, \'\') nombre FROM recordatorios_mail r LEFT JOIN usuarios u ON u.id = r.usuario_id
          WHERE (r.ultimo IS NULL OR r.ultimo < ?) AND (r.hasta IS NULL OR r.hasta >= ?)');
  $q->execute([$hoy, $ayer]);
  // Primero marcamos y después mandamos: aunque el cron y una visita coincidan, sale un solo mail por toma
  $marcar = db()->prepare('UPDATE recordatorios_mail SET ultimo = ? WHERE id = ? AND (ultimo IS NULL OR ultimo < ?)');
  $desmarcar = db()->prepare('UPDATE recordatorios_mail SET ultimo = ? WHERE id = ?');
  $n = 0; $fallos = 0;
  foreach ($q->fetchAll() as $r) {
    if (!$r['email']) continue;
    // La toma puede ser de hoy o, pasada la medianoche, de anoche
    foreach ([$hoy, $ayer] as $dia) {
      $atraso = intdiv($ahora->getTimestamp() - strtotime("$dia {$r['hora']}"), 60);
      if ($atraso < 0 || $atraso >= MAIL_VENTANA) continue;
      if (($r['ultimo'] && $r['ultimo'] >= $dia) || ($r['hasta'] && $r['hasta'] < $dia)) continue;
      if (!in_array((int)date('w', strtotime($dia)), array_map('intval', explode(',', $r['dias'])), true)) continue;
      $marcar->execute([$dia, (int)$r['id'], $dia]);
      if ($marcar->rowCount() !== 1) continue;
      if (mail_recordatorio($r['email'], (string)$r['nombre'], $r['hora'], $r['baja'], false, $atraso)) { $n++; continue; }
      $fallos++; $desmarcar->execute([$r['ultimo'], (int)$r['id']]); // no salió: se reintenta en la próxima ronda
    }
  }
  // Deja constancia de la última corrida (la muestra el superadmin en Notificaciones). El cron se anota aparte,
  // porque las visitas también corren la ronda y si no taparían si el cron anda o no.
  $f = __DIR__ . '/cron-estado.json'; $antes = json_decode((string)@file_get_contents($f), true) ?: []; $ts = date('d/m/Y H:i');
  @file_put_contents($f, json_encode(['ultimo' => $ts, 'via' => $via, 'enviados' => $n, 'fallos' => $fallos,
    'ultimo_cron' => $via === 'cron' ? date('c') : ($antes['ultimo_cron'] ?? null),
    'ultimo_envio' => $n ? $ts : ($antes['ultimo_envio'] ?? null), 'ultimo_fallo' => $fallos ? $ts : ($antes['ultimo_fallo'] ?? null),
    'pendientes_hoy' => (int)db()->query('SELECT COUNT(*) FROM recordatorios_mail')->fetchColumn()]), LOCK_EX);
  return ['enviados' => $n, 'fallos' => $fallos];
}

// Corre los avisos por mail y al celular. Un candado evita que el cron y una visita los manden a la vez.
function avisos_ronda(string $via): ?array {
  $lock = @fopen(__DIR__ . '/avisos.lock', 'c'); if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) return null;
  @touch(__DIR__ . '/avisos-tic.txt');
  $r = ['mail' => null, 'push' => null];
  // Por separado: si falla uno, el otro sale igual
  try { $r['mail'] = mail_ronda($via); } catch (Throwable $e) { error_log('avisos_ronda (mail): ' . $e->getMessage()); }
  try {
    $r['push'] = push_ronda();
    $f = __DIR__ . '/push-estado.json'; $antes = json_decode((string)@file_get_contents($f), true) ?: [];
    @file_put_contents($f, json_encode(['ultimo' => date('c'), 'via' => $via, 'ultimo_cron' => $via === 'cron' ? date('c') : ($antes['ultimo_cron'] ?? null)] + $r['push']), LOCK_EX);
  } catch (Throwable $e) { error_log('avisos_ronda (push): ' . $e->getMessage()); }
  try { borrar_visitas_viejas(); } catch (Throwable $e) { error_log('avisos_ronda (visitas): ' . $e->getMessage()); }
  try { borrar_turnos_viejos(); } catch (Throwable $e) { error_log('avisos_ronda (turnos): ' . $e->getMessage()); }
  flock($lock, LOCK_UN);
  return $r;
}

// Respaldo del cron: como mucho una vez por minuto, después de contestar la visita
function avisos_al_salir(): void {
  $f = __DIR__ . '/avisos-tic.txt';
  if (is_file($f) && time() - (int)@filemtime($f) < 60) return;
  if (function_exists('litespeed_finish_request')) litespeed_finish_request(); elseif (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
  avisos_ronda('web');
}

// La línea para cPanel → Cron Jobs, con el PHP de este sitio (el «php» a secas del hosting puede ser otra versión)
function avisos_linea_cron(): string {
  $php = PHP_BINDIR . '/php';
  return (@is_executable($php) ? $php : 'php') . ' -q ' . __DIR__ . '/cron-remedios.php';
}
