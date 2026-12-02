<?php
// Atmos Eco Clean – αποστολή αιτήματος προσφοράς (με φωτογραφίες) στο email.
// Τα κλειδιά reCAPTCHA ΔΕΝ μπαίνουν εδώ (το repo είναι δημόσιο). Μπαίνουν στο
// αρχείο ../aec-data/quote.json (έξω από το httpdocs):
//   {"recaptcha_site":"...","recaptcha_secret":"...","to":"atmosecoclean@gmail.com"}

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

$cfgFile = dirname(__DIR__) . '/aec-data/quote.json';
$cfg = is_file($cfgFile) ? (json_decode(file_get_contents($cfgFile), true) ?: []) : [];
$TO = !empty($cfg['to']) ? $cfg['to'] : 'atmosecoclean@gmail.com';
$SITE = $cfg['recaptcha_site'] ?? '';
$SECRET = $cfg['recaptcha_secret'] ?? '';

function out($ok, $msg, $code = 200) {
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'message' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

// Η σελίδα ζητάει το δημόσιο site key του reCAPTCHA.
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode(['recaptcha_site' => $SITE]);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(false, 'Μη έγκυρο αίτημα.', 405);

// Honeypot: πεδίο κρυφό από τους ανθρώπους.
if (!empty($_POST['website'])) out(true, 'Ευχαριστούμε!');

// reCAPTCHA v2 («Δεν είμαι ρομπότ»)
if ($SECRET !== '') {
    $token = $_POST['g-recaptcha-response'] ?? '';
    if ($token === '') out(false, 'Παρακαλούμε επιβεβαιώστε ότι δεν είστε ρομπότ.', 400);
    $ctx = stream_context_create(['http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
        'content' => http_build_query(['secret' => $SECRET, 'response' => $token, 'remoteip' => $_SERVER['REMOTE_ADDR'] ?? '']),
        'timeout' => 10,
    ]]);
    $res = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, $ctx);
    $j = $res ? json_decode($res, true) : null;
    if (empty($j['success'])) out(false, 'Η επιβεβαίωση reCAPTCHA απέτυχε. Δοκιμάστε ξανά.', 400);
}

function clean($k, $max = 200) {
    $v = trim((string)($_POST[$k] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max);
}
$name = clean('name'); $phone = clean('phone', 40); $email = clean('email', 120);
$area = clean('area'); $service = clean('service'); $message = clean('message', 5000);
$name = str_replace("\n", ' ', $name); $phone = str_replace("\n", ' ', $phone);

if ($name === '' || $phone === '') out(false, 'Συμπληρώστε όνομα και τηλέφωνο.', 400);
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $email = '';

// Φωτογραφίες: έως 6, έως 10MB η καθεμία, έως 20MB συνολικά.
$allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/heic' => 'heic', 'image/heif' => 'heif', 'image/gif' => 'gif'];
$files = []; $total = 0;
if (!empty($_FILES['photos']) && is_array($_FILES['photos']['name'])) {
    $n = count($_FILES['photos']['name']);
    if ($n > 6) out(false, 'Έως 6 φωτογραφίες.', 400);
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    for ($i = 0; $i < $n; $i++) {
        $err = $_FILES['photos']['error'][$i];
        if ($err === UPLOAD_ERR_NO_FILE) continue;
        if ($err !== UPLOAD_ERR_OK) out(false, 'Μία φωτογραφία δεν ανέβηκε (πολύ μεγάλη;).', 400);
        $tmp = $_FILES['photos']['tmp_name'][$i];
        $size = filesize($tmp);
        if ($size > 10 * 1024 * 1024) out(false, 'Κάθε φωτογραφία έως 10MB.', 400);
        $mime = $finfo->file($tmp);
        if (!isset($allowed[$mime])) out(false, 'Επιτρέπονται μόνο φωτογραφίες (JPG, PNG, WEBP, HEIC).', 400);
        $total += $size;
        if ($total > 20 * 1024 * 1024) out(false, 'Συνολικά έως 20MB φωτογραφίες.', 400);
        $files[] = ['path' => $tmp, 'mime' => $mime, 'name' => 'fotografia-' . ($i + 1) . '.' . $allowed[$mime]];
    }
}

$body = "Νέο αίτημα προσφοράς από την ιστοσελίδα\n\n"
    . "Ονοματεπώνυμο / Επιχείρηση: $name\n"
    . "Τηλέφωνο: $phone\n"
    . ($email !== '' ? "Email: $email\n" : '')
    . "Περιοχή: $area\n"
    . "Υπηρεσία: $service\n\n"
    . "Περιγραφή:\n$message\n\n"
    . 'Φωτογραφίες: ' . count($files) . "\n"
    . 'Ημερομηνία: ' . date('d/m/Y H:i') . "\n";

$host = preg_replace('/^www\./', '', $_SERVER['SERVER_NAME'] ?? 'localhost');
$from = 'noreply@' . $host;
$enc = fn($s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
$boundary = 'aec_' . bin2hex(random_bytes(12));

$headers = 'From: ' . $enc('Atmos Eco Clean – site') . " <$from>\r\n"
    . ($email !== '' ? "Reply-To: $email\r\n" : '')
    . "MIME-Version: 1.0\r\n"
    . "Content-Type: multipart/mixed; boundary=\"$boundary\"";

$msg = "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
    . chunk_split(base64_encode($body)) . "\r\n";
foreach ($files as $f) {
    $msg .= "--$boundary\r\nContent-Type: {$f['mime']}; name=\"{$f['name']}\"\r\n"
        . "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"{$f['name']}\"\r\n\r\n"
        . chunk_split(base64_encode(file_get_contents($f['path']))) . "\r\n";
}
$msg .= "--$boundary--";

$subject = $enc('Αίτημα προσφοράς: ' . $name . ($service !== '' ? ' – ' . $service : ''));
$ok = @mail($TO, $subject, $msg, $headers, '-f' . $from);
if (!$ok) out(false, 'Η αποστολή απέτυχε. Καλέστε μας στο 694 633 0384.', 500);
out(true, 'Ευχαριστούμε! Λάβαμε το αίτημά σας και θα σας καλέσουμε σύντομα.');
