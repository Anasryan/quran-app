/* مربع «آداب ونوايا القراءة» في الرئيسية: كان placeholder مكتوب عليه «قريبًا»,
   والصفحة نفسها موجودة (niyyat.html). بنخليه لينك حقيقي ونشيل الشيب. */
(function () {
  'use strict';
  function fix() {
    var tiles = document.querySelectorAll('.home-tile.soon');
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i];
      if ((t.textContent || '').indexOf('نوايا') < 0) continue;
      if (t.getAttribute('data-gh-niyyat')) continue;
      var a = document.createElement('a');
      a.className = 'home-tile';
      a.setAttribute('href', './niyyat.html');
      a.setAttribute('data-gh-niyyat', '1');
      a.innerHTML = t.innerHTML;
      var chip = a.querySelector('.soon-chip');
      if (chip) chip.parentNode.removeChild(chip);
      t.parentNode.replaceChild(a, t);
    }
  }
  function boot() {
    if (window.MutationObserver) {
      var tm = null;
      new MutationObserver(function () {
        if (tm) return;
        tm = setTimeout(function () { tm = null; fix(); }, 150);
      }).observe(document.body, { childList: true, subtree: true });
    }
    fix();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
