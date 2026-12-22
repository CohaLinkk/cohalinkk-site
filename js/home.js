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
    var y = window.innerHeight * .35, cur = -1, best = -Infinity;
    targets.forEach(function (t, i) { if (!t) return; var r = t.getBoundingClientRect().top; if (r <= y && r > best) { best = r; cur = i; } });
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

/* Notre histoire : animation des textes au-dessus de la photo */
(function(){
  var box=document.querySelector('.mission .m-intro');
  if(!box||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var h=box.querySelector('.h2'), lead=box.querySelector('.m-lead');
  if(!h||!lead) return;
  /* titre : un bloc par mot, la ponctuation reste collée au mot */
  var n=0, cur=null, out=document.createDocumentFragment();
  function unit(){ if(!cur){ cur=document.createElement('span'); cur.className='mw'; cur.style.setProperty('--i',n++); out.appendChild(cur);} return cur; }
  Array.prototype.slice.call(h.childNodes).forEach(function(k){
    if(k.nodeType!==3){ unit().appendChild(k); return; }
    k.textContent.split(/(\s+)/).forEach(function(t){
      if(!t) return;
      if(/^\s+$/.test(t)){ cur=null; out.appendChild(document.createTextNode(' ')); }
      else unit().appendChild(document.createTextNode(t));
    });
  });
  h.textContent=''; h.appendChild(out);
  /* paragraphes : un span par mot, sans toucher au gras */
  var tw=document.createTreeWalker(lead,NodeFilter.SHOW_TEXT), nodes=[], words=[];
  while(tw.nextNode()) if(tw.currentNode.textContent.trim()) nodes.push(tw.currentNode);
  nodes.forEach(function(k){
    var f=document.createDocumentFragment();
    k.textContent.split(/(\s+)/).forEach(function(t){
      if(!t) return;
      if(/^\s+$/.test(t)){ f.appendChild(document.createTextNode(t)); return; }
      var s=document.createElement('span'); s.className='mt'; s.textContent=t; f.appendChild(s); words.push(s);
    });
    k.parentNode.replaceChild(f,k);
  });
  box.classList.add('mi');
  var lit=0, tick=false;
  function draw(){
    tick=false;
    var vh=innerHeight, r=h.getBoundingClientRect(), l=lead.getBoundingClientRect();
    if(r.top<vh*.85) box.classList.add('is-title');
    /* commence quand le texte entre à 82 % de l'écran, terminé quand sa fin passe à 72 % */
    var p=(vh*.82-l.top)/(l.height+vh*.1), upto=Math.ceil(Math.max(0,Math.min(1,p))*words.length);
    for(;lit<upto;lit++) words[lit].classList.add('on');
    if(lit>=words.length&&box.classList.contains('is-title')){ removeEventListener('scroll',ask); removeEventListener('resize',ask); }
  }
  function ask(){ if(!tick){ tick=true; requestAnimationFrame(draw); } }
  addEventListener('scroll',ask,{passive:true}); addEventListener('resize',ask); draw();
})();

/* Page Colocataires : « Vous cherchez… ». Le choix suit la vidéo du téléphone ;
   dès que le visiteur choisit lui-même, il garde la main. */
(function () {
  var q = document.getElementById('qc');
  if (!q) return;
  var tabs = [].slice.call(q.querySelectorAll('[role=tab]'));
  var pans = [].slice.call(q.querySelectorAll('[role=tabpanel]'));
  var bar = q.querySelector('.qc-bar');
  var video = document.querySelector('.hero-coloc .phone video');
  var cur = 0, libre = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  function place() { bar.style.transform = 'translateX(' + tabs[cur].offsetLeft + 'px) scaleX(' + tabs[cur].offsetWidth + ')'; }
  function show(i) {
    if (i !== cur) {
      cur = i;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      pans.forEach(function (p, k) { p.classList.toggle('is-on', k === i); });
    }
    place();
  }
  function choose(i) {
    libre = false;
    show(i);
    var t = +tabs[i].getAttribute('data-seek');
    if (video && video.seekable.length && video.seekable.end(0) >= t) video.currentTime = t;
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { choose(i); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = (i + d + tabs.length) % tabs.length;
      choose(n); tabs[n].focus();
    });
  });
  // on ne change rien pendant que le visiteur survole ou parcourt ce bloc
  var pause = false;
  q.addEventListener('mouseenter', function () { pause = true; });
  q.addEventListener('mouseleave', function () { pause = false; });
  if (video) video.addEventListener('timeupdate', function () {
    if (!libre || pause || q.contains(document.activeElement)) return;
    var i = 0;
    tabs.forEach(function (t, k) { if (video.currentTime >= +t.getAttribute('data-from')) i = k; });
    if (i !== cur) show(i);
  });
  place();
  addEventListener('resize', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();

/* « Vous utilisez déjà CohaLinkk ? » : les questions se succèdent quand le bloc est visible */
(function () {
  var q = document.getElementById('dvQ');
  if (!q || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var L = ['Comment avez-vous trouvé votre coloc\u00a0?', "Qu'est-ce qui vous a plu dans l'app\u00a0?", 'Que pourrions-nous améliorer\u00a0?'];
  var k = 0, t = 0;
  function next() { k = (k + 1) % L.length; q.textContent = L[k]; q.classList.remove('is-in'); void q.offsetWidth; q.classList.add('is-in'); }
  new IntersectionObserver(function (e) {
    clearInterval(t);
    if (e[0].isIntersecting) t = setInterval(next, 3600);
  }, { threshold: .4 }).observe(q.parentNode);
})();

/* Carrousel « À chacun sa coloc » (et, plus tard, avis d'utilisateurs) */
(function () {
  var sec = document.querySelector('.avc');
  if (!sec) return;
  // textes d'exemple : visibles dans l'aperçu seulement, jamais sur le site en ligne
  if (sec.hasAttribute('data-exemple')) sec.hidden = /(^|\.)cohalinkk\.fr$/.test(location.hostname);
  if (sec.hidden) return;
  var box = document.getElementById('avc');
  var S = [].slice.call(sec.querySelectorAll('.av-s')), D = [].slice.call(sec.querySelectorAll('.avc-d button'));
  var cur = 0, timer = 0, auto = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  function go(n) {
    n = (n + S.length) % S.length;
    if (n === cur) return;
    S.forEach(function (s, i) { s.classList.toggle('is-out', i === cur); s.classList.toggle('is-on', i === n); });
    D.forEach(function (d, i) { if (i === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    cur = n;
  }
  function stop() { clearInterval(timer); }
  function play() { stop(); if (auto) timer = setInterval(function () { go(cur + 1); }, 6500); }
  // le visiteur prend la main : le défilement automatique s'arrête
  function pick(n) {
    auto = false; stop();
    if (!pinned) { go(n); return; }
    n = Math.max(0, Math.min(S.length - 1, n));
    var start = sec.getBoundingClientRect().top + window.pageYOffset - TOP;
    window.scrollTo({ top: start + (sec.offsetHeight - wrap.offsetHeight) * (n + .5) / S.length, behavior: 'smooth' });
  }
  /* section épinglée : le défilement de la page fait passer les avis un par un */
  var wrap = sec.querySelector('.wrap'), TOP = 72, pinned = false, lastW = 0, tick = false;
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function follow() {
    tick = false;
    if (!pinned) return;
    var p = (TOP - sec.getBoundingClientRect().top) / (sec.offsetHeight - wrap.offsetHeight);
    go(Math.max(0, Math.min(S.length - 1, Math.floor(p * S.length))));
  }
  function fit() {
    if (calm || window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    sec.classList.remove('is-pin');
    pinned = wrap.offsetHeight <= window.innerHeight - TOP;   // sinon l'avis serait coupé : carrousel classique
    sec.classList.toggle('is-pin', pinned);
    auto = !pinned;
    if (pinned) stop();
    follow();
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(follow); } }, { passive: true });
  addEventListener('resize', fit);
  fit();
  D.forEach(function (d, i) { d.addEventListener('click', function () { pick(i); }); });
  box.addEventListener('mouseenter', stop);
  box.addEventListener('mouseleave', play);
  var x0 = null;
  box.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
  addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) pick(cur + (dx < 0 ? 1 : -1));
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (e[0].isIntersecting) play(); else stop(); }, { threshold: .4 }).observe(box);
})();
