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

  /* contact.html?sujet=proprietaire : présélectionne le profil Propriétaire */
  if (/[?&]sujet=proprietaire/.test(location.search)) {
    var proprio = form.querySelector('input[name="profil"][value="Propriétaire"]');
    if (proprio) proprio.checked = true;
  }

  function say(text, ok) {
    msg.textContent = text;
    msg.className = 'form-msg ' + (ok ? 'ok' : 'err');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = form.email, message = form.message, consent = form.privacy_accepted;
    if (!email.value || !email.checkValidity()) { say('Indiquez une adresse e-mail valide.'); email.focus(); return; }
    if (!message.value.trim()) { say('Écrivez votre message.'); message.focus(); return; }
    if (!consent.checked) { say('Cochez la case pour accepter la politique de confidentialité.'); consent.focus(); return; }

    btn.disabled = true;
    say('Envoi en cours…', true);
    fetch(form.action, { method: 'POST', body: new FormData(form) })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        say('Merci ! Votre message est bien parti, nous vous répondons très vite.', true);
      })
      .catch(function () {
        say("Le message n'a pas pu partir. Réessayez dans un instant ou écrivez-nous à contact@cohalinkk.fr.");
      })
      .then(function () { btn.disabled = false; });
  });
})();
