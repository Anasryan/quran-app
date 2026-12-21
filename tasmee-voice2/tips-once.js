/* غيث الرحمن — فقاعات النصيحة تظهر مرة واحدة بس، ومابتغطيش العنصر اللي بتشرحه
   - الفلاج محفوظ على الجهاز (gh.tips.seen) + مرايا على مفتاح التطبيق (rafiq.guideTips)
   - نسخة في الذاكرة للجلسة: لو المستخدم مسح بيانات المتصفح، الفقاعات اللي اتعرّضت
     مش هترجع تاني في نفس الجلسة، والفلاج بيترجع يتكتب تاني.
   - التموضع: الفقاعة بتتحط فوق أو تحت العنصر بمسافة، ومستحيل تتقاطع معاه.
   - نصوص الفقاعات كلها بتتضاف في شاشة دليل الاستخدام. */
(function () {
  'use strict';
  if (window.__ghTipsOnce) return; window.__ghTipsOnce = 1;

  var K_SEEN = 'gh.tips.seen', K_APP = 'rafiq.guideTips';
  var mem = window.__ghTipsSeen || (window.__ghTipsSeen = {});
  // نحط اللي اتحفظ على الجهاز جوه ذاكرة الجلسة، عشان لو البيانات اتمسحت مايرجعوش
  try { (JSON.parse(localStorage.getItem('gh.tips.seen') || '[]') || []).forEach(function (k) { mem[k] = 1; }); } catch (e) {}
  var tips = null, tipEls = null;

  function readSeen() {
    // مفتاح التطبيق نفسه بيتكتب قبل العرض، فمينفعش نعتبره دليل إن الفقاعة اتعرّضت قبل كده
    var o = {};
    try { (JSON.parse(localStorage.getItem(K_SEEN) || '[]') || []).forEach(function (k) { o[k] = 1; }); } catch (e) {}
    Object.keys(mem).forEach(function (k) { o[k] = 1; });
    return o;
  }
  function persist() {
    try {
      var all = readSeen(), list = Object.keys(all);
      localStorage.setItem(K_SEEN, JSON.stringify(list));
      var app = {};
      try { app = JSON.parse(localStorage.getItem(K_APP) || '{}') || {}; } catch (e) { app = {}; }
      list.forEach(function (k) { app[k] = true; });
      localStorage.setItem(K_APP, JSON.stringify(app));
    } catch (e) {}
  }
  function mark(id) { mem[id] = 1; persist(); }

  function norm(s) { return String(s || '').replace(/[\s\u200f\u200e]+/g, ' ').trim(); }

  function loadTips() {
    if (tipEls) return Promise.resolve(tipEls);
    return fetch('./data/guide.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      tipEls = (d && d.tips) || {};
      return tipEls;
    }).catch(function () { tipEls = {}; return tipEls; });
  }

  function idOf(text) {
    var t = norm(text), hit = null;
    Object.keys(tipEls || {}).forEach(function (k) {
      var v = tipEls[k] || {};
      if (norm(v.text) === t || norm(v.fallbackText) === t) hit = k;
    });
    if (hit) return hit;
    var h = 0;
    for (var i = 0; i < t.length; i++) { h = (h * 31 + t.charCodeAt(i)) | 0; }
    return 'h' + (h >>> 0).toString(36);
  }

  /* ---------- التموضع ---------- */
  var styleEl = null;
  function styleTag() {
    if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'gh-tip-fix'; (document.head || document.documentElement).appendChild(styleEl); }
    return styleEl;
  }
  function clearFix() { if (styleEl) styleEl.textContent = ''; }

  function arrowCenter(tip) {
    var ar = tip.querySelector('.tip-arrow');
    if (!ar) return null;
    var r = ar.getBoundingClientRect();
    return r.left + r.width / 2;
  }
  function anchorOf(tip, id) {
    var v = (tipEls && tipEls[id]) || {};
    if (v.anchor) { var e = document.querySelector(v.anchor); if (e) return e; }
    if (v.fallbackAnchor) { var f = document.querySelector(v.fallbackAnchor); if (f) return f; }
    var cx = arrowCenter(tip);
    if (cx == null) return null;
    var best = null, bestGap = 1e9;
    var cands = document.querySelectorAll('#view *');
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      if (el === tip || tip.contains(el) || el.contains(tip)) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > window.innerHeight) continue;
      if (cx < r.left - 14 || cx > r.right + 14) continue;
      var tr = tip.getBoundingClientRect();
      var gap = Math.min(Math.abs(r.bottom - tr.top), Math.abs(r.top - tr.bottom));
      if (gap < bestGap) { bestGap = gap; best = el; }
    }
    return best;
  }
  function overlaps(a, b) { return !(a.bottom <= b.top + 1 || a.top >= b.bottom - 1 || a.right <= b.left + 1 || a.left >= b.right - 1); }

  /* منطقة الشرح: العنصر نفسه + إخوته في نفس الصف، عشان الفقاعة ماتقعدش على خانة جنبه */
  function zoneOf(a) {
    var r = a.getBoundingClientRect();
    var z = { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    var p = a.parentElement;
    if (p) {
      var kids = p.children;
      for (var i = 0; i < kids.length; i++) {
        var k = kids[i];
        if (k === a) continue;
        var kr = k.getBoundingClientRect();
        if (kr.width < 4 || kr.height < 4) continue;
        if (kr.top > r.bottom + 24 || kr.bottom < r.top - 24) continue;
        z.top = Math.min(z.top, kr.top); z.bottom = Math.max(z.bottom, kr.bottom);
        z.left = Math.min(z.left, kr.left); z.right = Math.max(z.right, kr.right);
      }
    }
    return z;
  }

  function place(tip, top, left, above, w) {
    tip.id = 'gh-tip-fixed';
    tip.classList.toggle('above', !!above);
    var css = '#gh-tip-fixed{top:' + Math.round(top) + 'px !important;left:' + Math.round(left) + 'px !important'
      + (w ? ';width:' + Math.round(w) + 'px !important;max-width:' + Math.round(w) + 'px !important' : '') + '}'
      + '#gh-tip-fixed .tip-arrow{top:' + (above ? 'auto' : '-6px') + ' !important;bottom:' + (above ? '-6px' : 'auto') + ' !important}';
    styleTag().textContent = css;
  }

  function overlapsArea(a, b) {
    var w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    var h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return (w > 0 && h > 0) ? w * h : 0;
  }

  /* كل حاجة ظاهرة على الشاشة: صناديق النصوص الحقيقية + العناصر التفاعلية */
  var tip0 = null;
  function obstacles(a) {
    var out = [], W = window.innerWidth, H = window.innerHeight;
    var ar = a.getBoundingClientRect();
    out.push({ top: ar.top - 2, bottom: ar.bottom + 2, left: ar.left - 2, right: ar.right + 2 });
    var chrome = document.querySelectorAll('.appbar, .bottomnav');
    for (var ci = 0; ci < chrome.length; ci++) {
      var cr = chrome[ci].getBoundingClientRect();
      if (cr.width > 4 && cr.height > 4) out.push({ top: cr.top - 2, bottom: cr.bottom + 2, left: cr.left - 2, right: cr.right + 2 });
    }
    var roots = [document.getElementById('view'), document.querySelector('.appbar'), document.querySelector('.bottomnav')].filter(Boolean);
    var rg = document.createRange();
    roots.forEach(function (root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = walker.nextNode())) {
      var txt = n.nodeValue || '';
      if (txt.replace(/\s+/g, '').length < 1) continue;
      var p = n.parentNode;
      if (!p || p === tip0 || (p.closest && p.closest('.tip'))) continue;
      rg.selectNodeContents(n);
      var rects = rg.getClientRects();
      for (var i = 0; i < rects.length; i++) {
        var r = rects[i];
        if (r.width < 3 || r.height < 3) continue;
        if (r.bottom <= 0 || r.top >= H) continue;
        out.push({ top: r.top - 2, bottom: r.bottom + 2, left: r.left - 2, right: r.right + 2 });
      }
    }
    });
    var ctl = document.querySelectorAll('#view input, #view button, #view select, #view textarea, #view .picker, #view .prayer, #view .chip, #view .btn, .bottomnav button, .bottomnav a, .appbar button, .appbar a');
    for (var k = 0; k < ctl.length; k++) {
      var e = ctl[k];
      if (e === a || a.contains(e) || e.contains(a)) continue;
      var rr = e.getBoundingClientRect();
      if (rr.width < 4 || rr.height < 4 || rr.bottom <= 0 || rr.top >= H) continue;
      var cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') continue;
      out.push({ top: rr.top - 2, bottom: rr.bottom + 2, left: rr.left - 2, right: rr.right + 2 });
    }
    return out;
  }

  function repair(tip, id) {
    var a = anchorOf(tip, id);
    if (!a) return 'no-anchor';
    var H = window.innerHeight, W = document.documentElement.clientWidth;
    var r = a.getBoundingClientRect();
    /* قاعدة ملزمة: مفيش تحريك ولا تمرير عشان الفقاعة — لو العنصر مش ظاهر، الفقاعة ماتظهرش */
    if (r.bottom < 10 || r.top > H - 10 || r.width < 4 || r.height < 4) {
      try { tip.style.display = 'none'; } catch (e) {}
      return 'offscreen';
    }
    /* تلميح علامة مقصد السورة: الفقاعة تحت العلامة مباشرة والسهم عليها */
    if (id === 'mushaf' && a.classList && a.classList.contains('sh-hint')) {
      var w0 = Math.min(280, W - 24);
      styleTag().textContent = '#gh-tip-fixed{width:' + Math.round(w0) + 'px !important;max-width:' + Math.round(w0) + 'px !important}';
      var h0 = tip.offsetHeight || 60;
      var l0 = Math.max(8, Math.min(W - w0 - 8, Math.round(r.left + r.width / 2 - w0 / 2)));
      var t0 = Math.min(H - h0 - 10, Math.round(r.bottom + 12));
      tip.id = 'gh-tip-fixed';
      tip.classList.remove('above');
      styleTag().textContent = '#gh-tip-fixed{top:' + t0 + 'px !important;left:' + l0 + 'px !important;width:' + Math.round(w0)
        + 'px !important;max-width:' + Math.round(w0) + 'px !important}'
        + '#gh-tip-fixed .tip-arrow{display:block !important;left:' + Math.round(Math.max(14, Math.min(w0 - 14, r.left + r.width / 2 - l0)))
        + 'px !important;top:-6px !important;bottom:auto !important}';
      return 'mark';
    }
    var obs = obstacles(a);
    var cx = r.left + r.width / 2;
    var barEl = document.querySelector('.appbar'), navEl = document.querySelector('.bottomnav');
    var bandTop = 8, bandBottom = H - 8;
    if (barEl) { var br = barEl.getBoundingClientRect(); if (br.height > 4) bandTop = Math.max(bandTop, br.bottom + 8); }
    if (navEl) { var nr = navEl.getBoundingClientRect(); if (nr.height > 4 && nr.top < H) bandBottom = Math.min(bandBottom, nr.top - 8); }
    if (bandBottom - bandTop < 70) { bandTop = 8; bandBottom = H - 8; }
    function measure(w) {
      styleTag().textContent = '#gh-tip-fixed{width:' + Math.round(w) + 'px !important;max-width:' + Math.round(w) + 'px !important}';
      tip.id = 'gh-tip-fixed';
      return tip.offsetHeight || 60;
    }
    var widths = [Math.min(280, W - 24), Math.min(240, W - 24), Math.min(200, W - 24), Math.min(170, W - 24), Math.min(150, W - 24)];
    var best = null;

    function score(top, left, w) {
      var box = { top: top, bottom: top + h, left: left, right: left + w };
      var area = 0;
      for (var i = 0; i < obs.length; i++) area += overlapsArea(box, obs[i]);
      var d = Math.abs((box.top + box.bottom) / 2 - (r.top + r.bottom) / 2);
      return { top: top, left: left, w: w, area: area, d: d };
    }
    for (var wi = 0; wi < widths.length; wi++) {
      var w = widths[wi];
      var h = measure(w);
      var lefts = [Math.max(8, Math.min(W - w - 8, cx - w / 2)), 8, Math.max(8, W - w - 8)];
      for (var li = 0; li < lefts.length; li++) {
      var left = lefts[li];
      for (var top = bandTop; top + h <= bandBottom; top += 6) {
        var c = score(top, left, w);
        if (c.area === 0 && (!best || best.area !== 0 || c.d < best.d)) best = c;
        else if (c.area > 0 && (!best || (best.area > 0 && (c.area < best.area || (c.area === best.area && c.d < best.d))))) best = c;
        if (best && best.area === 0 && best.d < 40) break;
      }
      }
      if (best && best.area === 0) break;
    }
    if (!best || best.area > 0) {
      // مفيش مكان فاضي: الفقاعة تفضل طبقة فوق المحتوى في أول مساحة حرة، وماتزقّش الصفحة أبدًا
      var fw = Math.min(280, W - 24), fh = measure(fw);
      var ftop = Math.max(bandTop, Math.min(bandBottom - fh, Math.round(r.top - fh - 10)));
      if (ftop < bandTop) ftop = bandTop;
      var fleft = Math.max(8, Math.min(W - fw - 8, Math.round(cx - fw / 2)));
      var above0 = (ftop + fh / 2) < (r.top + r.bottom) / 2;
      tip.id = 'gh-tip-fixed';
      tip.classList.toggle('above', above0);
      styleTag().textContent = '#gh-tip-fixed{top:' + ftop + 'px !important;left:' + fleft + 'px !important;width:' + fw
        + 'px !important;max-width:' + fw + 'px !important}'
        + '#gh-tip-fixed .tip-arrow{display:none !important}';
      return 'pinned';
    }
    if (!best) return 'no-spot';
    var above = (best.top + h / 2) < (r.top + r.bottom) / 2;
    tip.id = 'gh-tip-fixed';
    tip.classList.toggle('above', above);
    var arrowLeft = Math.max(14, Math.min(best.w - 14, cx - best.left));
    styleTag().textContent = '#gh-tip-fixed{top:' + Math.round(best.top) + 'px !important;left:' + Math.round(best.left)
      + 'px !important;width:' + Math.round(best.w) + 'px !important;max-width:' + Math.round(best.w) + 'px !important}'
      + '#gh-tip-fixed .tip-arrow{left:' + Math.round(arrowLeft) + 'px !important;top:' + (above ? 'auto' : '-6px')
      + ' !important;bottom:' + (above ? '-6px' : 'auto') + ' !important}';
    return best.area === 0 ? 'ok' : 'partial:' + Math.round(best.area);
  }

  var HIDE_MS = 5000;
  function hideTip(tip) {
    if (!tip || !document.body.contains(tip)) { clearFix(); return; }
    if (tip.dataset && tip.dataset.ghHiding) return;
    if (tip.dataset) tip.dataset.ghHiding = '1';
    tip.classList.add('gh-tip-out');
    setTimeout(function () {
      if (document.body.contains(tip)) {
        try { tip.click(); } catch (e) {}          // يشغّل تنضيف التطبيق (بيرفع المؤقت بتاعه)
        if (document.body.contains(tip)) tip.remove();
      }
      clearFix();
      if (lastTip === tip) lastTip = null;
    }, 240);
  }

  var lastTip = null, lastTipId = '';
  function watch(tip) {
    if (tip.dataset && tip.dataset.ghTipHandled) return;   // مش نعيد معالجة نفس الفقاعة بعد ما نحرّكها
    if (tip.dataset) tip.dataset.ghTipHandled = '1';
    lastTip = tip; tip0 = tip;
    var text = (tip.querySelector('.tip-t') || tip).textContent;
    var id = idOf(text);
    lastTipId = id;
    if (readSeen()[id]) { tip.remove(); clearFix(); return; }
    mark(id);
    // بعد ما التطبيق يظبط مكانه، نظبطه إحنا كمان ونمنع أي تغطية للعنصر
    setTimeout(function () { if (document.body.contains(tip)) repair(tip, id); }, 30);
    setTimeout(function () { if (document.body.contains(tip)) repair(tip, id); }, 260);
    setTimeout(function () { hideTip(tip); }, HIDE_MS);
  }

  function boot() {
    loadTips();
    persist();
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var nodes = muts[i].addedNodes || [];
        for (var j = 0; j < nodes.length; j++) {
          var n = nodes[j];
          if (n.nodeType !== 1) continue;
          if (n.classList && n.classList.contains('tip')) { watch(n); continue; }
          var inner = n.querySelector ? n.querySelector('.tip') : null;
          if (inner) watch(inner);
        }
        var rem = muts[i].removedNodes || [];
        for (var k = 0; k < rem.length; k++) { if (rem[k].nodeType === 1 && (rem[k].classList && rem[k].classList.contains('tip'))) clearFix(); }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    // أول لمسة في أي مكان تقفل الفقاعة، والفقاعة نفسها مابتاخدش أي لمس (pointer-events:none في الـCSS)
    document.addEventListener('pointerdown', function () { if (lastTip) hideTip(lastTip); }, true);
    window.addEventListener('scroll', function () { if (lastTip && document.body.contains(lastTip)) repair(lastTip, lastTipId); }, { passive: true, capture: true });
    window.addEventListener('resize', function () { if (lastTip && document.body.contains(lastTip)) repair(lastTip, lastTipId); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) persist(); });
    window.addEventListener('hashchange', function () { clearFix(); setTimeout(persist, 400); });
  }

  /* ---------- فقاعة لميزة معيّنة (زي الأذان) بنفس الشكل ---------- */
  function showTip(id) {
    if (readSeen()[id]) return false;
    var v = (tipEls && tipEls[id]) || {};
    var a = v.anchor ? document.querySelector(v.anchor) : null;
    if (!a) return false;
    var el = document.createElement('div');
    el.className = 'tip';
    el.setAttribute('role', 'status');
    el.innerHTML = '<div class="tip-arrow"></div><div class="tip-t"></div>';
    el.querySelector('.tip-t').textContent = v.text || '';
    el.dataset.ghTipHandled = '1';   // عشان المراقب مايعالجهاش تاني ويشيلها
    document.body.appendChild(el);
    mark(id);
    lastTip = el; lastTipId = id; tip0 = el;
    el.addEventListener('click', function () { hideTip(el); });
    setTimeout(function () { if (document.body.contains(el)) repair(el, id); }, 40);
    setTimeout(function () { if (document.body.contains(el)) repair(el, id); }, 300);
    setTimeout(function () { hideTip(el); }, HIDE_MS);
    return true;
  }
  window.GHShowTip = showTip;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
