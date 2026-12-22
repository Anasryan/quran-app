/* غيث الرحمن — شاشة دليل الاستخدام
   الباندل بينده __guidePage وهي مش موجودة فيه، فالشاشة كانت بتطلع «حصل خطأ في التحميل».
   هنا بنعرّفها: مختصر، أقسام أساسية بس، من data/guide.json. */
(function () {
  'use strict';
  if (window.__guidePage) return;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }

  window.__guidePage = function (host) {
    return fetch('./data/guide.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      host.innerHTML = '';
      if (!d) {
        host.appendChild(el('<div class="card muted">مقدرتش أحمّل الدليل. افتح الصفحة مرة وأنت متصل بالإنترنت.</div>'));
        return { title: 'دليل الاستخدام', back: '#/settings' };
      }
      if (d.intro) host.appendChild(el('<div class="card muted">' + esc(d.intro) + '</div>'));
      (d.sections || []).forEach(function (s) {
        var card = el('<div class="card"><h3 style="margin:0 0 8px">' + esc(s.title) + '</h3></div>');
        var lines = s.lines || s.steps || [];
        lines.forEach(function (l) { card.appendChild(el('<p style="margin:6px 0">' + esc(l) + '</p>')); });
        host.appendChild(card);
      });
      return { title: 'دليل الاستخدام', back: '#/settings' };
    }).catch(function () {
      host.innerHTML = '<div class="empty-note">مقدرتش أحمّل الدليل. افتح الصفحة مرة وأنت متصل بالإنترنت.</div>';
      return { title: 'دليل الاستخدام', back: '#/settings' };
    });
  };
})();
