/* غيث الرحمن — دوسة رقم الآية في التسميع تكشف الآية كاملة
   النص بيتقرا من data/quran/NNN.json (نفس مصدر التطبيق) عشان مايتكتبش من الذاكرة. */
(function () {
  'use strict';
  if (window.__ghAyahPeek) return; window.__ghAyahPeek = 1;

  var cache = {};
  function load(surah) {
    var k = ('00' + surah).slice(-3);
    if (cache[k]) return Promise.resolve(cache[k]);
    return fetch('./data/quran/' + k + '.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { cache[k] = d; return d; })
      .catch(function () { return null; });
  }

  var box = null;
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }

  function show(key) {
    var parts = String(key).split(':');
    var surah = parseInt(parts[0], 10), ayah = parseInt(parts[1], 10);
    if (!surah || !ayah) return;
    close();
    box = document.createElement('div');
    box.className = 'gh-peek';
    box.setAttribute('dir', 'rtl');
    box.innerHTML = '<div class="gh-peek-h"><span class="gh-peek-n"></span><button class="gh-peek-x" aria-label="اقفل">×</button></div><div class="gh-peek-t">…</div>';
    document.body.appendChild(box);
    box.querySelector('.gh-peek-n').textContent = 'الآية ' + String(ayah).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
    box.querySelector('.gh-peek-x').addEventListener('click', function (e) { e.stopPropagation(); close(); });
    load(surah).then(function (d) {
      if (!box) return;
      var v = d && d.verses ? d.verses.filter(function (x) { return x.n === ayah; })[0] : null;
      box.querySelector('.gh-peek-t').textContent = v ? v.t : 'مقدرتش أجيب نص الآية دلوقتي.';
    });
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (box && box.contains(t)) return;
    if (!document.querySelector('.tasmee-dock')) { close(); return; }
    var num = t && t.closest ? t.closest('.reader .mpage .mnum[data-key]') : null;
    if (!num) { if (box && !(t.closest && t.closest('.gh-peek'))) close(); return; }
    show(num.getAttribute('data-key'));
  }, true);

  window.addEventListener('hashchange', function () { close(); }, true);
  window.addEventListener('scroll', function () { if (box) close(); }, true);
  try { window.__ghAyahPeekShow = show; } catch (e) {}
})();
