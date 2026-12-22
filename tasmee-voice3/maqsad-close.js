/* غيث الرحمن — كارت مقصد السورة: يتقفل بدوسة برّه الكارت أو بزر إغلاق، زي أي شيت تاني */
(function () {
  'use strict';
  if (window.GhMaqsadClose) return;
  window.GhMaqsadClose = 1;

  function card() { return document.querySelector('.mp-maqsad.show'); }
  function hint() { return document.querySelector('.surah-head .sh-hint'); }

  function close() {
    var c = card();
    if (!c) return;
    c.classList.remove('show');
    var h = hint();
    if (h) { h.setAttribute('aria-expanded', 'false'); h.classList.remove('pulse'); }
  }

  function ensureBtn(c) {
    if (c.querySelector('.gh-mq-x')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'gh-mq-x';
    b.setAttribute('aria-label', 'إغلاق');
    b.textContent = '✕';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); close(); });
    c.insertBefore(b, c.firstChild);
  }

  document.addEventListener('pointerdown', function (e) {
    var c = card();
    if (!c) return;
    var t = e.target;
    if (c.contains(t)) return;
    if (t && t.closest && t.closest('.surah-head .sh-hint')) return;
    close();
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  }, true);

  // زرار الإغلاق بيتحط أول ما الكارت يفتح
  var mo = new MutationObserver(function () {
    var c = card();
    if (c) ensureBtn(c);
  });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
})();
