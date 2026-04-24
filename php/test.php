<?php
$hash = password_hash("admin123", PASSWORD_DEFAULT);
echo $hash . "\n";

echo password_verify("admin123", $hash) ? "MATCH" : "NO MATCH";
?>