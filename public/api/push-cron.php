<?php
// Nombre anterior del cron de avisos. Sigue andando para quien ya lo tenga cargado: hace lo mismo que cron-remedios.php.
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
require __DIR__ . '/cron-remedios.php';
