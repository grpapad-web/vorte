/* Atmos Eco Clean – φόρμα προσφοράς με φωτογραφίες + reCAPTCHA.
   Στέλνει στο send-quote.php, που προωθεί στο atmosecoclean@gmail.com. */
(function () {
  var form = document.getElementById('quote-form');
  if (!form) return;
  var ENDPOINT = 'send-quote.php';
  var MAX_FILES = 6, MAX_SIDE = 1920;

  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  var labelCss = 'display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:15px';
  var submitBtn = form.querySelector('button[type="submit"]');

  // Πεδίο email (για να μπορείτε να απαντήσετε με email)
  if (!form.querySelector('[name="email"]')) {
    var phoneRow = form.querySelector('[name="phone"]');
    var row = phoneRow && phoneRow.closest('div');
    var emailLbl = el('<label style="' + labelCss + '">Email (προαιρετικά)<input class="f" type="email" name="email" autocomplete="email"></label>');
    if (row) row.parentNode.insertBefore(emailLbl, row.nextSibling); else form.insertBefore(emailLbl, submitBtn);
  }

  // Φωτογραφίες
  var photoBox = form.querySelector('[data-quote-photos]');
  if (!photoBox) {
    photoBox = el(
      '<div data-quote-photos style="display:flex;flex-direction:column;gap:8px">' +
        '<span style="font-weight:600;font-size:15px">Φωτογραφίες (προαιρετικά, έως ' + MAX_FILES + ')</span>' +
        '<label style="display:flex;align-items:center;justify-content:center;gap:10px;border:2px dashed #BFD9EC;background:#F3F9FD;border-radius:16px;padding:18px;cursor:pointer;color:#0873B0;font-weight:700;text-align:center">' +
          '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/></svg>' +
          '<span>Προσθήκη φωτογραφίας</span>' +
          '<input type="file" accept="image/*" multiple style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none">' +
        '</label>' +
        '<div data-previews style="display:flex;flex-wrap:wrap;gap:8px"></div>' +
      '</div>');
    var msgField = form.querySelector('[name="message"]');
    var anchor = msgField ? msgField.closest('label') : null;
    if (anchor) anchor.parentNode.insertBefore(photoBox, anchor.nextSibling); else form.insertBefore(photoBox, submitBtn);
  }
  var fileInput = photoBox.querySelector('input[type="file"]');
  var previews = photoBox.querySelector('[data-previews]');
  var chosen = [];

  function renderPreviews() {
    previews.innerHTML = '';
    chosen.forEach(function (f, i) {
      var wrap = el('<div style="position:relative;width:84px;height:84px;border-radius:12px;overflow:hidden;background:#E3EEF6"></div>');
      var img = document.createElement('img');
      img.alt = ''; img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
      img.src = URL.createObjectURL(f);
      var x = el('<button type="button" aria-label="Αφαίρεση" style="position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(11,37,64,.75);color:#fff;font-size:16px;line-height:24px;padding:0;cursor:pointer">×</button>');
      x.addEventListener('click', function () { chosen.splice(i, 1); renderPreviews(); });
      wrap.appendChild(img); wrap.appendChild(x); previews.appendChild(wrap);
    });
  }
  fileInput.addEventListener('change', function () {
    Array.prototype.forEach.call(fileInput.files, function (f) {
      if (chosen.length < MAX_FILES && /^image\//.test(f.type || 'image/')) chosen.push(f);
    });
    fileInput.value = '';
    renderPreviews();
  });

  // Honeypot κατά των spam bots
  if (!form.querySelector('[name="website"]')) {
    form.appendChild(el('<input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'));
  }

  // reCAPTCHA v2
  var capBox = form.querySelector('[data-recaptcha]');
  if (!capBox) { capBox = el('<div data-recaptcha style="min-height:0"></div>'); form.insertBefore(capBox, submitBtn); }
  var widgetId = null;
  fetch(ENDPOINT, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (c) {
    if (!c || !c.recaptcha_site) return;
    window.__aecCaptcha = function () {
      widgetId = grecaptcha.render(capBox, { sitekey: c.recaptcha_site, hl: 'el' });
    };
    var s = document.createElement('script');
    s.src = 'https://www.google.com/recaptcha/api.js?onload=__aecCaptcha&render=explicit&hl=el';
    s.async = true; s.defer = true; document.head.appendChild(s);
  }).catch(function () {});

  // Μήνυμα κατάστασης
  var status = form.querySelector('[data-quote-status]');
  if (!status) {
    status = el('<p data-quote-status role="status" style="margin:0;font-weight:600;font-size:15px;display:none"></p>');
    form.insertBefore(status, submitBtn.nextSibling);
  }
  function say(text, ok) {
    status.textContent = text; status.style.display = 'block';
    status.style.color = ok ? '#15803D' : '#B42318';
  }

  // Σμίκρυνση φωτογραφιών στον browser (πιο γρήγορη αποστολή, μικρότερο email)
  function shrink(file) {
    return new Promise(function (resolve) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return resolve(file);
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, MAX_SIDE / Math.max(w, h));
        if (k === 1 && file.size < 1.5 * 1024 * 1024) { URL.revokeObjectURL(url); return resolve(file); }
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { resolve(b ? new File([b], 'photo.jpg', { type: 'image/jpeg' }) : file); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }

  // Ο δικός μας χειρισμός (σε capture phase, ώστε να μην ανοίγει πια το mailto)
  document.addEventListener('submit', function (e) {
    if (e.target !== form) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!form.reportValidity()) return;
    if (widgetId !== null && !grecaptcha.getResponse(widgetId)) { say('Παρακαλούμε τσεκάρετε το «Δεν είμαι ρομπότ».', false); return; }

    var label = submitBtn.textContent;
    submitBtn.disabled = true; submitBtn.textContent = 'Αποστολή…'; status.style.display = 'none';
    Promise.all(chosen.map(shrink)).then(function (files) {
      var data = new FormData(form);
      data.delete('photos[]');
      files.forEach(function (f, i) { data.append('photos[]', f, 'photo-' + (i + 1) + '.' + ((f.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg'))); });
      return fetch(ENDPOINT, { method: 'POST', body: data });
    }).then(function (r) { return r.json().catch(function () { return { ok: false, message: 'Σφάλμα διακομιστή.' }; }); })
      .then(function (res) {
        if (res.ok) {
          say(res.message || 'Ευχαριστούμε! Λάβαμε το αίτημά σας.', true);
          if (window.aecTrackLead) window.aecTrackLead();
          form.reset(); chosen = []; renderPreviews();
        } else {
          say(res.message || 'Η αποστολή απέτυχε.', false);
        }
        if (widgetId !== null) grecaptcha.reset(widgetId);
      })
      .catch(function () { say('Δεν ήταν δυνατή η αποστολή. Καλέστε μας στο 694 633 0384.', false); })
      .then(function () { submitBtn.disabled = false; submitBtn.textContent = label; });
  }, true);
})();
