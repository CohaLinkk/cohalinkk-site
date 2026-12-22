/* FAQ : lien direct vers une question ou un thème (faq.html#matching, faq.html#colocataires) */
(function () {
  function openFromHash() {
    var id = location.hash.slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;
    if (target.classList.contains('qa')) target.open = true;
    target.scrollIntoView({ block: 'start' });
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
})();
