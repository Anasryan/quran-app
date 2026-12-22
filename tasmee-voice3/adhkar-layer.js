/* غيث الرحمن — شاشة أذكار المسلم (طبقة مستقلة فوق المنشور)
   تاييل في الرئيسية + شاشة على #/adhkar + مفتاحين: «الأساسية بس» و«الصحيح بس».
   v2: عدّاد باللمس، نسخ للذكر والحديث، زرار الحديث، الفائدة بخط صغير،
   ومن غير عنوان مكرر فوق كل ذكر. */
(function () {
  'use strict';
  /* نحتفظ بالمسار الأصلي قبل ما راوتر التطبيق يحوّل أي مسار مش معروف لـ #/home */
  try { if (!window.__GH_ENTRY_HASH) window.__GH_ENTRY_HASH = location.hash || ''; } catch (e) {}

  var DATA_URL = './data/adhkar.json';
  var K_BASIC = 'gh.adhkar.basic';
  var K_SAHIH = 'gh.adhkar.sahih';
  var K_COUNTS = 'gh.adh.c';

  var BASIC_LABELS = [
    'آية الكرسي', 'آخر آيتين من سورة البقرة', 'المعوذات', 'سيد الاستغفار',
    'أصبحنا وأصبح الملك لله', 'اللهم بك أصبحنا', 'بسم الله الذي لا يضر',
    'يا حي يا قيوم', 'رضيت بالله', 'أعوذ بكلمات الله التامات',
    'سبحان الله وبحمده عدد خلقه', 'سبحان الله وبحمده',
    'لا إله إلا الله وحده لا شريك له', 'أستغفر الله وأتوب إليه'
  ];

  var state = { data: null, section: 'sabah', basic: false, sahih: false };

  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v === '1'; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) {} }

  function readCounts() { try { return JSON.parse(localStorage.getItem(K_COUNTS) || '{}') || {}; } catch (e) { return {}; } }
  function writeCounts(m) { try { localStorage.setItem(K_COUNTS, JSON.stringify(m)); } catch (e) {} }

  function cleanCount(c) {
    var t = String(c == null ? '' : c);
    var i = t.indexOf('·');
    if (i > -1) t = t.slice(0, i);
    return t.trim();
  }

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function toAr(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function toEn(s) { return String(s).replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); }); }
  function targetOf(c) {
    var m = toEn(cleanCount(c)).match(/\d+/);
    return m ? parseInt(m[0], 10) : 0;
  }

  function isWeak(it) {
    var g = String(it.grade || '');
    return /ضعيف جدًا|ضعيف جدا|متروك|منكر/.test(g);
  }
  function isBasic(it) {
    if (it.basic === true) return true;
    var lbl = String(it.label || '');
    for (var i = 0; i < BASIC_LABELS.length; i++) if (lbl.indexOf(BASIC_LABELS[i]) > -1) return true;
    return false;
  }
  function filtered(items) {
    return items.filter(function (it) {
      if (it.pending) return false;
      if (state.sahih && isWeak(it)) return false;
      if (state.basic && !isBasic(it)) return false;
      return true;
    });
  }

  // العنوان بيكرر أول كلمات الذكر؟ لو كده مش بنعرضه
  // نشيل التشكيل عشان المقارنة تظبط
  function bare(s) {
    return String(s || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ').trim();
  }
  function labelRedundant(it) {
    var lbl = bare(it.label);
    var txt = bare(it.text);
    if (!lbl || !txt) return true;
    var words = lbl.split(' ').filter(function (w) { return w.length > 2; }).slice(0, 2);
    if (!words.length) return false;
    var hits = words.filter(function (w) { return txt.indexOf(w) > -1; }).length;
    return hits >= Math.min(2, words.length);
  }

  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstChild;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function copyText(txt) {
    var done = function () { toast('اتنسخ'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(fallback);
    } else fallback();
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      } catch (e) { toast('مقدرتش أنسخ'); }
    }
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('gh-adh-toast');
    if (!t) {
      t = el('<div id="gh-adh-toast" class="gh-adh-toast"></div>');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 1600);
  }

  function close() {
    var n = document.getElementById('gh-adhkar');
    if (n) n.remove();
  }

  function openHadith(it, key) {
    var old = document.querySelector('.gh-adh-sheet');
    if (old) old.remove();
    var body = '';
    var srcHasGrade = /الدرجة/.test(String(it.src || ''));
    var isQuran = /القرآن/.test(String(it.src || ''));
    if (it.hadith) body += '<div class="gh-adh-hd">' + esc(it.hadith) + '</div>';
    if (it.src) body += '<div class="gh-adh-k"><b>التخريج:</b> ' + esc(it.src) + '</div>';
    if (it.grade && !srcHasGrade) body += '<div class="gh-adh-k"><b>الدرجة:</b> ' + esc(it.grade) + '</div>';
    if (it.note) body += '<div class="gh-adh-k"><b>ملاحظة:</b> ' + esc(it.note) + '</div>';
    if (it.src_dorar) body += '<div class="gh-adh-k"><b>الموسوعة الحديثية:</b> ' + esc(it.src_dorar) + '</div>';
    if (!it.hadith && !isQuran) body += '<div class="gh-adh-k muted">نص الحديث نفسه لسه مش منقول من مصدر مطبوع — اللي فوق هو التخريج والدرجة.</div>';
    var sheet = el('<div class="gh-adh-sheet"><div class="gh-adh-sheet-in">'
      + '<div class="gh-adh-sheet-h">الحديث والتخريج</div>'
      + body
      + '<div class="gh-adh-sheet-acts"><button class="gh-adh-btn" data-cp>نسخ</button><button class="gh-adh-btn ghost" data-cl>رجوع</button></div>'
      + '</div></div>');
    document.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.remove(); });
    sheet.querySelector('[data-cl]').addEventListener('click', function () { sheet.remove(); });
    sheet.querySelector('[data-cp]').addEventListener('click', function () {
      var t = [];
      if (it.hadith) t.push(it.hadith);
      if (it.src) t.push('التخريج: ' + it.src);
      if (it.grade) t.push('الدرجة: ' + it.grade);
      if (it.note) t.push('ملاحظة: ' + it.note);
      copyText(t.join('\n'));
    });
  }

  function render() {
    var root = document.getElementById('gh-adhkar');
    if (!root) {
      root = el('<div id="gh-adhkar" class="gh-adh"><div class="gh-adh-in"></div></div>');
      document.body.appendChild(root);
    }
    var box = root.querySelector('.gh-adh-in');
    if (!state.data) { box.innerHTML = '<div class="gh-adh-load">جاري التحميل…</div>'; return; }

    var secs = state.data.sections || [];
    var cur = null;
    for (var i = 0; i < secs.length; i++) if (secs[i].id === state.section) cur = secs[i];
    if (!cur && secs.length) cur = secs[0];
    var all = cur ? (cur.items || []) : [];
    var items = filtered(all);
    var pending = all.filter(function (x) { return x.pending; }).length;

    var chips = secs.map(function (s) {
      return '<button data-sec="' + esc(s.id) + '" class="' + (s.id === state.section ? 'on' : '') + '">' + esc(s.title) + ' <i>' + s.items.length + '</i></button>';
    }).join('');

    var counts = readCounts();
    var cards = items.map(function (it, n) {
      var key = state.section + ':' + String(it.label || '') + ':' + n;
      var target = targetOf(it.count);
      var hit = counts[key] || 0;
      var showLbl = !labelRedundant(it);
      return '<div class="gh-adh-card" data-k="' + esc(key) + '" data-target="' + target + '">'
        + (showLbl ? '<div class="gh-adh-lbl">' + esc(it.label) + '</div>' : '')
        + '<div class="gh-adh-tx">' + esc(it.text || '') + '</div>'
        + (it.faida ? '<div class="gh-adh-faida">فائدة: ' + esc(it.faida) + '</div>' : '')
        + '<div class="gh-adh-foot">'
        + '<button class="gh-adh-cnt' + (target && hit >= target ? ' done' : '') + '" data-act="count">'
        + (target ? toAr(hit) + ' / ' + toAr(target) : toAr(hit)) + '</button>'
        + '<button class="gh-adh-mini" data-act="copy">نسخ</button>'
        + '<button class="gh-adh-mini" data-act="hadith">الحديث</button>'
        + '<button class="gh-adh-mini ghost" data-act="reset">تصفير</button>'
        + '</div>'
        + '</div>';
    }).join('');

    box.innerHTML =
      '<div class="gh-adh-bar">'
      + '<button class="gh-adh-back" aria-label="رجوع">‹</button>'
      + '<div class="gh-adh-ttl">أذكار المسلم</div>'
      + '<div class="gh-adh-count">' + items.length + ' ذكر</div>'
      + '</div>'
      + '<div class="gh-adh-sw">'
      + '<button data-sw="basic" class="' + (state.basic ? 'on' : '') + '">الأساسية بس</button>'
      + '<button data-sw="sahih" class="' + (state.sahih ? 'on' : '') + '">الصحيح بس</button>'
      + '<span class="gh-adh-hint">' + (state.basic || state.sahih ? 'مفلتر' : 'بالترتيب الكامل') + '</span>'
      + '</div>'
      + '<div class="gh-adh-secs">' + chips + '</div>'
      + '<div class="gh-adh-list">' + (cards || '<div class="gh-adh-load">مفيش أذكار في الفلتر ده.</div>')
      + (pending ? '<div class="gh-adh-pend">' + pending + ' ذكر مستني نقل النص من المصدر المطبوع، مش معروض لحد ما يتنقل.</div>' : '')
      + '</div>';

    box.querySelector('.gh-adh-back').addEventListener('click', function () {
      close();
      if (location.hash === '#/adhkar') location.hash = '#/home';
    });
    box.querySelectorAll('[data-sw]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-sw');
        if (k === 'basic') { state.basic = !state.basic; lsSet(K_BASIC, state.basic); }
        else { state.sahih = !state.sahih; lsSet(K_SAHIH, state.sahih); }
        render();
      });
    });
    var secsBox = box.querySelector('.gh-adh-secs');
    var active = secsBox && secsBox.querySelector('.on');
    if (active && active.scrollIntoView) { try { active.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
    box.querySelectorAll('[data-sec]').forEach(function (b) {
      b.addEventListener('click', function () { state.section = b.getAttribute('data-sec'); render(); });
    });

    // لمسة على الذكر تزوّد العدد
    box.querySelectorAll('.gh-adh-card').forEach(function (card) {
      var key = card.getAttribute('data-k');
      var target = parseInt(card.getAttribute('data-target'), 10) || 0;
      var idx = parseInt(card.getAttribute('data-i'), 10);
      card.addEventListener('click', function (ev) {
        var act = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-act');
        var m = readCounts();
        if (act === 'copy') {
          var it = items[Array.prototype.indexOf.call(box.querySelectorAll('.gh-adh-card'), card)];
          copyText(it.text || '');
          return;
        }
        if (act === 'hadith') {
          var it2 = items[Array.prototype.indexOf.call(box.querySelectorAll('.gh-adh-card'), card)];
          openHadith(it2);
          return;
        }
        if (act === 'reset') {
          delete m[key];
          writeCounts(m);
          render();
          return;
        }
        var n = (m[key] || 0) + 1;
        if (target && n > target) n = 1;
        m[key] = n;
        writeCounts(m);
        var btn = card.querySelector('.gh-adh-cnt');
        if (btn) {
          btn.textContent = target ? toAr(n) + ' / ' + toAr(target) : toAr(n);
          btn.classList.toggle('done', !!(target && n >= target));
        }
        if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
      });
    });
  }

  function open() {
    render();
    if (state.data) return;
    fetch(DATA_URL).then(function (r) { return r.json(); }).then(function (d) {
      state.data = d;
      render();
    }).catch(function () {
      var root = document.getElementById('gh-adhkar');
      if (root) root.querySelector('.gh-adh-in').innerHTML = '<div class="gh-adh-load">مقدرتش أحمّل الأذكار.</div>';
    });
  }

  function addTile() {
    if (location.hash && location.hash.indexOf('#/home') !== 0) return;
    var tile = document.querySelector('a.home-tile');
    if (!tile || document.querySelector('[data-gh-adhkar]')) return;
    var grid = tile.parentNode;
    var a = el('<a class="home-tile" data-gh-adhkar="1" href="#/adhkar">'
      + '<span class="home-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M12 3v18M8 7h8M6 12h12M8 17h8"></path>'
      + '</svg></span><b>أذكار المسلم</b><small>صباح ومساء وأبواب</small></a>');
    a.addEventListener('click', function (e) { e.preventDefault(); state.section = 'sabah'; open(); });
    grid.appendChild(a);
  }

  function boot() {
    state.basic = ls(K_BASIC, false);
    state.sahih = ls(K_SAHIH, false);
    var entry = (window.__GH_ENTRY_HASH || '') || (location.hash || '');
    if (entry === '#/adhkar' || location.hash === '#/adhkar') open();
    addTile();
    if (window.MutationObserver) new MutationObserver(function () { addTile(); }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () {
      if (location.hash === '#/adhkar') { state.section = 'sabah'; open(); }
      else addTile();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.GHAdhkar = { open: open, close: close };
})();
