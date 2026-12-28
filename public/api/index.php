<?php
// API mínima de Salud Argentina. Uso: /api/?r=ruta
declare(strict_types=1);
require __DIR__ . '/db.php';
require __DIR__ . '/planes.php';
require __DIR__ . '/push.php';
require __DIR__ . '/avisos.php';
require __DIR__ . '/ubicaciones.php';
require __DIR__ . '/altas.php';
require __DIR__ . '/lugares.php';
require __DIR__ . '/direcciones.php';
require __DIR__ . '/estadisticas.php';
register_shutdown_function('avisos_al_salir'); // respaldo del cron de avisos de remedios
// Va arriba: las constantes se definen recién cuando PHP llega a esa línea.
// Mail del dueño del superadmin, guardado solo como huella (el repo es público).
const ADMIN_EMAIL_SHA256 = '53cfc1bbd9410ef9d1ffb7082d2a4a8870016d8b4e3a78d5109ea7a9a2623962';
const SUBTIPOS_OK = ['hospital', 'clinica', 'salita', 'centro', 'vacunatorio', 'geriatrico', 'maternidad', 'consultorio', 'guardia', 'laboratorio', 'farmacia', 'optica', 'ortopedia', 'insumos', 'shopping'];

const COL_MARCA = "TRIM(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p.datos, '$.marca')), '')) COLLATE utf8mb4_unicode_ci"; // «comodin» y «Comodín» son la misma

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
      $e = ubicar($e);
      $d = $e['datos'] ? json_decode($e['datos'], true) : [];
      // El WhatsApp de un profesional sale a la web solo si aceptó mostrarlo en «Mi ficha»
      if ($e['tipo'] === 'profesional' && ($d['waPublico'] ?? null) !== true) unset($d['whatsapp']);
      return array_merge($d ?: [], [
        'id' => (int)$e['id'], 'type' => $e['tipo'], 'subtipo' => $e['subtipo'], 'name' => $e['nombre'], 'category' => $e['categoria'],
        'matricula' => $e['matricula'], 'phone' => $e['telefono'], 'address' => $e['direccion'], 'zone' => $e['zona'],
        'provincia' => $e['provincia'], 'lat' => $e['lat'] !== null ? (float)$e['lat'] : null, 'lng' => $e['lng'] !== null ? (float)$e['lng'] : null,
        'plan' => $e['plan'], 'verificado' => (bool)$e['verificado'],
      ], isset($e['ubicacion_aprox']) ? ['ubicacionAprox' => true] : []);
    }, $ents);
    $farm = array_map(function ($p) {
      $d = $p['datos'] ? json_decode($p['datos'], true) : [];
      return array_merge($d ?: [], ['id' => (int)$p['id'], 'name' => $p['nombre'], 'address' => $p['direccion'], 'area' => $p['zona'],
        'phone' => $p['telefono'], 'hours' => stripos((string)$p['horario'], 'turno') !== false ? '' : $p['horario'], // los turnos salen solo de turnos.json
        'lat' => $p['lat'] !== null ? (float)$p['lat'] : null, 'lng' => $p['lng'] !== null ? (float)$p['lng'] : null]);
    }, db()->query('SELECT * FROM farmacias ORDER BY nombre')->fetchAll());
    $prods = array_map(fn($p) => array_merge(json_decode((string)($p['datos'] ?? ''), true) ?: [], ['id' => (int)$p['id'], 'sku' => $p['sku'], 'name' => $p['nombre'], 'category' => $p['categoria'],
      'price' => (float)$p['precio'], 'stock' => (int)$p['stock'], 'comercioId' => $p['comercio_id'] !== null ? (int)$p['comercio_id'] : null]), db()->query("SELECT * FROM productos WHERE estado = 'activo'")->fetchAll());
    $esp = db()->query('SELECT nombre, rubro FROM especialidades ORDER BY nombre')->fetchAll();
    out(['ok' => true, 'entities' => $ents, 'pharmacies' => $farm, 'products' => $prods, 'especialidades' => $esp, 'demo' => mostrar_demo(), 'demoEnBase' => (bool)(ajustes()['demo_en_base'] ?? false)]);

  // ---------- Estadísticas de visitas (estadisticas.php) ----------
  case 'POST visita': medir_visita();
  case 'GET admin/estadisticas': solo_admin(); ver_estadisticas();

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
    $h = hash('sha256', (string)($b['password'] ?? ''));
    $sec = strtolower(trim((string)($CFG['admin_sha256'] ?? ''))); // sin espacios ni saltos de línea pegados de más
    $okSecreto = $sec !== '' && hash_equals($sec, $h);
    $nueva = clave_admin_guardada(); // la que se puso con "Olvidé la contraseña"
    if (!$okSecreto && !($nueva && hash_equals($nueva, $h))) { usleep(800000); fail('Contraseña incorrecta', 401); }
    instalar_tablas(); // la primera vez crea las tablas (incluida la de sesiones)
    out(['ok' => true, 'token' => nueva_sesion(null, 'superadmin')]);

  // Estado del ingreso, sin datos secretos: sirve para revisar qué falla sin poder entrar.
  case 'GET admin/estado':
    global $CFG;
    $sec = strtolower(trim((string)($CFG['admin_sha256'] ?? '')));
    out(['ok' => true,
      'secreto_cargado' => $sec !== '',
      'secreto_formato_ok' => (bool)preg_match('/^[0-9a-f]{64}$/', $sec),
      'secreto_tenia_espacios' => $sec !== strtolower((string)($CFG['admin_sha256'] ?? '')),
      'clave_por_mail_guardada' => clave_admin_guardada() !== null,
      'ultimo_mail' => (function () { try { return db()->query("SELECT v FROM ajustes_privados WHERE k = 'ultimo_mail_admin'")->fetchColumn() ?: null; } catch (Throwable $e) { return null; } })(),
      'mail_disponible' => function_exists('mail') && !in_array('mail', array_map('trim', explode(',', (string)ini_get('disable_functions'))), true)]);

  // ---------- Olvidé la contraseña del superadmin: código por mail a la casilla del dueño ----------
  case 'POST admin/olvide':
    $email = strtolower(trim((string)(body()['email'] ?? '')));
    tabla_claves_codigos();
    if (es_mail_admin($email)) mandar_codigo_admin($email);
    usleep(400000);
    out(['ok' => true, 'mensaje' => 'Si ese mail es el del superadmin, te mandamos un código.']);

  case 'POST admin/clave-nueva':
    $b = body();
    admin_clave_nueva(strtolower(trim((string)($b['email'] ?? ''))), preg_replace('/\D/', '', (string)($b['codigo'] ?? '')), (string)($b['password'] ?? ''));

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
    guardar_ajuste('demo', $mostrar);
    out(['ok' => true, 'demo' => $mostrar]);

  // ---------- Listas del superadmin: profesionales, instituciones, comercios ----------
  case 'POST admin/entidades':
    solo_admin();
    $b = body();
    $tipos = ['profesionales' => ["tipo = 'profesional'"], 'instituciones' => ["tipo = 'centro'"], 'comercios' => ["tipo IN ('comerciante','servicio')"]];
    $w = $tipos[(string)($b['lista'] ?? '')] ?? ['1']; $a = [];
    $q = trim((string)($b['q'] ?? ''));
    if ($q !== '') { $w[] = '(nombre LIKE ? OR categoria LIKE ? OR direccion LIKE ? OR matricula LIKE ?)'; array_push($a, "%$q%", "%$q%", "%$q%", "%$q%"); }
    if (!empty($b['zona'])) { $w[] = 'zona = ?'; $a[] = (string)$b['zona']; }
    if (!empty($b['subtipo'])) { $w[] = 'subtipo = ?'; $a[] = (string)$b['subtipo']; }
    if (isset($b['verificado']) && $b['verificado'] !== '') { $w[] = 'verificado = ?'; $a[] = (int)(bool)$b['verificado']; }
    $where = implode(' AND ', $w);
    $c = db()->prepare("SELECT COUNT(*) FROM entidades WHERE $where"); $c->execute($a);
    $pag = max(1, (int)($b['pagina'] ?? 1)); $por = 50;
    $s = db()->prepare("SELECT id, tipo, subtipo, nombre, categoria, matricula, telefono, direccion, zona, provincia, plan, verificado, lat, lng, datos, (SELECT COUNT(*) FROM productos p WHERE p.comercio_id = entidades.id) AS productos FROM entidades WHERE $where ORDER BY nombre LIMIT $por OFFSET " . (($pag - 1) * $por));
    $s->execute($a);
    $filas = array_map(function ($f) { $f['en_mapa'] = (int)((ubicar($f)['lat'] ?? null) !== null); unset($f['lat'], $f['lng'], $f['datos']); return $f; }, $s->fetchAll());
    $base = ($tipos[(string)($b['lista'] ?? '')] ?? ['1'])[0];
    $z = db()->query("SELECT zona, COUNT(*) n FROM entidades WHERE $base AND zona <> '' GROUP BY zona ORDER BY zona");
    out(['ok' => true, 'total' => (int)$c->fetchColumn(), 'por_pagina' => $por, 'filas' => $filas, 'zonas' => $z->fetchAll()]);

  case 'POST admin/demo-a-base':
    // Copia los datos de prueba del sitio a la base, así se pueden editar como cualquier ficha. Se hace una sola vez.
    solo_admin();
    if (ajustes()['demo_en_base'] ?? false) fail('Los datos de prueba ya están en la base');
    $b = body(); $map = []; $mapF = [];
    $ins = db()->prepare('INSERT INTO entidades (tipo, subtipo, nombre, categoria, matricula, telefono, direccion, zona, provincia, lat, lng, plan, verificado, datos) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,?)');
    $s = fn($v, $n = 190) => $v === null || $v === '' ? null : mb_substr(trim((string)$v), 0, $n);
    $quitar = ['id', 'type', 'subtipo', 'name', 'category', 'matricula', 'phone', 'address', 'zone', 'provincia', 'lat', 'lng', 'plan', 'verificado'];
    foreach (array_slice((array)($b['entities'] ?? []), 0, 500) as $e) {
      if (!is_array($e) || empty($e['demo']) || empty($e['name'])) continue;
      $tipo = in_array($e['type'] ?? '', ['profesional', 'centro', 'comerciante', 'servicio'], true) ? $e['type'] : 'centro';
      $sub = in_array($e['subtipo'] ?? '', SUBTIPOS_OK, true) ? $e['subtipo'] : null;
      $d = array_diff_key($e, array_flip($quitar)); $d['demo'] = true; $d['demo_id'] = $e['id'];
      $ins->execute([$tipo, $sub, $s($e['name']), $s($e['category'] ?? ''), $s($e['matricula'] ?? '', 60), $s($e['phone'] ?? '', 60), $s($e['address'] ?? '', 255), $s($e['zone'] ?? '', 120),
        $s($e['provincia'] ?? 'Mendoza', 60), is_numeric($e['lat'] ?? null) ? (float)$e['lat'] : null, is_numeric($e['lng'] ?? null) ? (float)$e['lng'] : null,
        isset(PLANES[$e['plan'] ?? '']) ? $e['plan'] : 'Pro', json_encode($d, JSON_UNESCAPED_UNICODE)]);
      $map[(int)$e['id']] = (int)db()->lastInsertId();
    }
    // Las farmacias de prueba pasan a ser fichas de comercio tipo farmacia (con sus productos)
    foreach (array_slice((array)($b['pharmacies'] ?? []), 0, 200) as $p) {
      if (!is_array($p) || empty($p['demo']) || empty($p['name'])) continue;
      $d = array_diff_key($p, array_flip(['id', 'name', 'address', 'area', 'zone', 'phone', 'lat', 'lng'])); $d['demo'] = true; $d['demo_id'] = 'f' . $p['id'];
      $ins->execute(['comerciante', 'farmacia', $s($p['name']), 'Farmacia', null, $s($p['phone'] ?? '', 60), $s($p['address'] ?? '', 255), $s($p['area'] ?? ($p['zone'] ?? ''), 120), 'Mendoza',
        is_numeric($p['lat'] ?? null) ? (float)$p['lat'] : null, is_numeric($p['lng'] ?? null) ? (float)$p['lng'] : null, 'Pro', json_encode($d, JSON_UNESCAPED_UNICODE)]);
      $mapF[(int)$p['id']] = (int)db()->lastInsertId();
    }
    $insP = db()->prepare('INSERT INTO productos (nombre, categoria, precio, stock, datos, comercio_id) VALUES (?,?,?,?,?,?)'); $np = 0;
    foreach (array_slice((array)($b['products'] ?? []), 0, 1000) as $p) {
      if (!is_array($p) || empty($p['demo']) || empty($p['name'])) continue;
      $cid = isset($p['farmaciaId']) ? ($mapF[(int)$p['farmaciaId']] ?? null) : ($map[(int)($p['comercioId'] ?? 0)] ?? null);
      if (!$cid) continue;
      $d = array_diff_key($p, array_flip(['id', 'name', 'category', 'price', 'stock', 'comercioId', 'farmaciaId'])); $d['demo'] = true;
      $insP->execute([$s($p['name']), $s($p['category'] ?? '', 120), max(0, (float)($p['price'] ?? 0)), max(0, (int)($p['stock'] ?? 0)), json_encode($d, JSON_UNESCAPED_UNICODE), $cid]); $np++;
    }
    guardar_ajuste('demo_en_base', true);
    out(['ok' => true, 'fichas' => count($map) + count($mapF), 'productos' => $np]);

  case 'POST admin/demo-borrar':
    // Borra de la base los datos de prueba copiados (fichas y sus productos). No toca nada real.
    solo_admin();
    db()->exec("DELETE p FROM productos p JOIN entidades e ON e.id = p.comercio_id WHERE JSON_UNQUOTE(JSON_EXTRACT(e.datos, '$.demo')) = 'true'");
    db()->exec("DELETE FROM productos WHERE JSON_UNQUOTE(JSON_EXTRACT(datos, '$.demo')) = 'true'");
    $n = db()->exec("DELETE FROM entidades WHERE JSON_UNQUOTE(JSON_EXTRACT(datos, '$.demo')) = 'true'");
    guardar_ajuste('demo_en_base', false);
    out(['ok' => true, 'borradas' => (int)$n]);

  case 'POST mi/producto-foto':
    // Foto de un producto o servicio: se guarda en /uploads/{ficha}/ y devuelve la dirección para el campo "foto".
    $e = mi_entidad((int)($_POST['id'] ?? 0));
    $f = $_FILES['foto'] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) fail('No llegó la foto');
    if ($f['size'] > 6 * 1024 * 1024) fail('La foto pesa más de 6 MB');
    $info = @getimagesize($f['tmp_name']);
    $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$info['mime'] ?? ''] ?? null;
    if (!$ext) fail('La foto tiene que ser JPG, PNG o WEBP');
    $dir = dirname(__DIR__) . '/uploads/' . (int)$e['id']; if (!is_dir($dir)) mkdir($dir, 0755, true);
    $base = dirname(__DIR__) . '/uploads/.htaccess';
    if (!is_file($base)) file_put_contents($base, "Options -Indexes\nRemoveHandler .php .phtml .phar\nRemoveType .php .phtml .phar\n<FilesMatch \"\\.(php|phtml|phar|cgi|pl|py|sh)$\">\n  Require all denied\n</FilesMatch>\n");
    $nombre = 'p' . bin2hex(random_bytes(8)) . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], "$dir/$nombre")) fail('No se pudo guardar la foto');
    out(['ok' => true, 'url' => '/uploads/' . (int)$e['id'] . '/' . $nombre]);

  case 'POST admin/entidad-nueva':
    // Crear una ficha desde el superadmin (farmacia, hospital, profesional, etc.). Después se completa en el editor.
    solo_admin();
    $b = body(); $nombre = mb_substr(trim((string)($b['nombre'] ?? '')), 0, 190);
    if ($nombre === '') fail('Poné un nombre');
    $tipo = (string)($b['tipo'] ?? ''); if (!in_array($tipo, ['profesional', 'centro', 'comerciante', 'servicio'], true)) fail('Tipo inválido');
    $sub = (string)($b['subtipo'] ?? ''); if (!in_array($sub, SUBTIPOS_OK, true)) $sub = null;
    db()->prepare('INSERT INTO entidades (tipo, subtipo, nombre, categoria, provincia, verificado, datos) VALUES (?,?,?,?,?,1,?)')
      ->execute([$tipo, $sub, $nombre, mb_substr(trim((string)($b['categoria'] ?? '')), 0, 190), mb_substr(trim((string)($b['provincia'] ?? 'Mendoza')), 0, 60), json_encode(['alta' => 'superadmin'])]);
    out(['ok' => true, 'id' => (int)db()->lastInsertId()]);

  case 'POST admin/entidad':
    // Cambios rápidos desde la lista: verificado y plan
    solo_admin();
    $b = body(); $id = (int)($b['id'] ?? 0);
    if (isset($b['verificado'])) db()->prepare('UPDATE entidades SET verificado = ? WHERE id = ?')->execute([(int)(bool)$b['verificado'], $id]);
    if (isset($b['plan'])) { if (!isset(PLANES[$b['plan']])) fail('Plan inválido'); db()->prepare('UPDATE entidades SET plan = ? WHERE id = ?')->execute([$b['plan'], $id]); }
    out(['ok' => true]);

  case 'POST admin/tienda-propia':
    // La tienda de Salud Argentina, para los productos que no son de ningún negocio. Se crea la primera vez que se usa.
    solo_admin();
    db()->query("SELECT GET_LOCK('tienda_propia', 10)")->fetchAll(); // dos clics seguidos no crean dos tiendas
    $q = "SELECT id, nombre, telefono, datos FROM entidades WHERE JSON_UNQUOTE(JSON_EXTRACT(datos, '$.tiendaPropia')) = 'true' ORDER BY id LIMIT 1";
    $e = db()->query($q)->fetch();
    if (!$e) {
      db()->prepare("INSERT INTO entidades (tipo, nombre, categoria, plan, verificado, datos) VALUES ('comerciante','Tienda Salud Argentina','Tienda online','Tienda',1,?)")
        ->execute([json_encode(['tiendaPropia' => true, 'venta' => venta_limpia(['local' => false])], JSON_UNESCAPED_UNICODE)]);
      $e = db()->query($q)->fetch();
    }
    db()->query("SELECT RELEASE_LOCK('tienda_propia')")->fetchAll();
    $d = json_decode((string)$e['datos'], true) ?: [];
    out(['ok' => true, 'ficha' => ['id' => (int)$e['id'], 'nombre' => $e['nombre'], 'sinContacto' => trim(($d['whatsapp'] ?? '') . $e['telefono']) === '']]);

  // ---------- Productos y servicios de todas las fichas (superadmin) ----------
  case 'POST admin/productos':
    solo_admin();
    $b = body(); $w = ['1']; $a = [];
    $q = trim((string)($b['q'] ?? ''));
    if ($q !== '') { $w[] = '(p.nombre LIKE ? OR p.categoria LIKE ? OR e.nombre LIKE ? OR JSON_UNQUOTE(JSON_EXTRACT(p.datos, \'$.marca\')) COLLATE utf8mb4_unicode_ci LIKE ?)'; array_push($a, "%$q%", "%$q%", "%$q%", "%$q%"); }
    if (($b['ficha'] ?? '') === '-') $w[] = 'e.id IS NULL'; elseif (!empty($b['ficha'])) { $w[] = 'p.comercio_id = ?'; $a[] = (int)$b['ficha']; }
    $cat = trim(is_scalar($b['categoria'] ?? null) ? (string)$b['categoria'] : ''); // «Adultos mayores» trae también «Adultos mayores / Apósitos»
    if ($cat === '-') $w[] = "COALESCE(p.categoria, '') = ''"; elseif ($cat !== '') { $w[] = '(p.categoria = ? OR p.categoria LIKE ?)'; array_push($a, $cat, addcslashes($cat, '%_\\') . ' / %'); }
    $marca = trim(is_scalar($b['marca'] ?? null) ? (string)$b['marca'] : '');
    $colMarca = COL_MARCA;
    if ($marca === '-') $w[] = "$colMarca = ''"; elseif ($marca !== '') { $w[] = "$colMarca = ?"; $a[] = $marca; }
    if (in_array($b['tipo'] ?? '', ['producto', 'servicio'], true)) { $w[] = "COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p.datos, '$.tipo')), 'producto') = ?"; $a[] = $b['tipo']; }
    if (in_array($b['estado'] ?? '', ['activo', 'pausado'], true)) { $w[] = 'p.estado = ?'; $a[] = $b['estado']; }
    if (!empty($b['destacados'])) $w[] = "JSON_UNQUOTE(JSON_EXTRACT(p.datos, '$.destacado')) = 'true'";
    if (in_array($b['quien'] ?? '', ['profesional', 'centro', 'comerciante', 'servicio'], true)) { $w[] = 'e.tipo = ?'; $a[] = $b['quien']; }
    $where = implode(' AND ', $w);
    $c = db()->prepare("SELECT COUNT(*) FROM productos p LEFT JOIN entidades e ON e.id = p.comercio_id WHERE $where"); $c->execute($a);
    $pag = max(1, (int)($b['pagina'] ?? 1)); $por = 50;
    $s = db()->prepare("SELECT p.id, p.nombre, p.categoria, p.precio, p.stock, p.estado, p.datos, p.comercio_id, e.nombre AS ficha, e.tipo AS ficha_tipo, e.plan, e.zona
      FROM productos p LEFT JOIN entidades e ON e.id = p.comercio_id WHERE $where ORDER BY e.nombre, p.nombre LIMIT $por OFFSET " . (($pag - 1) * $por));
    $s->execute($a);
    $filas = array_map(function ($f) { $f['datos'] = json_decode((string)$f['datos'], true) ?: []; return $f; }, $s->fetchAll());
    $marcas = db()->query("SELECT MIN($colMarca) marca, COUNT(*) n FROM productos p GROUP BY $colMarca ORDER BY 1")->fetchAll();
    out(['ok' => true, 'total' => (int)$c->fetchColumn(), 'por_pagina' => $por, 'filas' => $filas,
      'marcas' => array_map(fn($m) => ['marca' => $m['marca'], 'n' => (int)$m['n']], $marcas),
      'categorias' => db()->query("SELECT COALESCE(categoria, '') categoria, COUNT(*) n FROM productos GROUP BY 1 ORDER BY 1")->fetchAll(),
      'negocios' => db()->query('SELECT e.id, MAX(e.nombre) nombre, COUNT(*) n FROM productos p LEFT JOIN entidades e ON e.id = p.comercio_id GROUP BY e.id ORDER BY 2')->fetchAll()]);

  case 'POST admin/producto-borrar':
    // Borra un producto o servicio de cualquier ficha (solo superadmin)
    solo_admin();
    $b = body(); db()->prepare('DELETE FROM productos WHERE id = ?')->execute([(int)($b['id'] ?? 0)]);
    out(['ok' => true]);

  case 'POST admin/producto-link':
    // Lee los datos públicos (nombre, precio, foto) de una o varias páginas de producto. No guarda nada: devuelve una vista previa.
    solo_admin();
    $b = body(); $urls = array_slice(array_values(array_filter(array_map('trim', (array)($b['urls'] ?? [])))), 0, 20);
    $res = [];
    foreach ($urls as $u) { try { $res[] = ['url' => $u] + leer_producto_link((string)$u); } catch (Throwable $e) { $res[] = ['url' => $u, 'error' => $e->getMessage()]; } }
    out(['ok' => true, 'items' => $res]);

  case 'POST admin/negocio-link':
    // Lee los datos públicos de la web propia de un negocio (schema.org en JSON-LD, metadatos y links tel:/mailto:). No guarda nada.
    solo_admin();
    $u = trim((string)(body()['url'] ?? ''));
    if (preg_match('#(instagram|facebook|google\.[a-z.]+/maps|maps\.app\.goo\.gl|goo\.gl)#i', $u)) fail('Instagram, Facebook y Google Maps no dejan leer sus datos: usá la web del negocio o pegá el texto');
    if (!preg_match('#^https?://#i', $u)) $u = 'https://' . $u;
    try { out(['ok' => true, 'negocio' => leer_negocio_link($u)]); } catch (Throwable $e) { fail($e->getMessage()); }

  case 'POST admin/lugar-traer':
    // Propuesta de ficha a partir de un link o un nombre (lugares.php). No guarda nada.
    solo_admin();
    try { out(['ok' => true] + traer_lugar(mb_substr((string)(body()['linea'] ?? ''), 0, 1000))); } catch (RuntimeException $e) { fail($e->getMessage()); }

  case 'POST ubicar-direccion':
    // Punto del mapa de una dirección escrita en un formulario (direcciones.php). No guarda nada.
    $b = body(); $t = fn($k, $n) => mb_substr(trim(is_scalar($b[$k] ?? null) ? (string)$b[$k] : ''), 0, $n);
    if (!cupo_direcciones((string)($_SERVER['REMOTE_ADDR'] ?? '')) && (sesion()['rol'] ?? '') !== 'superadmin') fail('Hiciste muchas búsquedas seguidas. Marcá el punto en el mapa', 429);
    try { out(['ok' => true] + ubicar_direccion($t('direccion', 200), $t('zona', 120), $t('provincia', 60))); } catch (RuntimeException $e) { fail($e->getMessage()); }

  case 'POST admin/producto-estado':
    // Pausar/activar o destacar un producto o servicio desde el superadmin
    solo_admin();
    $b = body(); $id = (int)($b['id'] ?? 0);
    if (isset($b['estado'])) { if (!in_array($b['estado'], ['activo', 'pausado'], true)) fail('Estado inválido'); db()->prepare('UPDATE productos SET estado = ? WHERE id = ?')->execute([$b['estado'], $id]); }
    if (isset($b['destacado'])) {
      $q = db()->prepare('SELECT datos FROM productos WHERE id = ?'); $q->execute([$id]); $d = json_decode((string)$q->fetchColumn(), true) ?: [];
      if ($b['destacado']) $d['destacado'] = true; else unset($d['destacado']);
      db()->prepare('UPDATE productos SET datos = ? WHERE id = ?')->execute([json_encode($d, JSON_UNESCAPED_UNICODE), $id]);
    }
    out(['ok' => true]);

  case 'POST admin/productos-importar':
    // Carga masiva desde una planilla (filas ya leídas en el navegador). El superadmin no tiene tope de plan.
    solo_admin();
    $b = body(); $filas = is_array($b['filas'] ?? null) ? array_slice($b['filas'], 0, 2000) : [];
    $ok = 0; $errores = [];
    $ver = db()->prepare('SELECT 1 FROM entidades WHERE id = ?');
    $ins = db()->prepare('INSERT INTO productos (nombre, categoria, precio, stock, datos, comercio_id) VALUES (?,?,?,?,?,?)');
    foreach ($filas as $i => $p) {
      if (!is_array($p)) continue;
      $fid = (int)($p['ficha'] ?? 0); $nombre = mb_substr(trim((string)($p['nombre'] ?? '')), 0, 190);
      if ($nombre === '') { $errores[] = 'Fila ' . ($i + 2) . ': falta el nombre'; continue; }
      $ver->execute([$fid]); if (!$ver->fetchColumn()) { $errores[] = 'Fila ' . ($i + 2) . ": no existe la ficha $fid"; continue; }
      $extra = ['tipo' => strtolower(trim((string)($p['tipo'] ?? ''))) === 'servicio' ? 'servicio' : 'producto'];
      foreach (ATRIBUTOS_PRODUCTO as $k => $n) if (isset($p[$k]) && is_scalar($p[$k]) && trim((string)$p[$k]) !== '') $extra[$k] = mb_substr(trim((string)$p[$k]), 0, $n);
      if (isset($extra['foto']) && !preg_match('#^https?://#', $extra['foto'])) unset($extra['foto']);
      if (isset($extra['link']) && ($extra['link'] = link_web($extra['link'])) === '') unset($extra['link']);
      if (preg_match('/^(s[ií]?|x|1|true)$/iu', trim((string)($p['envio'] ?? '')))) $extra['envio'] = true;
      $pr = preg_replace('/[^0-9,.]/', '', (string)($p['precio'] ?? '0'));
      // Formato argentino: "45.000" o "45.000,50" (punto de miles, coma decimal)
      if (str_contains($pr, ',')) $pr = str_replace(['.', ','], ['', '.'], $pr); elseif (preg_match('/^\d{1,3}(\.\d{3})+$/', $pr)) $pr = str_replace('.', '', $pr);
      $precio = (float)($pr ?: 0);
      $ins->execute([$nombre, mb_substr(trim((string)($p['categoria'] ?? '')), 0, 120), max(0, $precio), max(0, (int)($p['stock'] ?? 0)), json_encode($extra, JSON_UNESCAPED_UNICODE), $fid]);
      $ok++;
    }
    out(['ok' => true, 'cargados' => $ok, 'errores' => array_slice($errores, 0, 50)]);

  // ---------- Publicidad: banners ----------
  case 'GET anuncios':
    // Banners activos de un espacio (y de la zona, si se pide). Cuenta una vista por cada uno que se muestra.
    $esp = preg_replace('/[^a-z0-9-]/', '', (string)($_GET['espacio'] ?? ''));
    $zona = trim((string)($_GET['zona'] ?? ''));
    try {
      $q = db()->prepare("SELECT id, espacio, anunciante, titulo, imagen, zonas FROM anuncios WHERE espacio = ? AND estado = 'activa'
        AND (desde IS NULL OR desde <= CURDATE()) AND (hasta IS NULL OR hasta >= CURDATE()) ORDER BY RAND() LIMIT 10");
      $q->execute([$esp]);
    } catch (Throwable $x) { out(['ok' => true, 'anuncios' => []]); }
    $lista = array_values(array_filter($q->fetchAll(), fn($a) => !$a['zonas'] || $zona === '' || in_array(mb_strtolower($zona), array_map('mb_strtolower', array_map('trim', explode(',', $a['zonas']))), true)));
    $lista = array_slice($lista, 0, 3);
    if ($lista) db()->exec('UPDATE anuncios SET impresiones = impresiones + 1 WHERE id IN (' . implode(',', array_map(fn($a) => (int)$a['id'], $lista)) . ')');
    out(['ok' => true, 'anuncios' => array_map(fn($a) => ['id' => (int)$a['id'], 'anunciante' => $a['anunciante'], 'titulo' => $a['titulo'], 'imagen' => $a['imagen']], $lista)]);

  case 'GET clic':
    // Cuenta el clic y lleva al link del banner
    $q = db()->prepare('SELECT link FROM anuncios WHERE id = ?'); $q->execute([(int)($_GET['id'] ?? 0)]); $link = (string)($q->fetchColumn() ?: '/');
    db()->prepare('UPDATE anuncios SET clics = clics + 1 WHERE id = ?')->execute([(int)($_GET['id'] ?? 0)]);
    if (!preg_match('#^(https?://|/(?!/))#', $link)) $link = '/';
    header('Location: ' . $link, true, 302); exit;

  case 'GET admin/anuncios':
    solo_admin(); instalar_tablas();
    out(['ok' => true, 'anuncios' => db()->query('SELECT * FROM anuncios ORDER BY id DESC LIMIT 300')->fetchAll()]);

  case 'POST admin/anuncio':
    solo_admin(); instalar_tablas();
    $b = body();
    $esp = preg_replace('/[^a-z0-9-]/', '', (string)($b['espacio'] ?? ''));
    $anun = mb_substr(trim((string)($b['anunciante'] ?? '')), 0, 190);
    if ($esp === '' || $anun === '') fail('Elegí el espacio y escribí el anunciante');
    $link = trim((string)($b['link'] ?? ''));
    if ($link !== '' && !preg_match('#^(https?://|/(?!/))#', $link)) fail('El link tiene que empezar con https:// o con / (una página del sitio)');
    $fecha = fn($k) => preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($b[$k] ?? '')) ? $b[$k] : null;
    $estado = in_array($b['estado'] ?? '', ['activa', 'pausada', 'borrador'], true) ? $b['estado'] : 'activa';
    $id = (int)($b['id'] ?? 0);
    $img = null;
    if (!empty($b['imagen_datos'])) { // imagen armada o recortada en el navegador, como data URL
      if (!preg_match('#^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$#', (string)$b['imagen_datos'], $im)) fail('Imagen inválida');
      $bin = base64_decode($im[2]);
      if (strlen($bin) > 3 * 1024 * 1024) fail('La imagen pesa más de 3 MB');
      $info = @getimagesizefromstring($bin);
      $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$info['mime'] ?? ''] ?? null;
      if (!$ext) fail('La imagen tiene que ser JPG, PNG o WEBP');
      $dir = dirname(__DIR__) . '/uploads/ads'; if (!is_dir($dir)) mkdir($dir, 0755, true);
      $base = dirname(__DIR__) . '/uploads/.htaccess';
      if (!is_file($base)) file_put_contents($base, "Options -Indexes\nRemoveHandler .php .phtml .phar\nRemoveType .php .phtml .phar\n<FilesMatch \"\\.(php|phtml|phar|cgi|pl|py|sh)$\">\n  Require all denied\n</FilesMatch>\n");
      $nombre = bin2hex(random_bytes(8)) . '.' . $ext;
      file_put_contents("$dir/$nombre", $bin);
      $img = "/uploads/ads/$nombre";
    }
    $campos = [$esp, $anun, mb_substr((string)($b['titulo'] ?? ''), 0, 190), mb_substr($link, 0, 300), $fecha('desde'), $fecha('hasta'), mb_substr((string)($b['zonas'] ?? ''), 0, 500), $estado];
    if ($id) {
      db()->prepare('UPDATE anuncios SET espacio=?, anunciante=?, titulo=?, link=?, desde=?, hasta=?, zonas=?, estado=?' . ($img ? ', imagen=?' : '') . ' WHERE id=?')
        ->execute(array_merge($campos, $img ? [$img] : [], [$id]));
    } else {
      if (!$img) fail('Falta la imagen del banner');
      db()->prepare('INSERT INTO anuncios (espacio, anunciante, titulo, link, desde, hasta, zonas, estado, imagen) VALUES (?,?,?,?,?,?,?,?,?)')->execute(array_merge($campos, [$img]));
      $id = (int)db()->lastInsertId();
    }
    out(['ok' => true, 'id' => $id]);

  case 'POST admin/anuncio-borrar':
    solo_admin();
    $id = (int)(body()['id'] ?? 0);
    $q = db()->prepare('SELECT imagen FROM anuncios WHERE id = ?'); $q->execute([$id]); $img = (string)$q->fetchColumn();
    if (preg_match('#^/uploads/ads/[a-f0-9]{16}\.(jpg|png|webp)$#', $img)) @unlink(dirname(__DIR__) . $img);
    db()->prepare('DELETE FROM anuncios WHERE id = ?')->execute([$id]);
    out(['ok' => true]);

  // ---------- Pop-ups ----------
  case 'GET popups':
    // Pop-ups activos hoy. El sitio elige cuál mostrar según la sección y la frecuencia.
    try {
      $l = db()->query("SELECT id, titulo, texto, imagen, boton, link, secciones, demora, frecuencia, color FROM popups WHERE activo = 1
        AND (desde IS NULL OR desde <= CURDATE()) AND (hasta IS NULL OR hasta >= CURDATE()) ORDER BY id DESC LIMIT 20")->fetchAll();
    } catch (Throwable $x) { $l = []; }
    out(['ok' => true, 'popups' => $l]);

  case 'POST popup/visto':
    $b = body(); $col = ($b['clic'] ?? false) ? 'clics' : 'vistas';
    try { db()->prepare("UPDATE popups SET $col = $col + 1 WHERE id = ?")->execute([(int)($b['id'] ?? 0)]); } catch (Throwable $x) {}
    out(['ok' => true]);

  case 'GET admin/popups':
    solo_admin(); instalar_tablas();
    out(['ok' => true, 'popups' => db()->query('SELECT * FROM popups ORDER BY id DESC')->fetchAll()]);

  case 'POST admin/popup':
    solo_admin(); instalar_tablas();
    $b = body();
    $tit = mb_substr(trim((string)($b['titulo'] ?? '')), 0, 120); if ($tit === '') fail('Poné un título');
    $link = trim((string)($b['link'] ?? ''));
    if ($link !== '' && !preg_match('#^(https?://|/(?!/))#', $link)) fail('El link tiene que empezar con https:// o con / (una página del sitio)');
    $img = (string)($b['imagen'] ?? '');
    if (!empty($b['imagen_datos'])) {
      if (!preg_match('#^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$#', (string)$b['imagen_datos'], $im)) fail('Imagen inválida');
      $bin = base64_decode($im[2]); if (strlen($bin) > 3 * 1024 * 1024) fail('La imagen pesa más de 3 MB');
      $info = @getimagesizefromstring($bin);
      $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$info['mime'] ?? ''] ?? null; if (!$ext) fail('La imagen tiene que ser JPG, PNG o WEBP');
      $dir = dirname(__DIR__) . '/uploads/ads'; if (!is_dir($dir)) mkdir($dir, 0755, true);
      $base = dirname(__DIR__) . '/uploads/.htaccess';
      if (!is_file($base)) file_put_contents($base, "Options -Indexes\nRemoveHandler .php .phtml .phar\nRemoveType .php .phtml .phar\n<FilesMatch \"\\.(php|phtml|phar|cgi|pl|py|sh)$\">\n  Require all denied\n</FilesMatch>\n");
      $nombre = bin2hex(random_bytes(8)) . '.' . $ext; file_put_contents("$dir/$nombre", $bin); $img = "/uploads/ads/$nombre";
    } elseif ($img !== '' && !preg_match('#^/uploads/ads/[a-f0-9]{16}\.(jpg|png|webp)$#', $img)) $img = '';
    $fecha = fn($k) => preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($b[$k] ?? '')) ? $b[$k] : null;
    $secs = implode(',', array_filter(array_map(fn($x) => preg_replace('/[^a-z-]/', '', (string)$x), (array)($b['secciones'] ?? []))));
    $v = [$tit, mb_substr((string)($b['texto'] ?? ''), 0, 600), $img ?: null, mb_substr((string)($b['boton'] ?? ''), 0, 40), mb_substr($link, 0, 300), $secs,
      max(0, min(60, (int)($b['demora'] ?? 3))), in_array($b['frecuencia'] ?? '', ['una', 'dia', 'siempre'], true) ? $b['frecuencia'] : 'una',
      preg_replace('/[^a-z]/', '', (string)($b['color'] ?? 'noche')) ?: 'noche', $fecha('desde'), $fecha('hasta'), (int)(bool)($b['activo'] ?? 1)];
    $id = (int)($b['id'] ?? 0);
    if ($id) db()->prepare('UPDATE popups SET titulo=?, texto=?, imagen=?, boton=?, link=?, secciones=?, demora=?, frecuencia=?, color=?, desde=?, hasta=?, activo=? WHERE id=?')->execute([...$v, $id]);
    else { db()->prepare('INSERT INTO popups (titulo, texto, imagen, boton, link, secciones, demora, frecuencia, color, desde, hasta, activo) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')->execute($v); $id = (int)db()->lastInsertId(); }
    out(['ok' => true, 'id' => $id]);

  case 'POST admin/popup-borrar':
    solo_admin();
    db()->prepare('DELETE FROM popups WHERE id = ?')->execute([(int)(body()['id'] ?? 0)]);
    out(['ok' => true]);

  // ---------- SEO ----------
  case 'GET admin/seo':
    solo_admin();
    $s = @json_decode((string)@file_get_contents(__DIR__ . '/seo.json'), true) ?: [];
    $st = db()->query("SELECT COUNT(*) total, SUM(direccion IS NULL OR direccion = '') sin_dir, SUM(telefono IS NULL OR telefono = '') sin_tel,
      SUM(JSON_EXTRACT(datos, '$.horarios') IS NULL) sin_horarios, SUM(categoria IS NULL OR categoria = '') sin_cat FROM entidades")->fetch();
    $g = db()->query("SELECT COUNT(DISTINCT categoria) cats, COUNT(*) combos, SUM(n >= 2) guias FROM (SELECT categoria, provincia, zona, COUNT(*) n FROM entidades
      WHERE categoria <> '' GROUP BY categoria, provincia, zona) t")->fetch();
    out(['ok' => true, 'seo' => $s, 'estado' => array_map('intval', $st + $g + ['sin_mapa' => contar_sin_mapa(db())])]);

  case 'POST admin/seo':
    solo_admin();
    $b = body(); $t = fn($k, $n) => mb_substr(trim((string)($b[$k] ?? '')), 0, $n);
    $dom = rtrim($t('dominio', 120), '/');
    if ($dom !== '' && !preg_match('#^https://[a-z0-9.-]+\.[a-z]{2,}$#i', $dom)) fail('El dominio tiene que ser tipo https://saludargentina.com.ar');
    $pag = [];
    foreach (['inicio', 'buscar', 'mapa', 'mercado', 'profesionales'] as $k) {
      $p = $b['paginas'][$k] ?? [];
      $pag[$k] = ['titulo' => mb_substr(trim((string)($p['titulo'] ?? '')), 0, 70), 'descripcion' => mb_substr(trim((string)($p['descripcion'] ?? '')), 0, 170)];
    }
    $img = $t('imagen', 300); if ($img !== '' && !preg_match('#^https?://#', $img)) fail('La imagen tiene que ser un link que empiece con https://');
    $s = ['dominio' => $dom ?: 'https://saludargentina.com.ar', 'titulo' => $t('titulo', 70), 'descripcion' => $t('descripcion', 170), 'imagen' => $img,
      'google' => preg_replace('/[^A-Za-z0-9_-]/', '', $t('google', 100)), 'bing' => preg_replace('/[^A-Za-z0-9_-]/', '', $t('bing', 100)), 'paginas' => $pag];
    if ($s['titulo'] === '') unset($s['titulo']);
    if ($s['descripcion'] === '') unset($s['descripcion']);
    file_put_contents(__DIR__ . '/seo.json', json_encode($s, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    out(['ok' => true, 'seo' => $s]);

  // ---------- Pedidos para administrar una ficha ----------
  // ---------- Avisos push de remedios (solo horarios; sin nombres ni datos de la persona) ----------
  case 'GET push/clave':
    out(['ok' => true, 'clave' => push_claves()['publica']]);

  case 'POST push/suscribir':
    push_guardar(body()); out(['ok' => true]);

  case 'POST push/baja':
    push_borrar((string)(body()['endpoint'] ?? '')); out(['ok' => true]);

  case 'POST push/probar':
    $e = (string)(body()['endpoint'] ?? '');
    if (!push_endpoint_ok($e)) fail('Dirección de aviso no válida');
    push_tablas(); $q = db()->prepare('SELECT id FROM push_subs WHERE endpoint_hash = ?'); $q->execute([hash('sha256', $e)]);
    if (!$q->fetch()) fail('Este dispositivo no tiene avisos activados', 404);
    $code = push_enviar($e, push_claves());
    out(['ok' => $code >= 200 && $code < 300, 'codigo' => $code]);

  case 'GET admin/push':
    solo_admin(); push_tablas();
    $est = json_decode((string)@file_get_contents(__DIR__ . '/push-estado.json'), true) ?: [];
    out(['ok' => true, 'dispositivos' => (int)db()->query('SELECT COUNT(*) FROM push_subs')->fetchColumn(),
      'cron' => avisos_linea_cron(), 'ultimo' => $est['ultimo'] ?? null, 'ultimo_cron' => $est['ultimo_cron'] ?? null,
      'mail' => @json_decode((string)@file_get_contents(__DIR__ . '/cron-estado.json'), true) ?: null]);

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
    $rid = (int)($b['id'] ?? 0);
    db()->prepare('UPDATE reclamos SET estado = ? WHERE id = ?')->execute([$estado, $rid]);
    // Aprobado: esa persona puede editar la ficha cuando entre con una cuenta de ese mail
    $q = db()->prepare("SELECT entidad_id, email, rol FROM reclamos WHERE id = ? AND ficha LIKE 'e%'"); $q->execute([$rid]);
    if (($rc = $q->fetch()) && $rc['rol'] !== 'Aviso de dato incorrecto') {
      if ($estado === 'aprobado') db()->prepare('INSERT IGNORE INTO accesos (entidad_id, email) VALUES (?,?)')->execute([(int)$rc['entidad_id'], strtolower($rc['email'])]);
      else db()->prepare('DELETE FROM accesos WHERE entidad_id = ? AND email = ?')->execute([(int)$rc['entidad_id'], strtolower($rc['email'])]);
    }
    out(['ok' => true]);

  // ---------- Alta de profesionales (/sumate/): el superadmin aprueba antes de publicar ----------
  case 'GET mi/alta': alta_mia();
  case 'POST mi/alta': alta_guardar();
  case 'GET admin/altas': altas_lista();
  case 'POST admin/alta': alta_resolver();

  // ---------- Mi ficha: el responsable edita su lugar ----------
  case 'GET mi/fichas':
    $s = sesion(); if (!$s) fail('Ingresá con tu cuenta', 401);
    instalar_tablas();
    if ($s['rol'] === 'superadmin') out(['ok' => true, 'fichas' => []]);
    $q = db()->prepare('SELECT e.id, e.nombre, e.tipo, e.plan FROM accesos a JOIN entidades e ON e.id = a.entidad_id WHERE a.email = ? ORDER BY e.nombre');
    $q->execute([strtolower((string)$s['email'])]);
    out(['ok' => true, 'fichas' => $q->fetchAll()]);

  // ---------- Sucursales: quien maneja varias fichas edita precio y stock de todas juntas ----------
  // Cada sucursal tiene su propio catálogo. Los productos se emparejan por SKU (o por nombre si no tienen).
  case 'POST mi/sucursales':
    $b = body(); $ids = array_values(array_unique(array_filter(array_map('intval', (array)($b['fichas'] ?? [])))));
    if (!$ids || count($ids) > 40) fail('Elegí entre 1 y 40 sucursales');
    $fichas = array_map(fn($id) => mi_entidad($id), $ids);
    $in = implode(',', array_fill(0, count($ids), '?'));
    $q = db()->prepare("SELECT id, comercio_id, sku, nombre, categoria, precio, stock, estado FROM productos WHERE comercio_id IN ($in) ORDER BY nombre"); $q->execute($ids);
    $filas = [];
    foreach ($q->fetchAll() as $p) {
      $k = clave_producto($p);
      if (!isset($filas[$k])) $filas[$k] = ['clave' => $k, 'sku' => $p['sku'], 'nombre' => $p['nombre'], 'categoria' => $p['categoria'], 'en' => []];
      $filas[$k]['en'][(string)$p['comercio_id']] = ['id' => (int)$p['id'], 'precio' => (float)$p['precio'], 'stock' => (int)$p['stock'], 'estado' => $p['estado']];
    }
    out(['ok' => true, 'fichas' => array_map(fn($e) => ['id' => (int)$e['id'], 'nombre' => $e['nombre'], 'zona' => $e['zona']], $fichas), 'filas' => array_values($filas)]);

  case 'POST mi/sucursales-guardar':
    // cambios: [{producto, precio?, stock?, estado?}] — solo productos de fichas que la persona administra
    $b = body(); $n = 0; $ok = [];
    foreach (array_slice((array)($b['cambios'] ?? []), 0, 2000) as $c) {
      $q = db()->prepare('SELECT comercio_id FROM productos WHERE id = ?'); $q->execute([(int)($c['producto'] ?? 0)]); $cid = (int)$q->fetchColumn();
      if (!$cid) continue;
      if (!isset($ok[$cid])) { mi_entidad($cid); $ok[$cid] = true; }
      $set = []; $v = [];
      if (isset($c['precio']) && is_numeric($c['precio'])) { $set[] = 'precio = ?'; $v[] = max(0, (float)$c['precio']); }
      if (isset($c['stock']) && is_numeric($c['stock'])) { $set[] = 'stock = ?'; $v[] = max(0, (int)$c['stock']); }
      if (isset($c['estado']) && in_array($c['estado'], ['activo', 'pausado'], true)) { $set[] = 'estado = ?'; $v[] = $c['estado']; }
      if (!$set) continue;
      $v[] = (int)$c['producto'];
      db()->prepare('UPDATE productos SET ' . implode(', ', $set) . ' WHERE id = ?')->execute($v); $n++;
    }
    out(['ok' => true, 'guardados' => $n]);

  case 'POST mi/sucursales-copiar':
    // Copia el catálogo de una sucursal a otras. Lo que ya existe en el destino (mismo SKU o nombre) no se duplica.
    $b = body(); $desde = mi_entidad((int)($b['desde'] ?? 0));
    $hacia = array_values(array_unique(array_filter(array_map('intval', (array)($b['hacia'] ?? [])), fn($x) => $x && $x !== (int)$desde['id'])));
    if (!$hacia) fail('Elegí a qué sucursales copiar');
    $q = db()->prepare('SELECT * FROM productos WHERE comercio_id = ?'); $q->execute([(int)$desde['id']]); $origen = $q->fetchAll();
    // El SKU es el lazo entre sucursales: si un producto no tiene, le ponemos uno
    foreach ($origen as &$p) if (!$p['sku']) { $p['sku'] = 'SA' . $p['id']; db()->prepare('UPDATE productos SET sku = ? WHERE id = ?')->execute([$p['sku'], (int)$p['id']]); }
    unset($p);
    $esAdmin = (sesion()['rol'] ?? '') === 'superadmin'; $res = [];
    $ins = db()->prepare('INSERT INTO productos (comercio_id, sku, nombre, categoria, precio, stock, estado, datos) VALUES (?,?,?,?,?,?,?,?)');
    foreach ($hacia as $hid) {
      $e = mi_entidad($hid);
      $q = db()->prepare('SELECT sku, nombre FROM productos WHERE comercio_id = ?'); $q->execute([$hid]); $ya = $q->fetchAll();
      $claves = array_flip(array_map('clave_producto', $ya)); $nombres = array_flip(array_map(fn($p) => 'n:' . mb_strtolower(trim($p['nombre'])), $ya));
      $cant = count($ya); $max = limites($e['plan'])['productos']; $copiados = 0; $topeados = 0;
      foreach ($origen as $p) {
        if (isset($claves[clave_producto($p)]) || isset($nombres['n:' . mb_strtolower(trim($p['nombre']))])) continue;
        if (!$esAdmin && $cant >= $max) { $topeados++; continue; }
        $ins->execute([$hid, $p['sku'], $p['nombre'], $p['categoria'], $p['precio'], empty($b['con_stock']) ? 0 : $p['stock'], $p['estado'], $p['datos']]);
        $cant++; $copiados++;
      }
      $res[] = ['id' => $hid, 'nombre' => $e['nombre'], 'copiados' => $copiados, 'sin_lugar' => $topeados];
    }
    out(['ok' => true, 'resultado' => $res]);

  case 'POST mi/sucursales-masivo':
    // accion: porcentaje (valor = +10 / -5), precio (valor fijo), stock (valor fijo), sin_stock, pausar, activar
    $b = body(); $ids = array_values(array_unique(array_filter(array_map('intval', (array)($b['fichas'] ?? [])))));
    if (!$ids) fail('Elegí las sucursales');
    foreach ($ids as $id) mi_entidad($id);
    $w = ['comercio_id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')']; $a = $ids;
    if (trim((string)($b['categoria'] ?? '')) !== '') { $w[] = 'categoria = ?'; $a[] = trim((string)$b['categoria']); }
    if (!empty($b['claves']) && is_array($b['claves'])) {
      $cl = array_slice(array_map('strval', $b['claves']), 0, 2000);
      $w[] = "(CASE WHEN sku IS NOT NULL AND sku <> '' THEN CONCAT('s:', LOWER(sku)) ELSE CONCAT('n:', LOWER(TRIM(nombre))) END) IN (" . implode(',', array_fill(0, count($cl), '?')) . ')'; array_push($a, ...$cl);
    }
    $val = (float)($b['valor'] ?? 0);
    $set = match ((string)($b['accion'] ?? '')) {
      'porcentaje' => ['precio = ROUND(precio * ?, 2)', [1 + $val / 100]],
      'precio' => ['precio = ?', [max(0, $val)]],
      'stock' => ['stock = ?', [max(0, (int)$val)]],
      'sin_stock' => ['stock = 0', []],
      'pausar' => ["estado = 'pausado'", []],
      'activar' => ["estado = 'activo'", []],
      default => fail('Acción inválida'),
    };
    if ($set[0] === 'precio = ROUND(precio * ?, 2)' && ($val < -90 || $val > 500)) fail('El porcentaje tiene que estar entre -90 y 500');
    $st = db()->prepare('UPDATE productos SET ' . $set[0] . ' WHERE ' . implode(' AND ', $w)); $st->execute([...$set[1], ...$a]);
    out(['ok' => true, 'cambiados' => $st->rowCount()]);

  case 'GET mi/ficha':
    $e = mi_entidad((int)($_GET['id'] ?? 0));
    $q = db()->prepare('SELECT id, nombre, categoria, precio, stock, datos FROM productos WHERE comercio_id = ? ORDER BY nombre'); $q->execute([(int)$e['id']]);
    $prods = array_map(fn($p) => array_merge(['tipo' => 'producto'], json_decode((string)$p['datos'], true) ?: [], ['id' => (int)$p['id'], 'name' => $p['nombre'], 'category' => $p['categoria'], 'price' => (float)$p['precio'], 'stock' => (int)$p['stock']]), $q->fetchAll());
    out(['ok' => true, 'ficha' => ent_front($e), 'productos' => $prods, 'limites' => limites($e['plan'])]);

  case 'POST mi/ficha':
    $b = body(); $e = mi_entidad((int)($b['id'] ?? 0)); $c = is_array($b['campos'] ?? null) ? $b['campos'] : [];
    $txt = fn($k, $n = 255) => isset($c[$k]) ? mb_substr(trim((string)$c[$k]), 0, $n) : null;
    $col = ['nombre' => $txt('name', 190), 'categoria' => $txt('category', 190), 'telefono' => $txt('phone', 60), 'direccion' => $txt('address'), 'zona' => $txt('zone', 120), 'provincia' => $txt('provincia', 60)];
    if ((sesion()['rol'] ?? '') === 'superadmin') {
      if (isset($c['subtipo']) && in_array($c['subtipo'], SUBTIPOS_OK, true)) $col['subtipo'] = $c['subtipo'];
      if (isset($c['matricula'])) $col['matricula'] = $txt('matricula', 60);
    }
    $sets = []; $vals = [];
    foreach ($col as $k => $v) if ($v !== null && !($k === 'nombre' && $v === '')) { $sets[] = "$k = ?"; $vals[] = $v; }
    foreach (['lat', 'lng'] as $k) if (array_key_exists($k, $c)) { $sets[] = "$k = ?"; $vals[] = is_numeric($c[$k]) ? (float)$c[$k] : null; }
    $d = json_decode((string)$e['datos'], true) ?: [];
    $admin = (sesion()['rol'] ?? '') === 'superadmin'; $waAntes = (string)($d['whatsapp'] ?? '');
    foreach (['bio' => 3000, 'web' => 255, 'instagram' => 120, 'email' => 190, 'whatsapp' => 40, 'facebook' => 190, 'linkedin' => 255] as $k => $n) if (isset($c[$k])) $d[$k] = mb_substr(trim((string)$c[$k]), 0, $n);
    // Mostrar el WhatsApp lo acepta solo quien administra la ficha. Si el superadmin cambia el número, hay que aceptar de nuevo.
    if (!$admin && isset($c['waPublico'])) $d['waPublico'] = $c['waPublico'] === true;
    if ($admin && (string)($d['whatsapp'] ?? '') !== $waAntes) $d['waPublico'] = false;
    foreach (['servicios', 'tags', 'insurances', 'mediosPago'] as $k) if (isset($c[$k]) && is_array($c[$k])) $d[$k] = array_values(array_slice(array_map(fn($x) => mb_substr(trim((string)$x), 0, 80), array_filter($c[$k], 'is_scalar')), 0, 60));
    if (isset($c['venta']) && is_array($c['venta'])) {
      if (trim((string)($c['venta']['tienda'] ?? '')) !== '' && link_web($c['venta']['tienda']) === '') fail('Revisá la dirección de tu tienda online');
      $d['venta'] = venta_limpia($c['venta']);
    }
    if (isset($c['horarios']) && is_array($c['horarios'])) {
      $h = [];
      foreach (['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as $dia) {
        $fr = array_values(array_filter((array)($c['horarios'][$dia] ?? []), fn($x) => is_array($x) && count($x) === 2 && preg_match('/^\d{2}:\d{2}$/', (string)$x[0]) && preg_match('/^\d{2}:\d{2}$/', (string)$x[1])));
        if ($fr) $h[$dia] = array_slice($fr, 0, 3);
      }
      $d['horarios'] = $h;
    }
    if (array_key_exists('dentro', $c)) { if ($x = dentro_limpio($c['dentro'], (int)$e['id'])) $d['dentro'] = $x; else unset($d['dentro']); }
    // Profesionales: lugares donde atiende, cada uno con sus horarios y obras sociales
    if (isset($c['sedes']) && is_array($c['sedes'])) {
      $d['sedes'] = [];
      foreach (array_slice($c['sedes'], 0, 10) as $sd) {
        if (!is_array($sd)) continue;
        $nom = mb_substr(trim((string)($sd['nombre'] ?? '')), 0, 190); if ($nom === '') continue;
        $hs = [];
        foreach (['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as $dia) {
          $fr = array_values(array_filter((array)($sd['horarios'][$dia] ?? []), fn($x) => is_array($x) && count($x) === 2 && preg_match('/^\d{2}:\d{2}$/', (string)$x[0]) && preg_match('/^\d{2}:\d{2}$/', (string)$x[1])));
          if ($fr) $hs[$dia] = array_slice($fr, 0, 3);
        }
        $d['sedes'][] = ['lugarId' => isset($sd['lugarId']) && is_numeric($sd['lugarId']) ? (int)$sd['lugarId'] : null, 'nombre' => $nom,
          'direccion' => mb_substr(trim((string)($sd['direccion'] ?? '')), 0, 255), 'telefono' => mb_substr(trim((string)($sd['telefono'] ?? '')), 0, 60),
          'piso' => mb_substr(trim((string)($sd['piso'] ?? '')), 0, 120), 'horarios' => $hs, 'mismasObras' => !empty($sd['mismasObras']),
          'obras' => array_values(array_slice(array_map(fn($x) => mb_substr(trim((string)$x), 0, 80), array_filter((array)($sd['obras'] ?? []), 'is_scalar')), 0, 60))];
        if ($pt = punto_valido($sd)) $d['sedes'][count($d['sedes']) - 1] += $pt;
      }
      $d['lugares'] = array_values(array_filter(array_map(fn($x) => $x['lugarId'], $d['sedes'])));
    }
    $sets[] = 'datos = ?'; $vals[] = json_encode($d, JSON_UNESCAPED_UNICODE); $vals[] = (int)$e['id'];
    db()->prepare('UPDATE entidades SET ' . implode(', ', $sets) . ' WHERE id = ?')->execute($vals);
    out(['ok' => true]);

  case 'POST mi/foto':
    $e = mi_entidad((int)($_POST['id'] ?? 0));
    $d = json_decode((string)$e['datos'], true) ?: []; $fotos = $d['fotos'] ?? [];
    if (count($fotos) >= limites($e['plan'])['fotos']) fail('Llegaste al máximo de fotos de tu plan (' . limites($e['plan'])['fotos'] . '). Podés borrar una o mejorar el plan.');
    $f = $_FILES['foto'] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) fail('No llegó la foto');
    if ($f['size'] > 6 * 1024 * 1024) fail('La foto pesa más de 6 MB');
    $info = @getimagesize($f['tmp_name']);
    $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$info['mime'] ?? ''] ?? null;
    if (!$ext) fail('La foto tiene que ser JPG, PNG o WEBP');
    $dir = dirname(__DIR__) . '/uploads/' . (int)$e['id'];
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    $base = dirname(__DIR__) . '/uploads/.htaccess';
    if (!is_file($base)) file_put_contents($base, "Options -Indexes\nRemoveHandler .php .phtml .phar\nRemoveType .php .phtml .phar\n<FilesMatch \"\\.(php|phtml|phar|cgi|pl|py|sh)$\">\n  Require all denied\n</FilesMatch>\n");
    $nombre = bin2hex(random_bytes(8)) . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], "$dir/$nombre")) fail('No se pudo guardar la foto');
    $url = '/uploads/' . (int)$e['id'] . '/' . $nombre;
    $fotos[] = $url; $d['fotos'] = $fotos;
    db()->prepare('UPDATE entidades SET datos = ? WHERE id = ?')->execute([json_encode($d, JSON_UNESCAPED_UNICODE), (int)$e['id']]);
    out(['ok' => true, 'url' => $url, 'fotos' => $fotos]);

  case 'POST mi/foto-borrar':
    $b = body(); $e = mi_entidad((int)($b['id'] ?? 0));
    $d = json_decode((string)$e['datos'], true) ?: []; $url = (string)($b['url'] ?? '');
    if (in_array($url, $d['fotos'] ?? [], true)) {
      $d['fotos'] = array_values(array_filter($d['fotos'], fn($x) => $x !== $url));
      $file = dirname(__DIR__) . $url;
      if (preg_match('#^/uploads/\d+/[a-f0-9]{16}\.(jpg|png|webp)$#', $url) && is_file($file)) unlink($file);
      db()->prepare('UPDATE entidades SET datos = ? WHERE id = ?')->execute([json_encode($d, JSON_UNESCAPED_UNICODE), (int)$e['id']]);
    }
    out(['ok' => true, 'fotos' => $d['fotos'] ?? []]);

  case 'POST mi/fotos-orden':
    $b = body(); $e = mi_entidad((int)($b['id'] ?? 0));
    $d = json_decode((string)$e['datos'], true) ?: []; $act = $d['fotos'] ?? [];
    $nuevo = array_values(array_filter((array)($b['fotos'] ?? []), fn($x) => in_array($x, $act, true)));
    if (count($nuevo) === count($act)) { $d['fotos'] = $nuevo; db()->prepare('UPDATE entidades SET datos = ? WHERE id = ?')->execute([json_encode($d, JSON_UNESCAPED_UNICODE), (int)$e['id']]); }
    out(['ok' => true, 'fotos' => $d['fotos'] ?? []]);

  case 'POST mi/producto':
    $b = body(); $e = mi_entidad((int)($b['id'] ?? 0)); $p = is_array($b['producto'] ?? null) ? $b['producto'] : [];
    $nombre = mb_substr(trim((string)($p['name'] ?? '')), 0, 190); if ($nombre === '') fail('Poné un nombre');
    $extra = ['tipo' => ($p['tipo'] ?? '') === 'servicio' ? 'servicio' : 'producto'];
    foreach (ATRIBUTOS_PRODUCTO as $k => $n) if (isset($p[$k]) && is_scalar($p[$k]) && trim((string)$p[$k]) !== '') $extra[$k] = mb_substr(trim((string)$p[$k]), 0, $n);
    foreach (['cubreObraSocial', 'bajoReceta', 'envio', 'retiro'] as $k) if (!empty($p[$k])) $extra[$k] = true;
    if (isset($extra['link']) && ($extra['link'] = link_web($extra['link'])) === '') fail('Revisá el link para comprar');
    if (isset($p['precioAnterior']) && is_numeric($p['precioAnterior']) && (float)$p['precioAnterior'] > 0) $extra['precioAnterior'] = (float)$p['precioAnterior'];
    $vals = [$nombre, mb_substr((string)($p['category'] ?? ''), 0, 120), max(0, (float)($p['price'] ?? 0)), max(0, (int)($p['stock'] ?? 0)),
      json_encode($extra, JSON_UNESCAPED_UNICODE)];
    $pid = (int)($p['id'] ?? 0);
    if ($pid) {
      $v = db()->prepare('SELECT datos FROM productos WHERE id = ? AND comercio_id = ?'); $v->execute([$pid, (int)$e['id']]);
      $viejo = json_decode((string)$v->fetchColumn(), true) ?: [];
      foreach (['demo', 'destacado'] as $k) if (!empty($viejo[$k])) $extra[$k] = true;
      $vals[4] = json_encode($extra, JSON_UNESCAPED_UNICODE);
      db()->prepare('UPDATE productos SET nombre = ?, categoria = ?, precio = ?, stock = ?, datos = ? WHERE id = ? AND comercio_id = ?')->execute([...$vals, $pid, (int)$e['id']]);
    } else {
      $q = db()->prepare('SELECT COUNT(*) FROM productos WHERE comercio_id = ?'); $q->execute([(int)$e['id']]);
      $max = limites($e['plan'])['productos'];
      if ((sesion()['rol'] ?? '') !== 'superadmin' && (int)$q->fetchColumn() >= $max) fail($max ? "Llegaste al máximo de productos y servicios de tu plan ($max)." : 'Tu plan no incluye productos ni servicios. Mejoralo para cargarlos.');
      db()->prepare('INSERT INTO productos (nombre, categoria, precio, stock, datos, comercio_id) VALUES (?,?,?,?,?,?)')->execute([...$vals, (int)$e['id']]);
      $pid = (int)db()->lastInsertId();
    }
    out(['ok' => true, 'id' => $pid]);

  case 'POST mi/producto-borrar':
    $b = body(); $e = mi_entidad((int)($b['id'] ?? 0));
    db()->prepare('DELETE FROM productos WHERE id = ? AND comercio_id = ?')->execute([(int)($b['producto'] ?? 0), (int)$e['id']]);
    out(['ok' => true]);

  // ---------- Reseñas ----------
  case 'GET resenas':
    tabla_resenas();
    $f = preg_replace('/[^ef0-9]/', '', (string)($_GET['ficha'] ?? ''));
    $q = db()->prepare("SELECT ROUND(AVG(puntaje), 1) promedio, COUNT(*) cantidad FROM resenas WHERE ficha = ? AND estado <> 'oculta'"); $q->execute([$f]); $t = $q->fetch();
    $l = db()->prepare("SELECT r.id, r.puntaje, r.texto, r.respuesta, r.creado, SUBSTRING_INDEX(u.nombre, ' ', 1) AS nombre FROM resenas r LEFT JOIN usuarios u ON u.id = r.usuario_id WHERE r.ficha = ? AND r.estado = 'aprobada' AND r.texto IS NOT NULL AND r.texto <> '' ORDER BY r.creado DESC LIMIT 50"); $l->execute([$f]);
    $mia = null; $s = sesion();
    if ($s && $s['usuario_id']) { $m = db()->prepare('SELECT puntaje, texto, estado FROM resenas WHERE ficha = ? AND usuario_id = ?'); $m->execute([$f, (int)$s['usuario_id']]); $mia = $m->fetch() ?: null; }
    out(['ok' => true, 'promedio' => $t['promedio'] !== null ? (float)$t['promedio'] : null, 'cantidad' => (int)$t['cantidad'], 'lista' => $l->fetchAll(), 'mia' => $mia]);

  case 'POST resena':
    $s = sesion(); if (!$s || !$s['usuario_id']) fail('Ingresá con tu cuenta para dejar una reseña', 401);
    tabla_resenas();
    $b = body(); $f = preg_replace('/[^ef0-9]/', '', (string)($b['ficha'] ?? '')); $p = (int)($b['puntaje'] ?? 0);
    if (!preg_match('/^[ef]\d+$/', $f) || $p < 1 || $p > 5) fail('Faltan datos');
    $txt = trim(mb_substr((string)($b['texto'] ?? ''), 0, 1500));
    // Cambiar el texto la vuelve a mandar a revisión; si no hay texto, el puntaje solo no necesita revisión
    db()->prepare("INSERT INTO resenas (ficha, usuario_id, puntaje, texto, estado) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE puntaje = VALUES(puntaje), estado = IF(texto <=> VALUES(texto), estado, VALUES(estado)), texto = VALUES(texto)")
      ->execute([$f, (int)$s['usuario_id'], $p, $txt !== '' ? $txt : null, $txt !== '' ? 'pendiente' : 'aprobada']);
    out(['ok' => true, 'pendiente' => $txt !== '']);

  case 'GET admin/resenas':
    solo_admin(); tabla_resenas();
    $e = in_array($_GET['estado'] ?? '', ['pendiente', 'aprobada', 'oculta'], true) ? $_GET['estado'] : 'pendiente';
    $q = db()->prepare("SELECT r.*, u.nombre, u.email, e.nombre AS lugar FROM resenas r LEFT JOIN usuarios u ON u.id = r.usuario_id LEFT JOIN entidades e ON r.ficha = CONCAT('e', e.id) WHERE r.estado = ? ORDER BY r.creado DESC LIMIT 200"); $q->execute([$e]);
    $c = db()->query("SELECT estado, COUNT(*) n FROM resenas GROUP BY estado")->fetchAll(PDO::FETCH_KEY_PAIR);
    out(['ok' => true, 'filas' => $q->fetchAll(), 'cuentas' => $c]);

  case 'POST admin/resena':
    solo_admin(); tabla_resenas();
    $b = body(); $id = (int)($b['id'] ?? 0);
    if (isset($b['estado']) && in_array($b['estado'], ['pendiente', 'aprobada', 'oculta'], true)) db()->prepare('UPDATE resenas SET estado = ? WHERE id = ?')->execute([$b['estado'], $id]);
    if (array_key_exists('respuesta', $b)) { $r = trim(mb_substr((string)$b['respuesta'], 0, 1500)); db()->prepare('UPDATE resenas SET respuesta = ? WHERE id = ?')->execute([$r !== '' ? $r : null, $id]); }
    out(['ok' => true]);

  // ---------- Categorías: las del código + las que se suman desde el superadmin ----------
  case 'GET categorias':
    tabla_categorias();
    out(['ok' => true, 'categorias' => db()->query('SELECT id, tipo, cat, sub FROM categorias ORDER BY tipo, cat, sub')->fetchAll()]);

  case 'POST admin/categorias':
    // Suma varias de una vez: [{tipo, cat, sub}]. Las repetidas se ignoran.
    solo_admin(); tabla_categorias();
    $tipos = ['producto', 'servicio', 'comerciante', 'centro', 'profesional'];
    $ins = db()->prepare('INSERT IGNORE INTO categorias (tipo, cat, sub) VALUES (?,?,?)'); $n = 0;
    foreach ((array)(body()['filas'] ?? []) as $f) {
      $t = (string)($f['tipo'] ?? ''); $c = trim(mb_substr((string)($f['cat'] ?? ''), 0, 120)); $sb = trim(mb_substr((string)($f['sub'] ?? ''), 0, 120));
      if (!in_array($t, $tipos, true) || $c === '' || str_contains($c, ' / ') || str_contains($sb, ' / ')) continue;
      $ins->execute([$t, $c, '']); $n += $ins->rowCount();
      if ($sb !== '') { $ins->execute([$t, $c, $sb]); $n += $ins->rowCount(); }
    }
    out(['ok' => true, 'agregadas' => $n]);

  case 'POST admin/categoria-borrar':
    solo_admin(); tabla_categorias();
    $b = body();
    if (($b['sub'] ?? '') === '') db()->prepare('DELETE FROM categorias WHERE tipo = ? AND cat = ?')->execute([(string)$b['tipo'], (string)$b['cat']]);
    else db()->prepare('DELETE FROM categorias WHERE tipo = ? AND cat = ? AND sub = ?')->execute([(string)$b['tipo'], (string)$b['cat'], (string)$b['sub']]);
    out(['ok' => true]);

  case 'GET admin/categorias-en-uso':
    // Las categorías que ya tienen los productos y servicios cargados, para importarlas de un toque
    solo_admin();
    $rows = db()->query("SELECT DISTINCT categoria, JSON_UNQUOTE(JSON_EXTRACT(datos, '$.tipo')) AS tipo FROM productos WHERE categoria IS NOT NULL AND categoria <> ''")->fetchAll();
    out(['ok' => true, 'filas' => array_map(fn($r) => ['tipo' => $r['tipo'] === 'servicio' ? 'servicio' : 'producto', 'valor' => $r['categoria']], $rows)]);

  // ---------- Marcas: las que se agregan en el superadmin más las que ya usan los productos ----------
  case 'GET marcas':
    // Nombres para sugerir al cargar un producto (público)
    tabla_marcas(); $col = COL_MARCA;
    out(['ok' => true, 'marcas' => db()->query("SELECT nombre FROM marcas UNION SELECT DISTINCT $col FROM productos p WHERE p.estado = 'activo' AND $col <> '' ORDER BY 1")->fetchAll(PDO::FETCH_COLUMN)]);

  case 'GET admin/marcas':
    // «usadas» va con cada forma en que está escrita: la pantalla junta «comodin» y «Comodín»
    solo_admin(); tabla_marcas(); $col = COL_MARCA . ' COLLATE utf8mb4_bin';
    $usadas = db()->query("SELECT $col marca, COUNT(*) n FROM productos p GROUP BY 1 HAVING marca <> '' ORDER BY 1")->fetchAll();
    out(['ok' => true, 'guardadas' => db()->query('SELECT nombre FROM marcas ORDER BY nombre')->fetchAll(PDO::FETCH_COLUMN),
      'usadas' => array_map(fn($m) => ['marca' => $m['marca'], 'n' => (int)$m['n']], $usadas)]);

  case 'POST admin/marca':
    // Sin «formas» agrega una marca. Con «formas» (cómo está escrita hoy) le cambia el nombre en todos sus productos.
    solo_admin(); tabla_marcas();
    $b = body(); $nombre = trim(preg_replace('/\s+/u', ' ', is_scalar($b['nombre'] ?? null) ? (string)$b['nombre'] : '') ?? '');
    if (!preg_match('/[\p{L}\p{N}]/u', $nombre)) fail('Escribí el nombre de la marca');
    if (mb_strlen($nombre) > ATRIBUTOS_PRODUCTO['marca']) fail('El nombre puede tener hasta ' . ATRIBUTOS_PRODUCTO['marca'] . ' letras');
    $formas = formas_marca($b); $n = 0;
    db()->beginTransaction();
    if ($formas) {
      $en = implode(',', array_fill(0, count($formas), '?'));
      $u = db()->prepare("UPDATE productos p SET p.datos = JSON_SET(p.datos, '$.marca', ?) WHERE " . COL_MARCA . " IN ($en)");
      $u->execute([$nombre, ...$formas]); $n = $u->rowCount();
      db()->prepare("DELETE FROM marcas WHERE nombre IN ($en)")->execute($formas);
    }
    db()->prepare('INSERT INTO marcas (nombre) VALUES (?) ON DUPLICATE KEY UPDATE nombre = VALUES(nombre)')->execute([$nombre]);
    db()->commit();
    out(['ok' => true, 'productos' => $n]);

  case 'POST admin/marca-borrar':
    // Solo las que no tienen productos
    solo_admin(); tabla_marcas();
    $formas = formas_marca(body()); if (!$formas) fail('Falta la marca');
    $en = implode(',', array_fill(0, count($formas), '?'));
    $q = db()->prepare('SELECT COUNT(*) FROM productos p WHERE ' . COL_MARCA . " IN ($en)"); $q->execute($formas);
    if ((int)$q->fetchColumn()) fail('Esa marca tiene productos: no se puede borrar', 409);
    db()->prepare("DELETE FROM marcas WHERE nombre IN ($en)")->execute($formas);
    out(['ok' => true]);

  // ---------- Inicio del superadmin: números reales en una sola llamada ----------
  case 'GET admin/resumen':
    solo_admin();
    instalar_tablas();
    // Marca como geriátricos los lugares cuyo nombre lo dice (los del REFES vienen como "centro")
    db()->exec("UPDATE entidades SET subtipo = 'geriatrico' WHERE tipo = 'centro' AND (subtipo IS NULL OR subtipo IN ('', 'centro')) AND LOWER(nombre) REGEXP 'geri[aá]tric|hogar de ancianos|residencia (de|para) (adultos mayores|ancianos)|hogar de adultos mayores'");
    // Y como maternidades los que dicen «maternidad» en el nombre
    db()->exec("UPDATE entidades SET subtipo = 'maternidad' WHERE tipo = 'centro' AND (subtipo IS NULL OR subtipo IN ('', 'centro', 'clinica')) AND LOWER(nombre) LIKE '%maternidad%'");
    $n = fn(string $sql) => (int)db()->query($sql)->fetchColumn();
    out(['ok' => true,
      'profesionales' => $n("SELECT COUNT(*) FROM entidades WHERE tipo = 'profesional'"),
      'instituciones' => $n("SELECT COUNT(*) FROM entidades WHERE tipo = 'centro'"),
      'comercios' => $n("SELECT COUNT(*) FROM entidades WHERE tipo IN ('comerciante','servicio')"),
      'productos' => $n('SELECT COUNT(*) FROM productos'),
      'usuarios' => $n('SELECT COUNT(*) FROM usuarios'),
      'sin_verificar' => $n("SELECT COUNT(*) FROM entidades WHERE tipo = 'profesional' AND verificado = 0"),
      'sin_mapa' => contar_sin_mapa(db()),
      'altas' => $n("SELECT COUNT(*) FROM altas WHERE estado = 'pendiente'"),
      'pedidos' => $n("SELECT COUNT(*) FROM reclamos WHERE estado = 'pendiente'"),
      'resenas' => (function () { tabla_resenas(); return (int)db()->query("SELECT COUNT(*) FROM resenas WHERE estado = 'pendiente'")->fetchColumn(); })(),
      'repetidos' => contar_repetidos()]);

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
    $n = importar($tabla, $b['filas'] ?? [], $b['tipo']);
    out(['ok' => true, 'cargados' => $n, 'id' => $n && $tabla === 'entidades' ? (int)db()->lastInsertId() : null]);

  case 'POST admin/probar-mail':
    // Diagnóstico: manda un mail de prueba y muestra cuándo corrió por última vez el cron de remedios
    solo_admin();
    $para = trim((string)(body()['email'] ?? ''));
    if (!filter_var($para, FILTER_VALIDATE_EMAIL)) fail('Escribí un mail válido');
    $deshab = array_map('trim', explode(',', (string)ini_get('disable_functions')));
    $ok = enviar_mail($para, 'Prueba de envío · Salud Argentina', "Si te llegó este mail, el servidor puede enviar avisos.\n\nEnviado el " . date('d/m/Y H:i') . ".\n");
    $cron = @json_decode((string)@file_get_contents(__DIR__ . '/cron-estado.json'), true) ?: null;
    out(['ok' => true, 'enviado' => $ok, 'mail_habilitado' => function_exists('mail') && !in_array('mail', $deshab, true), 'sendmail' => (string)ini_get('sendmail_path'), 'cron' => $cron]);

  // Avisos de remedios por mail. Guarda SOLO el mail (de la cuenta) y los horarios: nunca el nombre del remedio.
  // El superadmin no tiene cuenta de usuario: guarda sus avisos con usuario_id 0 y su propio mail (solo el mail del dueño).
  case 'GET mi/recordatorios-mail':
    [$uid, $email] = quien_recordatorios(false);
    tabla_recordatorios();
    $q = db()->prepare('SELECT hora, dias, hasta, email FROM recordatorios_mail WHERE usuario_id = ? AND (? > 0 OR email IS NOT NULL) ORDER BY hora'); $q->execute([$uid, $uid]);
    $filas = $q->fetchAll();
    out(['ok' => true, 'activo' => count($filas) > 0, 'email' => $email ?: ($filas[0]['email'] ?? null), 'superadmin' => $uid === 0, 'horarios' => $filas]);

  case 'POST mi/recordatorios-mail':
    [$uid, $email] = quien_recordatorios(true);
    tabla_recordatorios();
    $b = body();
    // Al cambiar los horarios se guardan de nuevo: recordamos qué tomas ya se avisaron para no repetir el mail
    $q = db()->prepare('SELECT hora, MAX(ultimo) FROM recordatorios_mail WHERE usuario_id = ? GROUP BY hora'); $q->execute([$uid]);
    $avisadas = $q->fetchAll(PDO::FETCH_KEY_PAIR);
    $ahora = new DateTimeImmutable('now', new DateTimeZone('America/Argentina/Buenos_Aires'));
    if ($uid === 0) db()->prepare('DELETE FROM recordatorios_mail WHERE usuario_id = 0')->execute();
    else db()->prepare('DELETE FROM recordatorios_mail WHERE usuario_id = ?')->execute([$uid]);
    if (empty($b['activo'])) out(['ok' => true, 'activo' => false]);
    if ($uid === 0 && !$email) fail('Escribí tu mail para recibir los avisos');
    $vistos = []; $baja = bin2hex(random_bytes(16));
    $ins = db()->prepare('INSERT INTO recordatorios_mail (usuario_id, email, hora, dias, hasta, ultimo, baja) VALUES (?,?,?,?,?,?,?)');
    foreach (array_slice((array)($b['horarios'] ?? []), 0, 40) as $h) {
      $hora = (string)($h['h'] ?? '');
      if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $hora)) continue;
      $dias = array_values(array_unique(array_filter(array_map('intval', (array)($h['dias'] ?? [])), fn($d) => $d >= 0 && $d <= 6)));
      sort($dias); $dias = $dias ? implode(',', $dias) : '0,1,2,3,4,5,6';
      $hasta = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($h['hasta'] ?? '')) ? $h['hasta'] : null;
      $k = "$hora|$dias|$hasta"; if (isset($vistos[$k])) continue; $vistos[$k] = 1;
      // Horario nuevo: si la hora de hoy ya pasó, el primer aviso es el de la próxima toma
      $ultimo = array_key_exists($hora, $avisadas) ? $avisadas[$hora] : ($hora < $ahora->format('H:i') ? $ahora : $ahora->modify('-1 day'))->format('Y-m-d');
      $ins->execute([$uid, $uid === 0 ? $email : null, $hora, $dias, $hasta, $ultimo, $baja]);
    }
    out(['ok' => true, 'activo' => count($vistos) > 0, 'email' => $email]);

  // Manda ya mismo un aviso de prueba, igual al de verdad, al mail de la cuenta
  case 'POST mi/recordatorios-mail/probar':
    [$uid, $email] = quien_recordatorios(true);
    if (!$email) { tabla_recordatorios(); $q = db()->prepare('SELECT email FROM recordatorios_mail WHERE usuario_id = 0 AND email IS NOT NULL LIMIT 1'); $q->execute(); $email = (string)$q->fetchColumn(); }
    if (!$email) fail('Escribí tu mail para la prueba');
    $s = sesion();
    $ok = mail_recordatorio($email, (string)($s['nombre'] ?? ''), (new DateTimeImmutable('now', new DateTimeZone('America/Argentina/Buenos_Aires')))->format('H:i'), '', true);
    out(['ok' => true, 'enviado' => $ok, 'email' => $email]);

  case 'POST recordatorios-baja':
    // Link "dejar de recibir" del mail: funciona sin iniciar sesión
    tabla_recordatorios();
    $t = (string)(body()['t'] ?? '');
    if (!preg_match('/^[a-f0-9]{32}$/', $t)) fail('Link inválido');
    $q = db()->prepare('DELETE FROM recordatorios_mail WHERE baja = ?'); $q->execute([$t]);
    out(['ok' => true, 'borrados' => $q->rowCount()]);

  // Recuperar contraseña de usuario: código de 6 dígitos por mail, válido 10 minutos y de un solo uso.
  // Nunca confirma si el mail existe.
  case 'POST olvide':
    $b = body(); $email = strtolower(trim((string)($b['email'] ?? '')));
    tabla_claves_codigos();
    if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
      $q = db()->prepare('SELECT id FROM usuarios WHERE email = ?'); $q->execute([$email]);
      if ($q->fetch()) {
        $codigo = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        db()->prepare('UPDATE claves_codigos SET usado = 1 WHERE email = ? AND usado = 0')->execute([$email]);
        db()->prepare('INSERT INTO claves_codigos (email, code_hash, expira) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))')->execute([$email, hash('sha256', $email . '|' . $codigo)]);
        $asunto = '=?UTF-8?B?' . base64_encode('Tu código para cambiar la contraseña') . '?=';
        $texto = "Tu código para cambiar la contraseña de Salud Argentina es: $codigo\n\nVence en 10 minutos y se puede usar una sola vez.\nSi no lo pediste, ignorá este mail.";
        enviar_mail($email, $asunto, $texto);
      } elseif (es_mail_admin($email)) {
        mandar_codigo_admin($email); // el dueño del superadmin también puede recuperar desde acá
      }
    }
    usleep(400000);
    out(['ok' => true, 'mensaje' => 'Si el mail está registrado, te enviamos un código.']);

  // Pone una contraseña nueva con el código recibido por mail.
  case 'POST clave-nueva':
    $b = body(); $email = strtolower(trim((string)($b['email'] ?? ''))); $codigo = preg_replace('/\D/', '', (string)($b['codigo'] ?? '')); $pass = (string)($b['password'] ?? '');
    if (es_mail_admin($email)) {
      tabla_claves_codigos();
      $qa = db()->prepare('SELECT id FROM claves_codigos WHERE email = ? AND usado = 0 AND expira > NOW() LIMIT 1'); $qa->execute(["admin:$email"]);
      if ($qa->fetch()) admin_clave_nueva($email, $codigo, $pass);
    }
    if (strlen($pass) < 8) fail('La contraseña tiene que tener al menos 8 caracteres');
    $q = db()->prepare('SELECT * FROM claves_codigos WHERE email = ? AND usado = 0 AND expira > NOW() ORDER BY id DESC LIMIT 1'); $q->execute([$email]); $c = $q->fetch();
    if (!$c || (int)$c['intentos'] >= 5) fail('El código es incorrecto o venció. Pedí uno nuevo.', 400);
    db()->prepare('UPDATE claves_codigos SET intentos = intentos + 1 WHERE id = ?')->execute([(int)$c['id']]);
    if (!hash_equals($c['code_hash'], hash('sha256', $email . '|' . $codigo))) fail('El código es incorrecto o venció. Pedí uno nuevo.', 400);
    db()->prepare('UPDATE usuarios SET pass_hash = ? WHERE email = ?')->execute([password_hash($pass, PASSWORD_DEFAULT), $email]);
    db()->prepare('UPDATE claves_codigos SET usado = 1 WHERE email = ?')->execute([$email]);
    $u = db()->prepare('SELECT id FROM usuarios WHERE email = ?'); $u->execute([$email]); $uid = $u->fetchColumn();
    if ($uid) db()->prepare('DELETE FROM sesiones WHERE usuario_id = ?')->execute([(int)$uid]);
    out(['ok' => true]);

  default:
    fail('Ruta desconocida', 404);
}

function mandar_codigo_admin(string $email): void {
  $codigo = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
  db()->prepare('UPDATE claves_codigos SET usado = 1 WHERE email = ? AND usado = 0')->execute(["admin:$email"]);
  db()->prepare('INSERT INTO claves_codigos (email, code_hash, expira) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE))')->execute(["admin:$email", hash('sha256', "admin:$email|$codigo")]);
  $asunto = '=?UTF-8?B?' . base64_encode('Código para cambiar la contraseña del superadmin') . '?=';
  $texto = "Tu código para cambiar la contraseña del superadmin de Salud Argentina es: $codigo\n\nVence en 15 minutos y se puede usar una sola vez.\nSi no lo pediste, ignorá este mail.";
  $enviado = enviar_mail($email, $asunto, $texto);
  db()->exec('CREATE TABLE IF NOT EXISTS ajustes_privados (k VARCHAR(40) PRIMARY KEY, v TEXT NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
  db()->prepare('REPLACE INTO ajustes_privados (k, v) VALUES (?, ?)')->execute(['ultimo_mail_admin', date('Y-m-d H:i') . ($enviado ? ' enviado' : ' falló')]);
}
// Quién pide los avisos por mail: [usuario_id, mail]. El superadmin usa 0 y su mail (que tiene que ser el del dueño).
function quien_recordatorios(bool $pideMail): array {
  $s = sesion(); if (!$s) fail('Ingresá con tu cuenta', 401);
  if ($s['usuario_id']) return [(int)$s['usuario_id'], (string)$s['email']];
  if ($s['rol'] !== 'superadmin') fail('Ingresá con tu cuenta', 401);
  $email = strtolower(trim((string)(body()['email'] ?? '')));
  if ($email === '') return [0, null];
  if (!es_mail_admin($email)) fail('Ese no es el mail del superadmin');
  return [0, $email];
}
function es_mail_admin(string $email): bool { return hash_equals(ADMIN_EMAIL_SHA256, hash('sha256', strtolower(trim($email)))); }
// Pone la contraseña nueva del superadmin con el código del mail y devuelve una sesión.
function admin_clave_nueva(string $email, string $codigo, string $pass): void {
  if (strlen($pass) < 10) fail('La contraseña tiene que tener al menos 10 caracteres');
  tabla_claves_codigos();
  $q = db()->prepare('SELECT * FROM claves_codigos WHERE email = ? AND usado = 0 AND expira > NOW() ORDER BY id DESC LIMIT 1'); $q->execute(["admin:$email"]); $c = $q->fetch();
  if (!$c || (int)$c['intentos'] >= 5) fail('El código es incorrecto o venció. Pedí uno nuevo.', 400);
  db()->prepare('UPDATE claves_codigos SET intentos = intentos + 1 WHERE id = ?')->execute([(int)$c['id']]);
  if (!hash_equals($c['code_hash'], hash('sha256', "admin:$email|$codigo"))) fail('El código es incorrecto o venció. Pedí uno nuevo.', 400);
  db()->prepare('UPDATE claves_codigos SET usado = 1 WHERE email = ?')->execute(["admin:$email"]);
  db()->exec('CREATE TABLE IF NOT EXISTS ajustes_privados (k VARCHAR(40) PRIMARY KEY, v TEXT NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
  db()->prepare('REPLACE INTO ajustes_privados (k, v) VALUES (?, ?)')->execute(['admin_sha256', hash('sha256', $pass)]);
  db()->exec("DELETE FROM sesiones WHERE rol = 'superadmin'"); // cierra las sesiones viejas
  out(['ok' => true, 'token' => nueva_sesion(null, 'superadmin')]);
}
function tabla_resenas(): void {
  db()->exec("CREATE TABLE IF NOT EXISTS resenas (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, ficha VARCHAR(20) NOT NULL, usuario_id INT UNSIGNED NOT NULL, puntaje TINYINT NOT NULL, texto TEXT NULL, estado ENUM('pendiente','aprobada','oculta') NOT NULL DEFAULT 'pendiente', respuesta TEXT NULL, creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY ficha_usuario (ficha, usuario_id), INDEX (estado)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
}
function tabla_categorias(): void {
  db()->exec("CREATE TABLE IF NOT EXISTS categorias (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, tipo VARCHAR(20) NOT NULL, cat VARCHAR(120) NOT NULL, sub VARCHAR(120) NOT NULL DEFAULT '', UNIQUE KEY tipo_cat_sub (tipo, cat, sub)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
}
function tabla_marcas(): void {
  db()->exec("CREATE TABLE IF NOT EXISTS marcas (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(80) NOT NULL, UNIQUE KEY nombre (nombre)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}
// Las formas en que está escrita una marca, como las manda la pantalla de Marcas
function formas_marca(array $b): array {
  $f = array_map('trim', array_filter((array)($b['formas'] ?? []), 'is_string'));
  return array_slice(array_values(array_unique(array_filter($f, fn($x) => $x !== ''))), 0, 200);
}
function tabla_claves_codigos(): void {
  db()->exec("CREATE TABLE IF NOT EXISTS claves_codigos (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, email VARCHAR(190) NOT NULL, code_hash CHAR(64) NOT NULL, expira DATETIME NOT NULL, intentos INT NOT NULL DEFAULT 0, usado TINYINT NOT NULL DEFAULT 0, INDEX (email)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
}
function clave_admin_guardada(): ?string {
  try { $v = db()->query("SELECT v FROM ajustes_privados WHERE k = 'admin_sha256'")->fetchColumn(); return $v ? (string)$v : null; }
  catch (Throwable $e) { return null; } // la tabla todavía no existe
}
function ajustes(): array { $f = __DIR__ . '/ajustes.json'; return is_file($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : []; }
function guardar_ajuste(string $k, $v): void { $a = ajustes(); $a[$k] = $v; file_put_contents(__DIR__ . '/ajustes.json', json_encode($a)); }
function mostrar_demo(): bool { return (bool)(ajustes()['demo'] ?? true); }

function clave_producto(array $p): string { return ($p['sku'] ?? '') !== '' && $p['sku'] !== null ? 's:' . mb_strtolower($p['sku']) : 'n:' . mb_strtolower(trim((string)$p['nombre'])); }

// La ficha que la persona con sesión puede editar (superadmin: cualquiera)
function mi_entidad(int $id): array {
  $s = sesion(); if (!$s) fail('Ingresá con tu cuenta', 401);
  $q = db()->prepare('SELECT * FROM entidades WHERE id = ?'); $q->execute([$id]); $e = $q->fetch();
  if (!$e) fail('No encontramos esa ficha', 404);
  if ($s['rol'] !== 'superadmin') {
    $a = db()->prepare('SELECT 1 FROM accesos WHERE entidad_id = ? AND email = ?'); $a->execute([$id, strtolower((string)$s['email'])]);
    if (!$a->fetchColumn()) fail('Todavía no tenés permiso para editar esta ficha. Pedí administrarla desde la ficha.', 403);
  }
  return $e;
}

function ent_front(array $e): array {
  $e = ubicar($e);
  $d = $e['datos'] ? json_decode($e['datos'], true) : [];
  return array_merge($d ?: [], [
    'id' => (int)$e['id'], 'type' => $e['tipo'], 'subtipo' => $e['subtipo'], 'name' => $e['nombre'], 'category' => $e['categoria'],
    'matricula' => $e['matricula'], 'phone' => $e['telefono'], 'address' => $e['direccion'], 'zone' => $e['zona'],
    'provincia' => $e['provincia'], 'lat' => $e['lat'] !== null ? (float)$e['lat'] : null, 'lng' => $e['lng'] !== null ? (float)$e['lng'] : null,
    'plan' => $e['plan'], 'verificado' => (bool)$e['verificado'],
  ]);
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
      $extra = array_diff_key($f, array_flip(['id', 'type', 'subtipo', 'name', 'nombre', 'category', 'matricula', 'phone', 'address', 'zone', 'provincia', 'lat', 'lng', 'plan', 'waPublico', 'dentro']));
      if ($x = dentro_limpio($f['dentro'] ?? null)) $extra['dentro'] = $x;
      db()->prepare('INSERT INTO entidades (tipo, subtipo, nombre, categoria, matricula, telefono, direccion, zona, provincia, lat, lng, plan, datos) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
        ->execute([$t, $f['subtipo'] ?? null, $nombre, $f['category'] ?? null, $f['matricula'] ?? null, $f['phone'] ?? null, $f['address'] ?? null,
          $f['zone'] ?? null, $f['provincia'] ?? null, $f['lat'] ?? null, $f['lng'] ?? null, $f['plan'] ?? 'Básico', json_encode($extra, JSON_UNESCAPED_UNICODE)]);
    }
    $n++;
  }
  return $n;
}

// ---------- Importar un producto desde un link ----------
function bajar_publico(string $url, int $saltos = 3): string {
  for ($i = 0; $i <= $saltos; $i++) {
    $p = parse_url($url);
    if (!$p || !in_array(strtolower($p['scheme'] ?? ''), ['http', 'https'], true) || empty($p['host'])) throw new RuntimeException('Link inválido');
    $host = $p['host']; $port = (int)($p['port'] ?? (strtolower($p['scheme']) === 'https' ? 443 : 80));
    if (!in_array($port, [80, 443], true)) throw new RuntimeException('Puerto no permitido');
    $ip = filter_var($host, FILTER_VALIDATE_IP) ? $host : gethostbyname($host);
    if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4 | FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) throw new RuntimeException('No se puede abrir ese sitio');
    $ch = curl_init($url); $buf = '';
    curl_setopt_array($ch, [CURLOPT_RESOLVE => ["$host:$port:$ip"], CURLOPT_FOLLOWLOCATION => false, CURLOPT_TIMEOUT => 10, CURLOPT_CONNECTTIMEOUT => 5,
      CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS, CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; SaludArgentinaBot/1.0)', CURLOPT_HEADER => false, CURLOPT_RETURNTRANSFER => false,
      CURLOPT_WRITEFUNCTION => function ($c, $d) use (&$buf) { $buf .= $d; return strlen($buf) > 3000000 ? 0 : strlen($d); }]);
    curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE); $loc = (string)curl_getinfo($ch, CURLINFO_REDIRECT_URL); curl_close($ch);
    if ($code >= 300 && $code < 400 && $loc !== '') { $url = $loc; $buf = ''; continue; }
    if ($code !== 200 || $buf === '') throw new RuntimeException("La página respondió $code");
    return $buf;
  }
  throw new RuntimeException('Demasiadas redirecciones');
}

// $guia: la página es la ficha de un negocio en una guía, así que los contactos sueltos de la página son de la guía
function leer_negocio_link(string $url, bool $guia = false): array {
  $html = bajar_publico($url);
  $d = ['nombre' => '', 'descripcion' => '', 'telefono' => '', 'email' => '', 'direccion' => '', 'localidad' => '', 'provincia' => '', 'lat' => '', 'lng' => '', 'instagram' => '', 'facebook' => '', 'whatsapp' => '', 'web' => $guia ? '' : $url, 'rubro' => '', 'horario' => ''];
  $txt = fn($v) => is_scalar($v) ? (string)$v : '';
  // 1) schema.org (LocalBusiness, Store, MedicalBusiness, Organization...) en JSON-LD
  if (preg_match_all('#<script[^>]+application/ld\+json[^>]*>(.*?)</script>#is', $html, $m)) {
    $mejor = null;
    foreach ($m[1] as $js) {
      $j = json_decode(html_entity_decode(trim($js)), true); if (!is_array($j)) continue;
      $pila = isset($j['@graph']) ? $j['@graph'] : (array_is_list($j) ? $j : [$j]);
      foreach ($pila as $o) {
        if (!is_array($o)) continue; $t = implode(' ', array_filter((array)($o['@type'] ?? []), 'is_string'));
        if (!preg_match('/Business|Store|Shop|Pharmacy|Optician|Medical|Clinic|Hospital|Physician|Dentist|Organization|Place/i', $t)) continue;
        $puntos = (isset($o['address']) ? 2 : 0) + (isset($o['telephone']) ? 2 : 0) + (preg_match('/Organization|WebSite/i', $t) ? 0 : 1);
        if (!$mejor || $puntos > $mejor[0]) $mejor = [$puntos, $o, $t];
      }
    }
    if ($mejor) {
      [, $o, $t] = $mejor;
      $ad = $o['address'] ?? []; if (is_array($ad) && array_is_list($ad)) $ad = $ad[0] ?? [];
      $geo = $o['geo'] ?? [];
      $d['horario'] = horario_schema($o); $d['nombre'] = $txt($o['name'] ?? ''); $d['descripcion'] = $txt($o['description'] ?? '');
      $d['telefono'] = $txt($o['telephone'] ?? ''); $d['email'] = preg_replace('#^mailto:#i', '', $txt($o['email'] ?? ''));
      if (is_array($ad)) { $d['direccion'] = $txt($ad['streetAddress'] ?? ''); $d['localidad'] = $txt($ad['addressLocality'] ?? ''); $d['provincia'] = $txt($ad['addressRegion'] ?? ''); }
      elseif (is_string($ad)) $d['direccion'] = $ad;
      if (is_array($geo)) { $d['lat'] = $txt($geo['latitude'] ?? ''); $d['lng'] = $txt($geo['longitude'] ?? ''); }
      foreach ((array)($o['sameAs'] ?? []) as $sa) if (is_string($sa)) {
        if (!$d['instagram'] && preg_match('#instagram\.com/([A-Za-z0-9._]+)#i', $sa, $x)) $d['instagram'] = '@' . $x[1];
        if (!$d['facebook'] && stripos($sa, 'facebook.com') !== false) $d['facebook'] = $sa;
      }
      if (!preg_match('/^(Organization|LocalBusiness|Place|WebSite)$/', $t)) $d['rubro'] = trim(preg_replace('/(?<!^)([A-Z])/', ' $1', explode(' ', $t)[0]));
    }
  }
  // 2) Metadatos y links de la página como respaldo
  $meta = function (string $k) use ($html): string {
    return preg_match('#<meta[^>]+(?:property|name|itemprop)=["\']' . preg_quote($k, '#') . '["\'][^>]*content=["\']([^"\']*)#i', $html, $x)
      || preg_match('#<meta[^>]+content=["\']([^"\']*)["\'][^>]*(?:property|name|itemprop)=["\']' . preg_quote($k, '#') . '["\']#i', $html, $x) ? html_entity_decode($x[1], ENT_QUOTES) : '';
  };
  if ($d['nombre'] === '') $d['nombre'] = ($guia ? '' : $meta('og:site_name')) ?: $meta('og:title') ?: (preg_match('#<title[^>]*>(.*?)</title>#is', $html, $x) ? html_entity_decode(trim($x[1]), ENT_QUOTES) : '');
  if ($d['descripcion'] === '') $d['descripcion'] = $meta('og:description') ?: $meta('description');
  if (!$guia && $d['telefono'] === '' && preg_match('#href=["\']tel:([+\d\s().-]{6,})["\']#i', $html, $x)) $d['telefono'] = trim(urldecode($x[1]));
  if (!$guia && $d['email'] === '' && preg_match('#href=["\']mailto:([^"\'?]+)#i', $html, $x)) $d['email'] = urldecode($x[1]);
  if (!$guia && $d['instagram'] === '' && preg_match('#instagram\.com/([A-Za-z0-9._]{2,30})#i', $html, $x) && !in_array(strtolower($x[1]), ['p', 'reel', 'explore', 'accounts'], true)) $d['instagram'] = '@' . $x[1];
  if (!$guia && $d['facebook'] === '' && preg_match('#https?://(?:www\.)?facebook\.com/[A-Za-z0-9.\-/]+#i', $html, $x) && !preg_match('#/sharer|/plugins|/tr\b#', $x[0])) $d['facebook'] = $x[0];
  if (!$guia && preg_match('#(?:wa\.me/|api\.whatsapp\.com/send\?phone=)(\d{8,15})#i', $html, $x)) $d['whatsapp'] = $x[1];
  if ($d['lat'] === '' && ($g = $meta('place:location:latitude') ?: $meta('geo.position'))) { $p = preg_split('/[;,]\s*/', $g); $d['lat'] = $p[0] ?? ''; $d['lng'] = $p[1] ?? $meta('place:location:longitude'); }
  if (!is_numeric($d['lat']) || !is_numeric($d['lng'])) { $d['lat'] = ''; $d['lng'] = ''; }
  $d['nombre'] = preg_replace('/\s*[|\-–—]\s*(inicio|home|p[aá]gina principal)\s*$/i', '', $d['nombre']);
  foreach ($d as $k => $v) $d[$k] = mb_substr(trim(strip_tags(html_entity_decode((string)$v, ENT_QUOTES))), 0, $k === 'descripcion' ? 3000 : ($k === 'horario' ? 600 : 190));
  if ($d['nombre'] === '') throw new RuntimeException('No encontramos datos del negocio en esa página');
  return $d;
}

function leer_producto_link(string $url): array {
  $html = bajar_publico($url);
  $d = ['nombre' => '', 'descripcion' => '', 'precio' => '', 'foto' => '', 'marca' => '', 'codigo' => '', 'categoria' => ''];
  // 1) schema.org Product en JSON-LD
  if (preg_match_all('#<script[^>]+application/ld\+json[^>]*>(.*?)</script>#is', $html, $m)) {
    foreach ($m[1] as $js) {
      $j = json_decode(html_entity_decode(trim($js)), true); if (!is_array($j)) continue;
      $pila = isset($j['@graph']) ? $j['@graph'] : (array_is_list($j) ? $j : [$j]);
      foreach ($pila as $o) {
        if (!is_array($o)) continue; $t = (array)($o['@type'] ?? []);
        if (!in_array('Product', $t, true)) continue;
        $of = $o['offers'] ?? []; if (is_array($of) && array_is_list($of)) $of = $of[0] ?? [];
        $img = $o['image'] ?? ''; if (is_array($img)) $img = is_string($img[0] ?? null) ? $img[0] : ($img['url'] ?? ($img[0]['url'] ?? ''));
        $brand = $o['brand'] ?? ''; if (is_array($brand)) $brand = $brand['name'] ?? '';
        $d = ['nombre' => (string)($o['name'] ?? ''), 'descripcion' => (string)($o['description'] ?? ''), 'precio' => (string)($of['price'] ?? ($of['lowPrice'] ?? '')),
          'foto' => (string)$img, 'marca' => (string)$brand, 'codigo' => (string)($o['sku'] ?? ''), 'categoria' => is_string($o['category'] ?? null) ? $o['category'] : ''];
        break 2;
      }
    }
  }
  // 2) Etiquetas Open Graph / meta como respaldo
  $meta = function (string $k) use ($html): string {
    return preg_match('#<meta[^>]+(?:property|name|itemprop)=["\']' . preg_quote($k, '#') . '["\'][^>]*content=["\']([^"\']*)#i', $html, $x)
      || preg_match('#<meta[^>]+content=["\']([^"\']*)["\'][^>]*(?:property|name|itemprop)=["\']' . preg_quote($k, '#') . '["\']#i', $html, $x) ? html_entity_decode($x[1], ENT_QUOTES) : '';
  };
  if ($d['nombre'] === '') $d['nombre'] = $meta('og:title') ?: (preg_match('#<title[^>]*>(.*?)</title>#is', $html, $x) ? html_entity_decode(trim($x[1]), ENT_QUOTES) : '');
  if ($d['descripcion'] === '') $d['descripcion'] = $meta('og:description') ?: $meta('description');
  if ($d['foto'] === '') $d['foto'] = $meta('og:image');
  if ($d['precio'] === '') $d['precio'] = $meta('product:price:amount') ?: $meta('og:price:amount') ?: $meta('price');
  if ($d['foto'] !== '' && !preg_match('#^https?://#', $d['foto'])) { $b = parse_url($url); $d['foto'] = $b['scheme'] . '://' . $b['host'] . '/' . ltrim($d['foto'], '/'); }
  foreach ($d as $k => $v) $d[$k] = mb_substr(trim(strip_tags($v)), 0, $k === 'descripcion' ? 3000 : 190);
  if ($d['nombre'] === '') throw new RuntimeException('No encontramos datos de producto en esa página');
  return $d;
}

