/* Atmos Eco Clean – ο μικρός καθαριστής
   Πατάει πάνω σε κουμπιά, κάρτες, φωτογραφίες και γραμμές κειμένου· περπατά πάνω τους,
   πηδά από το ένα στο άλλο και καθαρίζει με ατμό μπροστά στα πόδια του.
   Δεν πιάνει κλικ (pointer-events:none) και απομακρύνεται όταν πλησιάζει ο κέρσορας. */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var css = '' +
    '#aecc{position:absolute;left:0;top:0;width:0;height:0;z-index:60;pointer-events:none}' +
    '#aecc *{pointer-events:none}' +
    '.aecc-man{position:absolute;left:0;top:0;transition:opacity .35s ease;will-change:transform}' +
    '.aecc-man svg{display:block;width:100%;height:100%;overflow:visible}' +
    '.aecc-man.left .flip{transform:scaleX(-1);transform-origin:35px 0}' +
    '.aecc-man .legL,.aecc-man .legR,.aecc-man .armB{transform-box:fill-box;transform-origin:50% 8%}' +
    '.aecc-man.walk .legL{animation:aecc-leg .36s ease-in-out infinite alternate}' +
    '.aecc-man.walk .legR{animation:aecc-leg .36s ease-in-out infinite alternate-reverse}' +
    '.aecc-man.walk .armB{animation:aecc-leg .36s ease-in-out infinite alternate-reverse}' +
    '.aecc-man.walk .upper{animation:aecc-bob .18s ease-in-out infinite alternate}' +
    '.aecc-man.jump .legL{transform:rotate(-28deg)}.aecc-man.jump .legR{transform:rotate(18deg)}' +
    '.aecc-man.jump .armB{transform:rotate(-120deg)}' +
    '.aecc-man .armF{transform-box:view-box;transform-origin:40px 50px}' +
    '.aecc-man.scrub .armF{animation:aecc-scrub .3s ease-in-out infinite alternate}' +
    '.aecc-man .blink{transform-box:fill-box;transform-origin:center;animation:aecc-blink 4.2s infinite}' +
    '@keyframes aecc-leg{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}' +
    '@keyframes aecc-bob{from{transform:translateY(0)}to{transform:translateY(-1.6px)}}' +
    '@keyframes aecc-scrub{from{transform:rotate(-7deg)}to{transform:rotate(6deg)}}' +
    '@keyframes aecc-blink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}' +
    '.aecc-man.pop{animation:aecc-pop .45s ease-out}' +
    '@keyframes aecc-pop{from{opacity:0}to{opacity:1}}' +
    '.aecc-dirt{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(112,86,54,.55) 0%,rgba(112,86,54,.32) 45%,rgba(112,86,54,0) 72%);opacity:0;transition:opacity .45s ease;mix-blend-mode:multiply}' +
    '.aecc-puff{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(234,245,252,.75) 50%,rgba(255,255,255,0) 72%);animation:aecc-puff 1.1s ease-out forwards}' +
    '@keyframes aecc-puff{from{opacity:.95;transform:translate(0,0) scale(.5)}to{opacity:0;transform:translate(var(--dx),-40px) scale(1.9)}}' +
    '.aecc-spark{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;animation:aecc-spark .9s ease-out forwards}' +
    '@keyframes aecc-spark{0%{opacity:0;transform:scale(.2) rotate(0)}40%{opacity:1;transform:scale(1.15) rotate(20deg)}100%{opacity:0;transform:scale(.6) rotate(45deg)}}' +
    '.aecc-shine{position:absolute;width:80px;height:80px;margin:-40px 0 0 -40px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.8),rgba(255,255,255,0) 65%);animation:aecc-shine 1s ease-out forwards}' +
    '@keyframes aecc-shine{from{opacity:.9;transform:scale(.4)}to{opacity:0;transform:scale(1.3)}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* Σχέδιο 70x90 · πόδια στο (35,87) · ακροφύσιο στο (66,84) */
  var VW = 70, VH = 90, FOOT_X = 35, FOOT_Y = 87, NOZ_X = 66, NOZ_Y = 84;
  var svg = '<svg viewBox="0 0 70 90" aria-hidden="true"><defs>' +
      '<linearGradient id="aeccSuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1495DE"/><stop offset="1" stop-color="#0873B0"/></linearGradient>' +
      '<linearGradient id="aeccPants" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D4A73"/><stop offset="1" stop-color="#143656"/></linearGradient>' +
      '<radialGradient id="aeccSkin" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFD9BC"/><stop offset="1" stop-color="#EDB48C"/></radialGradient>' +
      '<linearGradient id="aeccHat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3BE03B"/><stop offset="1" stop-color="#15A33A"/></linearGradient>' +
      '<linearGradient id="aeccTank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9F4FB"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9DFEE"/></linearGradient>' +
    '</defs>' +
    '<ellipse cx="35" cy="88" rx="15" ry="2.4" fill="#0B2540" opacity=".18"/>' +
    '<g class="flip">' +
      '<g class="legR"><rect x="35" y="63" width="8" height="18" rx="4" fill="url(#aeccPants)"/><path d="M34 80 h11 q4 0 4 4 v1.5 h-15z" fill="#0B2540"/></g>' +
      '<g class="legL"><rect x="27" y="63" width="8" height="18" rx="4" fill="#24557F"/><path d="M26 80 h11 q4 0 4 4 v1.5 h-15z" fill="#13283D"/></g>' +
      '<g class="upper">' +
        '<g class="armB"><rect x="25" y="44" width="7" height="16" rx="3.5" fill="#0A6AA2"/><circle cx="28.5" cy="60" r="3.6" fill="#fff" stroke="#D5E3EE" stroke-width=".8"/></g>' +
        '<rect x="13" y="38" width="12" height="22" rx="5" fill="url(#aeccTank)" stroke="#AFC9DC" stroke-width=".8"/>' +
        '<rect x="15.5" y="35" width="7" height="4" rx="1.6" fill="#15803D"/>' +
        '<path d="M15 46 h8 M15 50 h8" stroke="#2BD62B" stroke-width="1.6"/>' +
        '<path d="M17 60 Q14 70 24 72 Q36 74 44 62" fill="none" stroke="#15803D" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M24 44 q11 -8 22 0 l2 21 q-13 4 -26 0z" fill="url(#aeccSuit)"/>' +
        '<path d="M28 42 v10 h14 v-10" fill="none" stroke="#0A5E91" stroke-width="1.2" opacity=".6"/>' +
        '<rect x="23" y="56" width="25" height="3.4" rx="1.2" fill="#2BD62B"/>' +
        '<path d="M37.5 44.5 c1.8 2.4 3 3.8 3 5.2 a3 3 0 0 1 -6 0 c0 -1.4 1.2 -2.8 3 -5.2z" fill="#fff"/>' +
        '<path d="M37.5 46.6 c.9 1.3 1.5 2 1.5 2.8 a1.5 1.5 0 0 1 -3 0 c0 -.8 .6 -1.5 1.5 -2.8z" fill="#0A8BD3"/>' +
        '<rect x="32" y="35" width="7" height="6" rx="2" fill="#E2A47C"/>' +
        '<circle cx="35.5" cy="25" r="13" fill="url(#aeccSkin)"/>' +
        '<ellipse cx="23" cy="26" rx="2.4" ry="3.4" fill="#EDB48C"/>' +
        '<g class="blink"><ellipse cx="40" cy="25" rx="1.9" ry="2.5" fill="#0B2540"/><circle cx="40.6" cy="24.1" r=".7" fill="#fff"/>' +
        '<ellipse cx="33" cy="25" rx="1.7" ry="2.3" fill="#0B2540"/><circle cx="33.6" cy="24.2" r=".6" fill="#fff"/></g>' +
        '<ellipse cx="44" cy="30" rx="2.6" ry="1.6" fill="#FF8A8A" opacity=".55"/><ellipse cx="29.5" cy="30" rx="2.2" ry="1.4" fill="#FF8A8A" opacity=".45"/>' +
        '<path d="M35.5 31 q3 2.6 6 0" fill="none" stroke="#A55A3C" stroke-width="1.3" stroke-linecap="round"/>' +
        // καπέλο: τζόκεϊ με γείσο, λευκή ρίγα και σταγόνα
        '<path d="M21.5 22 q1 -14 14.5 -14 q13.5 0 14.5 14 z" fill="url(#aeccHat)"/>' +
        '<path d="M48 20.5 q9 -.5 13 2.6 q1 1 -.6 1.6 q-7 1.4 -13.4 -.2 z" fill="#138A33"/>' +
        '<rect x="21" y="19.6" width="29" height="3" rx="1.5" fill="#fff" opacity=".95"/>' +
        '<circle cx="36" cy="8.6" r="1.8" fill="#15803D"/>' +
        '<path d="M29 11.5 q4 -3 9 -2.6" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M37.6 11.5 c1.4 1.9 2.3 3 2.3 4.1 a2.3 2.3 0 0 1 -4.6 0 c0 -1.1 .9 -2.2 2.3 -4.1z" fill="#fff"/>' +
        '<g class="armF">' +
          '<path d="M41 47 L48 55 L53 64" fill="none" stroke="#1290D8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M50 61 L66 83" stroke="#6B7C8D" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M50 61 L58 72" stroke="#2BD62B" stroke-width="3.6" stroke-linecap="round"/>' +
          '<circle cx="53" cy="64" r="4" fill="#fff" stroke="#D5E3EE" stroke-width=".8"/>' +
          '<circle cx="66" cy="83.6" r="2" fill="#2E3E4E"/>' +
        '</g>' +
      '</g>' +
    '</g></svg>';

  var layer = document.createElement('div'); layer.id = 'aecc'; layer.setAttribute('aria-hidden', 'true');
  var man = document.createElement('div'); man.className = 'aecc-man'; man.innerHTML = svg;
  layer.appendChild(man);

  var small = Math.min(window.innerWidth, window.innerHeight) < 600;
  var S = small ? 0.72 : 0.86;
  man.style.width = VW * S + 'px'; man.style.height = VH * S + 'px';

  var fx = 0, fy = 0, face = 1;            // πόδια (συντεταγμένες σελίδας)
  var plat = null, relX = 0;                // τρέχουσα πλατφόρμα και θέση πάνω της
  var mx = -9999, my = -9999;
  var state = 'none', until = 0, goalX = 0, after = 'clean', next = null, dirt = [];
  var jump = null, last = 0, lastPuff = 0, landed = false;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function docW() { return document.documentElement.clientWidth; }
  document.addEventListener('mousemove', function (e) { mx = e.pageX; my = e.pageY; }, { passive: true });
  document.addEventListener('mouseleave', function () { mx = my = -9999; });

  /* ---------- πλατφόρμες: κουμπιά, κάρτες, φωτογραφίες, γραμμές κειμένου ---------- */
  var BOX = 'a.hs-btn, header nav a:last-child, .hs-badges, .hs-ctrl, section a[href], img, button, input, textarea, select';
  var TEXT = 'h1, h2, h3, p, li';
  var range = document.createRange();

  function skip(el) {
    if (el.closest('#aecc, .hs-media, dialog, .aec-cc')) return true;
    var sl = el.closest('.hs-slide'); if (sl && !sl.classList.contains('is-active')) return true;
    var nav = el.closest('.main-nav'); if (nav && getComputedStyle(nav).display === 'none') return true;
    return false;
  }
  function lineRects(el) {
    range.selectNodeContents(el);
    var rs = range.getClientRects(), out = [];
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i]; if (r.width < 2 || r.height < 6) continue;
      var m = null;
      for (var k = 0; k < out.length; k++) if (Math.abs(out[k].bottom - r.bottom) < 6) { m = out[k]; break; }
      if (m) { m.left = Math.min(m.left, r.left); m.right = Math.max(m.right, r.right); m.top = Math.min(m.top, r.top); }
      else out.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    }
    out.sort(function (a, b) { return a.top - b.top; });
    out.forEach(function (o) { o.top += (o.bottom - o.top) * 0.16; });   // πάνω στα γράμματα
    return out;
  }
  function rectOf(p) {
    if (!p || !p.el.isConnected) return null;
    if (p.i < 0) return p.el.getBoundingClientRect();
    return lineRects(p.el)[p.i] || null;
  }
  function usable(r, vh) { return r && r.right - r.left >= 64 && r.top > 84 && r.top < vh - 24 && r.left > -4 && r.right < window.innerWidth + 4; }

  function platforms() {
    var vh = window.innerHeight, out = [], i, k;
    var boxes = document.querySelectorAll(BOX);
    for (i = 0; i < boxes.length; i++) {
      var b = boxes[i]; if (skip(b)) continue;
      var r = b.getBoundingClientRect();
      if (r.height < 18 || !usable(r, vh)) continue;
      out.push({ el: b, i: -1 });
    }
    var texts = document.querySelectorAll(TEXT);
    for (i = 0; i < texts.length; i++) {
      var t = texts[i]; if (skip(t)) continue;
      var tr = t.getBoundingClientRect();
      if (tr.bottom < 84 || tr.top > vh) continue;
      var ls = lineRects(t);
      for (k = 0; k < ls.length; k++) if (usable(ls[k], vh)) out.push({ el: t, i: k });
    }
    return out;
  }
  function same(a, b) { return a && b && a.el === b.el && a.i === b.i; }
  function far(x, y, d) { var dx = x - mx, dy = y - my; return dx * dx + dy * dy > d * d; }

  function choosePlatform(maxDist, cursorDist) {
    var ps = platforms(), best = [], any = [];
    for (var i = 0; i < ps.length; i++) {
      if (same(ps[i], plat)) continue;
      var r = rectOf(ps[i]); if (!r) continue;
      var tx = rand(r.left + 22, r.right - 22) + window.scrollX, ty = r.top + window.scrollY;
      if (!far(tx, ty - 30, cursorDist)) continue;
      var d = Math.hypot(tx - fx, ty - fy);
      var c = { p: ps[i], x: tx, y: ty, d: d };
      any.push(c); if (d < maxDist && d > 30) best.push(c);
    }
    var pool = best.length ? best : any;
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }

  /* ---------- εφέ ---------- */
  function nozzle() { return { x: fx + (face > 0 ? NOZ_X - FOOT_X : FOOT_X - NOZ_X) * S, y: fy + (NOZ_Y - FOOT_Y) * S }; }
  function clearDirt(quick) {
    dirt.forEach(function (d) { d.style.transition = 'opacity ' + (quick ? '.3s' : '1.5s') + ' ease'; d.style.opacity = '0'; setTimeout(function () { d.remove(); }, quick ? 400 : 1600); });
    dirt = [];
  }
  function spawnDirt(p) {
    for (var i = 0; i < 4; i++) {
      var d = document.createElement('div'); d.className = 'aecc-dirt';
      var s = rand(12, 24) * S * 1.15;
      d.style.width = d.style.height = s + 'px';
      d.style.left = (p.x + face * rand(-2, 18) - s / 2) + 'px';
      d.style.top = (p.y + rand(2, 12) - s / 2) + 'px';
      layer.insertBefore(d, man); dirt.push(d);
      (function (dd) { requestAnimationFrame(function () { dd.style.opacity = '1'; }); })(d);
    }
  }
  function puff(p, dx) {
    var d = document.createElement('div'); d.className = 'aecc-puff';
    d.style.left = (p.x + rand(-3, 3)) + 'px'; d.style.top = (p.y + rand(-3, 3)) + 'px';
    d.style.setProperty('--dx', (dx != null ? dx : face * rand(4, 22)) + 'px');
    layer.appendChild(d); setTimeout(function () { d.remove(); }, 1200);
  }
  function sparkle(p) {
    var colors = ['#2BD62B', '#0A8BD3', '#ffffff'];
    for (var i = 0; i < 4; i++) (function (i) {
      setTimeout(function () {
        var s = document.createElement('div'); s.className = 'aecc-spark';
        s.style.left = (p.x + face * rand(-6, 34)) + 'px'; s.style.top = (p.y + rand(-18, 10)) + 'px';
        var c = colors[i % 3];
        s.innerHTML = '<svg viewBox="0 0 20 20" width="100%" height="100%"><path d="M10 0l2.6 7.4L20 10l-7.4 2.6L10 20l-2.6-7.4L0 10l7.4-2.6z" fill="' + c + '" stroke="' + (c === '#ffffff' ? '#BFDDF0' : 'none') + '" stroke-width="1"/></svg>';
        layer.appendChild(s); setTimeout(function () { s.remove(); }, 1000);
      }, i * 130);
    })(i);
    var sh = document.createElement('div'); sh.className = 'aecc-shine';
    sh.style.left = (p.x + face * 12) + 'px'; sh.style.top = (p.y + 6) + 'px';
    layer.appendChild(sh); setTimeout(function () { sh.remove(); }, 1100);
  }
  function poof(x, y) { for (var i = 0; i < 5; i++) puff({ x: x + rand(-16, 16), y: y - rand(4, 40) }, rand(-20, 20)); }
  function pop() { man.style.opacity = '1'; man.classList.remove('pop'); void man.offsetWidth; man.classList.add('pop'); }

  function setState(s) {
    state = s;
    man.classList.toggle('walk', s === 'walk');
    man.classList.toggle('scrub', s === 'clean');
    man.classList.toggle('jump', s === 'jump');
  }
  function setFace(f) { if (f !== face) { face = f; man.classList.toggle('left', face < 0); } }

  /* ---------- ενέργειες ---------- */
  function landOn(c) { plat = c.p; var r = rectOf(plat); relX = c.x - window.scrollX - (r ? r.left : 0); }
  function appear() {
    var c = choosePlatform(1e9, 220); if (!c) return false;
    fx = c.x; fy = c.y; landOn(c); pop(); poof(fx, fy); planOnPlatform(); return true;
  }
  function planOnPlatform() {
    var r = rectOf(plat); if (!r) { setState('none'); return; }
    var w = r.right - r.left, margin = Math.min(22, w / 3);
    var lo = Math.max(margin, relX - 150), hi = Math.min(w - margin, relX + 150);
    goalX = lo < hi ? rand(lo, hi) : rand(margin, w - margin);
    after = 'clean'; setState('walk');
  }
  function planJump(urgent) {
    var c = choosePlatform(urgent ? 520 : 380, urgent ? 260 : 200);
    if (!c) { planOnPlatform(); return; }
    next = c;
    if (c.d > 700) {                        // πολύ μακριά: χάνεται σε σύννεφο ατμού και εμφανίζεται εκεί
      poof(fx, fy); fx = c.x; fy = c.y; landOn(c); poof(fx, fy); pop(); planOnPlatform(); return;
    }
    var r = rectOf(plat);
    if (urgent || !r) { startJump(); return; }
    var w = r.right - r.left;               // περπατά ως την άκρη που είναι πιο κοντά στον στόχο
    goalX = Math.max(12, Math.min(w - 12, c.x - window.scrollX - r.left));
    after = 'jump'; setState('walk');
  }
  function startJump() {
    var c = next, x0 = fx, y0 = fy;
    var top = Math.min(y0, c.y) - Math.max(36, Math.min(90, Math.abs(c.x - x0) * 0.25 + 30));
    var dur = 0.42 + Math.min(0.5, Math.hypot(c.x - x0, c.y - y0) / 900);
    jump = { x0: x0, y0: y0, x1: c.x, y1: c.y, top: top, t: 0, dur: dur, c: c };
    setFace(c.x >= x0 ? 1 : -1);
    plat = null; setState('jump');
  }
  function vanish(now, wait) { clearDirt(true); plat = null; setState('none'); until = now + wait; man.style.opacity = '0'; }

  /* ---------- κύριος βρόχος ---------- */
  function tick(now) {
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (document.hidden) { requestAnimationFrame(tick); return; }

    // ακολουθεί την πλατφόρμα του (scroll, αλλαγή διαφάνειας/διάταξης)
    if (plat && state !== 'jump') {
      var r = rectOf(plat), vh = window.innerHeight;
      var hs = plat.el.closest('.hs-slide');
      if (!r || r.right - r.left < 30 || (hs && !hs.classList.contains('is-active'))) vanish(now, 300);
      else {
        var w = r.right - r.left; relX = Math.max(6, Math.min(w - 6, relX));
        fx = r.left + window.scrollX + relX; fy = r.top + window.scrollY;
        if (r.top < 60 || r.top > vh + 10) vanish(now, 600);
      }
    }

    var cx = fx, cy = fy - 38 * S;
    if (state !== 'none') man.style.opacity = far(cx, cy, 200) ? '1' : '.6';
    if (state !== 'none' && state !== 'jump' && !far(cx, cy, 120)) { clearDirt(true); planJump(true); }

    if (state === 'none') { if (now > until && !appear()) until = now + 1000; }

    else if (state === 'walk') {
      var d = goalX - relX;
      if (Math.abs(d) < 1.5) {
        if (after === 'jump') startJump();
        else { setState('clean'); spawnDirt(nozzle()); until = now + rand(2000, 3200); }
      } else {
        setFace(d > 0 ? 1 : -1);
        relX += Math.sign(d) * Math.min(Math.abs(d), (small ? 50 : 62) * dt);
      }
    }

    else if (state === 'clean') {
      if (now - lastPuff > 160) { puff(nozzle()); lastPuff = now; }
      if (dirt.length && now > until - 1500) clearDirt(false);
      if (now > until) { sparkle(nozzle()); setState('idle'); until = now + rand(600, 1800); }
    }

    else if (state === 'idle') {
      if (now > until) {
        var rr = rectOf(plat);
        if (landed ? Math.random() < .8 : (rr && rr.right - rr.left > 220 && Math.random() < .35)) planOnPlatform(); else planJump(false);
        landed = false;
      }
    }

    else if (state === 'jump') {
      var j = jump; j.t += dt / j.dur; var t = Math.min(1, j.t);
      var mxp = (j.x0 + j.x1) / 2, cyp = 2 * j.top - (j.y0 + j.y1) / 2;
      fx = (1 - t) * (1 - t) * j.x0 + 2 * (1 - t) * t * mxp + t * t * j.x1;
      fy = (1 - t) * (1 - t) * j.y0 + 2 * (1 - t) * t * cyp + t * t * j.y1;
      if (t >= 1) {
        var rl = rectOf(j.c.p);
        if (rl) { landOn({ p: j.c.p, x: j.x1 }); fy = rl.top + window.scrollY; puff({ x: fx, y: fy }, -14); puff({ x: fx, y: fy }, 14); landed = true; setState('idle'); until = now + 250; }
        else vanish(now, 300);
      }
    }

    var left = Math.max(-VW * S, Math.min(docW() - VW * S - 2, fx - FOOT_X * S)), top = fy - FOOT_Y * S;
    man.style.transform = 'translate3d(' + left.toFixed(1) + 'px,' + top.toFixed(1) + 'px,0)';
    requestAnimationFrame(tick);
  }

  function start() {
    document.body.appendChild(layer);
    man.style.opacity = '0';
    until = performance.now() + 1600;
    requestAnimationFrame(tick);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
