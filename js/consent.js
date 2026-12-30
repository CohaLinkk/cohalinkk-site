/* Consentement aux cookies : Google Analytics (mesure d'audience) n'est chargé qu'après acceptation.
   Choix conservé 6 mois, modifiable à tout moment via « Gérer les cookies » (pied de page). */
(function () {
  var GA_ID = 'G-RRTB0GM5SN', KEY = 'coha_consent_v3', MAX_AGE = 1000 * 60 * 60 * 24 * 182;
  var loaded = false, banner = null;

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && (v.c === 'granted' || v.c === 'denied') && Date.now() - v.t < MAX_AGE) return v.c;
    } catch (e) {}
    return null;
  }
  function write(c) { try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {} }

  function clearGA() {
    var host = location.hostname.split('.').slice(-2).join('.');
    document.cookie.split(';').forEach(function (k) {
      var n = k.split('=')[0].trim();
      if (n === '_ga' || n.indexOf('_ga_') === 0 || n === '_gid') {
        [location.hostname, '.' + host, ''].forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  function loadGA() {
    if (loaded) return; loaded = true;
    window['ga-disable-' + GA_ID] = false;
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID, {
      cookie_expires: 60 * 60 * 24 * 395, cookie_update: false,            // 13 mois maximum, sans prolongation
      allow_google_signals: false, allow_ad_personalization_signals: false  // aucune utilisation publicitaire
    });
  }

  /* Clics vers les téléchargements : suivis uniquement si le consentement est donné */
  document.addEventListener('click', function (e) {
    if (read() !== 'granted' || !window.gtag) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href'), store = null;
    if (h.indexOf('apps.apple.com') > -1) store = 'app_store';
    else if (h.indexOf('play.google.com') > -1) store = 'google_play';
    else if (/(^|\/)app\.html(\?|#|$)/.test(h)) store = 'page_telechargement';
    if (store) gtag('event', 'click_download', { store: store, page_path: location.pathname });
  });

  function close() { if (banner) { banner.remove(); banner = null; } }
  function choose(c) {
    write(c); close();
    if (c === 'granted') loadGA();
    else { window['ga-disable-' + GA_ID] = true; clearGA(); }
  }
  function open() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'cookie'; banner.setAttribute('role', 'dialog'); banner.setAttribute('aria-labelledby', 'ck-t');
    banner.innerHTML =
      '<p class="cookie-t" id="ck-t">Votre vie privée, votre choix</p>' +
      '<p>Avec votre accord, nous utilisons Google Analytics pour mesurer l\'audience du site et les clics vers le téléchargement de l\'app. Sans votre accord, aucun cookie de mesure n\'est déposé. ' +
      '<a href="politique-confidentialite.html#cookies">En savoir plus</a></p>' +
      '<div class="cookie-btns"><button type="button" class="btn btn--ghost" data-c="denied">Tout refuser</button>' +
      '<button type="button" class="btn btn--ghost" data-c="granted">Tout accepter</button></div>';
    banner.addEventListener('click', function (e) { var c = e.target.getAttribute && e.target.getAttribute('data-c'); if (c) choose(c); });
    document.body.appendChild(banner);
  }

  window.cohaConsent = { open: open };
  var state = read();
  if (state === 'granted') loadGA();
  else { window['ga-disable-' + GA_ID] = true; if (state === null) open(); }

  /* Lien permanent « Gérer les cookies » dans le pied de page */
  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('.foot nav[aria-label="Informations légales"]');
    if (!nav) return;
    var b = document.createElement('a');
    b.href = '#'; b.textContent = 'Gérer les cookies';
    b.addEventListener('click', function (e) { e.preventDefault(); close(); open(); });
    nav.appendChild(b);
  });
})();
