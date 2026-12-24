<?php
// Manda los avisos de remedios por mail. Lo corre el cron del hosting cada minuto (* * * * *):
//   php -q /home/USUARIO/public_html/api/cron-remedios.php
// No se puede abrir desde la web (.htaccess lo bloquea y además exige línea de comandos).
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/db.php';
require __DIR__ . '/avisos.php';
$r = mail_ronda('cron');
echo "Avisos enviados: {$r['enviados']}\n";
