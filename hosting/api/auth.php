<?php
// Paso 1 del login del panel: abre GitHub para autorizar.
// Decap espera que esta página avise "authorizing:github" a la ventana principal
// y que, al recibir la misma señal de vuelta, redirija a GitHub.

require __DIR__ . '/config.php';

if (OAUTH_CLIENT_ID === 'TU_CLIENT_ID' || OAUTH_CLIENT_SECRET === 'TU_CLIENT_SECRET') {
    echo '<p style="font-family:sans-serif">Falta configurar el acceso al panel: completá api/config.php en el servidor (Client ID y Client Secret de tu app OAuth de GitHub).</p>';
    exit;
}

$scope = isset($_GET['scope']) ? $_GET['scope'] : 'repo';
$permitidos = array('repo', 'public_repo', 'user', 'repo,user');
if (!in_array($scope, $permitidos, true)) {
    $scope = 'repo';
}

$state = bin2hex(random_bytes(16));
$esHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
setcookie('oauth_state', $state, array(
    'expires' => time() + 600,
    'path' => '/api/',
    'samesite' => 'Lax',
    'secure' => $esHttps,
));

$redirectUri = ($esHttps ? 'https://' : 'http://') . $_SERVER['HTTP_HOST'] . '/api/callback.php';
$authorizeUrl = 'https://github.com/login/oauth/authorize?' . http_build_query(array(
    'client_id' => OAUTH_CLIENT_ID,
    'redirect_uri' => $redirectUri,
    'scope' => $scope,
    'state' => $state,
));
?>
<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><title>Acceso al panel</title></head>
<body>
<p style="font-family:sans-serif">Redirigiendo a GitHub…</p>
<script>
  var url = <?php echo json_encode($authorizeUrl); ?>;
  if (window.opener) {
    window.opener.postMessage('authorizing:github', '*');
  }
  window.addEventListener('message', function (event) {
    if (event.data === 'authorizing:github') {
      window.location.href = url;
    }
  });
  setTimeout(function () { window.location.href = url; }, 3000);
</script>
</body>
</html>
