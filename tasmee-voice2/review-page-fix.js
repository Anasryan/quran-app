/* غيث الرحمن — شاشة مراجعة الصفحة والتسميع:
   ١) صفحة المصحف تاخد مساحة أكبر (في الشاشتين دول بس — وضع القراءة زي ما هو)
   ٢) شيل زرار «اخفي كل الصفحة / ورّي كل الصفحة»
   ٣) الصفحة تظهر فورًا من غير أنيميشن صعود */
(function () {
  'use strict';
  if (window.GhReviewPageFix) return;
  window.GhReviewPageFix = 1;

  var timer = null, lastKey = '';

  function routeKey() {
    var h = location.hash || '';
    if (h.indexOf('#/tasmee') === 0) return 'tasmee';
    if (h.indexOf('#/mpage') === 0) return 'reviewpage';
    return '';
  }

  function killAnim() {
    var style = document.getElementById('gh-noanim');
    if (style) return;
    style = document.createElement('style');
    style.id = 'gh-noanim';
    style.textContent =
      'body.gh-wide #view .page-pane,body.gh-wide #view .mpage,body.gh-wide #view .reader,body.gh-wide #view .pane-peek' +
      '{animation:none !important;transition:none !important;transform:none !important;opacity:1 !important}' +
      'body.gh-wide #view .mpage.pending{visibility:visible !important}' +
      'body.gh-wide #view{padding-left:2px !important;padding-right:2px !important}' +
      'body.gh-wide #view .reader{max-width:none !important}' +
      '.gh-pg-menu{position:fixed;z-index:9000;display:flex;gap:8px;padding:8px;border-radius:14px;' +
      'background:var(--bg-soft,#fbf8f1);border:1px solid var(--line,rgba(0,0,0,.12));box-shadow:0 8px 24px rgba(0,0,0,.25)}' +
      '.gh-pg-menu button{min-height:36px;padding:6px 14px;border-radius:999px;border:0;font-size:13px;font-weight:600;' +
      'background:var(--accent,#134d34);color:#fff}' +
      '.gh-pg-menu button.gh-pg-show{background:var(--card,#fff);color:var(--ink,#26221a);border:1px solid var(--line,rgba(0,0,0,.12))}';
    (document.head || document.documentElement).appendChild(style);
  }

  function dropRevealChip() {
    var btns = [].slice.call(document.querySelectorAll('button, .chip'));
    for (var i = 0; i < btns.length; i++) {
      var t = (btns[i].textContent || '').trim();
      if (t === 'اخفي كل الصفحة' || t === 'ورّي كل الصفحة') {
        btns[i].style.display = 'none';
        btns[i].setAttribute('aria-hidden', 'true');
      }
    }
    var hints = [].slice.call(document.querySelectorAll('div.muted.center'));
    for (var j = 0; j < hints.length; j++) {
      var h = (hints[j].textContent || '');
      if (h.indexOf('اضغط أي كلمة تخفيها') === 0) hints[j].style.display = 'none';
    }
  }

  function menu() {
    var m = document.querySelector('.gh-pg-menu');
    if (!m) {
      m = document.createElement('div');
      m.className = 'gh-pg-menu';
      m.innerHTML = '<button type="button" class="gh-pg-hide">إخفاء الصفحة</button>' +
                    '<button type="button" class="gh-pg-show">إظهار الصفحة</button>';
      m.addEventListener('click', function (e) {
        var b = e.target;
        if (!b || b.tagName !== 'BUTTON') return;
        e.preventDefault(); e.stopPropagation();
        var pane = document.querySelector('.mpage');
        var words = pane ? pane.querySelectorAll('.mw') : [];
        var hide = b.classList.contains('gh-pg-hide');
        for (var i = 0; i < words.length; i++) words[i].classList.toggle('hid', hide);
        m.remove();
      });
      document.body.appendChild(m);
    }
    return m;
  }

  document.addEventListener('click', function (e) {
    if (routeKey() !== 'reviewpage') return;
    var m = document.querySelector('.gh-pg-menu');
    var t = e.target;
    if (m && !m.contains(t)) { m.remove(); return; }
    if (t.closest && t.closest('.mw, .mnum, button, a, input, select, .appbar, .bottomnav')) return;
    var mm = menu();
    var x = Math.max(10, Math.min(window.innerWidth - 240, (e.clientX || 40) - 20));
    var y = Math.max(10, Math.min(window.innerHeight - 70, (e.clientY || 120) - 10));
    mm.style.left = x + 'px';
    mm.style.top = y + 'px';
  }, true);

  /* تكبير صفحة المصحف في الشاشتين دول بس.
     بنحسب من القيم الحالية نفسها (مش من أساس محفوظ) عشان النتيجة تستقر مهما حصل fit. */
  function enlarge(p) {
    if (!p) return;
    var cs = getComputedStyle(p);
    var mfs = parseFloat(cs.getPropertyValue('--mfs'));
    var mfw = parseFloat(cs.getPropertyValue('--mfw'));
    var mlh = parseFloat(cs.getPropertyValue('--mlh'));
    if (!mfs || !mfw || !mlh) return;
    var lines = p.querySelectorAll('.mline');
    var Q = lines.length + (p.querySelector('.mbism') ? 1 : 0);
    if (!Q) return;
    var reader = p.closest('.reader');
    var rw = reader ? reader.clientWidth : 0;
    var availW = Math.max(rw, window.innerWidth - 8) - 6;
    var dock = document.querySelector('.tasmee-dock');
    var dockH = dock ? dock.getBoundingClientRect().height : 0;
    var top = p.getBoundingClientRect().top;
    var availH = window.innerHeight - top - dockH - 16;
    var f = Math.min(availW / mfw, availH / (Q * mlh), 1.7);
    if (!(f > 1.03)) return;
    p.style.setProperty('--mfs', (mfs * f).toFixed(2) + 'px');
    p.style.setProperty('--mlh', (mlh * f).toFixed(2) + 'px');
    p.style.setProperty('--mfw', Math.ceil(mfw * f) + 'px');
  }

  var watched = typeof WeakSet === 'function' ? new WeakSet() : null;
  function watch(p) {
    if (!watched || watched.has(p) || !window.MutationObserver) return;
    watched.add(p);
    var mo = new MutationObserver(function () {
      if (p.__ghBusy) return;
      p.__ghBusy = 1;
      requestAnimationFrame(function () { p.__ghBusy = 0; enlarge(p); });
    });
    mo.observe(p, { attributes: true, attributeFilter: ['style'] });
  }

  function enlargeAll() {
    var ps = document.querySelectorAll('.mpage');
    for (var i = 0; i < ps.length; i++) { enlarge(ps[i]); watch(ps[i]); }
  }

  function refit() {
    var ps = document.querySelectorAll('.mpage');
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      try { if (p.__fitNow) p.__fitNow(); else if (p.__fit) p.__fit(); } catch (e) {}
    }
    setTimeout(enlargeAll, 60);
    setTimeout(enlargeAll, 900);
    setTimeout(enlargeAll, 1700);
    try { window.dispatchEvent(new Event('mzoom')); } catch (e) {}
  }

  function clearBase() {
    var ps = document.querySelectorAll('.mpage');
    for (var i = 0; i < ps.length; i++) { try { delete ps[i].dataset.ghBase; } catch (e) {} }
  }
  window.GhReviewPageFix = { refit: refit, enlargeAll: enlargeAll, clearBase: clearBase };

  function tick() {
    var key = routeKey();
    if (key !== lastKey) {
      lastKey = key;
      document.body.classList.toggle('gh-wide', !!key);
      if (key) setTimeout(refit, 60);
    }
    if (key) {
      enlargeAll();
      var had = document.querySelector('button.chip[style*="none"]');
      dropRevealChip();
      if (!had) setTimeout(refit, 120);
      setTimeout(enlargeAll, 900);
      setTimeout(enlargeAll, 1600);
    }
  }

  function boot() {
    killAnim();
    tick();
    if (timer) clearInterval(timer);
    timer = setInterval(tick, 400);
    window.addEventListener('hashchange', function () { setTimeout(tick, 30); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
