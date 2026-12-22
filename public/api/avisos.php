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

// El mail del aviso: nunca dice qué remedio es
function mail_recordatorio(string $email, string $nombre, string $hora, string $baja, bool $prueba = false): bool {
  date_default_timezone_set('America/Argentina/Buenos_Aires');
  $nombre = trim($nombre) ?: 'Hola';
  $dias = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  $texto = ($prueba ? "Este es un aviso de PRUEBA. Así te van a llegar los recordatorios.\n\n" : '')
    . "$nombre, son las $hora: tenés un remedio para tomar.\n\n"
    . "Marcalo como tomado en https://saludargentina.com.ar/panel/paciente/remedios/\n\n"
    . "Por tu privacidad, este mail no dice qué remedio es.\n"
    . ($baja ? "Para dejar de recibir estos avisos: https://saludargentina.com.ar/panel/paciente/remedios/?baja=$baja\n" : '');
  // Asunto distinto en cada mail (hora y fecha) para que no se agrupen en una sola conversación
  return enviar_mail($email, ($prueba ? '[Prueba] ' : '') . "💊 Hora de tu remedio · $hora · {$dias[(int)date('w')]} " . date('d/m'), $texto);
}

// Manda los mails de las tomas de los últimos 20 minutos que todavía no se avisaron hoy
function mail_ronda(string $via = 'cron'): array {
  date_default_timezone_set('America/Argentina/Buenos_Aires');
  tabla_recordatorios();
  $hoy = date('Y-m-d'); $dia = (int)date('w');
  $ahora = date('H:i'); $desde = date('H:i', time() - 20 * 60);
  $sql = 'SELECT r.id, r.hora, r.dias, r.baja, COALESCE(r.email, u.email) email, COALESCE(u.nombre, \'\') nombre FROM recordatorios_mail r LEFT JOIN usuarios u ON u.id = r.usuario_id
          WHERE r.hora <= ? AND (r.ultimo IS NULL OR r.ultimo < ?) AND (r.hasta IS NULL OR r.hasta >= ?)';
  $args = [$ahora, $hoy, $hoy];
  if ($desde < $ahora) { $sql .= ' AND r.hora > ?'; $args[] = $desde; } // pasada la medianoche no filtramos el inicio
  $q = db()->prepare($sql); $q->execute($args);
  $marcar = db()->prepare('UPDATE recordatorios_mail SET ultimo = ? WHERE id = ?');
  $n = 0; $fallos = 0;
  foreach ($q->fetchAll() as $r) {
    if (!$r['email'] || !in_array($dia, array_map('intval', explode(',', $r['dias'])), true)) continue;
    $marcar->execute([$hoy, (int)$r['id']]); // primero marcamos: nunca dos mails por la misma toma
    if (mail_recordatorio($r['email'], (string)$r['nombre'], $r['hora'], $r['baja'])) $n++; else $fallos++;
  }
  // Deja constancia de la última corrida (la muestra el superadmin en Notificaciones)
  @file_put_contents(__DIR__ . '/cron-estado.json', json_encode(['ultimo' => date('d/m/Y H:i'), 'via' => $via, 'enviados' => $n, 'fallos' => $fallos, 'pendientes_hoy' => (int)db()->query('SELECT COUNT(*) FROM recordatorios_mail')->fetchColumn()]));
  return ['enviados' => $n, 'fallos' => $fallos];
}

// Respaldo del cron: como mucho una vez por minuto, después de contestar la visita
function avisos_al_salir(): void {
  $f = __DIR__ . '/avisos-tic.txt';
  if (is_file($f) && time() - (int)@filemtime($f) < 60) return;
  $lock = @fopen(__DIR__ . '/avisos.lock', 'c'); if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) return;
  @touch($f);
  if (function_exists('litespeed_finish_request')) litespeed_finish_request(); elseif (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
  try {
    $r = push_ronda();
    @file_put_contents(__DIR__ . '/push-estado.json', json_encode(['ultimo' => date('c'), 'via' => 'web'] + $r));
    mail_ronda('web');
  } catch (Throwable $e) { error_log('avisos_al_salir: ' . $e->getMessage()); }
  flock($lock, LOCK_UN);
}
