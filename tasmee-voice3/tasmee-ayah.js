/* غيث الرحمن — التسميع: آية واحدة ظاهرة والباقي مخفي، و«التالية/السابقة» بتنقل بين الآيات
   مابنغيّرش أي حاجة في رسم الصفحة: الكلمات المخفية بتفضل في مكانها (visibility:hidden)
   عشان أسطر المصحف ماتتزحزش. */
(function () {
  'use strict';
  if (window.GhTasmeeAyah) return;
  window.GhTasmeeAyah = 1;

  var cur = 0, groups = [], pane = null, lastHash = '', timer = null;
  var KEY = 'gh.tas.vis2';
  /* الافتراضي: اللي اتسمّع خلاص يفضل ظاهر مع الآية الحالية، واللي جاي مخفي.
     السويتش الوحيد: «إخفاء اللي سمعته» لو عايز الآية الحالية لوحدها. */
  var opt = { hideDone: false };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || '{}'); if (sv && typeof sv === 'object') { opt.hideDone = !!sv.hideDone; } } catch (e) {}
  function saveOpt() { try { localStorage.setItem(KEY, JSON.stringify(opt)); } catch (e) {} }

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function onTasmee() { return /^#\/tasmee/.test(location.hash || ''); }

  function visiblePane() {
    var ps = [].slice.call(document.querySelectorAll('.mpage'));
    var best = null, bestArea = 0;
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (!p.querySelector('.mw')) continue;
      var r = p.getBoundingClientRect();
      var area = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      if (area > bestArea) { bestArea = area; best = p; }
    }
    return best;
  }

  function build(p) {
    var out = [], g = null;
    var nodes = p.querySelectorAll('.mw, .mnum');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.classList.contains('mw')) {
        if (!g) g = { words: [], num: null };
        g.words.push(n);
      } else if (g) { g.num = n; out.push(g); g = null; }
    }
    if (g) out.push(g);
    return out;
  }

  function paint() {
    for (var i = 0; i < groups.length; i++) {
      var hide = !(i === cur || (!opt.hideDone && i < cur));
      for (var j = 0; j < groups[i].words.length; j++) {
        var w = groups[i].words[j];
        var v = hide ? 'hidden' : '';
        if (w.style.visibility !== v) w.style.visibility = v;
      }
    }
  }

  function labelBtn(b) {
    var on = opt.hideDone;
    var t = 'إخفاء اللي سمعته: ' + (on ? 'مخفي' : 'ظاهر');
    if (b.textContent !== t) b.textContent = t;
    b.classList.toggle('acc', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function ensureOpts(dock) {
    var row = dock.querySelector('.gh-tas-vis');
    if (!row) {
      row = document.createElement('div');
      row.className = 'gh-tas-vis';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.ghVis = 'hideDone';
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        opt.hideDone = !opt.hideDone;
        saveOpt(); paint(); sync();
      });
      row.appendChild(b);
      var box = dock.querySelector('.range-box');
      if (box && box.nextSibling) dock.insertBefore(row, box.nextSibling);
      else dock.insertBefore(row, dock.firstChild);
    }
    var bs = row.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) labelBtn(bs[i]);
  }

  function sync() {
    var dock = document.querySelector('.tasmee-dock');
    if (!dock) return;
    ensureOpts(dock);
    var lbl = dock.querySelector('.page-lbl');
    if (lbl) {
      var t = 'آية ' + ar(cur + 1) + ' من ' + ar(groups.length) + ' في النطاق';
      if (lbl.textContent !== t) lbl.textContent = t;
    }
    var btns = [].slice.call(dock.querySelectorAll('.dock-row button'));
    for (var i = 0; i < btns.length; i++) {
      var tx = (btns[i].textContent || '').trim();
      if (tx.indexOf('التالية') >= 0 && btns[i].disabled) btns[i].disabled = false;
      if (tx.indexOf('السابقة') >= 0) {
        var d = cur === 0;
        if (btns[i].disabled !== d) btns[i].disabled = d;
      }
    }
    var view = document.getElementById('view');
    if (view) {
      var need = Math.round(dock.getBoundingClientRect().height + 20) + 'px';
      if (view.style.paddingBottom !== need) view.style.paddingBottom = need;
    }
  }

  function refresh() {
    if (!onTasmee()) { pane = null; groups = []; return; }
    var p = visiblePane();
    if (!p) return;
    var gs = build(p);
    if (!gs.length) return;
    var reset = (p !== pane || gs.length !== groups.length);
    if (reset) {
      pane = p; groups = gs;
      if (cur > groups.length - 1) cur = 0;
    }
    paint();
    sync();
    if (reset) reveal();
  }

  function reveal() {
    if (!groups.length) return;
    var w = groups[cur].words[0];
    if (!w) return;
    var r = w.getBoundingClientRect();
    if (r.top < 80 || r.bottom > window.innerHeight - 320) {
      try { w.scrollIntoView({ block: 'center' }); } catch (e) { try { w.scrollIntoView(); } catch (e2) {} }
    }
  }

  function step(d) {
    if (!groups.length) return;
    var n = Math.min(groups.length - 1, Math.max(0, cur + d));
    if (n === cur) return;
    cur = n;
    paint();
    sync();
    var w = groups[cur].words[0];
    if (w) {
      var r = w.getBoundingClientRect();
      if (r.top < 80 || r.bottom > window.innerHeight - 320) {
        try { w.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { try { w.scrollIntoView(); } catch (e2) {} }
      }
    }
  }

  /* دوسة على الصفحة نفسها (مش على كلمة) = الآية اللي بعدها */
  document.addEventListener('click', function (e) {
    if (!onTasmee()) return;
    var t = e.target;
    /* لمسة واحدة في أي مكان على الشاشة = الآية اللي بعدها (زي زرار «التالية»)
       ما عدا: كلمة (بتفتح أنواع الغلط)، رقم آية، اللوحة، الشريطين، الحواف، وأي زرار */
    if (t && t.closest && !t.closest('.mw, .mnum, .tasmee-dock, .appbar, .bottomnav, .edge-zone, button, a, input, select, .gh-tt, .gh-pg-menu, .gh-mr-ov')) {
      e.preventDefault(); e.stopPropagation();
      step(1);
      return;
    }
    var b = t && t.closest ? t.closest('.tasmee-dock .dock-row button') : null;
    if (!b) return;
    var tx = (b.textContent || '').trim();
    if (tx.indexOf('التالية') >= 0) {
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      step(1);
    } else if (tx.indexOf('السابقة') >= 0) {
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      step(-1);
    }
  }, true);

  function tick() {
    var h = location.hash || '';
    if (h !== lastHash) {
      lastHash = h;
      if (/^#\/tasmee/.test(h)) { cur = 0; pane = null; groups = []; }
    }
    refresh();
  }

  function boot() {
    tick();
    if (timer) clearInterval(timer);
    timer = setInterval(tick, 700);
    window.addEventListener('hashchange', tick);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
