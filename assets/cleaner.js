/* Atmos Eco Clean – ο μικρός καθαριστής
   Περπατά στη σελίδα, σταματά σε τυχαία κείμενα/φωτογραφίες και τα «καθαρίζει» με ατμό.
   Δεν πιάνει κλικ (pointer-events:none) και απομακρύνεται όταν πλησιάζει ο κέρσορας. */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var css = '' +
    '#aecc{position:absolute;left:0;top:0;width:0;height:0;z-index:60;pointer-events:none}' +
    '#aecc *{pointer-events:none}' +
    '.aecc-man{position:absolute;left:0;top:0;width:64px;height:84px;transition:opacity .35s ease;will-change:transform;filter:drop-shadow(0 6px 8px rgba(11,37,64,.18))}' +
    '.aecc-man svg{display:block;width:100%;height:100%;transition:transform .2s ease}' +
    '.aecc-man.left svg{transform:scaleX(-1)}' +
    '.aecc-man .leg1,.aecc-man .leg2{transform-box:fill-box;transform-origin:50% 0}' +
    '.aecc-man.walk .leg1{animation:aecc-leg .42s ease-in-out infinite alternate}' +
    '.aecc-man.walk .leg2{animation:aecc-leg .42s ease-in-out infinite alternate-reverse}' +
    '.aecc-man.walk .bodyg{animation:aecc-bob .21s ease-in-out infinite alternate}' +
    '.aecc-man .arm{transform-box:view-box;transform-origin:34px 40px}' +
    '.aecc-man.scrub .arm{animation:aecc-scrub .32s ease-in-out infinite alternate}' +
    '@keyframes aecc-leg{from{transform:rotate(-22deg)}to{transform:rotate(22deg)}}' +
    '@keyframes aecc-bob{from{transform:translateY(0)}to{transform:translateY(-2px)}}' +
    '@keyframes aecc-scrub{from{transform:rotate(-9deg)}to{transform:rotate(7deg)}}' +
    '.aecc-dirt{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(112,86,54,.55) 0%,rgba(112,86,54,.35) 45%,rgba(112,86,54,0) 72%);opacity:0;transition:opacity .45s ease;mix-blend-mode:multiply}' +
    '.aecc-puff{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(234,245,252,.7) 50%,rgba(255,255,255,0) 72%);animation:aecc-puff 1.1s ease-out forwards}' +
    '@keyframes aecc-puff{from{opacity:.95;transform:translate(0,0) scale(.5)}to{opacity:0;transform:translate(var(--dx),-46px) scale(1.9)}}' +
    '.aecc-spark{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;animation:aecc-spark .9s ease-out forwards}' +
    '@keyframes aecc-spark{0%{opacity:0;transform:scale(.2) rotate(0)}40%{opacity:1;transform:scale(1.15) rotate(20deg)}100%{opacity:0;transform:scale(.6) rotate(45deg)}}' +
    '.aecc-shine{position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.75),rgba(255,255,255,0) 65%);animation:aecc-shine 1s ease-out forwards}' +
    '@keyframes aecc-shine{from{opacity:.9;transform:scale(.4)}to{opacity:0;transform:scale(1.3)}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // χέρι/ακροφύσιο του ανθρωπάκου μέσα στο SVG (64x84): (60,26)
  var HAND_X = 60, HAND_Y = 26, W = 64, H = 84;
  var svg = '<svg viewBox="0 0 64 84" aria-hidden="true">' +
    '<ellipse cx="30" cy="81" rx="15" ry="3" fill="#0B2540" opacity=".15"/>' +
    '<g class="bodyg">' +
      '<g class="leg2"><rect x="27" y="56" width="7" height="20" rx="3.5" fill="#16324D"/><rect x="26" y="72" width="11" height="6" rx="3" fill="#0B2540"/></g>' +
      '<g class="leg1"><rect x="21" y="56" width="7" height="20" rx="3.5" fill="#1D3E5E"/><rect x="20" y="72" width="11" height="6" rx="3" fill="#0B2540"/></g>' +
      // δεξαμενή ατμού στην πλάτη
      '<rect x="9" y="33" width="10" height="20" rx="4" fill="#2BD62B"/><rect x="11" y="31" width="6" height="4" rx="1.5" fill="#15803D"/>' +
      '<path d="M14 52 Q8 60 16 64" fill="none" stroke="#15803D" stroke-width="2.2" stroke-linecap="round"/>' +
      // σώμα
      '<path d="M18 36 q12 -7 24 0 l2 23 h-28 z" fill="#0873B0"/>' +
      '<rect x="17" y="48" width="27" height="3.5" fill="#2BD62B"/>' +
      // κεφάλι
      '<rect x="27" y="27" width="6" height="7" fill="#E7B48F"/>' +
      '<circle cx="30" cy="21" r="10" fill="#F0C29E"/>' +
      '<circle cx="34" cy="20" r="1.4" fill="#0B2540"/>' +
      '<path d="M33.5 25 q2 1.6 4 0" fill="none" stroke="#B5704F" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M19.5 19 q10 -15 21 -1 v-2 q-10 -9 -21 0z" fill="#15803D"/>' +
      '<path d="M38 17 h7 q2 0 .5 2 l-8 1.5z" fill="#116a32"/>' +
      // χέρι με λόγχη ατμού
      '<g class="arm">' +
        '<path d="M34 40 L44 38 L52 31" fill="none" stroke="#0873B0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="52" cy="31" r="3.2" fill="#F0C29E"/>' +
        '<path d="M50 33 L60 26" stroke="#5A6B7C" stroke-width="3.2" stroke-linecap="round"/>' +
        '<circle cx="60.5" cy="25.6" r="2.2" fill="#2E3E4E"/>' +
      '</g>' +
    '</g></svg>';

  var layer = document.createElement('div'); layer.id = 'aecc'; layer.setAttribute('aria-hidden', 'true');
  var man = document.createElement('div'); man.className = 'aecc-man'; man.innerHTML = svg;
  layer.appendChild(man);

  var small = Math.min(window.innerWidth, window.innerHeight) < 600;
  var S = small ? 0.8 : 1;                // κλίμακα
  man.style.width = W * S + 'px'; man.style.height = H * S + 'px';

  var x = 0, y = 0, face = 1;             // θέση της πάνω-αριστερής γωνίας (συντεταγμένες σελίδας)
  var mx = -9999, my = -9999;             // κέρσορας (συντεταγμένες σελίδας)
  var state = 'idle', target = null, until = 0, dirt = [], fast = false, last = 0;

  function docW() { return document.documentElement.clientWidth; }
  function vis() { return { t: window.scrollY, b: window.scrollY + window.innerHeight, l: 0, r: docW() }; }
  function handPos() { return { x: x + (face > 0 ? HAND_X : W - HAND_X) * S, y: y + HAND_Y * S }; }
  function center() { return { x: x + W * S / 2, y: y + H * S / 2 }; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  document.addEventListener('mousemove', function (e) { mx = e.pageX; my = e.pageY; }, { passive: true });
  document.addEventListener('mouseleave', function () { mx = my = -9999; });

  function candidates() {
    var els = document.querySelectorAll('h1,h2,h3,p,li,img,figure');
    var vh = window.innerHeight, out = [];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('header,nav,.hs-bar,#aecc,dialog,footer') ) continue;
      var sl = el.closest('.hs-slide'); if (sl && !sl.classList.contains('is-active')) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 60 || r.height < 14) continue;
      if (r.top < 90 || r.bottom > vh - 30 || r.left < 0 || r.right > window.innerWidth) continue;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      out.push(el);
    }
    return out;
  }
  function pointOf(t) {
    var r = t.el.getBoundingClientRect();
    return { x: r.left + window.scrollX + t.fx * r.width, y: r.top + window.scrollY + t.fy * r.height };
  }
  function farFromCursor(p, d) { var dx = p.x - mx, dy = p.y - my; return dx * dx + dy * dy > d * d; }

  function pickTarget() {
    var c = candidates();
    for (var k = 0; k < 14 && c.length; k++) {
      var el = c[Math.floor(Math.random() * c.length)];
      var t = { el: el, fx: rand(.12, .88), fy: rand(.3, .75) };
      var p = pointOf(t);
      if (farFromCursor(p, 230)) return t;
    }
    return null;
  }

  function bringIntoView() {
    var v = vis();
    if (y + H * S < v.t - 40 || y > v.b + 40) {
      var fromLeft = Math.random() < .5;
      x = fromLeft ? -W * S : docW() - W * S - 2;
      y = v.t + rand(.35, .8) * window.innerHeight;
    }
  }

  function clearDirt(quick) {
    dirt.forEach(function (d) { d.style.transition = 'opacity ' + (quick ? '.3s' : '1.6s') + ' ease'; d.style.opacity = '0'; setTimeout(function () { d.remove(); }, quick ? 400 : 1700); });
    dirt = [];
  }
  function spawnDirt(p) {
    for (var i = 0; i < 4; i++) {
      var d = document.createElement('div'); d.className = 'aecc-dirt';
      var s = rand(14, 30) * S;
      d.style.width = d.style.height = s + 'px';
      d.style.left = (p.x + rand(-22, 22) * S - s / 2) + 'px';
      d.style.top = (p.y + rand(-14, 14) * S - s / 2) + 'px';
      layer.insertBefore(d, man); dirt.push(d);
      (function (dd) { requestAnimationFrame(function () { dd.style.opacity = '1'; }); })(d);
    }
  }
  function puff(p) {
    var d = document.createElement('div'); d.className = 'aecc-puff';
    d.style.left = (p.x + rand(-4, 4)) + 'px'; d.style.top = (p.y + rand(-4, 4)) + 'px';
    d.style.setProperty('--dx', (face * rand(4, 26)) + 'px');
    layer.appendChild(d); setTimeout(function () { d.remove(); }, 1200);
  }
  function sparkle(p) {
    var colors = ['#2BD62B', '#0A8BD3', '#ffffff'];
    for (var i = 0; i < 4; i++) {
      (function (i) {
        setTimeout(function () {
          var s = document.createElement('div'); s.className = 'aecc-spark';
          s.style.left = (p.x + rand(-30, 30)) + 'px'; s.style.top = (p.y + rand(-22, 18)) + 'px';
          var c = colors[i % 3];
          s.innerHTML = '<svg viewBox="0 0 20 20" width="100%" height="100%"><path d="M10 0l2.6 7.4L20 10l-7.4 2.6L10 20l-2.6-7.4L0 10l7.4-2.6z" fill="' + c + '" stroke="' + (c === '#ffffff' ? '#BFDDF0' : 'none') + '" stroke-width="1"/></svg>';
          layer.appendChild(s); setTimeout(function () { s.remove(); }, 1000);
        }, i * 140);
      })(i);
    }
    var sh = document.createElement('div'); sh.className = 'aecc-shine';
    sh.style.left = p.x + 'px'; sh.style.top = p.y + 'px';
    layer.appendChild(sh); setTimeout(function () { sh.remove(); }, 1100);
  }

  function setState(s) {
    state = s;
    man.classList.toggle('walk', s === 'walk');
    man.classList.toggle('scrub', s === 'clean');
  }

  var lastPuff = 0;
  function tick(now) {
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (document.hidden) { requestAnimationFrame(tick); return; }

    var c = center();
    var near = !farFromCursor(c, 140);
    man.style.opacity = farFromCursor(c, 220) ? '1' : '.55';

    // ο κέρσορας πλησιάζει: σταματά ό,τι κάνει και φεύγει αλλού
    if (near && (state === 'clean' || state === 'idle' || (state === 'walk' && !fast))) {
      if (state === 'clean') clearDirt(true);
      var t = pickTarget();
      if (t) { target = t; fast = true; setState('walk'); }
      else {
        // απλώς απομακρύνεται από τον κέρσορα
        var ax = c.x - mx, ay = c.y - my, L = Math.hypot(ax, ay) || 1;
        x += ax / L * 180 * dt * 3; y += ay / L * 180 * dt * 3;
      }
    }

    if (state === 'idle' && now > until) {
      bringIntoView();
      target = pickTarget();
      if (target) { fast = false; setState('walk'); } else until = now + 1200;
    }

    if (state === 'walk' && target) {
      if (!target.el.isConnected) { setState('idle'); until = now + 500; }
      else {
        var p = pointOf(target), hp = handPos();
        var dx = p.x - hp.x, dy = p.y - hp.y, dist = Math.hypot(dx, dy);
        if (Math.abs(dx) > 6) {
          var nf = dx > 0 ? 1 : -1;
          if (nf !== face) { face = nf; man.classList.toggle('left', face < 0); hp = handPos(); dx = p.x - hp.x; dy = p.y - hp.y; dist = Math.hypot(dx, dy); }
        }
        var sp = (fast ? 300 : 115) * (dist > 700 ? 1.8 : 1) * (small ? .85 : 1);
        if (dist <= sp * dt + 1) {
          x += dx; y += dy; fast = false;
          setState('clean'); spawnDirt(p); until = now + rand(2200, 3400);
        } else { x += dx / dist * sp * dt; y += dy / dist * sp * dt; }
      }
    }

    if ((state === 'clean' || state === 'walk') && target) {
      var hs = target.el.closest('.hs-slide');
      if (hs && !hs.classList.contains('is-active')) { if (state === 'clean') clearDirt(true); setState('idle'); until = now + 400; }
    }
    if (state === 'clean') {
      var pp = target && target.el.isConnected ? pointOf(target) : handPos();
      // ακολουθεί τον στόχο αν αλλάξει διάταξη
      var h2 = handPos(); x += pp.x - h2.x; y += pp.y - h2.y;
      if (now - lastPuff > 170) { puff(handPos()); lastPuff = now; }
      if (dirt.length && now > until - 1700) clearDirt(false);
      if (now > until) { sparkle(pp); setState('idle'); until = now + rand(900, 2600); }
    }

    // όρια: μέσα στο πλάτος της σελίδας
    x = Math.max(-W * S, Math.min(docW() - W * S - 2, x));
    man.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
    requestAnimationFrame(tick);
  }

  function start() {
    document.body.appendChild(layer);
    x = -W * S; y = window.scrollY + window.innerHeight * .6;
    man.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    until = performance.now() + 1800;
    requestAnimationFrame(tick);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
