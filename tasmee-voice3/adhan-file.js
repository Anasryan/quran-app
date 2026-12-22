/* غيث الرحمن — ملف أذان من جهاز المستخدم
   - الملف بيتخزن في IndexedDB (مش localStorage) ويشتغل وقت دخول الصلاة بدل/مع صوت الجهاز.
   - اختيار المصدر: «ملف أذان» أو «صوت الجهاز».
   - حدود المتصفح مكتوبة في الواجهة نفسها، مش بعدين. */
(function () {
  'use strict';
  if (window.__ghAdhanFile) return; window.__ghAdhanFile = 1;

  var DB = 'ghayth-media', STORE = 'files', KEY = 'adhan';
  var K_SRC = 'rafiq.adhan.source';   // 'file' | 'voice'
  var K_ON = 'rafiq.adhan.on';        // ملف الأذان شغال؟
  var url = null, audio = null, meta = null;

  function openDB() {
    return new Promise(function (res, rej) {
      var rq = indexedDB.open(DB, 1);
      rq.onupgradeneeded = function () { var db = rq.result; if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE); };
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { rej(rq.error); };
    });
  }
  function dbGet() {
    return openDB().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readonly'), rq = tx.objectStore(STORE).get(KEY);
        rq.onsuccess = function () { res(rq.result || null); };
        rq.onerror = function () { rej(rq.error); };
      });
    });
  }
  function dbPut(v) {
    return openDB().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(v, KEY);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  function dbDel() {
    return openDB().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(KEY);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function sizeText(b) {
    if (!b) return '';
    if (b < 1024 * 1024) return arNum(Math.max(1, Math.round(b / 1024))) + ' كيلوبايت';
    return arNum((b / (1024 * 1024)).toFixed(1)).replace('.', '٫') + ' ميجا';
  }
  function src() { try { return localStorage.getItem(K_SRC) || 'voice'; } catch (e) { return 'voice'; } }
  function setSrc(v) { try { localStorage.setItem(K_SRC, v); } catch (e) {} }
  function on() { try { var v = localStorage.getItem(K_ON); return v === null ? true : v === '1'; } catch (e) { return true; } }
  function setOn(v) { try { localStorage.setItem(K_ON, v ? '1' : '0'); } catch (e) {} }

  function load() {
    return dbGet().then(function (rec) {
      meta = rec || null;
      if (url) { URL.revokeObjectURL(url); url = null; }
      if (meta && meta.blob) { url = URL.createObjectURL(meta.blob); if (audio) { audio.src = url; audio.load(); } }
      return meta;
    }).catch(function () { meta = null; return null; });
  }

  function ensureAudio() {
    if (!audio) {
      audio = new Audio();
      audio.preload = 'auto';
      audio.setAttribute('playsinline', '');
      if (url) audio.src = url;
    }
    return audio;
  }

  var GH = {
    ready: load,
    has: function () { return !!(meta && url); },
    info: function () { return meta ? { name: meta.name, size: meta.size } : null; },
    source: src,
    enabled: function () { return src() === 'file' && on(); },
    play: function () {
      if (!meta || !url) return false;
      try {
        var a = ensureAudio();
        a.currentTime = 0;
        var p = a.play();
        if (p && p.catch) p.catch(function () {});
        return true;
      } catch (e) { return false; }
    },
    state: function () { return audio ? { paused: audio.paused, t: audio.currentTime, d: audio.duration } : null; },
    stop: function () { try { if (audio) { audio.pause(); audio.currentTime = 0; } } catch (e) {} },
    save: function (file) {
      return dbPut({ blob: file, name: file.name, size: file.size, type: file.type, savedAt: Date.now() }).then(load);
    },
    clear: function () { return dbDel().then(load); }
  };
  window.GHAdhan = GH;

  /* ---------- كارت الإعدادات ---------- */
  function card() {
    var box = document.createElement('div');
    box.className = 'card gh-adhan-set';
    box.innerHTML =
      '<div class="h">الأذان</div>' +
      '<div class="muted" style="margin-bottom:8px">تقدر تشغّل ملف أذان من جهازك بدل صوت الجهاز.</div>' +
      '<div class="gh-adh-seg" style="display:flex;gap:8px;margin:6px 0 10px">' +
        '<button class="chip gh-adh-src" data-src="file" type="button">ملف أذان</button>' +
        '<button class="chip gh-adh-src" data-src="voice" type="button">صوت الجهاز</button>' +
      '</div>' +
      '<div class="gh-adh-file" style="display:none">' +
        '<div class="muted gh-adh-info" style="margin-bottom:8px"></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn ghost gh-adh-pick" type="button">اختار ملف أذان</button>' +
          '<button class="btn ghost gh-adh-test" type="button">جرّب</button>' +
          '<button class="btn ghost gh-adh-del" type="button">امسح الملف</button>' +
        '</div>' +
      '</div>' +
      '<div class="muted" style="margin-top:10px;font-size:12px;line-height:1.8">الصوت بيشتغل والتطبيق مفتوح. المتصفح بيطلب لمسة أولى قبل التشغيل، والصوت بيقف لما الصفحة تتقفل أو التطبيق يروح للخلفية.</div>';
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'audio/*';
    input.style.display = 'none';
    box.appendChild(input);

    var infoEl = box.querySelector('.gh-adh-info');
    function paint() {
      var s = src();
      box.querySelectorAll('.gh-adh-src').forEach(function (b) {
        var onb = b.getAttribute('data-src') === s;
        b.style.background = onb ? 'var(--accent)' : '';
        b.style.color = onb ? '#fff' : '';
        b.style.borderColor = onb ? 'transparent' : '';
      });
      box.querySelector('.gh-adh-file').style.display = s === 'file' ? '' : 'none';
      var m = GH.info();
      infoEl.textContent = m ? ('الملف: ' + m.name + ' — ' + sizeText(m.size)) : 'مفيش ملف مختار لحد دلوقتي.';
      box.querySelector('.gh-adh-test').disabled = !m;
      box.querySelector('.gh-adh-del').disabled = !m;
    }
    box.querySelectorAll('.gh-adh-src').forEach(function (b) {
      b.addEventListener('click', function () { setSrc(b.getAttribute('data-src')); paint(); });
    });
    box.querySelector('.gh-adh-pick').addEventListener('click', function () { input.value = ''; input.click(); });
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      if (!f) return;
      if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|aac|ogg|wav|opus|flac)$/i.test(f.name)) { infoEl.textContent = 'الملف ده مش صوت. اختار ملف صوتي.'; return; }
      GH.save(f).then(function () { paint(); });
    });
    box.querySelector('.gh-adh-test').addEventListener('click', function () { GH.play(); });
    box.querySelector('.gh-adh-del').addEventListener('click', function () {
      GH.clear().then(function () { GH.stop(); paint(); });
    });
    paint();
    GH.ready().then(paint).catch(function () {});
    return box;
  }

  function ensure() {
    if (!/^#\/settings/.test(location.hash || '')) return;
    var view = document.getElementById('view');
    if (!view || view.querySelector('.gh-adhan-set')) return;
    view.appendChild(card());
    try { if (window.GHShowTip) setTimeout(function () { window.GHShowTip('adhan'); }, 500); } catch (e) {}
  }

  load();
  document.addEventListener('DOMContentLoaded', function () {
    ensure();
    if (window.MutationObserver) new MutationObserver(function () { ensure(); }).observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () { setTimeout(ensure, 300); });
    // تهيئة الصوت بأول لمسة عشان يسمح المتصفح بالتشغيل بعدين
    document.addEventListener('pointerdown', function once() { ensureAudio(); document.removeEventListener('pointerdown', once, true); }, true);
  });
})();
