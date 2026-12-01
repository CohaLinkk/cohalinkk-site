/* FAQ : recherche et filtres par thème */
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.faq-group .qa'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.faq-group'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var search = document.getElementById('faq-search');
  var countEl = document.getElementById('result-count');
  var emptyEl = document.getElementById('empty');
  var cat = 'all', query = '';

  function norm(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  items.forEach(function (d) { d.dataset.text = norm(d.textContent); });

  chips.forEach(function (chip) {
    var c = chip.dataset.cat;
    var n = c === 'all' ? items.length : document.querySelectorAll('.faq-group[data-cat="' + c + '"] .qa').length;
    chip.querySelector('.count').textContent = n;
  });

  function apply() {
    var total = 0;
    groups.forEach(function (g) {
      var inCat = cat === 'all' || g.dataset.cat === cat;
      var visible = 0;
      g.querySelectorAll('.qa').forEach(function (d) {
        var ok = inCat && (!query || d.dataset.text.indexOf(query) !== -1);
        d.hidden = !ok;
        if (ok) visible++;
      });
      g.hidden = visible === 0;
      total += visible;
    });
    countEl.textContent = total + (total > 1 ? ' questions' : ' question');
    emptyEl.hidden = total !== 0;
  }

  search.addEventListener('input', function () { query = norm(search.value.trim()); apply(); });
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      cat = chip.dataset.cat;
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      apply();
    });
  });

  /* Lien direct vers une question ou un thème : faq.html#matching, faq.html#colocataires */
  function openFromHash() {
    var id = location.hash.slice(1);
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    if (target.classList.contains('qa')) target.open = true;
    target.scrollIntoView({ block: 'start' });
  }

  apply();
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
})();
