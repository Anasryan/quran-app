/* غيث الرحمن — نوع الغلط لكل كلمة في التسميع
   دوسة على كلمة في التسميع بتعلّمها غلط (التطبيق بيعمل ده). هنا بنضيف شريط صغير فوق الكلمة
   يحدد نوع الغلط: تشكيل / تجويد / كلمة غلط. النوع بيتحفظ لكل كلمة وبيتلّون بيه علامة الكلمة. */
(function () {
  'use strict';
  if (window.__ghTasmeeTypes) return; window.__ghTasmeeTypes = 1;

  var K = 'gh.tasmee.types';
  var TYPES = [
    { id: 'word', label: 'اللفظ غلط' },
    { id: 'pron', label: 'النطق غلط' },
    { id: 'tajweed', label: 'تجويد' },
    { id: 'forgot', label: 'مفتكرتش الكلمة' }
  ];

  function read() {
    try { return JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { return {}; }
  }
  function write(m) { try { localStorage.setItem(K, JSON.stringify(m)); } catch (e) {} }

  function pane() { return document.querySelector('.tasmee-dock') ? document.querySelector('.reader .mpage') : null; }

  function apply() {
    var p = pane();
    if (!p) return;
    var m = read();
    p.querySelectorAll('.mw[data-id]').forEach(function (w) {
      var id = w.getAttribute('data-id'), t = m[id];
      w.classList.remove('gh-t-tashkeel', 'gh-t-tajweed', 'gh-t-word', 'gh-t-pron', 'gh-t-forgot');
      if (t && w.classList.contains('err')) w.classList.add('gh-t-' + t);
    });
  }

  /* ---------- الشريط ---------- */
  var chip = null, chipFor = null, hideT = null;
  function close() {
    if (chip && chip.parentNode) chip.parentNode.removeChild(chip);
    chip = null; chipFor = null;
    clearTimeout(hideT);
  }
  function arm() {
    clearTimeout(hideT);
    hideT = setTimeout(close, 4500);
  }

  function open(wordEl) {
    close();
    var id = wordEl.getAttribute('data-id');
    var m = read();
    chip = document.createElement('div');
    chip.className = 'gh-tt';
    chip.setAttribute('dir', 'rtl');
    TYPES.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gh-tt-b gh-tt-' + t.id + (m[id] === t.id ? ' on' : '');
      b.textContent = t.label;
      b.addEventListener('click', function (ev) {
        ev.stopPropagation(); ev.preventDefault();
        var mm = read();
        if (mm[id] === t.id) delete mm[id]; else mm[id] = t.id;
        write(mm);
        apply();
        close();
      });
      chip.appendChild(b);
    });
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'gh-tt-x';
    x.setAttribute('aria-label', 'اقفل');
    x.textContent = '×';
    x.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); close(); });
    chip.appendChild(x);
    document.body.appendChild(chip);

    var r = wordEl.getBoundingClientRect();
    var w = chip.offsetWidth, h = chip.offsetHeight;
    var left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    var top = r.top - h - 8;
    if (top < 70) top = r.bottom + 8;
    chip.style.left = Math.round(left) + 'px';
    chip.style.top = Math.round(top) + 'px';
    chipFor = id;
    arm();
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (chip && chip.contains(t)) return;
    var w = t && t.closest ? t.closest('.reader .mpage .mw[data-id]') : null;
    if (!w) { close(); return; }
    if (!document.querySelector('.tasmee-dock')) return;
    // التطبيق بيعلّم الكلمة في نفس الدوسة، فبنستنى لحظة وبنشوف حالتها
    setTimeout(function () {
      if (!w.classList.contains('err')) { close(); return; }
      open(w);
    }, 30);
  }, true);

  document.addEventListener('pointerdown', function (ev) {
    if (chip && !chip.contains(ev.target)) close();
  }, true);

  window.addEventListener('scroll', function () { if (chip) close(); }, true);
  window.addEventListener('hashchange', function () { close(); setTimeout(apply, 200); }, true);

  function boot() {
    if (window.MutationObserver) {
      var t = null;
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = null; apply(); }, 150);
      }).observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
    }
    apply();
    try { window.__ghTasmeeTypesApi = { apply: apply, open: open, types: TYPES }; } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
