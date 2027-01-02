<?php
// Manda los avisos de remedios, por mail y al celular. Lo corre el cron del hosting cada minuto (* * * * *).
// La línea exacta para copiar está en el superadmin, en Notificaciones.
// No se puede abrir desde la web (.htaccess lo bloquea y además exige línea de comandos).
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/db.php';
require __DIR__ . '/push.php';
require __DIR__ . '/avisos.php';
require __DIR__ . '/estadisticas.php';
require __DIR__ . '/turnos.php';
echo json_encode(avisos_ronda('cron')), "\n";
