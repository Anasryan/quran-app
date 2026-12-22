/* غيث الرحمن — مراجعة الأخطاء قبل التسميع
   أول ما يفتح التسميع على سورة عليها أخطاء مسجّلة، تطلع قائمة بكل الأخطاء في صفحة واحدة،
   ودوسة على أي خطأ توديه للآية بتاعته في المصحف. مابنلمسش أي حاجة شغالة. */
(function () {
  'use strict';
  if (window.GhMistakesReview) return;
  window.GhMistakesReview = 1;

  var K_MIST = 'rafiq.tasmeeMistakes';
  var K_TYPES = 'gh.tasmee.types';
  var K_SEEN = 'gh.mistakes.shown';   // sessionStorage
  var names = null, timer = null, open = false;

  var TYPE_LABEL = { word: 'اللفظ غلط', pron: 'النطق غلط', tajweed: 'تجويد', forgot: 'مفتكرتش الكلمة', tashkeel: 'تشكيل' };

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function read(k, dflt) { try { return JSON.parse(localStorage.getItem(k) || 'null') || dflt; } catch (e) { return dflt; } }
  function shownMap() { try { return JSON.parse(sessionStorage.getItem(K_SEEN) || '{}') || {}; } catch (e) { return {}; } }
  function markShown(s) { var m = shownMap(); m[s] = 1; try { sessionStorage.setItem(K_SEEN, JSON.stringify(m)); } catch (e) {} }

  function loadNames() {
    if (names) return Promise.resolve(names);
    return fetch('./data/meta.json').then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        names = {};
        ((d && d.chapters) || []).forEach(function (c) { names[c.id] = c.name_arabic; });
        return names;
      }).catch(function () { names = {}; return names; });
  }

  function currentSurah() {
    var m = /^#\/tasmee\/(\d+)/.exec(location.hash || '');
    if (m) return +m[1];
    var last = read('rafiq.tasmeeLast', null);
    return last && last.surah ? +last.surah : null;
  }

  function entries(surah) {
    var mist = read(K_MIST, {});
    var types = read(K_TYPES, {});
    var byAyah = {};
    Object.keys(mist).forEach(function (k) {
      var p = k.split(':');
      if (+p[0] !== surah) return;
      var n = +(p[1] || 0);
      if (!n) return;
      var w = (mist[k] && mist[k].words) || [];
      byAyah[n] = byAyah[n] || { ayah: n, count: 0, types: {} };
      byAyah[n].count += w.length || 1;
      w.forEach(function (i) {
        var t = types[k + ':' + i];
        if (t && TYPE_LABEL[t]) byAyah[n].types[TYPE_LABEL[t]] = 1;
      });
    });
    return Object.keys(byAyah).map(function (n) { return byAyah[n]; }).sort(function (a, b) { return a.ayah - b.ayah; });
  }

  function nameOf(surah) { return (names && names[surah]) ? 'سورة ' + names[surah] : 'السورة ' + ar(surah); }

  function build(surah, list) {
    var ov = document.createElement('div');
    ov.className = 'gh-mr-ov';
    var name = nameOf(surah);
    var rows = list.map(function (e) {
      var tl = Object.keys(e.types);
      var sub = tl.length ? tl.join(' • ') : 'كلمة معلّمة غلط';
      return '<button type="button" class="gh-mr-row" data-ayah="' + e.ayah + '">' +
        '<span class="gh-mr-t"><b>آية ' + ar(e.ayah) + '</b><i>' + sub + ' — ' + ar(e.count) + ' كلمة</i></span>' +
        '<span class="gh-mr-go">›</span></button>';
    }).join('');
    ov.innerHTML =
      '<div class="gh-mr-sheet" role="dialog" aria-modal="true">' +
        '<div class="gh-mr-h">أخطاء ' + name + ' (' + ar(list.length) + ')</div>' +
        '<div class="gh-mr-sub">راجعها الأول، ودوسة على أي آية توديك لها في المصحف.</div>' +
        '<div class="gh-mr-list">' + rows + '</div>' +
        '<button type="button" class="gh-mr-start btn">ابدأ التسميع</button>' +
      '</div>';
    document.body.appendChild(ov); window.__mrOk = (window.__mrOk||0)+1;
    open = true;
    ov.addEventListener('click', function (e) {
      if (e.target === ov) { close(); return; }
      var b = e.target.closest ? e.target.closest('.gh-mr-row') : null;
      if (b) {
        e.preventDefault(); e.stopPropagation();
        var a = +b.getAttribute('data-ayah');
        close();
        setTimeout(function () { location.hash = '#/read/' + surah + '/' + a; }, 60);
        return;
      }
      if (e.target.closest && e.target.closest('.gh-mr-start')) { e.preventDefault(); close(); }
    }, true);
    return ov;
  }

  function close() {
    var ov = document.querySelector('.gh-mr-ov');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    open = false;
    var s = currentSurah();
    if (s) markShown(s);
  }

  function maybeShow() {
    if (open) return;
    if (!/^#\/tasmee/.test(location.hash || '')) return;
    var s = currentSurah();
    if (!s) return;
    if (shownMap()[s]) return;
    var list = entries(s);
    if (!list.length) return;
    window.__mrTry = (window.__mrTry||0)+1;
    try { build(s, list); } catch (err) { console.warn('mistakes sheet failed', err); }
    loadNames().then(function () {
      var h = document.querySelector('.gh-mr-h');
      if (h) h.textContent = 'أخطاء ' + nameOf(s) + ' (' + ar(list.length) + ')';
    });
  }

  function boot() {
    maybeShow();
    if (timer) clearInterval(timer);
    timer = setInterval(function () { if (!open) maybeShow(); }, 1200);
    window.addEventListener('hashchange', function () { setTimeout(maybeShow, 500); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
