<?php
/* Atmos Eco Clean – κρυφή σελίδα αποστολής email παρουσίασης
   - Δεν ευρετηριάζεται (X-Robots-Tag + meta), δεν υπάρχει σε μενού/sitemap.
   - Πρόσβαση με κωδικό σελίδας.
   - Στέλνει από τον server του site (PHP mail): αποστολέας «Atmos Eco Clean · atmosecoclean@gmail.com»
     (όνομα «Atmos Eco Clean», διεύθυνση info@atmosecoclean.gr, DKIM από Plesk) (περνά SPF του domain), Reply-To atmosecoclean@gmail.com,
     και κρυφό αντίγραφο (Bcc) στο atmosecoclean@gmail.com για αρχείο.
     Αν οριστεί ποτέ gmail_app_password (απαιτεί 2FA στο Gmail), στέλνει μέσω Gmail SMTP.
   - Ρυθμίσεις στο ../../aec-data/mail.json (έξω από το httpdocs, όχι στο repo):
     {"page_hash":"<password_hash>"}
   - Ιστορικό αποστολών: ../../aec-data/mail-log.csv */

header('X-Robots-Tag: noindex, nofollow, noarchive', true);
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
$NONCE = base64_encode(random_bytes(12));
header("Content-Security-Policy: default-src 'self'; script-src 'nonce-$NONCE'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'");

session_set_cookie_params(['httponly' => true, 'secure' => !empty($_SERVER['HTTPS']), 'samesite' => 'Strict', 'path' => dirname($_SERVER['SCRIPT_NAME']) . '/']);
session_name('aecmail');
session_start();

$DATA = dirname(__DIR__, 2) . '/aec-data';
$CFG  = $DATA . '/mail.json';
$LOG  = $DATA . '/mail-log.csv';
$FROM = 'atmosecoclean@gmail.com';

function cfg_load($f) { return is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : []; }
function cfg_save($f, $c) {
    if (!is_dir(dirname($f))) @mkdir(dirname($f), 0700, true);
    $ok = @file_put_contents($f, json_encode($c, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) !== false;
    if ($ok) @chmod($f, 0600);
    return $ok;
}
function h($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function csrf() { if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16)); return $_SESSION['csrf']; }
function csrf_ok() { return isset($_POST['csrf'], $_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $_POST['csrf']); }

/* ---------- Κείμενα (οι 3 εκδοχές) ---------- */
$SIGN = "Με εκτίμηση,\nΒΟΡΤΕΛΙΝΟΣ ΕΕ – Atmos Eco Clean\nΕφύρας 53β, Αγία Άννα, Κόρινθος\nΤηλ. 694 633 0384 · atmosecoclean@gmail.com · atmosecoclean.gr";
$TPL = [
  'dimoi' => [
    'label' => 'Δήμοι & δημόσιες υπηρεσίες',
    'subject' => 'Atmos Eco Clean – Καθαρισμός δημοτικών χώρων, σχολείων και οχημάτων επί τόπου',
    'body' => "Σε συνέχεια της επικοινωνίας μας, σας στέλνω μια σύντομη παρουσίαση της επιχείρησής μας, όπως συζητήσαμε.\n\n"
      . "Η Atmos Eco Clean είναι κινητή μονάδα βιολογικού καθαρισμού με έδρα την Κόρινθο. Ερχόμαστε στον χώρο σας με πλήρως εξοπλισμένο όχημα και αναλαμβάνουμε μόνοι μας όλη την εργασία, χωρίς να χρειάζεται μεταφορά αντικειμένων ή οχημάτων.\n\n"
      . "Τι μπορούμε να αναλάβουμε για τον Δήμο ή την υπηρεσία σας:\n"
      . "- Σχολεία, παιδικοί σταθμοί και παιδότοποι: θρανία, καθίσματα, παιχνίδια, τουαλέτες και κοινόχρηστοι χώροι, με απολύμανση με ατμό.\n"
      . "- Δημοτικά και δημόσια κτήρια: αίθουσες, καθίσματα από ύφασμα ή δέρμα, γραφεία και χώροι υποδοχής κοινού.\n"
      . "- Πλατείες, πεζόδρομοι και προσόψεις: μάρμαρα, πλακόστρωτα, σκέπαστρα και τοίχοι, με υδροβολή υψηλής πίεσης.\n"
      . "- Αφαίρεση γκράφιτι: από τοίχους, προσόψεις και δημοτικό εξοπλισμό.\n"
      . "- Οχήματα και μηχανήματα: λεωφορεία, φορτηγά, μηχανήματα έργων και ασθενοφόρα, εσωτερικά και εξωτερικά.\n"
      . "- Φωτοβολταϊκά σε στέγες δημοτικών κτηρίων.\n\n"
      . "Δουλεύουμε με ατμό, ψεκασμό-αναρρόφηση και υδροβολή υψηλής πίεσης. Τα προϊόντα μας είναι βιοδιασπώμενα, χωρίς διαλύτες, δεν αφήνουν δευτερογενή κατάλοιπα και είναι φιλικά σε παιδιά και κατοικίδια. Γι' αυτό ταιριάζουν σε χώρους με παιδιά και κοινό. Μπορούμε να εργαστούμε και εκτός ωραρίου, κατόπιν συνεννόησης, ώστε να μη διακόπτεται η λειτουργία της υπηρεσίας.\n\n"
      . "Είμαστε στη διάθεσή σας για αυτοψία χωρίς χρέωση και για γραπτή οικονομική προσφορά, ώστε να την εξετάσετε σύμφωνα με τις διαδικασίες της υπηρεσίας σας. Φωτογραφίες από εργασίες μας θα βρείτε στο atmosecoclean.gr.\n\n"
      . "Θα χαρώ να τα πούμε από κοντά.",
  ],
  'epixeiriseis' => [
    'label' => 'Επιχειρήσεις',
    'subject' => 'Atmos Eco Clean – Καθαρισμός στον χώρο σας, χωρίς να σταματά η δουλειά',
    'body' => "Σε συνέχεια της επικοινωνίας μας, σας στέλνω λίγα λόγια για το τι κάνουμε και πώς μπορούμε να βοηθήσουμε την επιχείρησή σας.\n\n"
      . "Η Atmos Eco Clean είναι κινητή μονάδα βιολογικού καθαρισμού με έδρα την Κόρινθο. Ερχόμαστε με το δικό μας εξοπλισμένο όχημα στον χώρο σας, στο αμαξοστάσιο, στο εργοτάξιο ή στη μαρίνα, ώστε τα οχήματα και ο χώρος σας να μη μένουν εκτός λειτουργίας για πολύ.\n\n"
      . "Μερικά από όσα αναλαμβάνουμε:\n"
      . "- Στόλοι οχημάτων: καμπίνες φορτηγών, πούλμαν, βαν, κλαρκ, γεωργικά και σκαπτικά μηχανήματα.\n"
      . "- Εστίαση και ξενοδοχεία: απορροφητήρες, φούρνοι και πάγκοι με λίπη, καθίσματα από ύφασμα ή δέρμα, σαλόνια και στρώματα.\n"
      . "- Οινοποιεία και βιοτεχνίες: εξωτερικοί χώροι, δάπεδα, ράμπες φόρτωσης και εξωτερικές επιφάνειες δεξαμενών.\n"
      . "- Σκάφη: τικ, inox, ταπετσαρίες και καμπίνες.\n"
      . "- Εξωτερικοί χώροι: προσόψεις, σκέπαστρα, πλακόστρωτα και φωτοβολταϊκά.\n"
      . "- Αφαίρεση γκράφιτι: από προσόψεις, ρολά καταστημάτων και περιφράξεις.\n\n"
      . "Χρησιμοποιούμε ατμό, ψεκασμό-αναρρόφηση και υδροβολή υψηλής πίεσης, με βιοδιασπώμενα προϊόντα χωρίς διαλύτες που δεν αφήνουν δευτερογενή κατάλοιπα. Είναι φιλικά σε παιδιά και κατοικίδια και χρειάζονται λιγότερο νερό. Μπορούμε να εργαστούμε και εκτός ωραρίου, κατόπιν συνεννόησης.\n\n"
      . "Αν μου στείλετε μια φωτογραφία ή μου πείτε τι χρειάζεστε, θα σας δώσω δωρεάν προσφορά και θα σας πω ειλικρινά τι αποτέλεσμα να περιμένετε. Δείγματα της δουλειάς μας θα βρείτε στο atmosecoclean.gr.\n\n"
      . "Θα χαρώ να τα πούμε.",
  ],
  'organismoi' => [
    'label' => 'Οργανισμοί & φορείς',
    'subject' => 'Atmos Eco Clean – Κινητή μονάδα βιολογικού καθαρισμού',
    'body' => "Σε συνέχεια της επικοινωνίας μας, σας στέλνω, όπως είπαμε, μια σύντομη παρουσίαση της Atmos Eco Clean.\n\n"
      . "Είμαστε κινητή μονάδα καθαρισμού με έδρα την Κόρινθο. Ερχόμαστε στον χώρο σας με όλο τον εξοπλισμό, για μια μεμονωμένη εργασία ή για τακτικό πρόγραμμα. Αναλαμβάνουμε:\n"
      . "- αίθουσες, θέατρα, ναούς και χώρους εκδηλώσεων, μαζί με καθίσματα και καρέκλες από δέρμα\n"
      . "- γραφεία, ξενώνες και χώρους φιλοξενίας, μαζί με σαλόνια και στρώματα\n"
      . "- αθλητικούς χώρους, αποδυτήρια και κοινόχρηστους χώρους\n"
      . "- οχήματα του φορέα σας, προσόψεις, αυλές και πλακόστρωτα\n"
      . "- αφαίρεση γκράφιτι από τοίχους και προσόψεις\n\n"
      . "Η απολύμανση γίνεται με ατμό και η βαθιά καθαριότητα με ψεκασμό-αναρρόφηση. Τα προϊόντα μας είναι βιοδιασπώμενα και χωρίς διαλύτες. Δεν αφήνουν δευτερογενή κατάλοιπα και είναι φιλικά σε παιδιά και κατοικίδια. Πριν από κάθε εργασία βλέπουμε τον χώρο και σας εξηγούμε τι μπορεί να γίνει.\n\n"
      . "Είμαστε στη διάθεσή σας για αυτοψία και δωρεάν προσφορά. Περισσότερα θα βρείτε στο atmosecoclean.gr.\n\n"
      . "Θα χαρώ να τα πούμε σύντομα.",
  ],
  'idiotes' => [
    'label' => 'Ιδιώτες',
    'subject' => 'Atmos Eco Clean – Καθαρισμός με ατμό στο σπίτι σας',
    'body' => "Σε συνέχεια της επικοινωνίας μας, σας στέλνω, όπως είπαμε, λίγα λόγια για το τι κάνουμε.\n\n"
      . "Η Atmos Eco Clean είναι κινητή μονάδα βιολογικού καθαρισμού με έδρα την Κόρινθο. Ερχόμαστε στο σπίτι σας με όλο τον εξοπλισμό, χωρίς να χρειάζεται να μεταφέρετε τίποτα. Αναλαμβάνουμε:\n"
      . "- Σαλόνια, καναπέδες, στρώματα και καρέκλες: από ύφασμα ή δέρμα, με βαθύ καθαρισμό με ψεκασμό-αναρρόφηση και απολύμανση με ατμό.\n"
      . "- Αυτοκίνητα: εσωτερικό καθαρισμό, ταπετσαρίες, καθίσματα και μοκέτες.\n"
      . "- Σκάφη και τροχόσπιτα: καμπίνες, ταπετσαρίες και καταστρώματα.\n"
      . "- Εξωτερικούς χώρους: αυλές, πλακόστρωτα, προσόψεις, τέντες και φωτοβολταϊκά στη στέγη.\n"
      . "- Αφαίρεση γκράφιτι: από τοίχους, μάντρες και γκαραζόπορτες.\n\n"
      . "Τα προϊόντα μας είναι βιοδιασπώμενα και χωρίς διαλύτες. Δεν αφήνουν δευτερογενή κατάλοιπα και είναι φιλικά σε παιδιά και κατοικίδια. Χρησιμοποιούμε λιγότερο νερό, οπότε τα υφάσματα στεγνώνουν γρήγορα.\n\n"
      . "Αν μου στείλετε μια φωτογραφία από ό,τι θέλετε να καθαριστεί, θα σας δώσω δωρεάν προσφορά και θα σας πω ειλικρινά τι αποτέλεσμα να περιμένετε. Δείγματα της δουλειάς μας θα βρείτε στο atmosecoclean.gr.\n\n"
      . "Θα χαρώ να τα πούμε.",
  ],
];

/* ---------- Μετατροπή κειμένου σε HTML email ---------- */
function body_html($text, $sign) {
    $blocks = preg_split("/\n\s*\n/", trim(str_replace("\r", '', $text)));
    $out = '';
    foreach ($blocks as $b) {
        $lines = explode("\n", $b);
        $intro = []; $items = [];
        foreach ($lines as $l) {
            if (preg_match('/^\s*[-•]\s+(.*)$/u', $l, $m)) $items[] = $m[1]; else $intro[] = $l;
        }
        if ($intro) $out .= '<p style="margin:0 0 14px">' . nl2br(h(implode("\n", $intro))) . '</p>';
        if ($items) {
            $out .= '<ul style="margin:0 0 16px;padding-left:20px">';
            foreach ($items as $it) {
                $it = h($it);
                // «Τίτλος:» στην αρχή κάθε κουκκίδας σε έντονα
                $it = preg_replace('/^([^:]{2,60}:)/u', '<strong style="color:#0B2540">$1</strong>', $it);
                $out .= '<li style="margin:0 0 6px">' . $it . '</li>';
            }
            $out .= '</ul>';
        }
    }
    $s = explode("\n", $sign);
    $sig = '<p style="margin:22px 0 0;color:#0B2540">' . h($s[0]) . '<br><strong>' . h($s[1]) . '</strong><br><span style="color:#4A5B70">' . h($s[2]) . '<br>'
         . 'Τηλ. <a href="tel:+306946330384" style="color:#0873B0">694 633 0384</a> · <a href="mailto:atmosecoclean@gmail.com" style="color:#0873B0">atmosecoclean@gmail.com</a> · <a href="https://atmosecoclean.gr" style="color:#0873B0">atmosecoclean.gr</a></span></p>';
    return '<!doctype html><html lang="el"><body style="margin:0;background:#F3F9FD;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">'
      . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">'
      . '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden">'
      . '<tr><td style="padding:22px 28px;border-bottom:4px solid #2BD62B">'
      . '<img src="https://atmosecoclean.gr/assets/img/logo.png" alt="Atmos Eco Clean" width="150" style="display:block;border:0;max-width:150px;height:auto">'
      . '<div style="margin-top:10px;font-size:18px;font-weight:bold;color:#0B2540">ΒΟΡΤΕΛΙΝΟΣ ΕΕ – Atmos Eco Clean</div>'
      . '<div style="font-size:13px;color:#15803D">Κινητή μονάδα βιολογικού καθαρισμού</div></td></tr>'
      . '<tr><td style="padding:24px 28px;font-size:15px;line-height:1.6;color:#2A3B50">' . $out . $sig . '</td></tr>'
      . '</table></td></tr></table></body></html>';
}
function body_text($text, $sign) {
    return "ΒΟΡΤΕΛΙΝΟΣ ΕΕ – Atmos Eco Clean\nΚινητή μονάδα βιολογικού καθαρισμού\n\n" . trim(str_replace("\r", '', $text)) . "\n\n" . $sign . "\n";
}

/* ---------- Αποστολή από τον server ---------- */
function server_send($to, $subject, $text, $html, &$err) {
    $gmail = 'atmosecoclean@gmail.com';
    $from = 'info@atmosecoclean.gr';
    $enc = function ($s) { return '=?UTF-8?B?' . base64_encode($s) . '?='; };
    $b = 'b' . bin2hex(random_bytes(8));
    $headers = 'From: ' . $enc('Atmos Eco Clean') . " <$from>\r\n"
        . "Reply-To: <$gmail>\r\n"
        . "Bcc: <$gmail>\r\n"
        . 'Message-ID: <' . bin2hex(random_bytes(12)) . "@atmosecoclean.gr>\r\n"
        . 'Date: ' . date('r') . "\r\n"
        . "MIME-Version: 1.0\r\n"
        . "Content-Type: multipart/alternative; boundary=\"$b\"";
    $body = "--$b\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($text)) . "\r\n"
          . "--$b\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html)) . "\r\n"
          . "--$b--\r\n";
    $ok = @mail($to, $enc($subject), $body, $headers, '-f' . $from);
    if (!$ok) $err = 'Ο server δεν δέχτηκε την αποστολή (PHP mail).';
    return $ok;
}

/* ---------- Ελάχιστος SMTP client (Gmail, SSL 465) – μόνο αν οριστεί App Password ---------- */
function smtp_send($user, $pass, $to, $subject, $text, $html, &$err) {
    $fp = @stream_socket_client('ssl://smtp.gmail.com:465', $errno, $errstr, 20, STREAM_CLIENT_CONNECT,
        stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true]]));
    if (!$fp) { $err = "Σύνδεση με Gmail απέτυχε: $errstr"; return false; }
    stream_set_timeout($fp, 20);
    $read = function () use ($fp) { $d = ''; while (($l = fgets($fp, 1024)) !== false) { $d .= $l; if (isset($l[3]) && $l[3] === ' ') break; } return $d; };
    $cmd = function ($c, $expect) use ($fp, $read, &$err) {
        if ($c !== null) fwrite($fp, $c . "\r\n");
        $r = $read();
        if ((int)substr($r, 0, 3) !== $expect) { $err = trim($r); return false; }
        return true;
    };
    $host = $_SERVER['HTTP_HOST'] ?? 'atmosecoclean.gr';
    if (!$cmd(null, 220) || !$cmd("EHLO $host", 250) || !$cmd('AUTH LOGIN', 334) || !$cmd(base64_encode($user), 334)) { fclose($fp); return false; }
    if (!$cmd(base64_encode(str_replace(' ', '', $pass)), 235)) { $err = 'Ο Gmail απέρριψε τα στοιχεία σύνδεσης (έλεγξε τον κωδικό εφαρμογής). ' . $err; fclose($fp); return false; }
    if (!$cmd("MAIL FROM:<$user>", 250) || !$cmd("RCPT TO:<$to>", 250) || !$cmd('DATA', 354)) { fclose($fp); return false; }

    $b = 'b' . bin2hex(random_bytes(8));
    $enc = function ($s) { return '=?UTF-8?B?' . base64_encode($s) . '?='; };
    $msg = 'Date: ' . date('r') . "\r\n"
        . 'From: ' . $enc('Atmos Eco Clean') . " <$user>\r\n"
        . "To: <$to>\r\n"
        . 'Subject: ' . $enc($subject) . "\r\n"
        . 'Message-ID: <' . bin2hex(random_bytes(12)) . "@atmosecoclean.gr>\r\n"
        . "MIME-Version: 1.0\r\n"
        . "Content-Type: multipart/alternative; boundary=\"$b\"\r\n\r\n"
        . "--$b\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($text)) . "\r\n"
        . "--$b\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html)) . "\r\n"
        . "--$b--\r\n";
    $msg = preg_replace('/^\./m', '..', $msg);
    fwrite($fp, $msg . "\r\n.\r\n");
    $ok = $cmd(null, 250);
    $cmd('QUIT', 221);
    fclose($fp);
    return $ok;
}

/* ---------- Ροή σελίδας ---------- */
$cfg = cfg_load($CFG);
$view = 'form'; $msg = ''; $msgOk = false;
$action = $_POST['action'] ?? '';

if (empty($cfg['page_hash'])) {
    $view = 'setup';
    if ($action === 'setup' && csrf_ok()) {
        $p1 = $_POST['p1'] ?? ''; $p2 = $_POST['p2'] ?? '';
        if (mb_strlen($p1) < 8) $msg = 'Ο κωδικός σελίδας θέλει τουλάχιστον 8 χαρακτήρες.';
        elseif ($p1 !== $p2) $msg = 'Οι δύο κωδικοί σελίδας δεν ταιριάζουν.';
        else {
            $cfg = ['page_hash' => password_hash($p1, PASSWORD_DEFAULT)];
            if (cfg_save($CFG, $cfg)) { session_regenerate_id(true); $_SESSION['ok'] = 1; $view = 'form'; $msg = 'Οι ρυθμίσεις αποθηκεύτηκαν.'; $msgOk = true; }
            else $msg = 'Δεν ήταν δυνατή η αποθήκευση των ρυθμίσεων στον server.';
        }
    }
} elseif (empty($_SESSION['ok'])) {
    $view = 'login';
    if ($action === 'login' && csrf_ok()) {
        if (password_verify($_POST['p'] ?? '', $cfg['page_hash'])) { session_regenerate_id(true); $_SESSION['ok'] = 1; $view = 'form'; }
        else { sleep(2); $msg = 'Λάθος κωδικός.'; }
    }
} elseif ($action === 'logout' && csrf_ok()) {
    $_SESSION = []; session_destroy(); header('Location: ./'); exit;
}

$sel = $_POST['cat'] ?? 'epixeiriseis'; if (!isset($TPL[$sel])) $sel = 'epixeiriseis';
$to = trim($_POST['to'] ?? '');
$subject = $_POST['subject'] ?? $TPL[$sel]['subject'];
$body = $_POST['body'] ?? $TPL[$sel]['body'];

if ($view === 'form' && $action === 'send' && csrf_ok()) {
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) $msg = 'Το email παραλήπτη δεν είναι σωστό.';
    elseif (trim($subject) === '' || trim($body) === '') $msg = 'Λείπει θέμα ή κείμενο.';
    else {
        $err = '';
        $ok = !empty($cfg['gmail_app_password'])
            ? smtp_send($cfg['gmail_user'] ?? $FROM, $cfg['gmail_app_password'], $to, trim($subject), body_text($body, $SIGN), body_html($body, $SIGN), $err)
            : server_send($to, trim($subject), body_text($body, $SIGN), body_html($body, $SIGN), $err);
        $f = @fopen($LOG, 'a');
        if ($f) { fputcsv($f, [date('Y-m-d H:i:s'), $to, $TPL[$sel]['label'], trim($subject), $ok ? 'OK' : 'ΣΦΑΛΜΑ: ' . $err]); fclose($f); }
        if ($ok) { $msg = "Στάλθηκε στο $to."; $msgOk = true; $to = ''; }
        else $msg = 'Δεν στάλθηκε. ' . $err;
    }
}
if ($view === 'form' && $action === 'switch' && csrf_ok()) { $subject = $TPL[$sel]['subject']; $body = $TPL[$sel]['body']; }

$recent = [];
if ($view === 'form' && is_file($LOG)) {
    $rows = array_slice(file($LOG, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES), -10);
    foreach (array_reverse($rows) as $r) $recent[] = str_getcsv($r);
}
?><!doctype html>
<html lang="el">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>Αποστολή email · Atmos Eco Clean</title>
<link rel="icon" type="image/png" href="../assets/img/favicon.png">
<style>
*{box-sizing:border-box}
body{margin:0;background:#F3F9FD;color:#0B2540;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.wrap{max-width:820px;margin:0 auto;padding:28px 18px 60px}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:22px}
.top img{height:44px}
h1{font-size:24px;margin:0 0 4px}
.sub{color:#4A5B70;margin:0 0 22px}
.card{background:#fff;border-radius:18px;padding:24px;box-shadow:0 10px 30px rgba(11,37,64,.08);margin-bottom:20px}
label{display:block;font-weight:700;margin:0 0 6px}
.hint{font-weight:400;color:#4A5B70;font-size:14px}
input[type=email],input[type=password],input[type=text],select,textarea{width:100%;font:inherit;padding:12px 14px;border:1.5px solid #BFDDF0;border-radius:12px;background:#fff;color:#0B2540}
textarea{min-height:380px;resize:vertical;line-height:1.5}
input:focus,select:focus,textarea:focus{outline:3px solid rgba(8,115,176,.25);border-color:#0873B0}
.row{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px}
.field{margin-bottom:16px}
.btns{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
button{font:700 16px system-ui,sans-serif;border-radius:999px;padding:13px 26px;cursor:pointer;border:0;min-height:46px}
.primary{background:#0873B0;color:#fff}.primary:hover{background:#065A8A}
.ghost{background:#fff;color:#0873B0;border:1.5px solid #BFDDF0}
.link{background:none;color:#4A5B70;padding:8px;min-height:auto;font-weight:600;text-decoration:underline}
.msg{padding:12px 16px;border-radius:12px;margin-bottom:18px;font-weight:600}
.msg.ok{background:#ECF8EF;color:#15803D}.msg.err{background:#FDECEC;color:#B42318}
.from{display:inline-flex;gap:8px;align-items:center;background:#ECF8EF;color:#15803D;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:600;margin-bottom:16px}
table{width:100%;border-collapse:collapse;font-size:14px}
td,th{text-align:left;padding:8px 6px;border-bottom:1px solid #E3EEF6;vertical-align:top}
th{color:#4A5B70;font-weight:600}
ol{padding-left:20px;margin:8px 0 16px}ol li{margin-bottom:6px}
@media (max-width:640px){.row{grid-template-columns:1fr}}
</style>
</head>
<body>
<div class="wrap">
<div class="top">
  <img src="../assets/img/logo.png" alt="Atmos Eco Clean">
  <?php if ($view === 'form'): ?>
  <form method="post"><input type="hidden" name="csrf" value="<?= h(csrf()) ?>"><button class="link" name="action" value="logout">Αποσύνδεση</button></form>
  <?php endif; ?>
</div>

<?php if ($msg): ?><div class="msg <?= $msgOk ? 'ok' : 'err' ?>" role="status"><?= h($msg) ?></div><?php endif; ?>

<?php if ($view === 'setup'): ?>
  <h1>Πρώτη ρύθμιση</h1>
  <p class="sub">Γίνεται μία φορά. Μετά η σελίδα ζητά μόνο τον κωδικό σελίδας.</p>
  <div class="card">
    <p style="margin-top:0">Ορίστε τον κωδικό με τον οποίο θα μπαίνετε σε αυτή τη σελίδα.</p>
    <form method="post" autocomplete="off">
      <input type="hidden" name="csrf" value="<?= h(csrf()) ?>">
      <div class="row">
        <div><label for="p1">Νέος κωδικός σελίδας <span class="hint">(τουλ. 8 χαρακτήρες)</span></label><input id="p1" name="p1" type="password" required minlength="8" autocomplete="new-password"></div>
        <div><label for="p2">Ξανά ο κωδικός σελίδας</label><input id="p2" name="p2" type="password" required minlength="8" autocomplete="new-password"></div>
      </div>
      <button class="primary" name="action" value="setup">Αποθήκευση</button>
    </form>
  </div>

<?php elseif ($view === 'login'): ?>
  <h1>Αποστολή email παρουσίασης</h1>
  <p class="sub">Πρόσβαση μόνο για την Atmos Eco Clean.</p>
  <div class="card">
    <form method="post">
      <input type="hidden" name="csrf" value="<?= h(csrf()) ?>">
      <div class="field"><label for="p">Κωδικός σελίδας</label><input id="p" name="p" type="password" required autofocus autocomplete="current-password"></div>
      <button class="primary" name="action" value="login">Είσοδος</button>
    </form>
  </div>

<?php else: ?>
  <h1>Αποστολή email παρουσίασης</h1>
  <p class="sub">Διαλέξτε κατηγορία, γράψτε το email του παραλήπτη και πατήστε Αποστολή. Το κείμενο αλλάζει ελεύθερα πριν φύγει.</p>
  <div class="card">
    <div class="from">Αποστολέας: Atmos Eco Clean (info@atmosecoclean.gr) — οι απαντήσεις έρχονται στο atmosecoclean@gmail.com, όπου πάει και αντίγραφο</div>
    <form method="post" id="f">
      <input type="hidden" name="csrf" value="<?= h(csrf()) ?>">
      <div class="row">
        <div><label for="to">Email παραλήπτη</label><input id="to" name="to" type="email" value="<?= h($to) ?>" placeholder="π.χ. dimarxos@korinthos.gr" required autocomplete="off"></div>
        <div><label for="cat">Κατηγορία</label>
          <select id="cat" name="cat">
            <?php foreach ($TPL as $k => $t): ?><option value="<?= h($k) ?>"<?= $k === $sel ? ' selected' : '' ?>><?= h($t['label']) ?></option><?php endforeach; ?>
          </select>
          <button class="link" name="action" value="switch" formnovalidate style="padding-left:0">Φόρτωση κειμένου κατηγορίας</button>
        </div>
      </div>
      <div class="field"><label for="subject">Θέμα</label><input id="subject" name="subject" type="text" value="<?= h($subject) ?>" required></div>
      <div class="field"><label for="body">Κείμενο <span class="hint">(ο τίτλος «ΒΟΡΤΕΛΙΝΟΣ ΕΕ – Atmos Eco Clean», το logo και η υπογραφή μπαίνουν αυτόματα· γραμμές που ξεκινούν με «- » γίνονται κουκκίδες)</span></label>
        <textarea id="body" name="body" required><?= h($body) ?></textarea></div>
      <div class="btns"><button class="primary" name="action" value="send">Αποστολή</button></div>
    </form>
  </div>
  <script nonce="<?= $NONCE ?>">
  // Αλλαγή κατηγορίας: φορτώνει αμέσως το κείμενό της (αν δεν έχει αλλαχτεί το τρέχον)
  (function(){var tpl=<?= json_encode(array_map(fn($t)=>['s'=>$t['subject'],'b'=>$t['body']], $TPL), JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?>;
   var c=document.getElementById('cat'),s=document.getElementById('subject'),b=document.getElementById('body'),last=c.value;
   c.addEventListener('change',function(){var o=tpl[last],n=tpl[c.value];
     var edited=o&&(s.value!==o.s||b.value.replace(/\r/g,'')!==o.b);
     if(!edited||confirm('Να αντικατασταθεί το κείμενο με αυτό της νέας κατηγορίας;')){s.value=n.s;b.value=n.b;}
     last=c.value;});
   // Επιβεβαίωση μέσα στη σελίδα (χωρίς παράθυρο του browser): 1ο πάτημα ρωτά, 2ο στέλνει
   var sb=document.querySelector('button[value=send]'),armed=false,t;
   document.getElementById('f').addEventListener('submit',function(e){
     if(!e.submitter||e.submitter.value!=='send')return;
     var to=document.getElementById('to');
     if(!to.checkValidity())return;
     if(!armed){e.preventDefault();armed=true;sb.textContent='Πατήστε ξανά για αποστολή στο '+to.value;sb.style.background='#15803D';
       clearTimeout(t);t=setTimeout(function(){armed=false;sb.textContent='Αποστολή';sb.style.background='';},8000);return;}
     sb.textContent='Αποστολή…';sb.disabled=false;
   });
   document.getElementById('to').addEventListener('input',function(){armed=false;sb.textContent='Αποστολή';sb.style.background='';});
  })();
  </script>
  <?php if ($recent): ?>
  <div class="card">
    <h2 style="font-size:18px;margin:0 0 10px">Τελευταίες αποστολές</h2>
    <table><tr><th>Ημερομηνία</th><th>Παραλήπτης</th><th>Κατηγορία</th><th>Αποτέλεσμα</th></tr>
    <?php foreach ($recent as $r): ?><tr><td><?= h($r[0] ?? '') ?></td><td><?= h($r[1] ?? '') ?></td><td><?= h($r[2] ?? '') ?></td><td><?= h(mb_strimwidth($r[4] ?? '', 0, 60, '…')) ?></td></tr><?php endforeach; ?>
    </table>
  </div>
  <?php endif; ?>
<?php endif; ?>
</div>
</body>
</html>
