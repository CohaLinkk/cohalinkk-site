/* CohaLinkk – animations du site (v3). Aucune dépendance. */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* En-tête : ombre au scroll */
  var top = document.querySelector('.top');
  function onScroll() { if (top) top.classList.toggle('is-scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Menu mobile */
  var burger = document.querySelector('.burger');
  var mnav = document.getElementById('mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', open ? 'false' : 'true');
      mnav.hidden = open;
    });
    mnav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { mnav.hidden = true; burger.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* Prise de rendez-vous : Calendly n'est chargé qu'au clic (aucun cookie tiers avant).
     S'il ne peut pas se charger, la page de réservation s'ouvre dans un nouvel onglet. */
  var cal = null;
  function calendly() {
    if (!cal) cal = new Promise(function (ok, ko) {
      var c = document.createElement('link'), s = document.createElement('script');
      c.rel = 'stylesheet'; c.href = 'https://assets.calendly.com/assets/external/widget.css';
      s.src = 'https://assets.calendly.com/assets/external/widget.js';
      s.onload = function () { if (window.Calendly) ok(); else ko(); }; s.onerror = ko;
      document.head.appendChild(c); document.head.appendChild(s);
    });
    return cal;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-rdv]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    calendly().then(function () { window.Calendly.initPopupWidget({ url: a.href }); }, function () { window.open(a.href, '_blank', 'noopener'); });
  });

  /* Menu « Explorer » : survol, clic et clavier */
  document.querySelectorAll('.dd').forEach(function (el) {
    var b = el.querySelector('.dd-b');
    function set(o) { el.classList.toggle('is-open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    var hover = window.matchMedia('(hover: hover)').matches;
    b.addEventListener('click', function (e) { e.stopPropagation(); set(hover && e.detail ? true : !el.classList.contains('is-open')); });
    if (hover) { el.addEventListener('mouseenter', function () { set(true); }); el.addEventListener('mouseleave', function () { set(false); }); }
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); b.focus(); } });
    el.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('click', function (e) { if (!el.contains(e.target)) set(false); });
  });

  /* Compteurs */
  function count(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (reduce || isNaN(end)) { el.textContent = end; return; }
    var start = null, dur = 1600;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* Apparitions, surlignage, frise, compteurs : un seul observateur */
  var targets = document.querySelectorAll('.reveal, .hl, .story, [data-count]');
  if (!('IntersectionObserver' in window) || reduce) {
    targets.forEach(function (el) {
      el.classList.add('is-on');
      if (el.hasAttribute('data-count')) el.textContent = el.getAttribute('data-count');
    });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('is-on');
        if (el.hasAttribute('data-count')) count(el);
        io.unobserve(el);
      });
    }, { threshold: 0.35, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* Téléphone 3D : suit la souris sur ordinateur, réagit au défilement partout */
  var phone = document.querySelector('.phone-wrap');
  var stage = document.querySelector('.stage');
  if (phone && stage && !reduce) {
    var base = { rx: 8, ry: -22 }, mouse = { x: 0, y: 0 }, scrollTilt = 0, ticking = false;
    function apply() {
      ticking = false;
      phone.style.setProperty('--rx', (base.rx - mouse.y * 10 + scrollTilt * 0.6) + 'deg');
      phone.style.setProperty('--ry', (base.ry + mouse.x * 18 + scrollTilt) + 'deg');
    }
    function queue() { if (!ticking) { ticking = true; requestAnimationFrame(apply); } }
    if (window.matchMedia('(hover: hover)').matches) {
      window.addEventListener('pointermove', function (e) {
        mouse.x = (e.clientX / window.innerWidth) - 0.5;
        mouse.y = (e.clientY / window.innerHeight) - 0.5;
        queue();
      }, { passive: true });
    }
    window.addEventListener('scroll', function () {
      var r = stage.getBoundingClientRect();
      var p = Math.max(-1, Math.min(1, r.top / window.innerHeight));
      scrollTilt = p * -14;
      queue();
    }, { passive: true });
  }

  /* Vidéo : lecture seulement quand elle est visible */
  var video = document.querySelector('.phone video');
  if (video) {
    if (reduce) { video.removeAttribute('autoplay'); video.pause(); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
          else video.pause();
        });
      }, { threshold: 0.2 }).observe(video);
    }
    /* Notifications autour du téléphone : affichées selon le moment de la vidéo */
    var notifs = Array.prototype.slice.call(document.querySelectorAll('.notif[data-from]'));
    if (notifs.length && !reduce) {
      var sync = function () {
        var t = video.currentTime;
        notifs.forEach(function (n) {
          var on = t >= parseFloat(n.dataset.from) && t < parseFloat(n.dataset.to);
          if (on !== n.classList.contains('is-on')) n.classList.toggle('is-on', on);
        });
        if (!video.paused) requestAnimationFrame(sync);
      };
      video.addEventListener('play', function () { requestAnimationFrame(sync); });
      video.addEventListener('seeked', sync);
      if (!video.paused) requestAnimationFrame(sync);
    }
  }

  /* QR code de téléchargement (bibliothèque qrcode-generator, chargée par la page) */
  var qr = document.querySelector('[data-qr]');
  function drawQr() {
    if (!window.qrcode) return false;
    var q = window.qrcode(0, 'M');
    q.addData(qr.getAttribute('data-qr'));
    q.make();
    qr.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    var svg = qr.querySelector('svg');
    if (svg) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'QR code vers la page de téléchargement de CohaLinkk'); }
    return true;
  }
  /* la bibliothèque peut arriver après ce script : on réessaie pendant 15 secondes */
  if (qr && !drawQr()) {
    var tries = 0, wait = setInterval(function () { if (drawQr() || ++tries > 75) clearInterval(wait); }, 200);
  }
})();

/* CTA de téléchargement collant sur mobile : visible après le premier écran, masqué près du pied de page */
(function () {
  if (!/(index|colocataire|proprietaire|blog|faq|presse)?\.html$|\/$/.test(location.pathname)) return;
  var a = document.createElement('a');
  a.className = 'sticky-cta'; a.href = 'app.html'; a.textContent = "Télécharger l'app";
  document.body.appendChild(a);
  var foot = document.querySelector('.foot'), cta = document.querySelector('.cta');
  function upd() {
    var y = window.scrollY, vh = window.innerHeight, hide = false;
    [foot, cta].forEach(function (el) { if (el && el.getBoundingClientRect().top < vh) hide = true; });
    a.classList.toggle('is-on', y > 500 && !hide);
  }
  window.addEventListener('scroll', upd, { passive: true }); upd();
})();
