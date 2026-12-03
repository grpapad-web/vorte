/* Atmos Eco Clean – συναίνεση cookies (Google Consent Mode v2) + μετρήσεις GA4
   Το Analytics ξεκινά με analytics_storage = denied (χωρίς cookies) μέχρι να πατηθεί «Αποδοχή». */
(function () {
  var KEY = 'aec-consent';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function g() { if (window.gtag) window.gtag.apply(null, arguments); }

  var css = '' +
    '.aec-cc{position:fixed;left:16px;right:16px;bottom:16px;z-index:80;max-width:440px;margin:0;background:#fff;color:#0B2540;border-radius:20px;box-shadow:0 18px 48px rgba(11,37,64,.22);padding:20px 22px;font:15px/1.55 Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:14px}' +
    '.aec-cc p{margin:0;color:#3A4B60}' +
    '.aec-cc strong{color:#0B2540}' +
    '.aec-cc-btns{display:flex;flex-wrap:wrap;gap:10px}' +
    '.aec-cc button{flex:1 1 140px;min-height:46px;border-radius:999px;font:700 15px Inter,system-ui,sans-serif;cursor:pointer;padding:12px 18px}' +
    '.aec-cc .yes{background:#0873B0;color:#fff;border:0}' +
    '.aec-cc .yes:hover{background:#065A8A}' +
    '.aec-cc .no{background:#fff;color:#0873B0;border:1.5px solid #BFDDF0}' +
    '.aec-cc button:focus-visible,.aec-cc-link:focus-visible{outline:3px solid #0873B0;outline-offset:2px}' +
    '.aec-cc-link{background:none;border:0;padding:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;opacity:.85}';

  function banner() {
    if (document.querySelector('.aec-cc')) return;
    if (!document.getElementById('aec-cc-css')) {
      var st = document.createElement('style'); st.id = 'aec-cc-css'; st.textContent = css; document.head.appendChild(st);
    }
    var box = document.createElement('div');
    box.className = 'aec-cc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Cookies');
    box.innerHTML = '<p><strong>Cookies στατιστικών</strong><br>Θέλουμε να μετράμε ανώνυμα πόσοι επισκέπτονται τη σελίδα, ώστε να τη βελτιώνουμε (Google Analytics). Δεν χρησιμοποιούμε cookies διαφήμισης.</p>' +
      '<div class="aec-cc-btns"><button type="button" class="yes">Αποδοχή</button><button type="button" class="no">Απόρριψη</button></div>';
    document.body.appendChild(box);
    function choose(v) {
      set(v);
      g('consent', 'update', { analytics_storage: v === 'granted' ? 'granted' : 'denied' });
      box.remove();
    }
    box.querySelector('.yes').addEventListener('click', function () { choose('granted'); });
    box.querySelector('.no').addEventListener('click', function () { choose('denied'); });
    box.querySelector('.yes').focus({ preventScroll: true });
  }

  function footerLink() {
    var f = document.querySelector('footer'); if (!f || f.querySelector('.aec-cc-link')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'aec-cc-link'; b.textContent = 'Ρυθμίσεις cookies';
    b.addEventListener('click', banner);
    var wrap = document.createElement('p'); wrap.style.cssText = 'margin:12px 0 0;font-size:14px;text-align:center';
    wrap.appendChild(b); f.appendChild(wrap);
    if (!document.getElementById('aec-cc-css')) { var st = document.createElement('style'); st.id = 'aec-cc-css'; st.textContent = css; document.head.appendChild(st); }
  }

  // Συμβάντα για το Analytics: κλήσεις, email, αιτήματα προσφοράς
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) g('event', 'click_call', { link_url: h });
    else if (h.indexOf('mailto:') === 0) g('event', 'click_email', { link_url: h });
    else if (/contact\.html/.test(h)) g('event', 'click_quote_button', { link_text: (a.textContent || '').trim().slice(0, 60) });
  }, true);
  window.aecTrackLead = function () { g('event', 'generate_lead', { form: 'quote' }); };

  function start() { footerLink(); if (!get()) banner(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
