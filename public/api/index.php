<?php
// API mínima de Salud Argentina. Uso: /api/?r=ruta
declare(strict_types=1);
require __DIR__ . '/db.php';

$r = $_GET['r'] ?? '';
$m = $_SERVER['REQUEST_METHOD'];
if ($m !== 'GET' && $m !== 'POST') fail('Método no permitido', 405);

switch ("$m $r") {

  case 'GET salud':
    db()->query('SELECT 1'); out(['ok' => true]);

  // ---------- Directorio (público) ----------
  case 'GET directorio':
    $ents = db()->query('SELECT * FROM entidades ORDER BY plan DESC, nombre')->fetchAll();
    $ents = array_map(function ($e) {
      $d = $e['datos'] ? json_decode($e['datos'], true) : [];
      return array_merge($d ?: [], [
        'id' => (int)$e['id'], 'type' => $e['tipo'], 'subtipo' => $e['subtipo'], 'name' => $e['nombre'], 'category' => $e['categoria'],
        'matricula' => $e['matricula'], 'phone' => $e['telefono'], 'address' => $e['direccion'], 'zone' => $e['zona'],
        'provincia' => $e['provincia'], 'lat' => $e['lat'] !== null ? (float)$e['lat'] : null, 'lng' => $e['lng'] !== null ? (float)$e['lng'] : null,
        'plan' => $e['plan'], 'verificado' => (bool)$e['verificado'],
      ]);
    }, $ents);
    $farm = array_map(function ($p) {
      $d = $p['datos'] ? json_decode($p['datos'], true) : [];
      return array_merge($d ?: [], ['id' => (int)$p['id'], 'name' => $p['nombre'], 'address' => $p['direccion'], 'area' => $p['zona'],
        'phone' => $p['telefono'], 'hours' => $p['horario'], 'deTurno' => (bool)$p['de_turno'],
        'lat' => $p['lat'] !== null ? (float)$p['lat'] : null, 'lng' => $p['lng'] !== null ? (float)$p['lng'] : null]);
    }, db()->query('SELECT * FROM farmacias ORDER BY nombre')->fetchAll());
    $prods = array_map(fn($p) => ['id' => (int)$p['id'], 'sku' => $p['sku'], 'name' => $p['nombre'], 'category' => $p['categoria'],
      'price' => (float)$p['precio'], 'stock' => (int)$p['stock']], db()->query("SELECT * FROM productos WHERE estado = 'activo'")->fetchAll());
    $esp = db()->query('SELECT nombre, rubro FROM especialidades ORDER BY nombre')->fetchAll();
    out(['ok' => true, 'entities' => $ents, 'pharmacies' => $farm, 'products' => $prods, 'especialidades' => $esp, 'demo' => mostrar_demo()]);

  // ---------- Usuarios ----------
  case 'POST registro':
    $b = body();
    $nombre = trim((string)($b['nombre'] ?? '')); $email = strtolower(trim((string)($b['email'] ?? ''))); $pass = (string)($b['password'] ?? '');
    $rol = in_array($b['rol'] ?? '', ['paciente', 'profesional', 'institucion', 'comercio'], true) ? $b['rol'] : 'paciente';
    if ($nombre === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Nombre y mail válidos, por favor');
    if (strlen($pass) < 8) fail('La contraseña tiene que tener al menos 8 caracteres');
    $q = db()->prepare('SELECT id FROM usuarios WHERE email = ?'); $q->execute([$email]);
    if ($q->fetch()) fail('Ya hay una cuenta con ese mail', 409);
    db()->prepare('INSERT INTO usuarios (nombre, email, pass_hash, rol) VALUES (?,?,?,?)')->execute([$nombre, $email, password_hash($pass, PASSWORD_DEFAULT), $rol]);
    $id = (int)db()->lastInsertId();
    out(['ok' => true, 'token' => nueva_sesion($id, $rol), 'usuario' => ['id' => $id, 'nombre' => $nombre, 'email' => $email, 'rol' => $rol]]);

  case 'POST ingresar':
    $b = body(); $email = strtolower(trim((string)($b['email'] ?? '')));
    $q = db()->prepare('SELECT * FROM usuarios WHERE email = ?'); $q->execute([$email]); $u = $q->fetch();
    if (!$u || !password_verify((string)($b['password'] ?? ''), $u['pass_hash'])) { usleep(600000); fail('Mail o contraseña incorrectos', 401); }
    out(['ok' => true, 'token' => nueva_sesion((int)$u['id'], $u['rol']), 'usuario' => ['id' => (int)$u['id'], 'nombre' => $u['nombre'], 'email' => $u['email'], 'rol' => $u['rol']]]);

  case 'GET yo':
    $s = sesion(); if (!$s) fail('Sin sesión', 401); out(['ok' => true, 'usuario' => $s]);

  case 'POST salir':
    db()->prepare('DELETE FROM sesiones WHERE token_hash = ?')->execute([hash('sha256', token())]); out(['ok' => true]);

  // ---------- Superadmin ----------
  case 'POST admin/ingresar':
    global $CFG;
    $b = body();
    if (empty($CFG['admin_sha256']) || !hash_equals(strtolower($CFG['admin_sha256']), hash('sha256', (string)($b['password'] ?? '')))) { usleep(800000); fail('Contraseña incorrecta', 401); }
    instalar_tablas(); // la primera vez crea las tablas (incluida la de sesiones)
    out(['ok' => true, 'token' => nueva_sesion(null, 'superadmin')]);

  case 'POST admin/instalar':
    // Crea las tablas si no existen y, si el directorio está vacío, carga los datos de ejemplo que manda el sitio.
    solo_admin();
    instalar_tablas();
    $vacio = (int)db()->query('SELECT COUNT(*) FROM entidades')->fetchColumn() === 0;
    $n = 0;
    if ($vacio) { $seed = body(); $n = importar('entidades', $seed['entities'] ?? []) + importar('farmacias', $seed['pharmacies'] ?? []) + importar('productos', $seed['products'] ?? []); }
    out(['ok' => true, 'cargados' => $n]);

  case 'POST admin/demo':
    // Mostrar u ocultar para todos los datos de prueba que vienen con el sitio
    solo_admin();
    $mostrar = (bool)(body()['mostrar'] ?? false);
    file_put_contents(__DIR__ . '/ajustes.json', json_encode(['demo' => $mostrar]));
    out(['ok' => true, 'demo' => $mostrar]);

  // ---------- Pedidos para administrar una ficha ----------
  case 'POST reclamo':
    $b = body();
    $ficha = (string)($b['ficha'] ?? '');
    if (!preg_match('/^[ef](\d{1,9})$/', $ficha, $fm)) fail('Ficha inválida');
    $nombre = trim((string)($b['nombre'] ?? '')); $email = trim((string)($b['email'] ?? ''));
    if ($nombre === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Completá tu nombre y un email válido');
    instalar_tablas();
    db()->prepare('INSERT INTO reclamos (entidad_id, ficha, nombre, email, telefono, rol, mensaje) VALUES (?,?,?,?,?,?,?)')
      ->execute([(int)$fm[1], $ficha, mb_substr($nombre, 0, 120), mb_substr($email, 0, 190), mb_substr((string)($b['telefono'] ?? ''), 0, 60),
        mb_substr((string)($b['rol'] ?? ''), 0, 60), mb_substr((string)($b['mensaje'] ?? ''), 0, 2000)]);
    out(['ok' => true]);

  case 'GET admin/reclamos':
    solo_admin();
    instalar_tablas();
    $rows = db()->query("SELECT r.*, e.nombre AS lugar FROM reclamos r LEFT JOIN entidades e ON e.id = r.entidad_id AND r.ficha LIKE 'e%' ORDER BY r.estado = 'pendiente' DESC, r.creado DESC LIMIT 500")->fetchAll();
    out(['ok' => true, 'reclamos' => $rows]);

  case 'POST admin/reclamo':
    solo_admin();
    $b = body();
    $estado = $b['estado'] ?? '';
    if (!in_array($estado, ['pendiente', 'aprobado', 'rechazado'], true)) fail('Estado inválido');
    db()->prepare('UPDATE reclamos SET estado = ? WHERE id = ?')->execute([$estado, (int)($b['id'] ?? 0)]);
    out(['ok' => true]);

  // ---------- Repetidos (mismo establecimiento REFES cargado más de una vez) ----------
  case 'GET admin/repetidos':
    solo_admin();
    out(['ok' => true, 'repetidos' => contar_repetidos()]);

  case 'POST admin/repetidos':
    solo_admin();
    $antes = contar_repetidos();
    db()->exec("DELETE e FROM entidades e JOIN (
        SELECT JSON_UNQUOTE(JSON_EXTRACT(datos, '$.refes_id')) AS r, MIN(id) AS m FROM entidades
        WHERE JSON_EXTRACT(datos, '$.refes_id') IS NOT NULL GROUP BY r HAVING COUNT(*) > 1
      ) d ON JSON_UNQUOTE(JSON_EXTRACT(e.datos, '$.refes_id')) = d.r AND e.id <> d.m");
    out(['ok' => true, 'borrados' => $antes]);

  case 'POST admin/importar':
    solo_admin();
    $b = body();
    $tabla = ['especialidades' => 'especialidades', 'profesionales' => 'entidades', 'lugares' => 'entidades', 'negocios' => 'entidades'][$b['tipo'] ?? ''] ?? null;
    if (!$tabla) fail('Tipo desconocido');
    out(['ok' => true, 'cargados' => importar($tabla, $b['filas'] ?? [], $b['tipo'])]);

  default:
    fail('Ruta desconocida', 404);
}

function mostrar_demo(): bool {
  $f = __DIR__ . '/ajustes.json';
  if (!is_file($f)) return true;
  return (bool)(json_decode((string)file_get_contents($f), true)['demo'] ?? true);
}

function contar_repetidos(): int {
  return (int)db()->query("SELECT COALESCE(SUM(c - 1), 0) FROM (SELECT COUNT(*) AS c FROM entidades
    WHERE JSON_EXTRACT(datos, '$.refes_id') IS NOT NULL GROUP BY JSON_UNQUOTE(JSON_EXTRACT(datos, '$.refes_id')) HAVING COUNT(*) > 1) t")->fetchColumn();
}

function instalar_tablas(): void {
  $sql = preg_replace('/^\s*--.*$/m', '', file_get_contents(__DIR__ . '/schema.sql'));
  foreach (array_filter(array_map('trim', explode(';', $sql))) as $q) db()->exec($q);
}

function importar(string $tabla, array $filas, string $tipo = ''): int {
  $n = 0;
  foreach (array_slice($filas, 0, 5000) as $f) {
    if (!is_array($f)) continue;
    $nombre = trim((string)($f['name'] ?? $f['nombre'] ?? '')); if ($nombre === '') continue;
    if ($tabla === 'especialidades') {
      db()->prepare('INSERT IGNORE INTO especialidades (nombre, rubro) VALUES (?,?)')->execute([$nombre, $f['rubro'] ?? null]);
    } elseif ($tabla === 'farmacias') {
      db()->prepare('INSERT INTO farmacias (nombre, direccion, zona, telefono, horario, de_turno, lat, lng) VALUES (?,?,?,?,?,?,?,?)')
        ->execute([$nombre, $f['address'] ?? null, $f['area'] ?? $f['zone'] ?? null, $f['phone'] ?? null, $f['hours'] ?? null,
          (int)($f['deTurno'] ?? stripos((string)($f['hours'] ?? ''), 'turno') !== false), $f['lat'] ?? null, $f['lng'] ?? null]);
    } elseif ($tabla === 'productos') {
      db()->prepare('INSERT INTO productos (sku, nombre, categoria, precio, stock) VALUES (?,?,?,?,?)')
        ->execute([$f['sku'] ?? null, $nombre, $f['category'] ?? $f['categoria'] ?? null, (float)($f['price'] ?? $f['precio'] ?? 0), (int)($f['stock'] ?? 10)]);
    } else {
      $t = $f['type'] ?? ($tipo === 'profesionales' ? 'profesional' : ($tipo === 'negocios' ? 'comerciante' : 'centro'));
      if (!empty($f['refes_id'])) {
        $q = db()->prepare("SELECT 1 FROM entidades WHERE JSON_UNQUOTE(JSON_EXTRACT(datos, '$.refes_id')) = ? LIMIT 1");
        $q->execute([(string)$f['refes_id']]);
        if ($q->fetchColumn()) continue; // ya estaba cargado
      }
      $extra = array_diff_key($f, array_flip(['id', 'type', 'subtipo', 'name', 'nombre', 'category', 'matricula', 'phone', 'address', 'zone', 'provincia', 'lat', 'lng', 'plan']));
      db()->prepare('INSERT INTO entidades (tipo, subtipo, nombre, categoria, matricula, telefono, direccion, zona, provincia, lat, lng, plan, datos) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
        ->execute([$t, $f['subtipo'] ?? null, $nombre, $f['category'] ?? null, $f['matricula'] ?? null, $f['phone'] ?? null, $f['address'] ?? null,
          $f['zone'] ?? null, $f['provincia'] ?? null, $f['lat'] ?? null, $f['lng'] ?? null, $f['plan'] ?? 'Básico', json_encode($extra, JSON_UNESCAPED_UNICODE)]);
    }
    $n++;
  }
  return $n;
}
