<?php
/**
 * Prevents directory listing when /api/ is opened in a browser.
 * Contact form uses /api/contact.php directly.
 */
http_response_code(403);
header('Content-Type: application/json; charset=utf-8');
echo '{"ok":false,"message":"Forbidden."}';
