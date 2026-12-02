/* Atmos scene: προσαρμόζει τη διαδρομή του βαν στο τμήμα της σκηνής που φαίνεται.
   Στο κινητό φαίνεται μόνο το κέντρο της σκηνής (viewBox 1600 πλάτος, slice), οπότε
   το βαν ξεκινά ακριβώς έξω από την ορατή αριστερή άκρη και ο κύκλος κονταίνει.
   Τα CSS animations μένουν ως εφεδρεία αν κάτι εδώ δεν υποστηρίζεται. */
(function () {
  var scene = document.querySelector('.atmos-scene');
  if (!scene || !scene.animate || !scene.getAnimations) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var svg = scene.querySelector('svg');
  if (!svg) return;

  var VB_W = 1600, VB_H = 300;
  var X0 = -320, X1 = 1620, MOVE = 0.8, CYCLE = 18;  // από τα CSS keyframes atmos-van
  var SPEED = (X1 - X0) / (CYCLE * MOVE);             // μονάδες viewBox / δευτ.
  var VAN_W = 280, GAP = 1.2;                         // πλάτος βαν, παύση πριν το επόμενο πέρασμα

  var els = [].slice.call(svg.querySelectorAll('.atmos-van, .atmos-dirt, .atmos-spark'));
  var src = [];
  for (var i = 0; i < els.length; i++) {
    var a = els[i].getAnimations()[0];
    if (!a || !a.effect || !a.effect.getKeyframes) return;
    var kfs = a.effect.getKeyframes().map(function (k) {
      var o = {};
      for (var p in k) if (p !== 'computedOffset' && p !== 'composite') o[p] = k[p];
      if (o.offset == null) o.offset = k.computedOffset;
      return o;
    });
    src.push(kfs);
  }

  var anims = [], lastW = 0;

  function build() {
    var r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var s = Math.max(r.width / VB_W, r.height / VB_H);
    var visW = Math.min(VB_W, r.width / s);
    var L = (VB_W - visW) / 2, R = L + visW;
    var xs = Math.max(X0, L - VAN_W), xe = Math.min(X1, R + 60);
    var D = (xe - xs) / SPEED, T = D + GAP;

    function remap(o) {
      if (o <= MOVE) {
        var x = X0 + (X1 - X0) * (o / MOVE);
        var t = Math.min(D, Math.max(0, (x - xs) / SPEED));
        return t / T;
      }
      return (D + (o - MOVE) / (1 - MOVE) * GAP) / T;
    }

    anims.forEach(function (a) { a.cancel(); });
    anims = [];
    for (var i = 0; i < els.length; i++) {
      var kfs = els[i].classList.contains('atmos-van') ? [
        { offset: 0, transform: 'translateX(' + xs + 'px)' },
        { offset: D / T, transform: 'translateX(' + xe + 'px)' },
        { offset: 1, transform: 'translateX(' + xe + 'px)' }
      ] : src[i].map(function (k) {
        var o = {};
        for (var p in k) o[p] = k[p];
        o.offset = Math.min(1, Math.max(0, remap(k.offset)));
        return o;
      });
      els[i].style.animation = 'none';
      anims.push(els[i].animate(kfs, { duration: T * 1000, iterations: Infinity }));
    }
  }

  function restart() { anims.forEach(function (a) { a.currentTime = 0; }); }

  build();
  lastW = scene.clientWidth;

  var timer;
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (scene.clientWidth !== lastW) { lastW = scene.clientWidth; build(); }
    }, 200);
  });

  // Όταν η σκηνή μπαίνει στην οθόνη, το βαν ξεκινά από την αρχή, για να φανεί αμέσως.
  if ('IntersectionObserver' in window) {
    var seen = true;
    new IntersectionObserver(function (entries) {
      var vis = entries[0].isIntersecting;
      if (vis && !seen) restart();
      seen = vis;
    }, { threshold: 0.3 }).observe(scene);
  }
})();
