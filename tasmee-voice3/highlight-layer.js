/* تلوين الآيات بأكثر من لون: بنستبدل أمر التلوين الواحد بلوحة ألوان، واللون بيتحفظ لكل آية. */
(function () {
  'use strict';

  var KEY = 'gh.hl';
  var COLORS = [
    { id: 1, name: 'أصفر', rgb: [245, 214, 94], a: 0.5 },
    { id: 2, name: 'أخضر', rgb: [120, 196, 140], a: 0.42 },
    { id: 3, name: 'أزرق', rgb: [120, 170, 230], a: 0.42 },
    { id: 4, name: 'وردي', rgb: [233, 140, 170], a: 0.4 },
    { id: 5, name: 'برتقالي', rgb: [240, 165, 95], a: 0.42 },
    { id: 6, name: 'بنفسجي', rgb: [170, 145, 225], a: 0.4 }
  ];

  // لون الشريط بيتحسب صلب فوق لون الورق، عشان تراكب المقاطع ما يعملش خطوط أغمق
  function paperRgb() {
    var cands = ['.mpage', '.mushaf', 'main', 'body'];
    for (var i = 0; i < cands.length; i++) {
      var el = document.querySelector(cands[i]);
      if (!el) continue;
      var c = getComputedStyle(el).backgroundColor || '';
      var m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
      if (m && (m[4] === undefined || parseFloat(m[4]) > 0.5)) {
        return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])];
      }
    }
    return document.documentElement.getAttribute('data-theme') === 'dark' ? [22, 26, 24] : [247, 242, 232];
  }
  // الوضع الليلي: نفس الفكرة بس بشفافية أخف عشان النص الفاتح يبان على الشريط الغامق
  function isDarkPaper(paper) {
    var l = (0.299 * paper[0] + 0.587 * paper[1] + 0.114 * paper[2]) / 255;
    return l < 0.45;
  }
  function solid(c, paper, dark) {
    // في الليلي بنفتّح اللون قبل الخلط، وإلا الشريط يبقى كتلة غامقة لونه ضايع
    var a = dark ? 0.36 : c.a, src = c.rgb;
    if (dark) {
      var k = 0.55;
      src = [src[0] + (255 - src[0]) * k, src[1] + (255 - src[1]) * k, src[2] + (255 - src[2]) * k];
    }
    var r = Math.round(src[0] * a + paper[0] * (1 - a));
    var g = Math.round(src[1] * a + paper[1] * (1 - a));
    var b = Math.round(src[2] * a + paper[2] * (1 - a));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function write(map) {
    try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) {}
  }
  function colorOf(key) {
    var c = read()[key];
    return c ? parseInt(c, 10) : 0;
  }

  // نشيل علامة التطبيق القديمة عشان ما يحصلش لونين فوق بعض
  function clearAppMark(key) {
    try {
      var raw = localStorage.getItem('rafiq.ayahMarks');
      if (!raw) return;
      var m = JSON.parse(raw);
      if (m && m[key]) { delete m[key]; localStorage.setItem('rafiq.ayahMarks', JSON.stringify(m)); }
    } catch (e) {}
  }

  function apply() {
    var map = read();
    var paper = paperRgb();
    var dark = isDarkPaper(paper);
    var solids = {};
    for (var ci = 0; ci < COLORS.length; ci++) solids[COLORS[ci].id] = solid(COLORS[ci], paper, dark);
    var els = document.querySelectorAll('[data-key]');
    var runs = {};
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var k = el.getAttribute('data-key');
      var c = map[k] ? parseInt(map[k], 10) : 0;
      el.classList.remove('gh-hl-1', 'gh-hl-2', 'gh-hl-3', 'gh-hl-4', 'gh-hl-5', 'gh-hl-6', 'gh-hl-run-start', 'gh-hl-run-end');
      el.style.backgroundColor = '';
      el.style.backgroundImage = '';
      if (c) {
        el.classList.add('gh-hl-' + c);
        // صورة متدرجة بلون واحد: كده نقدر نتحكم في ارتفاع الشريط من الـCSS
        el.style.backgroundImage = solids[c] ? 'linear-gradient(' + solids[c] + ',' + solids[c] + ')' : '';
        if (el.classList.contains('marked')) el.classList.remove('marked');
        (runs[k] = runs[k] || []).push(el);
      }
    }
    // كل سطر: أول وآخر مقطع في الآية ياخدوا الطرف المستدير
    for (var key in runs) {
      var list = runs[key], lineTop = null, prev = null;
      for (var n = 0; n < list.length; n++) {
        var r = list[n].getBoundingClientRect();
        var top = Math.round(r.top);
        if (lineTop === null) { lineTop = top; list[n].classList.add('gh-hl-run-start'); }
        else if (top !== lineTop) {
          if (prev) prev.classList.add('gh-hl-run-end');
          list[n].classList.add('gh-hl-run-start');
          lineTop = top;
        }
        prev = list[n];
      }
      if (prev) prev.classList.add('gh-hl-run-end');
    }
  }

  function setColor(key, color) {
    var map = read();
    if (color) { map[key] = color; clearAppMark(key); }
    else { delete map[key]; }
    write(map);
    apply();
  }

  /* ---------- لوحة الألوان ---------- */
  var sheet = null;
  function closeSheet() { if (sheet && sheet.parentNode) sheet.parentNode.removeChild(sheet); sheet = null; }

  function openSheet(key) {
    closeSheet();
    sheet = document.createElement('div');
    sheet.className = 'gh-hl-sheet';
    sheet.setAttribute('dir', 'rtl');

    var box = document.createElement('div');
    box.className = 'gh-hl-box';

    var h = document.createElement('div');
    h.className = 'gh-hl-h';
    h.textContent = 'لوّن الآية';
    box.appendChild(h);

    var row = document.createElement('div');
    row.className = 'gh-hl-row';
    COLORS.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'gh-hl-sw gh-hl-' + c.id;
      b.setAttribute('type', 'button');
      b.setAttribute('aria-label', c.name);
      if (colorOf(key) === c.id) b.classList.add('on');
      b.addEventListener('click', function () { setColor(key, c.id); closeSheet(); });
      row.appendChild(b);
    });
    box.appendChild(row);

    var acts = document.createElement('div');
    acts.className = 'gh-hl-acts';

    var none = document.createElement('button');
    none.type = 'button';
    none.className = 'gh-hl-btn';
    none.textContent = 'شيل التلوين';
    none.addEventListener('click', function () { setColor(key, 0); closeSheet(); });

    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'gh-hl-btn ghost';
    cancel.textContent = 'رجوع';
    cancel.addEventListener('click', closeSheet);

    acts.appendChild(none);
    acts.appendChild(cancel);
    box.appendChild(acts);
    sheet.appendChild(box);
    document.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  }

  // بنمسك ضغطة أمر التلوين في قائمة الآية ونفتح اللوحة بدالها
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    while (t && t !== document.body) {
      var txt = (t.textContent || '').trim();
      if (txt === 'لوّن الآية في المصحف' || txt === 'شيل التلوين من الآية') {
        var host = t.closest('[data-key]') || document.querySelector('.sheet-root [data-key]');
        var key = host ? host.getAttribute('data-key') : currentKey();
        if (!key) return;
        ev.preventDefault();
        ev.stopPropagation();
        openSheet(key);
        return;
      }
      t = t.parentElement;
    }
  }, true);

  // آخر آية اتلمست في القائمة (احتياطي لو مفيش data-key)
  var lastKey = '';
  document.addEventListener('pointerdown', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-key]') : null;
    if (el) lastKey = el.getAttribute('data-key');
  }, true);
  function currentKey() { return lastKey; }

  function boot() {
    if (window.MutationObserver) {
      var t = null;
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = null; apply(); }, 120);
      }).observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
    }
    window.addEventListener('hashchange', function () { setTimeout(apply, 60); }, true);
    apply();
    try { window.__ghHl = { apply: apply, set: setColor, open: openSheet, colors: COLORS }; } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
