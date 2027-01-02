/* [v243] مقاس واحد حتمي لصفحة المصحف:
   الارتفاع المتاح بيتحدد **مرة واحدة** عند فتح الصفحة، وبعدها بنكتب قاعدة CSS واحدة
   بمقاسات الصفحة (`--mfs`/`--mlh`/`--mfw` بـ!important) — فكل صفحة بعد كده بتاخد نفس
   المقاس، وأي إعادة ملاءمة من التطبيق بتتغلّب عليها القاعدة (مفيش كتابة متكررة،
   مفيش MutationObserver، مفيش setInterval، مفيش لمس لدالة الملاءمة). */
(function () {
  if (window.__ghFitOnce) return;
  window.__ghFitOnce = 1;

  var BASE = null, K = 1, styleEl = null, STATE = null, REST_TOP = 22;

  /* [v244] الصفحة ما تتعرشش قبل ما المقاس يتثبّت: أول رسم للمستخدم لازم يكون
     بالمقاس النهائي. بنخفي أي صفحة لحد ما قاعدة المقاس تتكتب (سقف أمان ١٦٠٠ms). */
  var PEND = 'gh-fit-pending', shown = 0, pendStyle = null;
  (function () {
    pendStyle = document.createElement('style');
    pendStyle.id = 'gh-fit-pending-css';
    pendStyle.textContent = 'html:not(.gh-fit-ready) .mpage{visibility:hidden !important}';
    (document.head || document.documentElement).appendChild(pendStyle);
  })();
  function hidePending() {
    if (shown) return;
    document.documentElement.classList.remove('gh-fit-ready');
    var a = document.querySelectorAll('.mpage');
    for (var i = 0; i < a.length; i++) a[i].classList.add(PEND);
  }
  function revealAll() {
    shown = 1;
    document.documentElement.classList.add('gh-fit-ready');
    var a = document.querySelectorAll('.mpage');
    for (var i = 0; i < a.length; i++) a[i].classList.remove(PEND);
    if (pendStyle && pendStyle.parentNode) pendStyle.parentNode.removeChild(pendStyle);
    pendStyle = null;
  }
  if (window.MutationObserver) {
    /* بنراقب documentElement مش body: السكربت بيتحمّل في الـhead (body لسه مش موجود)،
       ولو اتأخرنا شوية الصفحة بتكون اترسمت خلاص */
    new MutationObserver(function (ms) {
      if (shown) return;
      for (var i = 0; i < ms.length; i++) {
        var an = ms[i].addedNodes;
        if (!an) continue;
        for (var j = 0; j < an.length; j++) {
          var n = an[j];
          if (n.nodeType !== 1) continue;
          if (n.classList && n.classList.contains('mpage')) n.classList.add(PEND);
          else if (n.querySelectorAll) {
            var ps = n.querySelectorAll('.mpage');
            for (var q = 0; q < ps.length; q++) ps[q].classList.add(PEND);
          }
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  setTimeout(function () { if (!shown) revealAll(); }, 1600);

  function current() {
    var a = document.querySelectorAll('.mpage');
    for (var i = 0; i < a.length; i++) { if (!a[i].classList.contains('pane-peek')) return a[i]; }
    return null;
  }
  function bottomInset() {
    var bn = document.getElementById('bottomnav');
    return ((bn && bn.offsetHeight) || 0) + 8;
  }
  function firstFit() {
    var n = current();
    if (!n) return false;
    var mfs = parseFloat(n.style.getPropertyValue('--mfs'));
    var mlh = parseFloat(n.style.getPropertyValue('--mlh'));
    var mfw = parseFloat(n.style.getPropertyValue('--mfw'));
    if (!mfs || !mlh || !mfw) return false;
    var top = Math.round(n.getBoundingClientRect().top);
    if (!(top > 0)) top = 22;
    REST_TOP = top;
    var vh = window.innerHeight || 740;
    var avail = vh - top - bottomInset();
    if (avail < 240) avail = vh - top - 8;
    /* ── مقاس واحد ما بيعتمدش على الصفحة اللي اتفتحت ─────────────────────
       التطبيق بيحسب مقاس الخط لكل صفحة على حدة وبيحجز مساحة شارة السورة، فصفحة
       بداية السورة بتطلع بمقاس أصغر من الصفحة العادية — يعني نفس المصحف بيتغيّر
       مقاسه حسب الصفحة اللي فتحتها (٤٢٫٥٣ مقابل ٤٥٫٩ عند ٧٤٠). المقاس هنا بيتحسب
       من الصندوق المتاح بس (٦٫١٪ من المساحة = نفس مقاس v243 الحالي)، فبيطلع واحد
       على كل الصفحات. */
    var pitchWant = Math.round(avail * 0.061 * 100) / 100;   /* المقاس النهائي المطلوب */
    var scale = (pitchWant / 0.96) / mlh;
    if (!(scale > 0.4) || scale > 2.5) { scale = 1; }
    K = 1;
    BASE = { mfs: mfs * scale, mlh: mlh * scale, mfw: mfw * scale };
    /* حالة العرض اللي المستخدم فتح بيها الصفحة (شاشة كاملة / الشرايط مخفية) */
    STATE = {
      bh: document.body.classList.contains('bars-hidden'),
      br: document.body.classList.contains('bars-return')
    };
    return true;
  }
  function r2(v) { return Math.round(v * 100) / 100; }
  function publish() {
    if (!BASE) return;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'gh-fit-once';
      (document.head || document.documentElement).appendChild(styleEl);
    }
    /* خلفية الصفحة وقت السحب كانت بتتحوّل أبيض (body) فبيبان مستطيل أبيض ورا صفحة
       النظرة — بنثبّت لون الورق على body */
    var css = 'body{background-color:var(--bg,#f7f2e8) !important}' +
      '.mpage{' +
      /* هامش أمان ٤٪: السطر ما يوصلش لحد الصندوق بالظبط، فآخر حرف مايتقصّش */
      '--mfs:' + r2(BASE.mfs * K * 0.96) + 'px !important;' +
      '--mlh:' + r2(BASE.mlh * K * 0.96) + 'px !important;' +
      '--mfw:' + r2(BASE.mfw * K) + 'px !important;' +
      /* الصفحة تاخد ارتفاع محتواها بدل ما النص يتقصّ عند حد الصندوق */
      'height:auto !important;overflow:hidden !important;' +
      'box-sizing:border-box !important;padding-left:9px !important;padding-right:9px !important;}' +
      /* صفحة النظرة: مفيش ظل ومفيش خلفية زيادة — نفس لون الورق اللي ورا */
      '.pane-peek{box-shadow:none !important;background:transparent !important;}' +
      /* بلوك شارة السورة = **سطرين بالظبط** من شبكة المصحف (زي الورقي): الشارة سطر،
         والبسملة سطر، والهوامش اللي بينهم بتتشال. كده خطوط أي صفحتين على نفس
         المستوى وقت السحب، بدل ما الصفحة تزيح نص سطر. */
      '.mpage .surah-head{margin:0 !important;}' +
      '.mpage .mline.mbism{margin:0 !important;}';
    /* حالة القراءة (شاشة كاملة = الشريط العلوي مخفي) بتتثبّت مرة واحدة بكرة CSS،
       فمفيش حاجة بعد التقليب تقدر تظهر الشريط تاني */
    if (STATE && STATE.bh) {
      document.body.classList.add('gh-immersive');
      css += 'body.gh-immersive .appbar{opacity:0 !important;transform:translateY(-100%) !important;pointer-events:none !important}' +
             'body.gh-immersive #bottomnav,body.gh-immersive .scrub{opacity:0 !important;pointer-events:none !important}';
    }
    styleEl.textContent = css;
    READY = 1;
    revealAll();
  }
  hidePending();
  var boot = 0;
  (function bootFit() {
    if (firstFit()) {
      publish();
      requestAnimationFrame(fitHeaders);
      setTimeout(fitHeaders, 800);
      return;
    }
    if (boot++ < 6) setTimeout(bootFit, 500);
  })();
  /* بعد كل تقليب: تعديل واحد على حالة العرض عشان تفضل زي ما كانت قبل التقليب */
  function restoreState() {
    if (!STATE) return;
    if (STATE.bh && !document.body.classList.contains('bars-hidden')) {
      document.body.classList.add('bars-hidden');
    }
    if (!STATE.br && document.body.classList.contains('bars-return')) {
      document.body.classList.remove('bars-return');
    }
  }
  /* بلوك شارة السورة = سطرين بالظبط من شبكة المصحف: الشارة سطر والبسملة سطر.
     الهوامش بتتشال بالقاعدة فوق، وفاضل كسر بكسل بيتظبط في ارتفاع سطر البسملة
     (ارتفاع الشارة نفسه ما بيتلمسش — شكله زي ما هو على كل المقاسات). */
  function fitHeader(n) {
    if (!n || !n.classList) return;
    var head = n.querySelector('.surah-head'), bism = n.querySelector('.mline.mbism');
    if (!head || !bism) return;
    var pitch = parseFloat(getComputedStyle(n).getPropertyValue('--mlh'));
    if (!(pitch > 8)) return;
    var hh = head.getBoundingClientRect().height;
    if (!(hh > 4)) return;
    var want = Math.round((2 * pitch - hh) * 10) / 10;
    if (!(want > 8)) return;
    var cur = parseFloat(bism.style.height);
    if (!(Math.abs(cur - want) <= 0.05)) bism.style.setProperty('height', want + 'px', 'important');
  }
  function fitHeaders() {
    var a = document.querySelectorAll('.mpage');
    for (var i = 0; i < a.length; i++) fitHeader(a[i]);
  }

  /* الصفحة اللي بتفقد كلاس pane-peek بترجع لمكانها الطبيعي في نفس الفريم */
  function sweepSeam(ms) {
    var end = Date.now() + (ms || 600);
    (function step() {
      var a = document.querySelectorAll('.mpage');
      for (var i = 0; i < a.length; i++) {
        fitHeader(a[i]);
        if (a[i].classList.contains('pane-peek')) continue;
        if (a[i].style.right || a[i].style.left) {
          a[i].style.removeProperty('right');
          a[i].style.removeProperty('left');
          a[i].style.removeProperty('min-height');
          a[i].removeAttribute('data-gh-aligned');
        }
      }
      if (Date.now() < end) requestAnimationFrame(step);
    })();
  }
  ['pointerup', 'touchend', 'keyup', 'click'].forEach(function (ev) {
    window.addEventListener(ev, function () {
      /* إزاحة السحب بتتشال بعد الرفع (تعديل واحد) */
      var pkAll = document.querySelectorAll('.mpage[data-gh-aligned]');
      for (var k = 0; k < pkAll.length; k++) {
        pkAll[k].style.removeProperty('min-height');
        pkAll[k].removeAttribute('data-gh-aligned');
      }
      /* إزاحة الحد بتتشال من الصفحة اللي بقت هي الصفحة الحالية، في نفس الفريم اللي
         التطبيق بيشيل فيه كلاس pane-peek — عشان مفيش زحزحة تبان في آخر التقليب */
      sweepSeam(1200);
      var all = document.querySelectorAll('.mpage[data-gh-curshifted]');
      for (var i = 0; i < all.length; i++) {
        all[i].style.removeProperty('top');
        all[i].removeAttribute('data-gh-curshifted');
      }
      setTimeout(restoreState, 1200);
    }, true);
  });

  /* صفحة النظرة بتظهر تحت الصفحة الحالية أثناء السحب (فرق ~٦٤٥px) فالصفحتين مش على
     نفس المستوى. بنظبطها مرة واحدة بس أول ما تظهر، وبعدها حركتها أفقية بس. */
  window.addEventListener('pointermove', function () {
    var pkx = document.querySelector('.pane-peek');
    if (pkx) { fitHeader(pkx); var curx = current(); if (curx) fitHeader(curx); }
    var pk = pkx;
    if (!pk || pk.getAttribute('data-gh-aligned')) return;
    var cur = null, all = document.querySelectorAll('.mpage');
    for (var i = 0; i < all.length; i++) { if (!all[i].classList.contains('pane-peek')) { cur = all[i]; break; } }
    if (!cur) return;
    /* الصفحة الداخلة تبدأ بالظبط عند حد الصفحة الحالية — مفيش فراغ ولا تراكب.
       صفحة النظرة بتيجي على يمين الحالية (تقليب لقدام) أو شمالها (تقليب لورا)،
       فبنقيس الفرق في الاتجاه الصح. أي فرق أكبر من ٣٠٪ من عرض الصفحة معناه إن
       التطبيق لسه بيحرّكها مش إن فيه فراغ — بنستنى الحركة اللي بعدها. */
    var cr = cur.getBoundingClientRect(), pr0 = pk.getBoundingClientRect();
    if (!cr.width) return;
    var lim = Math.min(90, Math.round(cr.width * 0.3));
    var rightSide = pr0.left >= cr.left;
    var gap = rightSide ? Math.round(cr.right - pr0.left) : Math.round(cr.left - pr0.right);
    if (Math.abs(gap) > lim) return;
    if (gap) {
      /* العنصر متثبّت بـ left:0 + right:0 + width:100%، فالإزاحة بتتحقق من right */
      var rb = parseFloat(pk.style.right || '0') || 0;
      pk.style.setProperty('right', (rb - gap) + 'px', 'important');
    }
    var d = Math.round(cur.getBoundingClientRect().top - pk.getBoundingClientRect().top);
    if (d) {
      var base = parseFloat(pk.style.top || '0') || 0;
      pk.style.setProperty('top', (base + d) + 'px', 'important');
    }
    pk.setAttribute('data-gh-aligned', '1');
    /* ارتفاع صفحة النظرة = ارتفاع الصفحة الحالية بالظبط (بيتحسب بعد ما وضع
       القراءة بيتطبّق، مش من قياس قديم) */
    var curH = Math.round(cur.getBoundingClientRect().height);
    if (curH > 0) pk.style.setProperty('min-height', curH + 'px', 'important');
    /* الصفحتين بيتزحزحوا لفوق ~٢٨٧px أثناء السحب (فراغ كريمي تحت) — بنرجّعهم لمكانهم
       مرة واحدة بس لكل سحب، وبعد الرفع بنشيل التعديل. */
    var curTop = Math.round(cur.getBoundingClientRect().top);
    if (curTop < REST_TOP - 2) {
      var cb = parseFloat(cur.style.top || '0') || 0;
      cur.style.setProperty('top', (cb + (REST_TOP - curTop)) + 'px', 'important');
      cur.setAttribute('data-gh-curshifted', '1');
      var d2 = Math.round(cur.getBoundingClientRect().top - pk.getBoundingClientRect().top);
      if (d2) {
        var pb = parseFloat(pk.style.top || '0') || 0;
        pk.style.setProperty('top', (pb + d2) + 'px', 'important');
      }
    }
  }, { capture: true, passive: true });

  window.addEventListener('hashchange', function () {
    requestAnimationFrame(fitHeaders);
    setTimeout(fitHeaders, 600);
  }, true);

  /* إعادة الملاءمة بس لما مقاس الشاشة يتغيّر فعليًا (>٤٠px) — تغيّر شريط العنوان
     أو أي اهتزاز صغير ما يعملش نطة في المقاس */
  var lastVW = window.innerWidth, lastVH = window.innerHeight;
  window.addEventListener('resize', function () {
    var w = window.innerWidth, h = window.innerHeight;
    if (Math.abs(w - lastVW) < 40 && Math.abs(h - lastVH) < 40) return;
    lastVW = w; lastVH = h;
    shown = 0; BASE = null; K = 1;
    if (styleEl) styleEl.textContent = '';
    hidePending();
    setTimeout(function () { if (firstFit()) publish(); }, 500);
    setTimeout(function () { if (!shown) revealAll(); }, 1600);
  }, true);
})();
