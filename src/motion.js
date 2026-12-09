/* Motion, hand-rolled and pinned to native scroll.
   Two effects and nothing else: a reveal and a progress bar. There is no wheel or touch handler anywhere in this file, so the
   page scrolls exactly the way the browser scrolls it. Everything here is
   additive: with JavaScript off, or with reduced motion asked for, the page
   renders complete and still. */
(function () {
  var doc = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (still.matches) return;
  doc.classList.add('js');

  var targets = [].slice.call(document.querySelectorAll(
    'main section, main .card, main .shot, main .svc__body, main .lab-grid figure, main .how, main .links li'
  ));

  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (t) { t.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    targets.forEach(function (t) { t.classList.add('rv'); io.observe(t); });
    /* Safety net: if the observer never reports (old browser, odd embedding,
       a screenshot engine with no compositor), nothing may stay hidden. */
    setTimeout(function () {
      targets.forEach(function (t) { if (!t.classList.contains('in')) t.classList.add('in'); });
    }, 1600);
  }

  var bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  var queued = false;

  function paint() {
    var max = doc.scrollHeight - window.innerHeight;
    var y = window.scrollY || doc.scrollTop || 0;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, y / max)) : 0).toFixed(4) + ')';
    queued = false;
  }
  window.addEventListener('scroll', function () {
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  }, { passive: true });
  window.addEventListener('resize', paint, { passive: true });
  paint();
})();
