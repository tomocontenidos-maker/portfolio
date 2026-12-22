<?php
// Formulario de contacto del portfolio de Tomø Medina.
// Funciona en cualquier hosting compartido con PHP (sin servicios externos).
// CONFIGURACIÓN: cambiá el mail de destino acá abajo.

$destinatario = "tomasmedina@outlook.com.ar";
$asuntoSitio  = "Web Tomø Medina";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: /gracias/");
    exit;
}

// Honeypot anti-spam: si el campo oculto viene completo, es un bot.
if (!empty($_POST["bot-field"])) {
    header("Location: /gracias/");
    exit;
}

function limpiar($valor) {
    $valor = trim((string)$valor);
    $valor = str_replace(array("\r", "\n"), " ", $valor); // anti header-injection
    return substr($valor, 0, 300);
}

$nombre  = limpiar($_POST["nombre"] ?? "");
$mail    = limpiar($_POST["email"] ?? "");
$asunto  = limpiar($_POST["asunto"] ?? "Sin asunto");
$mensaje = trim((string)($_POST["mensaje"] ?? ""));

if ($nombre === "" || $mensaje === "" || !filter_var($mail, FILTER_VALIDATE_EMAIL)) {
    header("Location: /gracias/?error=1");
    exit;
}

$cuerpo  = "Nuevo mensaje desde la web\n";
$cuerpo .= "------------------------------\n";
$cuerpo .= "Nombre:  $nombre\n";
$cuerpo .= "Mail:    $mail\n";
$cuerpo .= "Asunto:  $asunto\n\n";
$cuerpo .= "Mensaje:\n$mensaje\n";

$headers  = "From: Web Tomø Medina <no-reply@" . $_SERVER["HTTP_HOST"] . ">\r\n";
$headers .= "Reply-To: $nombre <$mail>\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

$ok = mail($destinatario, "$asuntoSitio - $asunto", $cuerpo, $headers);

header("Location: /gracias/" . ($ok ? "" : "?error=1"));
exit;
