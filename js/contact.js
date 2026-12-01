/* Formulaire de contact : envoi vers /api/contact (serveur Node + Brevo, voir deploy/) */
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var msg = document.getElementById('form-msg');
  var btn = form.querySelector('button[type="submit"]');

  /* contact.html?sujet=presse : présélectionne le profil Presse */
  if (/[?&]sujet=presse/.test(location.search)) {
    var presse = form.querySelector('input[name="profil"][value="Presse"]');
    if (presse) presse.checked = true;
  }

  function say(text, ok) {
    msg.textContent = text;
    msg.className = 'form-msg ' + (ok ? 'ok' : 'err');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = form.email, message = form.message, consent = form.privacy_accepted;
    if (!email.value || !email.checkValidity()) { say('Indique une adresse e-mail valide.'); email.focus(); return; }
    if (!message.value.trim()) { say('Écris ton message.'); message.focus(); return; }
    if (!consent.checked) { say('Coche la case pour accepter la politique de confidentialité.'); consent.focus(); return; }

    btn.disabled = true;
    say('Envoi en cours…', true);
    fetch(form.action, { method: 'POST', body: new FormData(form) })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        say('Merci ! Ton message est bien parti, on te répond très vite.', true);
      })
      .catch(function () {
        say("Le message n'a pas pu partir. Réessaie dans un instant ou écris-nous sur Instagram.");
      })
      .then(function () { btn.disabled = false; });
  });
})();
