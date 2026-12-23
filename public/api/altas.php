<?php
// Alta de profesionales: el profesional manda su ficha desde /sumate/ y queda acá, sin verse en el sitio,
// hasta que el superadmin la aprueba. Recién ahí se crea la ficha en `entidades`.
declare(strict_types=1);

const DEPARTAMENTOS = ['Capital', 'General Alvear', 'Godoy Cruz', 'Guaymallén', 'Junín', 'La Paz', 'Las Heras', 'Lavalle', 'Luján de Cuyo', 'Maipú', 'Malargüe', 'Rivadavia', 'San Carlos', 'San Martín', 'San Rafael', 'Santa Rosa', 'Tunuyán', 'Tupungato'];

// Limpia y valida lo que manda el formulario
function alta_datos(array $b): array {
  $t = fn($k, $n) => mb_substr(trim(is_scalar($b[$k] ?? null) ? (string)$b[$k] : ''), 0, $n);
  $d = ['nombre' => $t('nombre', 190), 'categoria' => $t('categoria', 190), 'matricula' => $t('matricula', 60), 'telefono' => $t('telefono', 60), 'zona' => $t('zona', 120), 'direccion' => $t('direccion', 255)];
  if ($d['nombre'] === '') fail('Poné tu nombre y apellido');
  if ($d['categoria'] === '') fail('Elegí tu especialidad');
  if (!preg_match('/\d/', $d['matricula'])) fail('Poné el número de tu matrícula');
  if (strlen(preg_replace('/\D/', '', $d['telefono'])) < 8) fail('Poné un teléfono con característica. Ej: 261 555 0000');
  // Si eligió un lugar de la guía, los datos del lugar salen de la base
  $d['lugar_id'] = null; $d['lugar'] = '';
  if (is_numeric($b['lugar_id'] ?? null)) {
    $q = db()->prepare("SELECT id, nombre, direccion, zona FROM entidades WHERE id = ? AND tipo <> 'profesional'"); $q->execute([(int)$b['lugar_id']]);
    if ($l = $q->fetch()) {
      $d['lugar_id'] = (int)$l['id']; $d['lugar'] = $l['nombre']; $d['direccion'] = (string)$l['direccion'];
      if (in_array($l['zona'], DEPARTAMENTOS, true)) $d['zona'] = $l['zona'];
    }
  }
  if (!$d['lugar_id'] && $d['direccion'] === '') fail('Poné dónde atendés');
  if (!in_array($d['zona'], DEPARTAMENTOS, true)) fail('Elegí el departamento');
  if (!$d['lugar_id']) $d += punto_valido($b); // el punto que marcó en el mapa
  $d['wa_publico'] = ($b['wa_publico'] ?? false) === true;
  $d['obras'] = array_values(array_unique(array_slice(array_map(fn($x) => mb_substr(trim((string)$x), 0, 80), array_filter((array)($b['obras'] ?? []), 'is_scalar')), 0, 60)));
  return $d;
}

function alta_usuario(): array {
  $s = sesion(); if (!$s) fail('Ingresá con tu cuenta', 401);
  if (!$s['usuario_id']) fail('Entrá con una cuenta de profesional, no con la de superadmin', 403);
  return $s;
}

function alta_mia(): void {
  $s = alta_usuario(); instalar_tablas();
  $q = db()->prepare('SELECT datos, estado, motivo, entidad_id FROM altas WHERE usuario_id = ?'); $q->execute([(int)$s['usuario_id']]);
  $a = $q->fetch();
  if ($a) $a['datos'] = json_decode($a['datos'], true) ?: [];
  out(['ok' => true, 'alta' => $a ?: null, 'nombre' => $s['nombre'], 'email' => $s['email']]);
}

// Una sola alta por cuenta: si la manda de nuevo (para corregir algo), reemplaza a la anterior y vuelve a revisión
function alta_guardar(): void {
  $s = alta_usuario(); instalar_tablas();
  $d = alta_datos(body());
  $q = db()->prepare("INSERT INTO altas (usuario_id, nombre, matricula, datos) VALUES (?,?,?,?)
    ON DUPLICATE KEY UPDATE
      nombre = IF(estado = 'aprobada', nombre, VALUES(nombre)), matricula = IF(estado = 'aprobada', matricula, VALUES(matricula)),
      datos = IF(estado = 'aprobada', datos, VALUES(datos)), revision = IF(estado = 'aprobada', revision, revision + 1),
      motivo = IF(estado = 'aprobada', motivo, NULL), estado = IF(estado = 'aprobada', estado, 'pendiente')");
  $q->execute([(int)$s['usuario_id'], $d['nombre'], $d['matricula'], json_encode($d, JSON_UNESCAPED_UNICODE)]);
  if ($q->rowCount() === 0) fail('Tu ficha ya está publicada. Los cambios se hacen desde «Mi ficha».', 409);
  out(['ok' => true]);
}

function altas_lista(): void {
  solo_admin(); instalar_tablas();
  $filas = db()->query("SELECT a.id, a.estado, a.motivo, a.revision, a.entidad_id, a.datos, a.actualizado, u.email FROM altas a JOIN usuarios u ON u.id = a.usuario_id ORDER BY a.estado = 'pendiente' DESC, a.actualizado DESC LIMIT 300")->fetchAll();
  // Fichas de profesionales que ya están en la guía con la misma matrícula o el mismo nombre
  $q = db()->prepare("SELECT e.id, e.nombre, e.matricula, e.categoria, (SELECT COUNT(*) FROM accesos x WHERE x.entidad_id = e.id) AS administrada FROM entidades e
    WHERE e.tipo = 'profesional' AND (e.nombre = ? OR e.nombre LIKE ? OR e.matricula LIKE ?) LIMIT 50");
  foreach ($filas as &$f) {
    $f['datos'] = json_decode($f['datos'], true) ?: [];
    $f['parecidas'] = [];
    if ($f['estado'] === 'pendiente') {
      $sinTitulo = trim(preg_replace('/^(dra?|lic|prof|od|bioq|farm|klgo|klga)\.?\s+/iu', '', $f['datos']['nombre']));
      $num = preg_replace('/\D/', '', $f['datos']['matricula']);
      $q->execute([$f['datos']['nombre'], '%' . addcslashes($sinTitulo, '%_\\'), "%$num%"]);
      // «MP 123» también encuentra «MP 1234»: se descartan las que no son el mismo número ni el mismo nombre
      $iguales = array_filter($q->fetchAll(), fn($p) => preg_replace('/\D/', '', (string)$p['matricula']) === $num || mb_stripos($p['nombre'], $sinTitulo) !== false);
      $f['parecidas'] = array_slice(array_values($iguales), 0, 5);
    }
  }
  out(['ok' => true, 'altas' => $filas]);
}

function alta_resolver(): void {
  solo_admin(); $b = body(); $accion = $b['accion'] ?? '';
  if (!in_array($accion, ['aprobar', 'rechazar'], true)) fail('Acción inválida');
  $pdo = db(); $pdo->beginTransaction();
  $q = $pdo->prepare('SELECT a.*, u.email FROM altas a JOIN usuarios u ON u.id = a.usuario_id WHERE a.id = ? FOR UPDATE'); $q->execute([(int)($b['id'] ?? 0)]);
  $a = $q->fetch();
  if (!$a) fail('No encontramos esa alta', 404);
  if ($a['estado'] !== 'pendiente') fail('Esta alta ya se resolvió. Actualizá la página.', 409);
  // Si el profesional la corrigió mientras se revisaba, hay que mirarla de nuevo
  if ((int)$a['revision'] !== (int)($b['revision'] ?? 0)) fail('El profesional cambió los datos recién. Actualizá la página y revisalos de nuevo.', 409);
  $email = strtolower((string)$a['email']);

  if ($accion === 'rechazar') {
    $motivo = mb_substr(trim((string)($b['motivo'] ?? '')), 0, 500);
    if ($motivo === '') fail('Contale qué tiene que corregir');
    $pdo->prepare("UPDATE altas SET estado = 'rechazada', motivo = ? WHERE id = ?")->execute([$motivo, (int)$a['id']]);
    $pdo->commit();
    $mail = enviar_mail($email, 'Tu ficha en Salud Argentina: falta corregir algo', "Hola {$a['nombre']}:\n\nRevisamos tu ficha y todavía no la pudimos publicar.\n\n$motivo\n\nCorregila y mandala de nuevo desde acá:\nhttps://saludargentina.com.ar/sumate/");
    out(['ok' => true, 'mail' => $mail]);
  }

  $d = json_decode($a['datos'], true) ?: [];
  $lugar = null;
  if (!empty($d['lugar_id'])) { $l = $pdo->prepare('SELECT id, lat, lng FROM entidades WHERE id = ?'); $l->execute([(int)$d['lugar_id']]); $lugar = $l->fetch() ?: null; }
  $sede = ['lugarId' => $lugar ? (int)$lugar['id'] : null, 'nombre' => $d['lugar'] ?: 'Consultorio', 'direccion' => $d['direccion'], 'telefono' => '', 'horarios' => (object)[], 'mismasObras' => true, 'obras' => []] + punto_valido($d);

  $eid = (int)($b['entidad_id'] ?? 0);
  $viejo = [];
  if ($eid) { // ya estaba en la guía: se actualiza esa ficha en lugar de crear otra
    $e = $pdo->prepare("SELECT datos FROM entidades WHERE id = ? AND tipo = 'profesional' FOR UPDATE"); $e->execute([$eid]); $fila = $e->fetch();
    if (!$fila) fail('No encontramos la ficha que ya existía', 404);
    $o = $pdo->prepare('SELECT 1 FROM accesos WHERE entidad_id = ? AND email <> ?'); $o->execute([$eid, $email]);
    if ($o->fetchColumn()) fail('Esa ficha ya la administra otra persona', 409);
    $viejo = json_decode((string)$fila['datos'], true) ?: [];
  }
  $datos = array_merge($viejo, ['alta' => 'profesional', 'insurances' => $d['obras'] ?: ($viejo['insurances'] ?? [])]);
  // El WhatsApp se guarda y se muestra solo si lo aceptó en el formulario
  if ($d['wa_publico']) $datos['whatsapp'] = $d['telefono'];
  $datos['waPublico'] = $d['wa_publico'];
  $sedes = $viejo['sedes'] ?? [];
  $igual = fn($s) => $sede['lugarId'] ? ($s['lugarId'] ?? null) === $sede['lugarId'] : ($s['direccion'] ?? '') === $sede['direccion'];
  if (!array_filter($sedes, $igual)) $sedes[] = $sede;
  $datos['sedes'] = $sedes;
  $datos['lugares'] = array_values(array_filter(array_map(fn($s) => $s['lugarId'] ?? null, $sedes)));
  $v = [$d['nombre'], $d['categoria'], $d['matricula'], $d['telefono'], $d['direccion'], $d['zona'], $lugar['lat'] ?? $d['lat'] ?? null, $lugar['lng'] ?? $d['lng'] ?? null, json_encode($datos, JSON_UNESCAPED_UNICODE)];
  if ($eid) $pdo->prepare("UPDATE entidades SET nombre = ?, categoria = ?, matricula = ?, telefono = ?, direccion = ?, zona = ?, lat = COALESCE(?, lat), lng = COALESCE(?, lng), datos = ?, verificado = 1 WHERE id = ?")->execute([...$v, $eid]);
  else {
    $pdo->prepare("INSERT INTO entidades (nombre, categoria, matricula, telefono, direccion, zona, lat, lng, datos, tipo, provincia, verificado) VALUES (?,?,?,?,?,?,?,?,?,'profesional','Mendoza',1)")->execute($v);
    $eid = (int)$pdo->lastInsertId();
  }
  $pdo->prepare('INSERT IGNORE INTO accesos (entidad_id, email) VALUES (?,?)')->execute([$eid, $email]);
  $pdo->prepare("UPDATE altas SET estado = 'aprobada', motivo = NULL, entidad_id = ? WHERE id = ?")->execute([$eid, (int)$a['id']]);
  $pdo->commit();
  $mail = enviar_mail($email, 'Tu ficha ya está publicada en Salud Argentina', "Hola {$d['nombre']}:\n\nTu ficha ya se ve en la guía:\nhttps://saludargentina.com.ar/ficha/e$eid/\n\nPodés sumar fotos, horarios y otros lugares donde atendés desde acá:\nhttps://saludargentina.com.ar/panel/mi-ficha/");
  out(['ok' => true, 'entidad_id' => $eid, 'mail' => $mail]);
}
