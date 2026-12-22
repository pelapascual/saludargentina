<?php
// Cron de avisos de remedios. En cPanel → Cron Jobs, cada minuto:
//   php -q /home/USUARIO/public_html/api/push-cron.php
// (el superadmin, en Notificaciones push, muestra la línea exacta para copiar)
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
require __DIR__ . '/db.php';
require __DIR__ . '/push.php';
$r = push_ronda();
file_put_contents(__DIR__ . "/push-estado.json", json_encode(["ultimo" => date("c"), "via" => "cron"] + $r));
echo json_encode($r), "\n";
