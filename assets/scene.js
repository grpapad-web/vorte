/* Atmos scene: στο κινητό φαίνεται μόνο το κέντρο της σκηνής (viewBox 1600 πλάτος, slice).
   Για να περάσει το βαν από όλα τα σημεία καθαρισμού, η «κάμερα» ακολουθεί το βαν:
   όλη η σκηνή κυλά προς τα αριστερά όσο το βαν προχωρά. Στον υπολογιστή η σκηνή
   χωρά ολόκληρη και η κάμερα μένει ακίνητη. Στο τέλος κάθε περάσματος η σκηνή σβήνει
   για λίγο και ξαναρχίζει. Τα CSS animations μένουν ως εφεδρεία. */
(function () {
  var scene = document.querySelector('.atmos-scene');
  if (!scene || !scene.animate || !scene.getAnimations) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var svg = scene.querySelector('svg');
  if (!svg) return;
  var SVGNS = 'http://www.w3.org/2000/svg';

  var VB_W = 1600, VB_H = 300;
  var X0 = -320, X1 = 1620, MOVE = 0.8, CYCLE = 18;  // από τα CSS keyframes atmos-van
  var SPEED = (X1 - X0) / (CYCLE * MOVE);             // μονάδες viewBox / δευτ.
  var XS = -280, XE = X1;                             // αρχή/τέλος διαδρομής βαν
  var GAP = 1.2, FADE = 0.4;                          // παύση και σβήσιμο μεταξύ περασμάτων (δευτ.)

  var els = [].slice.call(svg.querySelectorAll('.atmos-van, .atmos-dirt, .atmos-spark'));
  var src = [];
  for (var i = 0; i < els.length; i++) {
    var a = els[i].getAnimations()[0];
    if (!a || !a.effect || !a.effect.getKeyframes) return;
    src.push(a.effect.getKeyframes().map(function (k) {
      var o = {};
      for (var p in k) if (p !== 'computedOffset' && p !== 'composite') o[p] = k[p];
      if (o.offset == null) o.offset = k.computedOffset;
      return o;
    }));
  }

  // Όλο το περιεχόμενο (εκτός defs) μέσα σε μία ομάδα «κόσμου» που κινεί η κάμερα.
  var world = document.createElementNS(SVGNS, 'g');
  [].slice.call(svg.childNodes).forEach(function (n) {
    if (n.nodeName.toLowerCase() !== 'defs') world.appendChild(n);
  });
  svg.appendChild(world);

  var D = (XE - XS) / SPEED, T = D + GAP;
  function remap(o) {
    if (o <= MOVE) {
      var x = X0 + (X1 - X0) * (o / MOVE);
      return Math.min(D, Math.max(0, (x - XS) / SPEED)) / T;
    }
    return (D + (o - MOVE) / (1 - MOVE) * GAP) / T;
  }
  var opts = { duration: T * 1000, iterations: Infinity };
  var anims = [];
  for (i = 0; i < els.length; i++) {
    var kfs = els[i].classList.contains('atmos-van') ? [
      { offset: 0, transform: 'translateX(' + XS + 'px)' },
      { offset: D / T, transform: 'translateX(' + XE + 'px)' },
      { offset: 1, transform: 'translateX(' + XE + 'px)' }
    ] : src[i].map(function (k) {
      var o = {};
      for (var p in k) o[p] = k[p];
      o.offset = Math.min(1, Math.max(0, remap(k.offset)));
      return o;
    });
    els[i].style.animation = 'none';
    anims.push(els[i].animate(kfs, opts));
  }
  anims.push(world.animate([
    { offset: 0, opacity: 0 },
    { offset: FADE / T, opacity: 1 },
    { offset: D / T, opacity: 1 },
    { offset: (D + FADE) / T, opacity: 0 },
    { offset: 1, opacity: 0 }
  ], opts));

  var cam = null;
  function buildCamera() {
    var r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var s = Math.max(r.width / VB_W, r.height / VB_H);
    var visW = Math.min(VB_W, r.width / s);
    var L = (VB_W - visW) / 2;                       // πόσο κρύβεται σε κάθε πλευρά
    // Η κάμερα κρατά το κέντρο του βαν στο κέντρο της οθόνης, χωρίς να βγει έξω από τη σκηνή.
    var HALF_VAN = 137, maxLeft = VB_W - visW;
    var t1 = (visW / 2 - HALF_VAN - XS) / SPEED;              // το βαν φτάνει στο κέντρο
    var t2 = (maxLeft + visW / 2 - HALF_VAN - XS) / SPEED;    // η κάμερα φτάνει στο τέλος
    t1 = Math.min(Math.max(t1, 0), D); t2 = Math.min(Math.max(t2, t1), D);
    var tr = function (left) { return { transform: 'translateX(' + (L - left) + 'px)' }; };
    var k = [tr(0), tr(0), tr(maxLeft), tr(maxLeft)];
    k[0].offset = 0; k[1].offset = t1 / T; k[2].offset = t2 / T; k[3].offset = 1;
    var t = cam ? cam.currentTime : anims[0].currentTime;
    if (cam) cam.cancel();
    cam = world.animate(k, { duration: T * 1000, iterations: Infinity });
    cam.currentTime = t || 0;
  }
  buildCamera();

  function all() { return cam ? anims.concat([cam]) : anims; }
  function restart() { all().forEach(function (a) { a.currentTime = 0; }); }
  restart();

  var lastW = scene.clientWidth, timer;
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (scene.clientWidth !== lastW) { lastW = scene.clientWidth; buildCamera(); }
    }, 200);
  });

  // Όταν η σκηνή μπαίνει στην οθόνη, το πέρασμα ξεκινά από την αρχή.
  if ('IntersectionObserver' in window) {
    var seen = true;
    new IntersectionObserver(function (entries) {
      var vis = entries[0].isIntersecting;
      if (vis && !seen) restart();
      seen = vis;
    }, { threshold: 0.3 }).observe(scene);
  }
})();
