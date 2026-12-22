<?php
// Paso 2 del login del panel: GitHub vuelve acá con un código.
// Intercambiamos el código por el token (el secreto nunca sale del servidor)
// y se lo entregamos a la ventana principal de Decap.

require __DIR__ . '/config.php';

$code = isset($_GET['code']) ? $_GET['code'] : '';
$state = isset($_GET['state']) ? $_GET['state'] : '';
$cookieState = isset($_COOKIE['oauth_state']) ? $_COOKIE['oauth_state'] : '';
$error = '';
$token = '';

if (OAUTH_CLIENT_ID === 'TU_CLIENT_ID' || OAUTH_CLIENT_SECRET === 'TU_CLIENT_SECRET') {
    $error = 'Falta completar api/config.php en el servidor.';
} elseif ($code === '') {
    $error = 'GitHub no devolvió el código de autorización.';
} elseif ($cookieState !== '' && ($state === '' || !hash_equals($cookieState, $state))) {
    $error = 'La verificación de la sesión falló. Volvé a intentarlo.';
} else {
    $post = http_build_query(array(
        'client_id' => OAUTH_CLIENT_ID,
        'client_secret' => OAUTH_CLIENT_SECRET,
        'code' => $code,
    ));
    $contexto = stream_context_create(array(
        'http' => array(
            'method' => 'POST',
            'header' => "Accept: application/json\r\nContent-Type: application/x-www-form-urlencoded\r\n",
            'content' => $post,
            'timeout' => 20,
        ),
    ));
    $respuesta = @file_get_contents('https://github.com/login/oauth/access_token', false, $contexto);
    $datos = json_decode($respuesta ? $respuesta : '', true);
    $token = isset($datos['access_token']) ? $datos['access_token'] : '';
    if ($token === '') {
        $error = 'No se pudo obtener el token de acceso.';
    }
}
?>
<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><title>Acceso al panel</title></head>
<body>
<p style="font-family:sans-serif"><?php echo $token !== '' ? 'Autorizado. Podés cerrar esta ventana.' : htmlspecialchars($error, ENT_QUOTES, 'UTF-8'); ?></p>
<script>
<?php if ($token !== ''): ?>
  var mensaje = 'authorization:github:success:' + JSON.stringify({
    token: <?php echo json_encode($token); ?>,
    provider: 'github'
  });
<?php else: ?>
  var mensaje = 'authorization:github:error:' + JSON.stringify({
    message: <?php echo json_encode($error); ?>,
    provider: 'github'
  });
<?php endif; ?>
  if (window.opener) {
    window.opener.postMessage(mensaje, '*');
  }
  setTimeout(function () { window.close(); }, 400);
</script>
</body>
</html>
