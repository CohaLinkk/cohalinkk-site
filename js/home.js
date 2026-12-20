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
    var sec = document.getElementById('etapes'), cur = -1, ticking = false;
    var cut = [0.36, 0.8];                      // part du défilement réservée à chaque étape
    var update = function () {
      ticking = false;
      var top = window.innerWidth > 1020 ? 78 : 72;
      var r = sec.getBoundingClientRect();
      var total = r.height - (window.innerHeight - top);
      var pr = Math.max(0, Math.min(1, (top - r.top) / total));
      var idx = steps.length === 3 ? (pr < cut[0] ? 0 : (pr < cut[1] ? 1 : 2)) : Math.min(steps.length - 1, Math.floor(pr * steps.length));
      if (idx !== cur) { cur = idx; setStep(idx); }
    };
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    steps.forEach(function (li) {
      li.addEventListener('click', function () {
        var i = +li.getAttribute('data-i'), top = window.innerWidth > 1020 ? 78 : 72;
        var total = sec.offsetHeight - (window.innerHeight - top);
        var start = sec.getBoundingClientRect().top + window.pageYOffset - top;
        var f = steps.length === 3 ? [0.08, 0.47, 0.85][i] : (i + 0.5) / steps.length;
        window.scrollTo({ top: start + total * f, behavior: 'smooth' });
      });
    });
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

/* Carte : les villes apparaissent au fil du défilement, puis recherche */
(function () {
  var geo = document.querySelector('.geo');
  if (!geo) return;
  var items = geo.querySelectorAll('.city[data-i], .city-chips li');
  var more = geo.querySelector('.city-chips .more');
  var num = document.getElementById('geoN');
  var N = geo.querySelectorAll('.city').length;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function upd() {
    var r = geo.getBoundingClientRect(), vh = window.innerHeight;
    var span = r.height - vh;
    var p = reduce ? 1 : Math.max(0, Math.min(1, (-r.top + vh * .1) / (span * .6)));
    var shown = reduce ? N : Math.min(N, 1 + Math.floor(p * (N + .4)));
    items.forEach(function (el) {
      var i = el.getAttribute('data-i');
      if (i !== null) el.classList.toggle('on', +i < shown);
    });
    var all = shown >= N;
    if (more) more.classList.toggle('on', all);
    geo.classList.toggle('all', all);
    if (num) num.textContent = all ? '15' : String(Math.round(15 * shown / N));
  }
  function hot(name, on) {
    geo.querySelectorAll('[data-city="' + name + '"]').forEach(function (el) { el.classList.toggle('is-hot', on); });
  }
  geo.querySelectorAll('[data-city]').forEach(function (el) {
    var n = el.getAttribute('data-city');
    el.addEventListener('mouseenter', function () { hot(n, true); });
    el.addEventListener('mouseleave', function () { hot(n, false); });
    el.addEventListener('focus', function () { hot(n, true); });
    el.addEventListener('blur', function () { hot(n, false); });
  });
  var t = false;
  addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(function () { t = false; upd(); }); } }, { passive: true });
  addEventListener('resize', upd);
  upd();
})();

/* Sommaire : lien actif selon la section visible + fermeture du menu mobile au clic */
(function () {
  var links = [].slice.call(document.querySelectorAll('.nav--toc a[href^="#"]'));
  if (!links.length) return;
  var targets = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function spy() {
    var y = window.innerHeight * .35, cur = -1;
    targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= y) cur = i; });
    links.forEach(function (a, i) {
      var on = i === cur;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var t = false;
  addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(function () { t = false; spy(); }); } }, { passive: true });
  spy();
  document.querySelectorAll('.mnav--toc a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var m = document.getElementById('mnav'), b = document.querySelector('.burger');
      if (m) m.hidden = true; if (b) b.setAttribute('aria-expanded', 'false');
    });
  });
})();
