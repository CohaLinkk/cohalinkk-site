/* CohaLinkk – interactions de l'accueil : étapes synchronisées avec le téléphone, onglets profil */
(function () {
  'use strict';
  var steps = Array.prototype.slice.call(document.querySelectorAll('.steps5-list li'));
  var imgs = Array.prototype.slice.call(document.querySelectorAll('.scene'));
  function setStep(i) {
    steps.forEach(function (li, k) { li.classList.toggle('is-active', k === i); });
    imgs.forEach(function (im, k) { im.classList.toggle('is-active', k === i); });
  }
  if (steps.length) {
    var cur = -1, ticking = false;
    var update = function () {
      ticking = false;
      var line = window.innerHeight * 0.5, idx = 0;
      steps.forEach(function (li, k) { if (li.getBoundingClientRect().top < line) idx = k; });
      if (idx !== cur) { cur = idx; setStep(idx); }
    };
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    steps.forEach(function (li) { li.addEventListener('click', function () { cur = +li.getAttribute('data-i'); setStep(cur); }); });
    update();
  }

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.seg [role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) { p.hidden = !on; p.classList.toggle('is-on', on); }
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        select(n); n.focus(); e.preventDefault();
      }
    });
  });

  /* Chiffres clés : compteur qui monte au survol et à l'arrivée à l'écran */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function run(el) {
    var num = el.querySelector('.pnum'), to = +el.getAttribute('data-n'), pre = el.getAttribute('data-pre') || '';
    if (reduce || el._busy) return;
    el._busy = true; el.classList.remove('is-run'); void el.offsetWidth; el.classList.add('is-run');
    var t0 = performance.now(), d = 1100;
    (function tick(now) {
      var k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3);
      num.textContent = pre + Math.round(to * e);
      if (k < 1) requestAnimationFrame(tick);
      else { el._busy = false; setTimeout(function () { el.classList.remove('is-run'); }, 300); }
    })(t0);
  }
  var stats = Array.prototype.slice.call(document.querySelectorAll('.pstat'));
  stats.forEach(function (el) {
    el.addEventListener('mouseenter', function () { run(el); });
    el.addEventListener('focus', function () { run(el); });
  });
  if (stats.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { run(e.target); so.unobserve(e.target); } });
    }, { threshold: .6 });
    stats.forEach(function (el) { so.observe(el); });
  }
})();
