/* غيث الرحمن — «أكمل من حيث كنت»
   الموضع بيتحفظ كسورة:آية من اللي ظاهر فعلاً في الشاشة (مش أول آية في الصفحة)،
   ومؤشر القراءة ومؤشر المراجعة منفصلين عن بعض. */
(function () {
  'use strict';
  var K_READ = 'gh.cursor.read', K_REV = 'gh.cursor.review', K_SURF = 'gh.cursor.surface';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }

  var names = null, pageMap = null, loading = false, waiting = [];
  function loadData(cb) {
    if (names && pageMap) { if (cb) cb(); return; }
    if (cb) waiting.push(cb);
    if (loading) return;
    loading = true;
    var left = 2;
    function done() { if (--left === 0) { loading = false; var q = waiting.splice(0); for (var i = 0; i < q.length; i++) { try { q[i](); } catch (e) {} } } }
    fetch('./data/meta.json').then(function (r) { return r.json(); }).then(function (d) {
      names = {}; (d.chapters || []).forEach(function (c) { names[c.id] = c.name_arabic; }); done();
    }).catch(done);
    fetch('./data/pagemap.json').then(function (r) { return r.json(); }).then(function (d) { pageMap = d.pages || {}; done(); }).catch(done);
  }
  function pageOf(s, a) {
    if (!pageMap) return null;
    var lo = 1, hi = 604, best = 1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1, st = pageMap[mid];
      if (!st) { hi = mid - 1; continue; }
      if (st.s < s || (st.s === s && st.a <= a)) { best = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return best;
  }
  function nameOf(s) { return (names && names[s]) || ('سورة ' + ar(s)); }
  function scrollToAyah(s, a) {
    var el = document.querySelector('#view .mw[data-key="' + s + ':' + a + '"]');
    if (!el) return false;
    var r = el.getBoundingClientRect(), target = window.innerHeight * 0.30;
    if (Math.abs(r.top - target) > 8) window.scrollBy(0, r.top - target);
    return true;
  }

  /* الموضع الفعلي: أول كلمة تحت خط القراءة (٣٠٪ من الشاشة) */
  function visibleAyah() {
    var nodes = document.querySelectorAll('#view .mw[data-key]');
    if (!nodes.length) return null;
    var line = window.innerHeight * 0.3, best = null, bestD = 1e9;
    for (var i = 0; i < nodes.length; i++) {
      var r = nodes[i].getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) continue;
      var d = Math.abs(r.top - line);
      if (d <= bestD) { bestD = d; best = nodes[i]; }
    }
    if (!best) best = nodes[0];
    var k = (best.dataset.key || '').split(':');
    if (k.length < 2) return null;
    return { s: +k[0], a: +k[1] };
  }
  function surface() { return get(K_SURF, 'read'); }
  function setSurface(v) { set(K_SURF, v); }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function keyOf(surf) { return surf === 'review' ? K_REV : K_READ; }

  function write(v) {
    if (!v) return;
    loadData(function () {
      var rec = { s: v.s, a: v.a, page: pageOf(v.s, v.a), ts: Date.now(), day: stamp() };
      var k = keyOf(surface());
      var prev = get(k, null);
      if (prev && prev.s === rec.s && prev.a === rec.a) { prev.ts = rec.ts; prev.day = rec.day; rec = prev; }
      set(k, rec);
      paint();
    });
  }
  function save() {
    if (!/^#\/(read|readpage|mpage)/.test(location.hash || '')) return;
    write(visibleAyah());
  }
  /* الموضع الدقيق: الآية اللي داس عليها أو وقف عندها فعلاً */
  function tapAyah(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var w = t.closest('.mw[data-key]');
    if (!w) return;
    var k = (w.dataset.key || '').split(':');
    if (k.length < 2 || isNaN(+k[0]) || isNaN(+k[1])) return;
    write({ s: +k[0], a: +k[1] });
  }

  function whenText(rec) {
    if (!rec || !rec.day) return '';
    if (rec.day === stamp()) return 'وقفت هنا النهارده';
    var d = new Date(rec.ts || Date.now());
    var m = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return 'آخر موضع ' + ar(d.getDate()) + ' ' + m[d.getMonth()];
  }
  function posLine(rec) { return nameOf(rec.s) + ' — آية ' + ar(rec.a) + (rec.page ? ' (صفحة ' + ar(rec.page) + ')' : ''); }
  function buildCard(rec, opts, surf) {
    var c = el('<div class="card resume gh-resume">' +
      '<div><div class="h" style="margin:0">' + opts.title + '</div>' +
      '<div class="big">' + posLine(rec) + '</div>' +
      '<div class="muted">' + (opts.note || whenText(rec)) + '</div></div>' +
      '<button class="btn" style="width:auto;padding:11px 22px">كمّل</button></div>');
    c.querySelector('.btn').addEventListener('click', function () { setSurface(surf); location.hash = '#/read/' + rec.s + '/' + rec.a; });
    return c;
  }

  function paint() {
    var h = location.hash || '', view = document.getElementById('view');
    if (!view) return;
    if (/^#\/review\/reading/.test(h)) {
      if (view.querySelector('.gh-resume')) return;
      var rr = get(K_READ, null); if (!rr) return;
      var card = buildCard(rr, { title: 'كمّل من حيث كنت', note: whenText(rr) + ' • من نفس الآية' }, 'read');
      var own = view.querySelector('.card.resume:not(.gh-resume)');
      if (own) { own.parentNode.insertBefore(card, own); own.style.display = 'none'; }
      else view.insertBefore(card, view.firstChild);
    } else if (/^#\/review\/review(\/|$)/.test(h)) {
      if (view.querySelector('.gh-resume')) return;
      var rv = get(K_REV, null); if (!rv) return;
      var note = (rv.day === stamp()) ? 'من ورد النهارده' : whenText(rv);
      view.insertBefore(buildCard(rv, { title: 'كمّل ورد المراجعة من حيث وقفت', note: note }, 'review'), view.firstChild);
    }
  }

  var prevHash = '', firstRun = true;
  function onHash() {
    var h = location.hash || '', p = prevHash || '';
    var isMushaf = /^#\/(read|readpage|mpage)/.test(h);
    if (/^#\/review\/review(\/|$)/.test(h)) setSurface('review');
    else if (/^#\/review\/reading/.test(h)) setSurface('read');
    else if (isMushaf && !/^#\/(read|readpage|mpage)/.test(p)) {
      setSurface(/^#\/review\/review/.test(p) ? 'review' : 'read');
    }
    prevHash = h;
    var m = h.match(/^#\/read\/(\d+)\/(\d+)/);
    if (m && !firstRun) {
      var t = { s: +m[1], a: +m[2] };
      setTimeout(function () { write(t); scrollToAyah(t.s, t.a); }, 1300);
      setTimeout(function () { scrollToAyah(t.s, t.a); }, 2600);
      setTimeout(function () { scrollToAyah(t.s, t.a); }, 4200);
      setTimeout(function () { scrollToAyah(t.s, t.a); }, 6000);
    }
    firstRun = false;
    setTimeout(paint, 300); setTimeout(paint, 1000);
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    setTimeout(function () { ticking = false; save(); }, 500);
    clearTimeout(window.__ghSave2);
    window.__ghSave2 = setTimeout(function () { save(); }, 1700);
  }, true);
  document.addEventListener('pointerdown', tapAyah, true);
  document.addEventListener('touchstart', tapAyah, true);
  window.addEventListener('hashchange', onHash);
  document.addEventListener('DOMContentLoaded', function () { loadData(); onHash(); });
  setInterval(function () { paint(); }, 4000);
  if (document.readyState !== 'loading') { loadData(); onHash(); }
})();
