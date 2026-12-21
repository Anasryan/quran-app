/* تنزيل أوفلاين باختيار المجموعات، ويوقف لوحده لو النت وحش ويكمّل من مكانه.
   بيشتغل جوّه صفحة الإعدادات بدل صف التطبيق الأصلي، وبيستخدم نفس مسارات
   التطبيق ونفس الكاش بتاعه (data-persist) عشان التطبيق يلاقيها أوفلاين. */
(function () {
  'use strict';

  var FONT_BASE = 'https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p';
  var SEL_KEY = 'gh.off.sel';
  var STATE_KEY = 'gh.off.state';
  var APP_FLAG = 'rafiq.mushafFontsDone';

  // الأسماء من بيانات التطبيق نفسه (ot في الباندل)
  var TAFSIR = [
    { id: '14', name: 'تفسير ابن كثير', mb: 15.3 },
    { id: '94', name: 'تفسير البغوي', mb: 7.7 },
    { id: '91', name: 'تفسير السعدي', mb: 6.0 },
    { id: '16', name: 'التفسير الميسر', mb: 2.0 }
  ];

  var GROUPS = [
    { key: 'quran', label: 'نص المصحف', mb: 3.3, hint: '١١٤ سورة' },
    { key: 'fonts', label: 'خطوط صفحات المصحف', mb: 97.8, hint: '٦٠٤ صفحة — أكبر جزء' },
    { key: 'tafsir', label: 'التفاسير', mb: 31.0, hint: 'اختار اللي تحبه' },
    { key: 'misc', label: 'أذكار وبيانات إضافية', mb: 5.7, hint: 'متشابهات، مناسبات، أذكار' }
  ];

  function readSel() {
    try { return JSON.parse(localStorage.getItem(SEL_KEY) || 'null'); } catch (e) { return null; }
  }
  function writeSel(s) { try { localStorage.setItem(SEL_KEY, JSON.stringify(s)); } catch (e) {} }
  function readState() {
    try { return JSON.parse(localStorage.getItem(STATE_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeState(s) { try { localStorage.setItem(STATE_KEY, JSON.stringify(s)); } catch (e) {} }

  var defaults = { quran: true, fonts: true, tafsir: true, misc: true };
  var sel = readSel() || {};
  for (var g in defaults) if (!(g in sel)) sel[g] = defaults[g];
  if (!sel.tafsirIds || typeof sel.tafsirIds !== 'object') {
    sel.tafsirIds = {};
    TAFSIR.forEach(function (t) { sel.tafsirIds[t.id] = true; });
  }
  TAFSIR.forEach(function (t) { if (!(t.id in sel.tafsirIds)) sel.tafsirIds[t.id] = true; });

  var files = null;
  function loadFiles() {
    if (files) return Promise.resolve(files);
    return fetch('./data/files.json').then(function (r) { return r.json(); }).then(function (j) {
      files = Array.isArray(j) ? j : [];
      return files;
    }).catch(function () { files = []; return files; });
  }

  function buildList(s) {
    return loadFiles().then(function (all) {
      var out = [];
      all.forEach(function (p) {
        var m = p.match(/^data\/tafsir\/([^\/]+)\//);
        if (m) { if (s.tafsir && s.tafsirIds[m[1]] !== false) out.push({ url: p, kind: 'data' }); return; }
        if (/^data\/quran\//.test(p)) { if (s.quran) out.push({ url: p, kind: 'data' }); return; }
        if (s.misc) out.push({ url: p, kind: 'data' });
      });
      if (s.fonts) for (var i = 1; i <= 604; i++) out.push({ url: 'fonts/qcf/p' + i + '.woff2', kind: 'font', n: i });
      return out;
    });
  }

  function abs(p) { try { return new URL(p, location.href).href; } catch (e) { return p; } }

  function cached(item) {
    var a = abs(item.url);
    var b = item.kind === 'font' ? FONT_BASE + item.n + '.woff2' : null;
    return caches.match(a).then(function (r) {
      if (r) return true;
      if (b) return caches.match(b).then(function (r2) { return !!r2; });
      return false;
    }).catch(function () { return false; });
  }

  var paused = false, running = false;
  function waitOnline() {
    return new Promise(function (res) {
      function ok() { window.removeEventListener('online', ok); res(); }
      if (navigator.onLine) return res();
      window.addEventListener('online', ok);
    });
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function waitResume() {
    return new Promise(function (res) {
      if (!paused) return res();
      var t = setInterval(function () { if (!paused) { clearInterval(t); res(); } }, 300);
    });
  }

  function fetchOne(item) {
    if (item.kind === 'font') {
      var tries = [abs(item.url), FONT_BASE + item.n + '.woff2'];
      return tries.reduce(function (chain, u) {
        return chain.then(function (done) {
          if (done) return true;
          return fetch(u).then(function (r) {
            var ct = (r.headers.get('content-type') || '');
            if (!r.ok || ct.indexOf('html') >= 0) return false;
            return r.blob().then(function () { return true; });
          }).catch(function () { return false; });
        });
      }, Promise.resolve(false));
    }
    return fetch(abs(item.url)).then(function (r) {
      if (!r.ok) return false;
      return r.blob().then(function () { return true; });
    }).catch(function () { return false; });
  }

  var ui = null;
  function setStatus(txt, cls) {
    if (!ui) return;
    ui.status.textContent = txt || '';
    ui.status.style.color = cls === 'warn' ? '#b4532a' : cls === 'ok' ? '#1f6f54' : '';
  }
  function setBar(done, total) {
    if (!ui) return;
    ui.fill.style.width = (total ? Math.round(done / total * 100) : 0) + '%';
    ui.count.textContent = done + ' / ' + total;
  }

  function start() {
    if (running) return;
    running = true;
    paused = false;
    writeState({ started: Date.now(), sel: sel });
    if (ui) { ui.go.disabled = true; ui.go.textContent = 'بيشتغل…'; ui.pause.style.display = ''; ui.pause.textContent = 'إيقاف مؤقت'; }
    buildList(sel).then(function (list) {
      var total = list.length, done = 0, i = 0, fails = 0;
      setBar(0, total);
      function finish() {
        running = false;
        setStatus('تم — المحدد جاهز أوفلاين', 'ok');
        if (ui) { ui.go.disabled = false; ui.go.textContent = 'تحديث التنزيل'; ui.pause.style.display = 'none'; }
        try { localStorage.setItem('gh.off.doneAt', String(Date.now())); } catch (e) {}
        // نفس العلم اللي التنزيل القديم كان بيحطه، عشان باقي الشاشات تعرف إن الخطوط نزلت
        if (sel.fonts) { try { localStorage.setItem(APP_FLAG, 'true'); } catch (e) {} }
      }
      function step() {
        if (i >= list.length) return finish();
        if (paused) { setStatus('متوقف مؤقتًا — اضغط كمّل'); return waitResume().then(step); }
        if (!navigator.onLine) { setStatus('النت فاصل — مستني يرجع وأكمل من نفس المكان', 'warn'); return waitOnline().then(step); }
        var item = list[i];
        cached(item).then(function (has) {
          if (has) { i++; done++; setBar(done, total); return step(); }
          return fetchOne(item).then(function (ok) {
            if (ok) { i++; done++; fails = 0; setBar(done, total); return step(); }
            fails++;
            if (!navigator.onLine || fails >= 3) {
              setStatus('النت وحش — وقفت ومستني يرجع وأكمل من نفس المكان', 'warn');
              fails = 0;
              return waitOnline().then(function () { return sleep(1500); }).then(step);
            }
            setStatus('مشكلة في ملف — بحاول تاني…', 'warn');
            return sleep(1200 * fails).then(step);
          });
        });
      }
      step();
    });
  }

  function tafsirMb() {
    var t = 0;
    TAFSIR.forEach(function (x) { if (sel.tafsir && sel.tafsirIds[x.id] !== false) t += x.mb; });
    return Math.round(t * 10) / 10;
  }
  function totalMb(s) {
    var t = 0;
    if (s.quran) t += 3.3;
    if (s.fonts) t += 97.8;
    if (s.misc) t += 5.7;
    if (s.tafsir) t += tafsirMb();
    return Math.round(t);
  }
  function refreshGo() {
    if (ui) ui.go.textContent = 'نزّل المحدد (≈ ' + totalMb(sel) + ' ميجا)';
  }

  function buildPanel() {
    var wrap = document.createElement('div');
    wrap.className = 'gh-off';
    wrap.setAttribute('dir', 'rtl');

    var h = document.createElement('div');
    h.className = 'gh-off-h';
    h.textContent = 'تنزيل أوفلاين';
    wrap.appendChild(h);

    var sub = document.createElement('div');
    sub.className = 'gh-off-sub';
    sub.textContent = 'اختار اللي عايز تنزّله. لو النت قطع، التنزيل بيوقف لوحده ويكمّل من نفس المكان.';
    wrap.appendChild(sub);

    var list = document.createElement('div');
    list.className = 'gh-off-list';
    var subWrap = document.createElement('div');
    subWrap.className = 'gh-off-subrows';

    GROUPS.forEach(function (g) {
      var row = document.createElement('label');
      row.className = 'gh-off-row';
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!sel[g.key];
      cb.addEventListener('change', function () {
        sel[g.key] = cb.checked;
        writeSel(sel);
        subWrap.style.display = sel.tafsir ? '' : 'none';
        refreshGo();
      });
      var txt = document.createElement('div');
      txt.className = 'gh-off-txt';
      txt.innerHTML = '<b>' + g.label + '</b><span>' + g.hint + '</span>';
      var mb = document.createElement('div');
      mb.className = 'gh-off-mb';
      mb.textContent = '≈ ' + (g.key === 'tafsir' ? tafsirMb() : g.mb) + ' ميجا';
      row.appendChild(cb); row.appendChild(txt); row.appendChild(mb);
      list.appendChild(row);

      if (g.key === 'tafsir') {
        subWrap.style.display = sel.tafsir ? '' : 'none';
        TAFSIR.forEach(function (t) {
          var sr = document.createElement('label');
          sr.className = 'gh-off-row gh-off-sub-row';
          var sc = document.createElement('input');
          sc.type = 'checkbox';
          sc.checked = sel.tafsirIds[t.id] !== false;
          sc.addEventListener('change', function () {
            sel.tafsirIds[t.id] = sc.checked;
            writeSel(sel);
            mb.textContent = '≈ ' + tafsirMb() + ' ميجا';
            refreshGo();
          });
          var st = document.createElement('div');
          st.className = 'gh-off-txt';
          st.innerHTML = '<b>' + t.name + '</b><span>١١٤ سورة</span>';
          var sm = document.createElement('div');
          sm.className = 'gh-off-mb';
          sm.textContent = '≈ ' + t.mb + ' ميجا';
          sr.appendChild(sc); sr.appendChild(st); sr.appendChild(sm);
          subWrap.appendChild(sr);
        });
        list.appendChild(subWrap);
      }
    });
    wrap.appendChild(list);

    var bar = document.createElement('div');
    bar.className = 'gh-off-bar';
    var fill = document.createElement('div');
    fill.className = 'gh-off-fill';
    bar.appendChild(fill);
    wrap.appendChild(bar);

    var line = document.createElement('div');
    line.className = 'gh-off-line';
    var status = document.createElement('span');
    var count = document.createElement('span');
    count.className = 'gh-off-count';
    line.appendChild(status); line.appendChild(count);
    wrap.appendChild(line);

    var acts = document.createElement('div');
    acts.className = 'gh-off-acts';
    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'btn';
    go.textContent = 'نزّل المحدد (≈ ' + totalMb(sel) + ' ميجا)';
    go.addEventListener('click', start);
    var pause = document.createElement('button');
    pause.type = 'button';
    pause.className = 'btn ghost';
    pause.textContent = 'إيقاف مؤقت';
    pause.style.display = 'none';
    pause.addEventListener('click', function () {
      paused = !paused;
      pause.textContent = paused ? 'كمّل' : 'إيقاف مؤقت';
      if (!paused) setStatus('بيكمّل…');
    });
    acts.appendChild(go); acts.appendChild(pause);
    wrap.appendChild(acts);

    var note = document.createElement('div');
    note.className = 'gh-off-note';
    note.textContent = 'الأحجام حقيقية من تنزيل كامل: ١٣٨ ميجا للكل، وخطوط الصفحات لوحدها ٩٨ ميجا.';
    wrap.appendChild(note);

    ui = { wrap: wrap, go: go, pause: pause, fill: fill, status: status, count: count };
    return wrap;
  }

  function mount() {
    if (document.querySelector('.gh-off')) return;
    var btn = null;
    var all = document.querySelectorAll('button');
    for (var i = 0; i < all.length; i++) {
      var t = (all[i].textContent || '').trim();
      if (t.indexOf('نزّل التطبيق أوفلاين') >= 0 || t.indexOf('إعادة التنزيل') >= 0) { btn = all[i]; break; }
    }
    if (!btn) return;
    // اللوحة تتحط جوه صفحة الإعدادات (#view) قبل الزر أو قبل صفه.
    // ملاحظة مهمة: fallback قديم كان بياخد parentElement، ولما الزر يبقى ابن
    // مباشر لـ #view كان بيخفي #view كلها ويخلي صفحة الإعدادات فاضية.
    var host = document.getElementById('view');
    if (!host || !host.contains(btn)) return;
    var row = btn.closest('.setting-row') || btn;
    if (!row || !row.parentNode || row === host || row.tagName === 'MAIN') return;
    row.style.display = 'none';
    var panel = buildPanel();
    row.parentNode.insertBefore(panel, row);
    var st = readState();
    if (st && st.sel) setStatus('آخر تنزيل بدأ قبل كده — دوس تحديث التنزيل يكمّل الناقص');
  }

  function boot() {
    var t = null;
    if (window.MutationObserver) {
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = null; mount(); }, 200);
      }).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener('online', function () { if (running) setStatus('النت رجع — بيكمّل…'); });
    window.addEventListener('offline', function () { if (running) setStatus('النت فاصل — وقفت ومستني', 'warn'); });
    mount();
    try { window.__ghOff = { start: start, groups: GROUPS, tafsir: TAFSIR, sel: sel, buildList: buildList }; } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
