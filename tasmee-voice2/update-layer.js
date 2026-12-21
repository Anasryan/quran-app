/* إشعار النسخة الجديدة: بيقارن رقم النسخة اللي جوه التطبيق بالرقم اللي في version.json */
(function () {
  'use strict';

  // لازم يطابق VERSION اللي في sw.js
  var APP_VERSION = '159';
  var FILE_URL = 'version.json';
  var CACHE_KEY = 'gh.update.info';
  var DISMISS_KEY = 'gh.update.dismissed';

  var bar = null;

  function readCache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { return null; }
  }
  function writeCache(o) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(o)); } catch (e) {}
  }
  function num(v) {
    var n = parseInt(String(v == null ? '' : v).replace(/[^0-9]/g, ''), 10);
    return isNaN(n) ? 0 : n;
  }
  function dismissedVersion() {
    try { return localStorage.getItem(DISMISS_KEY) || ''; } catch (e) { return ''; }
  }
  function remove() {
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    bar = null;
  }

  // النسخة الأحدث + لينك التحميل، أو null لو مفيش تحديث
  function currentInfo() {
    var info = readCache();
    if (!info || typeof info !== 'object') return null;
    var server = num(info.version);
    var apk = String(info.apk_url || '').trim();
    if (!server || !apk) return null;
    if (server <= num(APP_VERSION)) return null;
    return { server: server, apk: apk, notes: String(info.notes || '') };
  }

  // صف في الإعدادات: بيظهر بس لما يكون فيه نسخة أحدث، ويفضل متاح حتى لو الشريط اتقفل
  function addSettingsRow() {
    if ((location.hash || '').indexOf('#/settings') !== 0) return;
    var view = document.querySelector('main.view');
    if (!view) return;
    var info = currentInfo();
    var existing = view.querySelector('[data-gh-update-row]');
    if (!info) { if (existing) existing.parentNode.removeChild(existing); return; }
    if (existing) {
      if (existing.getAttribute('href') !== info.apk) existing.setAttribute('href', info.apk);
      return;
    }
    var a = document.createElement('a');
    a.className = 'setting-row';
    a.setAttribute('data-gh-update-row', '1');
    a.href = info.apk;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.style.cssText = 'text-decoration:none;color:inherit';

    var box = document.createElement('div');
    var lbl = document.createElement('div');
    lbl.className = 'lbl';
    lbl.textContent = 'تحديث التطبيق';
    var sub = document.createElement('div');
    sub.className = 'sub';
    sub.textContent = 'فيه نسخة أحدث — اضغط للتنزيل';
    box.appendChild(lbl);
    box.appendChild(sub);

    var chev = document.createElement('div');
    chev.style.cssText = 'opacity:.45;font-size:18px';
    chev.textContent = '›';

    a.appendChild(box);
    a.appendChild(chev);
    view.appendChild(a);
  }

  function show(info) {
    if (!info || typeof info !== 'object') return;
    var server = num(info.version);
    var apk = String(info.apk_url || '').trim();
    if (!server || !apk) return;              // مفيش لينك تحميل: مفيش شريط
    if (server <= num(APP_VERSION)) return;    // اللي معانا أحدث أو زي السيرفر
    if (dismissedVersion() === String(server)) return; // اتقفل قبل كده للنسخة دي

    var host = document.querySelector('main.view') || document.body;
    remove();

    bar = document.createElement('div');
    bar.className = 'gh-update-bar';
    bar.setAttribute('role', 'status');

    var tx = document.createElement('div');
    tx.className = 'gh-update-tx';
    tx.textContent = 'فيه نسخة جديدة من التطبيق';
    if (info.notes) {
      var sub = document.createElement('div');
      sub.className = 'gh-update-sub';
      sub.textContent = String(info.notes).slice(0, 140);
      tx.appendChild(sub);
    }

    var go = document.createElement('a');
    go.className = 'gh-update-go';
    go.textContent = 'نزّل';
    go.href = apk;
    go.setAttribute('rel', 'noopener noreferrer');

    var x = document.createElement('button');
    x.className = 'gh-update-x';
    x.setAttribute('type', 'button');
    x.setAttribute('aria-label', 'إغلاق');
    x.textContent = '×';
    x.addEventListener('click', function () {
      try { localStorage.setItem(DISMISS_KEY, String(server)); } catch (e) {}
      remove();
    });

    bar.appendChild(tx);
    bar.appendChild(go);
    bar.appendChild(x);
    host.insertBefore(bar, host.firstChild);
  }

  function load() {
    // القيمة المتخزنة تظهر فورًا (ولو النت واقف تفضل هي)، وبعدها بنحاول نحدّثها
    var cached = readCache();
    if (cached) show(cached);
    if (typeof fetch !== 'function') return;
    fetch(FILE_URL + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || typeof j !== 'object') return;
        writeCache(j);
        show(j);
      })
      .catch(function () { /* من غير نت: القيمة المتخزنة هي اللي ظاهرة */ });
  }

  function sync() {
    if (!bar || !document.body.contains(bar)) {
      var info = readCache();
      if (info) show(info);
    }
    addSettingsRow();
  }

  function boot() {
    // التنقّل بيعيد بناء main.view، فنرجّع الشريط والصف مكانهم
    if (window.MutationObserver) {
      var t = null;
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = null; sync(); }, 300);
      }).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener('hashchange', function () { setTimeout(sync, 0); }, true);
    load();
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
