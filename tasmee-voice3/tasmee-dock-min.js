/* غيث الرحمن — لوحة التسميع قابلة للطي
   الافتراضي مطوية لسطر واحد عشان صفحة المصحف تكبر، ودوسة على السطر تفتحها كاملة
   (السورة والنطاق والقارئ + الأزرار). الحالة بتتحفظ على الجهاز. */
(function () {
  'use strict';
  if (window.GhTasmeeDockMin) return;
  window.GhTasmeeDockMin = 1;

  var KEY = 'gh.tas.dock';
  var timer = null;

  function state() { try { return localStorage.getItem(KEY) || 'min'; } catch (e) { return 'min'; } }
  function setState(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function label(dock) {
    var sel = dock.querySelector('.range-box select');
    var sur = '';
    if (sel && sel.options && sel.options[sel.selectedIndex]) {
      sur = (sel.options[sel.selectedIndex].textContent || '').replace(/^[\d٠-٩]+\.\s*/, '').trim();
    }
    var lbl = dock.querySelector('.page-lbl');
    var t = lbl ? (lbl.textContent || '').trim() : '';
    return (sur ? 'سورة ' + sur : 'التسميع') + (t ? ' • ' + t : '');
  }

  function ensure() {
    if (!/^#\/tasmee/.test(location.hash || '')) return;
    var dock = document.querySelector('.tasmee-dock');
    if (!dock) return;
    var bar = dock.querySelector('.gh-dock-bar');
    if (!bar) {
      bar = document.createElement('button');
      bar.type = 'button';
      bar.className = 'gh-dock-bar';
      bar.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var next = dock.classList.contains('gh-dock-min') ? 'full' : 'min';
        setState(next);
        apply(dock);
      });
      dock.insertBefore(bar, dock.firstChild);
    }
    var t = label(dock);
    if (bar.getAttribute('data-t') !== t) { bar.setAttribute('data-t', t); bar.textContent = ''; }
    apply(dock);
  }

  function apply(dock) {
    var min = state() === 'min';
    var changed = dock.classList.contains('gh-dock-min') !== min;
    dock.classList.toggle('gh-dock-min', min);
    var bar = dock.querySelector('.gh-dock-bar');
    if (!bar) return;
    var t = label(dock);
    var txt = (min ? '⌃  ' : '⌄  ') + t;
    if (bar.textContent !== txt) bar.textContent = txt;
    bar.setAttribute('aria-expanded', min ? 'false' : 'true');
    if (changed && window.GhReviewPageFix) {
      /* مفيش refit: بنعيد حساب التكبير من نفس الأساس على المساحة الجديدة */
      setTimeout(function () { window.GhReviewPageFix.enlargeAll(); }, 60);
      setTimeout(function () { window.GhReviewPageFix.enlargeAll(); }, 400);
    }
  }

  function boot() {
    ensure();
    if (timer) clearInterval(timer);
    timer = setInterval(ensure, 600);
    window.addEventListener('hashchange', function () { setTimeout(ensure, 200); });
  }

  window.GhTasmeeDockMin = { refresh: ensure };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
