/* Hero slider – Atmos Eco Clean: autoplay, βελάκια, κουκκίδες, swipe, πληκτρολόγιο, παύση */
(function () {
  var root = document.querySelector('.hs');
  if (!root) return;
  var slides = [].slice.call(root.querySelectorAll('.hs-slide'));
  var dots = [].slice.call(root.querySelectorAll('.hs-dot'));
  var live = root.querySelector('.hs-live');
  var pauseBtn = root.querySelector('.hs-pause');
  var DUR = 7000;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i = 0, timer = null, started = 0, left = DUR;
  var stopped = reduce;      // σταμάτησε από τον χρήστη (ή reduced motion)
  var hovering = false;      // προσωρινή παύση (mouse / focus / κρυφή καρτέλα)
  root.style.setProperty('--hs-dur', DUR + 'ms');

  function show(n, announce) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) {
      var on = k === i;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      if ('inert' in s) s.inert = !on;
    });
    // επανεκκίνηση της μπάρας προόδου: πρώτα όλες ανενεργές, reflow, μετά η τρέχουσα
    dots.forEach(function (d) { d.setAttribute('aria-current', 'false'); });
    void root.offsetWidth;
    if (dots[i]) dots[i].setAttribute('aria-current', 'true');
    if (announce && live) live.textContent = 'Διαφάνεια ' + (i + 1) + ' από ' + slides.length;
    left = DUR;
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    var playing = !stopped && !hovering && !document.hidden;
    root.classList.toggle('is-playing', !stopped);
    root.classList.toggle('is-paused', !stopped && !playing);
    root.classList.toggle('is-stopped', stopped);
    if (playing) { started = Date.now(); timer = setTimeout(function () { show(i + 1); }, left); }
  }
  function hold(on) {
    if (on === hovering) return;
    if (on && !stopped) left = Math.max(400, left - (Date.now() - started));
    hovering = on; schedule();
  }

  root.querySelector('.hs-prev').addEventListener('click', function () { show(i - 1, true); });
  root.querySelector('.hs-next').addEventListener('click', function () { show(i + 1, true); });
  dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k, true); }); });
  pauseBtn.addEventListener('click', function () {
    stopped = !stopped; left = DUR;
    pauseBtn.setAttribute('aria-label', stopped ? 'Αναπαραγωγή διαφανειών' : 'Παύση διαφανειών');
    show(i);
  });
  root.addEventListener('mouseenter', function () { hold(true); });
  root.addEventListener('mouseleave', function () { hold(false); });
  root.addEventListener('focusin', function () { hold(true); });
  root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) hold(false); });
  document.addEventListener('visibilitychange', schedule);
  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { show(i - 1, true); e.preventDefault(); }
    if (e.key === 'ArrowRight') { show(i + 1, true); e.preventDefault(); }
  });

  // swipe (κινητό)
  var x0 = null, y0 = 0;
  root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(dx < 0 ? i + 1 : i - 1, true);
  }, { passive: true });

  if (stopped) pauseBtn.setAttribute('aria-label', 'Αναπαραγωγή διαφανειών');
  show(0);
})();
