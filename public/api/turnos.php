<?php
// Turnos con profesionales: el paciente pide día y hora desde la ficha y el profesional lo confirma o lo rechaza.
// Los horarios salen de «Dónde atendés» (las sedes de la ficha). Un pedido sin contestar ya reserva la hora.
// Privacidad: no se pide el motivo de la consulta. Los datos del paciente los ve solo quien administra la ficha
// (tampoco el superadmin) y los mails al profesional no dicen quién pidió el turno.
declare(strict_types=1);

const TURNOS_DIAS = 30;        // hasta cuántos días para adelante se puede pedir, desde mañana
const TURNOS_DURACIONES = [10, 15, 20, 30, 40, 45, 60, 90];
const TURNOS_MAX_FICHA = 2;    // turnos sin atender de una persona con el mismo profesional
const TURNOS_MAX_TOTAL = 10;   // y con todos

// Se crea sola la primera vez que se usa, como las reseñas
function tabla_turnos(): void {
  static $ok = false; if ($ok) return; $ok = true;
  db()->exec("CREATE TABLE IF NOT EXISTS turnos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    entidad_id INT UNSIGNED NOT NULL,
    usuario_id INT UNSIGNED NOT NULL,
    inicio DATETIME NOT NULL,
    fin DATETIME NOT NULL,
    lugar VARCHAR(190) NOT NULL,
    direccion VARCHAR(255) NULL,
    paciente VARCHAR(120) NOT NULL,
    telefono VARCHAR(60) NOT NULL,
    obra VARCHAR(80) NULL,
    primera TINYINT(1) NOT NULL DEFAULT 0,
    estado ENUM('pendiente','confirmado','rechazado','cancelado') NOT NULL DEFAULT 'pendiente',
    cancelo ENUM('paciente','profesional') NULL,
    mensaje VARCHAR(300) NULL,
    creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX (entidad_id, inicio), INDEX (usuario_id, inicio), INDEX (inicio)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  // Cuentas que confirmaron su mail con un código: recién ahí pueden ver datos de pacientes
  db()->exec('CREATE TABLE IF NOT EXISTS turnos_mails (usuario_id INT UNSIGNED PRIMARY KEY, creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
}

// El hosting puede estar en otro huso: las fechas de los turnos son siempre de Argentina
function ahora_ar(): DateTimeImmutable { return new DateTimeImmutable('now', new DateTimeZone('America/Argentina/Buenos_Aires')); }
function fecha_turno(string $inicio): string {
  $d = new DateTimeImmutable($inicio);
  $dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  $meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return $dias[(int)$d->format('w')] . ' ' . $d->format('j') . ' de ' . $meses[(int)$d->format('n') - 1] . ' a las ' . $d->format('H:i');
}

function turnos_config(array $datos): array {
  $t = is_array($datos['turnos'] ?? null) ? $datos['turnos'] : [];
  return ['activo' => ($t['activo'] ?? false) === true, 'duracion' => in_array($t['duracion'] ?? 0, TURNOS_DURACIONES, true) ? $t['duracion'] : 30,
    'bloqueos' => array_values(array_filter((array)($t['bloqueos'] ?? []), 'is_array'))];
}
// Lugares con horarios. La clave no cambia si el profesional reordena o suma lugares mientras alguien pide.
function turnos_sedes(array $datos): array {
  $l = [];
  foreach ((array)($datos['sedes'] ?? []) as $s) {
    if (!is_array($s) || empty($s['horarios'])) continue;
    $l[substr(md5(($s['nombre'] ?? '') . '|' . ($s['direccion'] ?? '')), 0, 10)] = ['nombre' => (string)($s['nombre'] ?? ''), 'direccion' => (string)($s['direccion'] ?? ''), 'piso' => (string)($s['piso'] ?? ''),
      'obras' => array_values((array)(!empty($s['mismasObras']) ? ($datos['insurances'] ?? []) : ($s['obras'] ?? []))), 'horarios' => (array)$s['horarios']];
  }
  return $l;
}
// Las fichas que reciben turnos: lo activó el profesional y todavía la administra alguien que los pueda contestar
function fichas_con_turnos(): array {
  try { return array_flip(array_map('intval', db()->query("SELECT DISTINCT e.id FROM entidades e JOIN accesos a ON a.entidad_id = e.id
    WHERE e.tipo = 'profesional' AND JSON_UNQUOTE(JSON_EXTRACT(e.datos, '$.turnos.activo')) = 'true' AND NOT " . str_replace(['telefono', 'datos'], ['e.telefono', 'e.datos'], EJEMPLOS['entidades']))->fetchAll(PDO::FETCH_COLUMN))); }
  catch (Throwable $e) { error_log('fichas_con_turnos: ' . $e->getMessage()); return []; } // la guía tiene que salir igual
}

// Horas libres: { sede: { "2027-01-05": ["09:00", "09:30"] } }
function turnos_libres(int $eid, array $datos): array {
  $cfg = turnos_config($datos); $hoy = ahora_ar()->setTime(0, 0);
  $q = db()->prepare("SELECT inicio, fin FROM turnos WHERE entidad_id = ? AND inicio >= ? AND estado IN ('pendiente','confirmado')");
  $q->execute([$eid, $hoy->format('Y-m-d H:i:s')]); $ocupados = $q->fetchAll();
  $nombres = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  $libres = [];
  foreach (turnos_sedes($datos) as $clave => $s) {
    $libres[$clave] = [];
    for ($i = 1; $i <= TURNOS_DIAS; $i++) {
      $dia = $hoy->modify("+$i day"); $f = $dia->format('Y-m-d');
      foreach ($cfg['bloqueos'] as $b) if ($f >= ($b['desde'] ?? '') && $f <= ($b['hasta'] ?? '')) continue 2;
      $horas = [];
      foreach ((array)($s['horarios'][$nombres[(int)$dia->format('w')]] ?? []) as $fr) {
        if (!is_array($fr) || count($fr) !== 2) continue;
        $min = fn($t) => (int)substr((string)$t, 0, 2) * 60 + (int)substr((string)$t, 3, 2);
        for ($m = $min($fr[0]), $fin = $min($fr[1]); $m + $cfg['duracion'] <= $fin; $m += $cfg['duracion']) {
          $a = sprintf('%s %02d:%02d:00', $f, intdiv($m, 60), $m % 60); $z = sprintf('%s %02d:%02d:00', $f, intdiv($m + $cfg['duracion'], 60), ($m + $cfg['duracion']) % 60);
          foreach ($ocupados as $o) if ($o['inicio'] < $z && $o['fin'] > $a) continue 2;
          $horas[substr($a, 11, 5)] = true;
        }
      }
      if ($horas) { $horas = array_keys($horas); sort($horas); $libres[$clave][$f] = $horas; }
    }
  }
  return $libres;
}

// ---------- Paciente ----------
function turnos_ver(): void {
  $id = (int)($_GET['id'] ?? 0); tabla_turnos();
  if (!isset(fichas_con_turnos()[$id])) out(['ok' => true, 'activo' => false]);
  $q = db()->prepare('SELECT datos FROM entidades WHERE id = ?'); $q->execute([$id]); $d = json_decode((string)$q->fetchColumn(), true) ?: [];
  $libres = turnos_libres($id, $d); $sedes = [];
  foreach (turnos_sedes($d) as $k => $s) { unset($s['horarios']); $sedes[] = ['clave' => $k] + $s + ['dias' => (object)$libres[$k]]; }
  out(['ok' => true, 'activo' => true, 'sedes' => $sedes]);
}

function turnos_usuario(): array {
  $s = sesion(); if (!$s) fail('Ingresá con tu cuenta', 401);
  if (!$s['usuario_id']) fail('Entrá con una cuenta común, no con la de superadmin', 403);
  tabla_turnos();
  return $s;
}

function turno_pedir(): void {
  $s = turnos_usuario(); $uid = (int)$s['usuario_id']; $b = body();
  $t = fn($k, $n) => mb_substr(trim(preg_replace('/\s+/u', ' ', is_scalar($b[$k] ?? null) ? (string)$b[$k] : '') ?? ''), 0, $n);
  $id = (int)($b['id'] ?? 0); $fecha = $t('fecha', 10); $hora = $t('hora', 5); $sede = $t('sede', 10);
  $paciente = $t('paciente', 120); $tel = $t('telefono', 60);
  if ($paciente === '') fail('Poné el nombre de quien se atiende');
  if (strlen(preg_replace('/\D/', '', $tel)) < 8) fail('Poné un teléfono con característica. Ej: 261 555 0000');
  if (!isset(fichas_con_turnos()[$id])) fail('Este profesional no está recibiendo turnos por la web', 409);
  $pdo = db(); $pdo->beginTransaction();
  // Se traba la cuenta y después la ficha: dos pedidos a la vez no se quedan con la misma hora ni pasan el tope
  $pdo->prepare('SELECT id FROM usuarios WHERE id = ? FOR UPDATE')->execute([$uid]);
  $q = $pdo->prepare('SELECT nombre, datos FROM entidades WHERE id = ? FOR UPDATE'); $q->execute([$id]); $e = $q->fetch();
  $q = $pdo->prepare("SELECT COUNT(*) total, COALESCE(SUM(entidad_id = ?), 0) ficha FROM turnos WHERE usuario_id = ? AND inicio >= ? AND estado IN ('pendiente','confirmado')");
  $q->execute([$id, $uid, ahora_ar()->format('Y-m-d H:i:s')]); $n = $q->fetch();
  if ((int)$n['ficha'] >= TURNOS_MAX_FICHA) fail('Ya tenés ' . TURNOS_MAX_FICHA . ' turnos pedidos con este profesional. Mirá «Mis turnos».', 409);
  if ((int)$n['total'] >= TURNOS_MAX_TOTAL) fail('Ya tenés muchos turnos pedidos. Cancelá alguno en «Mis turnos» para pedir otro.', 409);
  $d = json_decode((string)$e['datos'], true) ?: [];
  if (!in_array($hora, turnos_libres($id, $d)[$sede][$fecha] ?? [], true)) fail('Ese horario ya no está libre. Elegí otro.', 409);
  $lugar = turnos_sedes($d)[$sede]; $ini = new DateTimeImmutable("$fecha $hora");
  $pdo->prepare('INSERT INTO turnos (entidad_id, usuario_id, inicio, fin, lugar, direccion, paciente, telefono, obra, primera) VALUES (?,?,?,?,?,?,?,?,?,?)')
    ->execute([$id, $uid, $ini->format('Y-m-d H:i:s'), $ini->modify('+' . turnos_config($d)['duracion'] . ' minutes')->format('Y-m-d H:i:s'), $lugar['nombre'],
      mb_substr(implode(', ', array_filter([$lugar['direccion'], $lugar['piso']])), 0, 255), $paciente, $tel, $t('obra', 80) ?: null, (int)(($b['primera'] ?? false) === true)]);
  $pdo->commit();
  avisar_profesional($id, 'Tenés un pedido de turno nuevo', 'Te pidieron un turno para el ' . fecha_turno($ini->format('Y-m-d H:i')) . " en {$lugar['nombre']}.\n\nConfirmalo o rechazalo desde acá:\nhttps://saludargentina.com.ar/panel/turnos/?id=$id");
  out(['ok' => true]);
}

function turnos_mios(): void {
  $s = turnos_usuario();
  $q = db()->prepare('SELECT t.id, t.entidad_id, t.inicio, t.lugar, t.direccion, t.paciente, t.estado, t.cancelo, t.mensaje, e.nombre profesional, e.categoria, e.telefono tel_profesional
    FROM turnos t LEFT JOIN entidades e ON e.id = t.entidad_id WHERE t.usuario_id = ? ORDER BY t.inicio DESC LIMIT 100');
  $q->execute([(int)$s['usuario_id']]);
  out(['ok' => true, 'ahora' => ahora_ar()->format('Y-m-d H:i:s'), 'turnos' => $q->fetchAll()]);
}

function turno_cancelar(): void {
  $s = turnos_usuario(); $id = (int)(body()['id'] ?? 0);
  $q = db()->prepare("UPDATE turnos SET estado = 'cancelado', cancelo = 'paciente' WHERE id = ? AND usuario_id = ? AND estado IN ('pendiente','confirmado') AND inicio > ?");
  $q->execute([$id, (int)$s['usuario_id'], ahora_ar()->format('Y-m-d H:i:s')]);
  if ($q->rowCount() !== 1) fail('Ese turno ya no se puede cancelar. Actualizá la página.', 409);
  $q = db()->prepare('SELECT entidad_id, inicio, lugar FROM turnos WHERE id = ?'); $q->execute([$id]); $t = $q->fetch();
  avisar_profesional((int)$t['entidad_id'], 'Cancelaron un turno', 'Un paciente canceló el turno del ' . fecha_turno($t['inicio']) . " en {$t['lugar']}. Ese horario volvió a quedar libre.\n\nMirá tu agenda:\nhttps://saludargentina.com.ar/panel/turnos/?id={$t['entidad_id']}");
  out(['ok' => true]);
}

function avisar_profesional(int $eid, string $asunto, string $texto): void {
  $q = db()->prepare('SELECT email FROM accesos WHERE entidad_id = ?'); $q->execute([$eid]);
  foreach ($q->fetchAll(PDO::FETCH_COLUMN) as $m) enviar_mail((string)$m, $asunto, "Hola:\n\n$texto");
}

// ---------- Profesional ----------
// La ficha, si quien entró la administra. El superadmin no: son datos de pacientes.
function turnos_ficha(int $id): array {
  $s = turnos_usuario(); $e = mi_entidad($id);
  if ($e['tipo'] !== 'profesional') fail('Los turnos son para fichas de profesionales');
  $q = db()->prepare('SELECT 1 FROM turnos_mails WHERE usuario_id = ?'); $q->execute([(int)$s['usuario_id']]);
  return $e + ['mail_ok' => (bool)$q->fetchColumn(), 'mi_mail' => strtolower((string)$s['email'])];
}
function turnos_ficha_ok(int $id): array { $e = turnos_ficha($id); if (!$e['mail_ok']) fail('Primero confirmá tu mail', 403); return $e; }

function turnos_agenda(): void {
  $e = turnos_ficha((int)($_GET['id'] ?? 0)); $d = json_decode((string)$e['datos'], true) ?: [];
  $r = ['ok' => true, 'nombre' => $e['nombre'], 'mail' => $e['mi_mail'], 'mail_ok' => $e['mail_ok'], 'config' => turnos_config($d), 'duraciones' => TURNOS_DURACIONES,
    'con_horarios' => (bool)turnos_sedes($d), 'ahora' => ahora_ar()->format('Y-m-d H:i:s'), 'turnos' => []];
  if (!$e['mail_ok']) out($r);
  $q = db()->prepare('SELECT id, inicio, fin, lugar, paciente, telefono, obra, primera, estado, cancelo, mensaje FROM turnos WHERE entidad_id = ? AND inicio >= ? ORDER BY inicio LIMIT 1000');
  $q->execute([(int)$e['id'], ahora_ar()->modify('-30 day')->format('Y-m-d 00:00:00')]);
  out(['turnos' => $q->fetchAll()] + $r);
}

// Cuántos pedidos esperan respuesta, para el botón de «Mi ficha»
function turnos_pendientes(int $eid): int {
  tabla_turnos();
  $q = db()->prepare("SELECT COUNT(*) FROM turnos WHERE entidad_id = ? AND estado = 'pendiente' AND inicio > ?"); $q->execute([$eid, ahora_ar()->format('Y-m-d H:i:s')]);
  return (int)$q->fetchColumn();
}

function turno_resolver(): void {
  $b = body(); $e = turnos_ficha_ok((int)($b['ficha'] ?? 0)); $id = (int)($b['id'] ?? 0);
  $pasos = ['confirmar' => ['pendiente', 'confirmado'], 'rechazar' => ['pendiente', 'rechazado'], 'cancelar' => ['confirmado', 'cancelado']];
  $paso = $pasos[is_string($b['accion'] ?? null) ? $b['accion'] : ''] ?? null; if (!$paso) fail('Acción inválida');
  [$de, $a] = $paso;
  $msg = mb_substr(trim(is_scalar($b['mensaje'] ?? null) ? (string)$b['mensaje'] : ''), 0, 300);
  // Si el paciente lo canceló mientras tanto, no se pisa
  $q = db()->prepare('UPDATE turnos SET estado = ?, mensaje = ?, cancelo = ? WHERE id = ? AND entidad_id = ? AND estado = ? AND inicio > ?');
  $q->execute([$a, $msg ?: null, $a === 'cancelado' ? 'profesional' : null, $id, (int)$e['id'], $de, ahora_ar()->format('Y-m-d H:i:s')]);
  if ($q->rowCount() !== 1) fail('Ese turno cambió o ya pasó. Actualizá la página.', 409);
  $q = db()->prepare('SELECT t.inicio, t.lugar, t.direccion, u.nombre, u.email FROM turnos t JOIN usuarios u ON u.id = t.usuario_id WHERE t.id = ?'); $q->execute([$id]); $t = $q->fetch();
  $cuando = fecha_turno($t['inicio']); $nota = $msg !== '' ? "\n\nTe dejó este mensaje:\n$msg" : '';
  $link = "https://saludargentina.com.ar/ficha/e{$e['id']}/"; $mis = 'https://saludargentina.com.ar/panel/paciente/turnos/';
  [$asunto, $texto] = [
    'confirmado' => ['Tu turno está confirmado', "{$e['nombre']} confirmó tu turno:\n\n" . mb_strtoupper(mb_substr($cuando, 0, 1)) . mb_substr($cuando, 1) . "\n" . implode(', ', array_filter([$t['lugar'], $t['direccion']])) . "$nota\n\nSi no podés ir, cancelalo desde acá así lo usa otra persona:\n$mis"],
    'rechazado' => ['No te pudieron dar el turno', "{$e['nombre']} no te puede atender el $cuando.$nota\n\nPodés elegir otro horario en su ficha:\n$link"],
    'cancelado' => ['Cancelaron tu turno', "{$e['nombre']} canceló tu turno del $cuando.$nota\n\nPodés elegir otro horario en su ficha:\n$link"],
  ][$a];
  $mail = $t ? enviar_mail((string)$t['email'], $asunto, "Hola {$t['nombre']}:\n\n$texto") : false;
  out(['ok' => true, 'mail' => $mail]);
}

function turnos_configurar(): void {
  $b = body(); $e = turnos_ficha_ok((int)($b['ficha'] ?? 0));
  $activo = ($b['activo'] ?? false) === true; $dur = (int)($b['duracion'] ?? 0);
  if (!in_array($dur, TURNOS_DURACIONES, true)) fail('Elegí cuánto dura cada turno');
  $bloqueos = []; $hoy = ahora_ar()->format('Y-m-d');
  $ok = fn($f) => is_string($f) && preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $f, $m) && checkdate((int)$m[2], (int)$m[3], (int)$m[1]);
  foreach (array_slice((array)($b['bloqueos'] ?? []), 0, 60) as $x) {
    if (!is_array($x) || !$ok($x['desde'] ?? null)) fail('Revisá las fechas en que no atendés');
    $hasta = ($x['hasta'] ?? '') === '' ? $x['desde'] : $x['hasta'];
    if (!$ok($hasta) || $hasta < $x['desde']) fail('Revisá las fechas en que no atendés: «hasta» tiene que ser igual o posterior a «desde»');
    if ($hasta >= $hoy) $bloqueos[] = ['desde' => $x['desde'], 'hasta' => $hasta];
  }
  $pdo = db(); $pdo->beginTransaction();
  $q = $pdo->prepare('SELECT datos FROM entidades WHERE id = ? FOR UPDATE'); $q->execute([(int)$e['id']]); $d = json_decode((string)$q->fetchColumn(), true) ?: [];
  if ($activo && !turnos_sedes($d)) fail('Primero cargá en «Mi ficha» los días y horarios de un lugar donde atendés');
  $d['turnos'] = ['activo' => $activo, 'duracion' => $dur, 'bloqueos' => $bloqueos];
  $pdo->prepare('UPDATE entidades SET datos = ? WHERE id = ?')->execute([json_encode($d, JSON_UNESCAPED_UNICODE), (int)$e['id']]);
  $pdo->commit();
  out(['ok' => true, 'config' => turnos_config($d)]);
}

// El código por mail: prueba que la casilla es suya y, de paso, que los avisos de turnos le llegan
function turnos_mail_codigo(): void {
  $s = turnos_usuario(); $email = strtolower((string)$s['email']); $k = "turnos:$email"; tabla_claves_codigos();
  $q = db()->prepare('SELECT COUNT(*) FROM claves_codigos WHERE email = ? AND expira > NOW()'); $q->execute([$k]);
  if ((int)$q->fetchColumn() >= 3) fail('Ya te mandamos varios códigos. Esperá unos minutos y mirá también en correo no deseado.', 429);
  $codigo = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
  db()->prepare('UPDATE claves_codigos SET usado = 1 WHERE email = ? AND usado = 0')->execute([$k]);
  db()->prepare('INSERT INTO claves_codigos (email, code_hash, expira) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE))')->execute([$k, hash('sha256', "$k|$codigo")]);
  if (!enviar_mail($email, 'Tu código para activar los turnos', "Tu código para recibir turnos en Salud Argentina es: $codigo\n\nVence en 15 minutos. Si no lo pediste, ignorá este mail.")) fail('No pudimos mandar el mail. Probá de nuevo en un rato.', 502);
  out(['ok' => true]);
}
function turnos_mail_confirmar(): void {
  $s = turnos_usuario(); $k = 'turnos:' . strtolower((string)$s['email']); tabla_claves_codigos();
  $codigo = preg_replace('/\D/', '', is_scalar(body()['codigo'] ?? null) ? (string)body()['codigo'] : '');
  $q = db()->prepare('SELECT * FROM claves_codigos WHERE email = ? AND usado = 0 AND expira > NOW() ORDER BY id DESC LIMIT 1'); $q->execute([$k]); $c = $q->fetch();
  $mal = 'El código es incorrecto o venció. Pedí uno nuevo.';
  if (!$c) fail($mal);
  // Se cuenta el intento antes de comparar, en una sola operación: no se pueden probar muchos códigos a la vez
  $q = db()->prepare('UPDATE claves_codigos SET intentos = intentos + 1 WHERE id = ? AND intentos < 5'); $q->execute([(int)$c['id']]);
  if ($q->rowCount() !== 1 || !hash_equals($c['code_hash'], hash('sha256', "$k|$codigo"))) fail($mal);
  db()->prepare('UPDATE claves_codigos SET usado = 1 WHERE email = ?')->execute([$k]);
  db()->prepare('INSERT IGNORE INTO turnos_mails (usuario_id) VALUES (?)')->execute([(int)$s['usuario_id']]);
  out(['ok' => true]);
}

// Los turnos se borran a los 12 meses. Una vez por día alcanza (lo llama avisos_ronda).
function borrar_turnos_viejos(): void {
  $f = __DIR__ . '/turnos-borrado.txt';
  if (is_file($f) && time() - (int)@filemtime($f) < 86400) return;
  @touch($f); tabla_turnos();
  db()->prepare('DELETE FROM turnos WHERE inicio < ?')->execute([ahora_ar()->modify('-12 month')->format('Y-m-d H:i:s')]);
}
