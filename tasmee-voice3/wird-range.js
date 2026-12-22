/* غيث الرحمن — «اقرأ نطاق محدد» في شاشة القراءة (المراجعة ← قراءة)
   زرار ظاهر: تكتب من صفحة كام لصفحة كام، وهو يظبّط الورد ويفتح المصحف على صفحة البداية.
   مابنغيّرش شكل المصحف ولا منطق الورد نفسه — بنستخدم نفس حقول التطبيق. */
(function () {
  'use strict';
  if (window.GhWirdRange) return;
  window.GhWirdRange = 1;

  var KEY = 'gh.wird.range';
  var MAXP = 604;
  var pagemap = null, timer = null;

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  function loadMap() {
    if (pagemap) return Promise.resolve(pagemap);
    return fetch('./data/pagemap.json').then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { pagemap = d && d.pages ? d.pages : {}; return pagemap; })
      .catch(function () { pagemap = {}; return pagemap; });
  }

  function saved() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && v.from && v.to) return v; } catch (e) {}
    return { from: 1, to: 5 };
  }
  function save(from, to) { try { localStorage.setItem(KEY, JSON.stringify({ from: from, to: to })); } catch (e) {} }

  function num(v, lo, hi) { v = Math.round(+v || lo); return Math.max(lo, Math.min(hi, v)); }

  function openRange(from, to) {
    var card = document.querySelector('#wAmt');
    if (!card) return;
    var amt = document.querySelector('#wAmt');
    var unit = document.querySelector('#wUnit');
    var start = document.querySelector('#wStart');
    var btn = amt.closest('.card').querySelector('.btn');
    amt.value = String(to - from + 1);
    if (unit) unit.value = 'pages';
    if (start) start.value = String(from);
    save(from, to);
    loadMap().then(function (m) {
      var p = m[String(from)] || { s: 1, a: 1 };
      try { if (btn) btn.click(); } catch (e) {}
      setTimeout(function () {
        location.hash = '#/read/' + p.s + '/' + p.a;
      }, 250);
    });
  }

  function build() {
    var card = document.createElement('div');
    card.className = 'card gh-wird-range';
    card.innerHTML =
      '<div class="h">اقرأ نطاق محدد</div>' +
      '<div class="muted" style="margin:6px 0 10px">اكتب الصفحتين وهو يظبط الورد ويفتح لك المصحف على صفحة البداية.</div>' +
      '<div class="picker-row" style="margin-bottom:8px">' +
        '<label class="lbl-s" style="flex:1;margin:0">من صفحة' +
          '<input type="number" class="picker gh-wr-from" min="1" max="' + MAXP + '" style="margin-top:4px">' +
        '</label>' +
        '<label class="lbl-s" style="flex:1;margin:0">إلى صفحة' +
          '<input type="number" class="picker gh-wr-to" min="1" max="' + MAXP + '" style="margin-top:4px">' +
        '</label>' +
      '</div>' +
      '<button class="btn gh-wr-go" type="button"></button>';
    var f = card.querySelector('.gh-wr-from');
    var t = card.querySelector('.gh-wr-to');
    var go = card.querySelector('.gh-wr-go');
    var s = saved();
    f.value = String(s.from); t.value = String(s.to);

    function label() {
      var a = num(f.value, 1, MAXP), b = num(t.value, a, MAXP);
      go.textContent = 'اقرأ من صفحة ' + ar(a) + ' لصفحة ' + ar(b);
    }
    f.addEventListener('input', label);
    t.addEventListener('input', label);
    go.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var a = num(f.value, 1, MAXP), b = num(t.value, a, MAXP);
      f.value = String(a); t.value = String(b);
      openRange(a, b);
    });
    label();
    return card;
  }

  function ensure() {
    if (!/^#\/review/.test(location.hash || '')) return;
    var amt = document.querySelector('#wAmt');
    if (!amt) return;
    var host = amt.closest('.card');
    if (!host) return;
    if (document.querySelector('.gh-wird-range')) return;
    host.parentNode.insertBefore(build(), host);
  }

  function boot() {
    ensure();
    if (timer) clearInterval(timer);
    timer = setInterval(ensure, 800);
    window.addEventListener('hashchange', function () { setTimeout(ensure, 300); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
