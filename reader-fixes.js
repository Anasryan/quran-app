/* إصلاحات قارئ صفحة المصحف (#/mpage):
   ١) سحب يمين/شمال لتقليب الصفحة، بحركة تتبع الإصبع.
   ٢) أسهم الحافة بقت شغالة (كانت ميتة في النسخة المنشورة).
   مساحة اللمس نفسها متصغّرة في reader-fixes.css. */
(function () {
  'use strict';

  var LOCK_PX = 12;          // أقل حركة أفقية تبدأ السحب
  var TURN_RATIO = 0.18;     // نسبة العرض اللي تكفي للتقليب
  var VELOCITY = 0.5;        // أو سرعة عالية (بكسل/مللي)
  var DRAG_FACTOR = 0.35;    // الإصبع بيحرك الصفحة بنسبة من مسافته

  var bound = null;
  var swipedAt = 0;

  function pageOf() {
    var m = (location.hash || '').match(/^#\/mpage\/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  }

  function arToNum(s) {
    return String(s).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }

  var totalCache = 0;

  function loadTotal() {
    if (totalCache) return Promise.resolve(totalCache);
    return fetch('data/meta.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var m = 0;
        ((j && j.chapters) || []).forEach(function (c) {
          var p = c.pages || [];
          var hi = p[1] || p[0] || 0;
          if (hi > m) m = hi;
        });
        totalCache = m;
        return m;
      })
      .catch(function () { return 0; });
  }

  // إجمالي الصفحات من داتا التطبيق نفسها، مش من نص الشاشة
  function totalPages() { return totalCache; }

  function go(delta) {
    var p = pageOf();
    if (!p) return false;
    var total = totalPages();
    var next = p + delta;
    if (total && (next < 1 || next > total)) return false;
    if (next < 1) return false;
    location.hash = '#/mpage/' + next;
    return true;
  }

  function readerEl() {
    if (!/^#\/mpage\//.test(location.hash || '')) return null;
    var g = document.querySelector('main.view .mpage.glyph');
    return g && g.parentElement ? g.parentElement : null; // .reader
  }

  function attach() {
    var el = readerEl();
    if (!el) { bound = null; return; }
    if (el === bound) return;
    bound = el;

    var st = null;

    el.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (st) return;
      st = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t: performance.now(), dx: 0, locked: false };
    }, { passive: true });

    el.addEventListener('pointermove', function (ev) {
      if (!st || ev.pointerId !== st.id) return;
      var dx = ev.clientX - st.x, dy = ev.clientY - st.y;
      if (!st.locked) {
        if (Math.abs(dx) > LOCK_PX && Math.abs(dx) > Math.abs(dy) * 1.5) {
          st.locked = true;
          try { el.setPointerCapture(ev.pointerId); } catch (e) {}
          el.style.transition = 'none';
        } else if (Math.abs(dy) > LOCK_PX) {
          st = null;
          return;
        } else {
          return;
        }
      }
      st.dx = dx;
      el.style.transform = 'translate3d(' + (dx * DRAG_FACTOR) + 'px,0,0)';
    }, { passive: true });

    function finish(ev) {
      if (!st || ev.pointerId !== st.id) return;
      var s = st; st = null;
      if (!s.locked) return;
      var dt = Math.max(1, performance.now() - s.t);
      var speed = Math.abs(s.dx) / dt;
      var w = el.clientWidth || 360;
      var far = Math.abs(s.dx) > w * TURN_RATIO || speed > VELOCITY;
      var dir = s.dx < 0 ? 1 : -1;   // سحب لليسار = الصفحة التالية (اتجاه القراءة)
      swipedAt = Date.now();
      el.style.transition = 'transform .16s ease-out';
      if (far) {
        el.style.transform = 'translate3d(' + (dir * w) + 'px,0,0)';
        setTimeout(function () {
          go(dir);
          el.style.transition = '';
          el.style.transform = '';
        }, 150);
      } else {
        el.style.transform = 'translate3d(0,0,0)';
        setTimeout(function () { el.style.transition = ''; el.style.transform = ''; }, 180);
      }
    }

    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', finish);

    // بعد السحب بنمنع النقرة اللي بتيجي بعده (كانت بتفتح/تقفل كلمة)
    el.addEventListener('click', function (ev) {
      if (Date.now() - swipedAt < 350) { ev.stopPropagation(); ev.preventDefault(); }
    }, true);
  }

  // أسهم الحافة في صفحة المصحف كانت ميتة — نوصّلها بنفس التنقّل
  function wireEdges() {
    if (!/^#\/mpage\//.test(location.hash || '')) return;
    var left = document.querySelector('.edge-zone.edge-left');
    var right = document.querySelector('.edge-zone.edge-right');
    if (left && !left.getAttribute('data-gh-wired')) {
      left.setAttribute('data-gh-wired', '1');
      left.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); go(1); });
    }
    if (right && !right.getAttribute('data-gh-wired')) {
      right.setAttribute('data-gh-wired', '1');
      right.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); go(-1); });
    }
  }


  /* ---------- السكرولر: الحركة تتبع سرعة الإيد، والرقم بيتحدّث لحظيًا ---------- */
  var K_MIN = 0.04;    // سحب بطيء: حوالي صفحة كل ٢٥ بكسل (دقة)
  var K_SPEED = 5;     // زيادة مع مربع السرعة
  var K_MAX = 1.4;     // سحب سريع: صفحة لكل بكسل تقريبًا

  function arDigits(t) {
    return String(t == null ? '' : t).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  var scrubEl = null;
  var scrubDrag = null;
  var scrubTarget = 0;

  function liftScrub() {
    if (!scrubEl) return;
    var pad = 8;
    var nav = document.querySelector('.bottomnav');
    if (nav) {
      var r = nav.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var shown = r.top < vh - 2 && r.bottom > 0 && getComputedStyle(nav).opacity !== '0';
      if (shown) pad = Math.max(8, Math.round(vh - r.top) + 8);
    }
    scrubEl.style.bottom = 'calc(' + pad + 'px + env(safe-area-inset-bottom))';
  }

  function paintScrub() {
    if (!scrubEl) return;
    liftScrub();
    var total = totalPages();
    var n = scrubEl.querySelector('.sc-num');
    var bar = scrubEl.querySelector('.sc-rail i');
    if (n) n.textContent = total ? ('صفحة ' + arDigits(scrubTarget) + ' من ' + arDigits(total)) : ('صفحة ' + arDigits(scrubTarget));
    if (bar) bar.style.width = (total > 1 ? ((scrubTarget - 1) / (total - 1) * 100) : 0) + '%';
  }

  function buildScrub() {
    if (!/^#\/mpage\//.test(location.hash || '')) return;
    var total = totalPages();
    if (!total) return;
    var existing = document.querySelector('.scrub');
    if (existing && existing.getAttribute('data-gh-scrub')) {
      scrubEl = existing;
      if (!scrubDrag) scrubTarget = pageOf() || scrubTarget || 1;
      paintScrub();
      return;
    }
    if (existing) existing.remove();   // سكرولر التطبيق بيودّي على قارئ النص، فبنستبدله

    var el = document.createElement('div');
    el.className = 'scrub';
    el.setAttribute('data-gh-scrub', '1');
    el.setAttribute('role', 'slider');
    el.setAttribute('aria-label', 'تمرير سريع بين الصفحات');
    el.innerHTML = '<span class="sc-num"></span><span class="sc-rail"><i></i></span>';
    document.body.appendChild(el);
    scrubEl = el;
    scrubTarget = pageOf() || 1;
    paintScrub();

    el.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (scrubDrag) return;
      scrubDrag = { id: ev.pointerId, x: ev.clientX, t: performance.now() };
      scrubTarget = pageOf() || 1;
      el.classList.add('on');
      try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      paintScrub();
      ev.preventDefault();
    });

    el.addEventListener('pointermove', function (ev) {
      if (!scrubDrag || ev.pointerId !== scrubDrag.id) return;
      var now = performance.now();
      var dx = ev.clientX - scrubDrag.x;
      var dt = Math.max(8, now - scrubDrag.t);
      var speed = Math.abs(dx) / dt;                      // بكسل/مللي
      var k = Math.min(K_MAX, K_MIN + speed * speed * K_SPEED);
      var total2 = totalPages();
      scrubTarget = Math.min(total2, Math.max(1, Math.round(scrubTarget - dx * k)));
      scrubDrag.x = ev.clientX;
      scrubDrag.t = now;
      paintScrub();
      ev.preventDefault();
    });

    function stop(ev) {
      if (!scrubDrag || ev.pointerId !== scrubDrag.id) return;
      var t = scrubTarget;
      scrubDrag = null;
      el.classList.remove('on');
      // مفيش snap ولا أنيميشن: بيفضل واقف على الصفحة اللي وصلها
      if (t && t !== pageOf()) location.hash = '#/mpage/' + t;
    }
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
  }

  /* ---------- تحميل مسبق: ٣ صفحات لقدام + صفحة لورا ---------- */
  var preloaded = {};
  var MAX_CACHE = 12;       // أقصى عدد صفحات محفوظة في الذاكرة
  var lru = [];             // [{page, face}] الأحدث في الآخر

  function evictFar() {
    while (lru.length > MAX_CACHE) {
      var old = lru.shift();
      try { if (old.face && document.fonts && document.fonts.delete) document.fonts.delete(old.face); } catch (e) {}
      try { delete preloaded['qcfp' + old.page]; } catch (e) {}
    }
  }

  function touchLru(page, face) {
    for (var i = 0; i < lru.length; i++) {
      if (lru[i].page === page) { lru[i].face = face || lru[i].face; var it = lru.splice(i, 1)[0]; lru.push(it); evictFar(); return; }
    }
    lru.push({ page: page, face: face || null });
    evictFar();
  }

  function preloadFont(page) {
    var fam = 'qcfp' + page;
    if (preloaded[fam]) { touchLru(page, null); return; }
    preloaded[fam] = 1;
    touchLru(page, null);
    try {
      if (document.fonts && document.fonts.check && document.fonts.check('1em "' + fam + '"')) return;
    } catch (e) {}
    var CDN = 'https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p';
      fetch(CDN + page + '.woff2', { mode: 'cors' })
      .then(function (r) { return r.ok ? r.arrayBuffer() : null; })
      .then(function (buf) {
        if (!buf || buf.byteLength < 2000) return;
        if (!window.FontFace) return;
        var f = new FontFace(fam, buf);
        return f.load().then(function () {
          try { document.fonts.add(f); } catch (e) {}
          touchLru(page, f);
        });
      })
      .catch(function () {});
  }

  function preloadAround() {
    var p = pageOf();
    if (!p) return;
    var total = totalPages();
    [p, p + 1, p + 2, p + 3, p + 4, p - 1].forEach(function (n) {
      if (n < 1 || (total && n > total)) return;
      preloadFont(n);
    });
  }

  function dockTag() {
    var v = document.getElementById('view');
    if (!v) return;
    v.classList.toggle('gh-has-dock', !!v.querySelector('.tasmee-dock'));
  }

  // شاشة التسميع: نص «لسه مفيش جلسات» بيقع ورا شريط الأزرار، فبنزوّق الصفحة شوية عشان يبان فوقه
  function revealEmptyNote() {
    var dock = document.querySelector('.tasmee-dock');
    if (!dock) return;
    var note = null, all = document.querySelectorAll('#view .muted');
    for (var i = 0; i < all.length; i++) {
      if ((all[i].textContent || '').indexOf('لسه مفيش جلسات') >= 0) { note = all[i]; break; }
    }
    if (!note || note.dataset.ghRevealed) return;
    for (var k = 0; k < 4; k++) {
      var nr = note.getBoundingClientRect(), dr = dock.getBoundingClientRect();
      if (nr.bottom <= dr.top - 26) break;
      var before = window.scrollY;
      window.scrollBy(0, Math.round(nr.bottom - dr.top + 30));
      if (window.scrollY === before) break;
    }
    note.dataset.ghRevealed = '1';
  }

  function warmEdges() {
    ['edge-left', 'edge-right'].forEach(function (cls) {
      var e = document.querySelector('.' + cls);
      if (!e || e.dataset.ghWarm) return;
      e.dataset.ghWarm = '1';
      e.addEventListener('pointerdown', function () {
        var p = pageOf();
        if (!p) return;
        var n = p + (cls === 'edge-left' ? 1 : -1);
        if (n >= 1) preloadFont(n);
        preloadAround();
      }, { passive: true, capture: true });
    });
  }

  function sync() { scrubGuard(); attach(); wireEdges(); buildScrub(); dockTag(); revealEmptyNote(); warmEdges(); setTimeout(preloadAround, 250); }

  try { window.__ghReader = { sync: sync, buildScrub: buildScrub, total: totalPages, pre: preloadAround, lru: function () { return lru.map(function (x) { return x.page; }); } }; } catch (e) {}

  function boot() {
    scrubGuard();   // الراوت ممكن يكون مفتوح مباشرة (استئناف آخر صفحة) من غير أي hashchange
    if (window.MutationObserver) {
      var t = null;
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = null; sync(); }, 200);
      }).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener('hashchange', function () { setTimeout(sync, 0); }, true);
    loadTotal().then(function () { sync(); });
    sync();
  }

  function scrubGuard() {
    var onMushaf = /^#\/mpage(\/|$)/.test(location.hash || '');
    document.body.classList.toggle('gh-mpage', onMushaf);
    if (!onMushaf) {
      // سكرولر المصحف (٦٠٤ صفحة) مايفضلش في أي شاشة تانية
      document.querySelectorAll('.scrub').forEach(function (x) { x.remove(); });
      scrubEl = null;
      // التطبيق ممكن يعيد إنشاءه أثناء رسم الشاشة الجديدة، فنشيله كمان بعد الرسم
      setTimeout(function () {
        if (!/^#\/mpage(\/|$)/.test(location.hash || '')) document.querySelectorAll('.scrub').forEach(function (x) { x.remove(); });
      }, 300);
    }
  }
  window.addEventListener('hashchange', scrubGuard, true);
  window.addEventListener('hashchange', function () {
  }, true);
  window.addEventListener('resize', function () { liftScrub(); });
  window.addEventListener('scroll', function () { liftScrub(); }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* لمس جوا شيت مفتوح ما يقفلوش: لو اللمسة وقعت على الطبقة المعتمة وهي في الحقيقة جوا حدود الشيت
   (بسبب طبقة فوق الشيت) نمنع إغلاق الشيت، والقفل يفضل شغال للمس بره الشيت. */
(function(){
  if(window.__ghSheetGuard) return; window.__ghSheetGuard=1;
  document.addEventListener('click',function(e){
    var t=e.target;
    if(!t||!t.classList||!t.classList.contains('sheet-overlay')) return;
    var sh=document.querySelector('.sheet.open')||document.querySelector('.share-panel.open');
    if(!sh) return;
    var r=sh.getBoundingClientRect();
    var x=e.clientX,y=e.clientY;
    if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){
      e.stopImmediatePropagation(); e.preventDefault();
    }
  },true);
})();

/* ---------- البارات: تختفي وانت بتقلب/بتقرأ، وترجع بأول لمسة ---------- */
(function () {
  if (window.__ghBars) return; window.__ghBars = 1;
  var hideT = null, showT = null;
  function barsHide() {
    if (!/^#\/(mpage|read)/.test(location.hash)) return;
    document.body.classList.add('bars-hidden');
    document.body.classList.remove('bars-return');
  }
  function barsShow(auto) {
    document.body.classList.remove('bars-hidden');
    document.body.classList.add('bars-return');
    clearTimeout(showT);
    if (auto !== false) showT = setTimeout(function () { document.body.classList.remove('bars-return'); }, 2600);
  }
  window.addEventListener('hashchange', function () {
    // بره شاشات القراءة البارات ترجع فورًا، وإلا الهيدر يفضل مخفي في كل الشاشات
    if (!/^#\/(mpage|read)/.test(location.hash)) {
      clearTimeout(hideT);
      document.body.classList.remove('bars-hidden');
      document.body.classList.remove('bars-return');
      return;
    }
    setTimeout(barsHide, 120);
  }, true);
  window.addEventListener('scroll', function () {
    if (!/^#\/(mpage|read)/.test(location.hash)) return;
    clearTimeout(hideT); hideT = setTimeout(barsHide, 220);
  }, true);
  // أي لمسة بتطلّع البارات، ما عدا لمسة علامة مقاصد السورة: العلامة ليها شغلها،
  // والبارات مايطلعوش معاها عشان الكارت يفتح من أول لمسة والهيدر مايظهرش.
  function isMaqsadMark(ev) {
    var t = ev && ev.target;
    return !!(t && t.closest && t.closest('.surah-head .sh-hint'));
  }
  // لمسة عادية على الصفحة = إظهار/إخفاء الأشرطة. اللمسة على كلمة أو زرار سلوكها هو (مش toggle).
  function isUiTarget(t) {
    if (!t || !t.closest) return false;
    // في صفحة المصحف (#/mpage) الكلمة مش عنصر تفاعلي: اللمسة عليها بتعمل toggle زي أي مكان
    if (!/^#\/read/.test(location.hash || '') && t.closest('.mw,.mnum')) return false;
    return !!t.closest('.mw,.mnum,button,a,input,select,textarea,.appbar,.bottomnav,.edge-zone,.scrub,.tasmee-dock,.sheet,.share-panel,.amenu,.gh-peek,.sh-hint,.gh-pg-menu,.chip');
  }
  var tapS = null;
  document.addEventListener('pointerdown', function (ev) {
    if (isMaqsadMark(ev)) return;
    tapS = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, t: performance.now() };
    if (isUiTarget(ev.target)) barsShow();   // زي الأول: لمسة على عنصر تفاعلي بتطلّع البارات
  }, true);
  document.addEventListener('pointerup', function (ev) {
    if (!tapS || ev.pointerId !== tapS.id) return;
    var s = tapS; tapS = null;
    if (Math.abs(ev.clientX - s.x) > 10 || Math.abs(ev.clientY - s.y) > 10) return;  // سحب
    if (performance.now() - s.t > 400) return;                                       // دوسة مطولة
    if (isUiTarget(ev.target)) return;
    var wantHidden = !document.body.classList.contains('bars-hidden');
    // التطبيق نفسه بيطلّع البارات على الـclick، فبننفّذ قرارنا بعده
    setTimeout(function () { if (wantHidden) barsHide(); else barsShow(); }, 0);
  }, true);
  setTimeout(barsHide, 900);
})();

/* ---------- تحميل الصفحة الجاية قبل القلب ---------- */
(function () {
  if (window.__ghPreNext) return; window.__ghPreNext = 1;
  function warm() {
    try {
      var p = window.__ghReader && window.__ghReader.total ? null : null;
      var el = document.querySelector('.sc-num');
      var m = el && /(\d+)/.test(el.textContent) ? el.textContent.match(/[٠-٩\d]+/g) : null;
      var num = null;
      if (m && m.length) {
        var last = m[m.length - 1];
        num = parseInt(String(last).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10);
      }
      if (!num) return;
      var next = num + 1;
      if (window.__ghReader && window.__ghReader.pre) window.__ghReader.pre();
      try {
        if (document.fonts && !document.fonts.check('1em "qcfp' + next + '"')) {
          fetch('fonts/qcf/p' + next + '.woff2').then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (b) {
            if (!b || b.byteLength < 2000 || !window.FontFace) return;
            var f = new FontFace('qcfp' + next, b);
            return f.load().then(function () { try { document.fonts.add(f); } catch (e) {} });
          }).catch(function () {});
        }
      } catch (e) {}
    } catch (e) {}
  }
  window.addEventListener('hashchange', function () { setTimeout(warm, 400); }, true);
  setTimeout(warm, 600);
})();


/* ---------- الدوسة المطولة على آية في صفحة المصحف تفتح قايمة الآية نفسها ---------- */
(function () {
  if (window.__ghLongPressAyah) return; window.__ghLongPressAyah = 1;
  var T = null, sx = 0, sy = 0, opened = false;
  /* شانك التطبيق اللي فيه openAyahSheet. كان اسمه index-<hash>.js وبيتغيّر مع كل بناء،
     فأول بناء جديد كان اللينك بيموت والشاشة تسكت. بقى اسم ثابت: assets/ayah-sheet.js */
  var CHUNKS = ['./assets/ayah-sheet.js'];
  function opener() {
    if (window.__ghOpenAyahSheet) return Promise.resolve(window.__ghOpenAyahSheet);
    var p = Promise.reject();
    CHUNKS.forEach(function (u) {
      p = p.catch(function () {
        return import(u).then(function () { return window.__ghOpenAyahSheet; });
      });
    });
    return p.catch(function () { return null; });
  }
  document.addEventListener('pointerdown', function (ev) {
    if (!/^#\/mpage/.test(location.hash || '')) return;
    var t = ev.target;
    if (!t || !t.closest) return;
    var el = t.closest('.mw,.mnum');
    if (!el) return;
    var key = el.getAttribute('data-key');
    if (!key) return;
    sx = ev.clientX; sy = ev.clientY; opened = false;
    if (T) clearTimeout(T);
    T = setTimeout(function () {
      T = null; opened = true;
      opener().then(function (fn) { if (fn) { try { fn(key); } catch (e) {} } });
    }, 450);
  }, true);
  document.addEventListener('pointermove', function (ev) {
    if (T && (Math.abs(ev.clientX - sx) > 10 || Math.abs(ev.clientY - sy) > 10)) { clearTimeout(T); T = null; }
  }, true);
  document.addEventListener('pointerup', function () { if (T) { clearTimeout(T); T = null; } }, true);
  document.addEventListener('click', function (ev) {
    if (opened) { opened = false; ev.stopPropagation(); ev.preventDefault(); }
  }, true);
})();


/* ---------- التقليب: من غير نزول من تحت ولا تكبير ----------
   ١) السكرول الناعم بيتحوّل لـinstant في لحظة تغيير الصفحة بس.
   ٢) حاوية الصفحة تفضل مخفية لحد ما خط الصفحة يبقى جاهز (بحد أقصى ٤٠٠ms). */
(function () {
  if (window.__ghPageSmoothFix) return; window.__ghPageSmoothFix = 1;
  var pageTurnAt = 0, orig = window.scrollTo ? window.scrollTo.bind(window) : null;
  function onReader() { return /^#\/(mpage|read)/.test(location.hash || ''); }
  window.addEventListener('hashchange', function () { pageTurnAt = Date.now(); }, true);
  if (orig) {
    window.scrollTo = function (a, b) {
      if (a && typeof a === 'object' && a.behavior === 'smooth' && onReader() && Date.now() - pageTurnAt < 1200) {
        var o = {}, k;
        for (k in a) o[k] = a[k];
        o.behavior = 'instant';
        return orig(o);
      }
      return orig.apply(null, arguments);
    };
  }
  var root = document.documentElement;
  function release() { root.classList.remove('gh-turn-gate'); }
  function glyphReady() { return !!document.querySelector('.mpage.glyph'); }
  function gate() {
    if (!onReader()) { release(); return; }
    root.classList.add('gh-turn-gate');
    var t0 = Date.now(), done = false, last = '';
    function finish() { if (done) return; done = true; release(); }
    function tick() {
      if (done) return;
      var pane = document.querySelector('.mpage') || document.querySelector('.page-pane');
      if (pane) {
        var r = pane.getBoundingClientRect();
        var par = pane.parentElement;
        var target = par ? par.clientWidth : 0;
        var sig = Math.round(r.width) + 'x' + Math.round(r.height);
        /* الصفحة بتترسم على مراحل: بتكبر لحد ما تاخد عرض الحاوية. بنستنى الخط يتحمّل
           (كلاس glyph) والعرض يوصل لعرض الحاوية، وبعدها نظهرها. سقف ٤٠٠ms. */
        if (glyphReady() && target > 0 && r.width >= target * 0.94 && sig === last) return finish();
        last = sig;
      }
      if (Date.now() - t0 > 400) return finish();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setTimeout(finish, 400);
  }
  window.addEventListener('hashchange', function () { gate(); }, true);
  window.addEventListener('gh-page-mounted', function () { gate(); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { gate(); });
  else gate();
})();


/* ---------- تنزيل مسبق لخطوط الصفحات المجاورة (عشان التقليب يبقى فوري) ---------- */
(function () {
  if (window.__ghFontWarm) return; window.__ghFontWarm = 1;
  var CDN = 'https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p';
  var done = {};
  function curPage() {
    var el = document.querySelector('.sc-num');
    if (el) {
      var m = (el.textContent || '').match(/[\u0660-\u0669]+|\d+/);
      if (m) {
        var s = m[0].replace(/[\u0660-\u0669]/g, function (d) { return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d)); });
        var n = parseInt(s, 10);
        if (n) return n;
      }
    }
    var h = (location.hash || '').match(/^#\/mpage\/(\d+)/);
    return h ? parseInt(h[1], 10) : 0;
  }
  function get(p) {
    if (!p || p < 1 || p > 604 || done[p]) return Promise.resolve();
    done[p] = 1;
    return fetch(CDN + p + '.woff2', { mode: 'cors' }).catch(function () { done[p] = 0; });
  }
  function warm() {
    if (!/^#\/(mpage|read)/.test(location.hash || '')) return;
    var n = curPage();
    if (!n) return;
    var good = true;
    try { var c = navigator.connection; if (c && c.effectiveType && !/4g|wifi/.test(c.effectiveType)) good = false; } catch (e) {}
    var q = [n + 1, n - 1];
    if (good) q = q.concat([n + 2, n - 2]);
    var i = 0;
    (function next() {
      if (i >= q.length) return;
      get(q[i++]).then(function () { setTimeout(next, 300); });
    })();
  }
  function later() { setTimeout(warm, 0); }
  /* كمان محاولة تانية بعد ما الصفحة ترسم — لو الصفحة ما كانتش معروفة في الأولى */
  function later2() { setTimeout(warm, 250); }
  window.addEventListener('load', later);
  window.addEventListener('load', later2);
  window.addEventListener('hashchange', later, true);
  if (document.readyState === 'complete') later();
})();


/* ---------- سطر النسخة والكاش في آخر الإعدادات ---------- */
(function () {
  if (window.__ghVerLine) return; window.__ghVerLine = 1;
  var VER = '200', cacheName = null, tries = 0, timer = null;
  function onSettings() { return /^#\/settings/.test(location.hash || ''); }
  function getCache() {
    if (cacheName) return;
    try {
      caches.keys().then(function (ks) {
        for (var i = 0; i < ks.length; i++) { if (/^shell-/.test(ks[i])) cacheName = ks[i].replace('shell-', ''); }
      }).catch(function () { });
    } catch (e) { }
  }
  function anchor() {
    var nodes = document.querySelectorAll('div,p,section');
    for (var i = 0; i < nodes.length; i++) {
      var t = nodes[i].textContent || '';
      if (nodes[i].children.length <= 4 && t.indexOf('نسخة أولى') !== -1) return nodes[i];
    }
    return null;
  }
  function ensure() {
    if (!onSettings()) { tries = 0; return; }
    if (document.querySelector('.gh-verline')) return;
    var a = anchor();
    if (!a || !a.parentNode) return;
    var box = document.createElement('div');
    box.className = 'gh-verline muted';
    box.style.cssText = 'margin:10px 0 96px;font-size:12px;opacity:.75;text-align:center';
    box.textContent = 'النسخة ' + VER + ' • الكاش ' + (cacheName || 'v' + VER);
    a.appendChild(box);
  }
  function run() {
    getCache();
    if (timer) clearInterval(timer);
    tries = 0;
    timer = setInterval(function () {
      ensure();
      if (++tries > 20) { clearInterval(timer); timer = null; }
    }, 350);
    ensure();
  }
  window.addEventListener('hashchange', run, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
