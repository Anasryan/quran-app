/* غيث الرحمن — تنبيه المتصفح الداخلي
   لو الصفحة مفتوحة من ويب-فيو تطبيق (تلجرام، فيسبوك، انستجرام، واتساب…)، بنعرض سطر واحد
   فيه زرار «افتح في المتصفح». مش بنمنع الاستخدام ومش بنقفل الصفحة — بنسيب المستخدم يختار. */
(function () {
  'use strict';

  var KEY = 'gh.inapp.dismissed';
  var UA = navigator.userAgent || '';

  function inApp() {
    if (/Telegram|TelegramBot/i.test(UA)) return 'تلجرام';
    if (/FBAN|FBAV|FB_IAB/i.test(UA)) return 'فيسبوك';
    if (/Instagram/i.test(UA)) return 'انستجرام';
    if (/Line\//i.test(UA)) return 'لاين';
    if (/WhatsApp/i.test(UA)) return 'واتساب';
    if (/MicroMessenger/i.test(UA)) return 'وي تشات';
    if (/Twitter/i.test(UA)) return 'تويتر';
    if (window.TelegramWebviewProxy) return 'تلجرام';
    return '';
  }

  function dismissed() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  function externalUrl() {
    var u = location.href;
    if (/Android/i.test(UA)) return 'intent://' + u.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end';
    if (/iPhone|iPad|iPod/i.test(UA)) return 'x-safari-' + u.replace(/^https:/, 'https:');
    return u;
  }

  function show(where) {
    if (dismissed()) return;
    if (document.getElementById('gh-inapp')) return;
    var bar = document.createElement('div');
    bar.id = 'gh-inapp';
    bar.setAttribute('role', 'note');
    bar.innerHTML = '<span class="gh-inapp-t">الظاهر إنك بتفتح من ' + where + '. لو الصفحة مش مظبوطة، افتحها في المتصفح.</span>'
      + '<a class="gh-inapp-b" href="' + externalUrl().replace(/"/g, '&quot;') + '" rel="noopener">افتح في المتصفح</a>'
      + '<button class="gh-inapp-x" aria-label="إغلاق التنبيه">×</button>';
    document.body.appendChild(bar);
    bar.querySelector('.gh-inapp-x').addEventListener('click', function () {
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      bar.remove();
    });
  }

  var where = inApp();
  if (!where) return;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { show(where); });
  } else {
    show(where);
  }
})();
