<?php
// Configuración del acceso al panel (Decap CMS + GitHub).
// Completá estos dos valores EN EL SERVIDOR con los datos de tu app OAuth de GitHub.
// Nunca subas este archivo con claves reales a un repositorio público.

define('OAUTH_CLIENT_ID', 'TU_CLIENT_ID');
define('OAUTH_CLIENT_SECRET', 'TU_CLIENT_SECRET');

// Si este archivo se abre directo por URL, no mostrar nada.
if (isset($_SERVER['SCRIPT_FILENAME']) && realpath($_SERVER['SCRIPT_FILENAME']) === __FILE__) {
    http_response_code(404);
    exit;
}
