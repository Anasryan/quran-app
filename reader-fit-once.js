/* [v245] مقاس صفحة المصحف بيتحسب **قبل أي رسم** من مقاس الشاشة + ثوابت معروفة،
   مش بقياس DOM بعد التخطيط. السكربت بيتحمّل في الـhead، فالقاعدة بتتكتب قبل ما أي
   صفحة تتولد — يعني أول فريم للمستخدم هو المقاس النهائي: مفيش تصغير ولا تكبير ولا
   إخفاء ولا انتظار. المعادلة معايَرة على سلوك التطبيق نفسه (٣٦٠×٧٤٠ و١٢٨٠×٨٠٠). */
(function () {
  if (window.__ghFitOnce) return;
  window.__ghFitOnce = 1;

  var SIZE = null, styleEl = null, STATE = null, REST_TOP = 22, READY = 0;

  /* ثوابت معروفة: مسافة أعلى الصفحة + شريط التنقل السفلي */
  var TOP = 22, NAV = 70;
  function computeSize() {
    var vw = window.innerWidth || 360, vh = window.innerHeight || 740;
    var avail = vh - TOP - NAV;
    if (!(avail > 200)) avail = vh - TOP - 8;
    /* سطر المصحف = ٦٫١٪ من المساحة المتاحة (نفس مقاس v243 المقاس فعليًا) */
    var pitch = Math.round(avail * 0.061 * 100) / 100;
    /* نسبة ارتفاع السطر للخط: طولي ٢٫٠١، وعرضي ١٫٦٥ (زي التطبيق) */
    var w = (vw > vh) ? 1.65 : 2.01;
    var mfs = Math.round((pitch / w) * 100) / 100;
    /* عرض الصفحة: أقل من عرض الشاشة بـ١٧px، وبحد أقصى ~١٠ سطور عرض (زي الديسكتوب) */
    var mfw = Math.min(vw - 17, Math.round(pitch * 10.07));
    return { mfs: mfs, mlh: pitch, mfw: mfw };
  }
  function r2(v) { return Math.round(v * 100) / 100; }
  function publish() {
    if (!SIZE) return;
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
      '--mfs:' + r2(SIZE.mfs) + 'px !important;' +
      '--mlh:' + r2(SIZE.mlh) + 'px !important;' +
      '--mfw:' + r2(SIZE.mfw) + 'px !important;' +
      /* الصفحة تاخد ارتفاع محتواها بدل ما النص يتقصّ عند حد الصندوق */
      'height:auto !important;overflow:hidden !important;' +
      'box-sizing:border-box !important;padding-left:9px !important;padding-right:9px !important;}' +
      /* صفحة النظرة: مفيش ظل ومفيش خلفية زيادة — نفس لون الورق اللي ورا */
      '.pane-peek{box-shadow:none !important;background:transparent !important;}' +
      /* بلوك شارة السورة = **سطرين بالظبط** من شبكة المصحف (زي الورقي): الشارة سطر،
         والبسملة سطر، والهوامش اللي بينهم بتتشال. كده خطوط أي صفحتين على نفس
         المستوى وقت السحب، بدل ما الصفحة تزيح نص سطر. */
      /* الصفحة بتظهر بشفافيتها الكاملة من أول فريم: التطبيق بيعمل تلاشي ١٧٠ms
         عند تركيب الصفحة — بنلغيه بس للصفحة الحالية (صفحة النظرة وقت السحب
         مابتتلمسش) */
      '.mpage:not(.pane-peek){opacity:1 !important;}' +
      '.mpage .surah-head{margin:0 !important;}' +
      /* ارتفاع سطر البسملة محسوب تحليليًا كمان: بلوك الشارة = سطرين بالظبط
         (الشارة ارتفاعها عرض الصفحة/8.117، والباقي للبسملة) — فمفيش أي تعديل
         بعد الرسم. */
      '.mpage .mline.mbism{margin:0 !important;' +
      'height:calc(var(--mlh) * 2 - (var(--mfw) - 18px) / 8.117) !important;}' +
      /* نسخة الرأس المضغوط (شاشات قصيرة): الشارة ٢٠px ثابتة، فالبسملة تاخد الباقي */
      '.mpage.compact-head .mline.mbism{height:calc(var(--mlh) * 2 - 20px) !important;}';
    /* حالة القراءة (شاشة كاملة = الشريط العلوي مخفي) بتتثبّت مرة واحدة بكرة CSS،
       فمفيش حاجة بعد التقليب تقدر تظهر الشريط تاني */
    if (STATE && STATE.bh) {
      document.body.classList.add('gh-immersive');
      css += 'body.gh-immersive .appbar{opacity:0 !important;transform:translateY(-100%) !important;pointer-events:none !important}' +
             'body.gh-immersive #bottomnav,body.gh-immersive .scrub{opacity:0 !important;pointer-events:none !important}';
    }
    styleEl.textContent = css;
    READY = 1;
  }
  /* وضع العرض اللي المستخدم فتح بيه القارئ (شاشة كاملة / الشرايط مخفية) بيتاخد
     أول ما تظهر صفحة، ويتعاد بنفسه بعد كل تقليب — من غير أي قياس للمقاس. */
  function captureState() {
    if (STATE) return true;
    if (!document.querySelector('.mpage')) return false;
    STATE = {
      bh: document.body.classList.contains('bars-hidden'),
      br: document.body.classList.contains('bars-return')
    };
    publish();
    return true;
  }
  function applySize() {
    SIZE = computeSize();
    publish();
  }
  /* أول حاجة بتحصل: المقاس قبل أي صفحة */
  applySize();
  /* بعد ما الصفحة تترسم: تظبيط بلوك الشارة + حالة العرض (المقاس ما بيتغيّرش) */
  document.addEventListener('DOMContentLoaded', function () {
    publish();
    [0, 300, 800, 1500, 2500].forEach(function (ms) { setTimeout(captureState, ms); });
  });
  window.addEventListener('load', function () { publish(); });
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
  /* الصفحة اللي بتفقد كلاس pane-peek بترجع لمكانها الطبيعي في نفس الفريم */
  function sweepSeam(ms) {
    var end = Date.now() + (ms || 600);
    (function step() {
      var a = document.querySelectorAll('.mpage');
      for (var i = 0; i < a.length; i++) {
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
    /* المقاس ثابت — مفيش أي إعادة حساب بعد التنقل؛ بس استرجاع وضع العرض */
    if (!captureState()) setTimeout(captureState, 120);
    restoreState();
    setTimeout(restoreState, 700);
  }, true);

  var lastVW = window.innerWidth, lastVH = window.innerHeight;
  window.addEventListener('resize', function () {
    var w = window.innerWidth, h = window.innerHeight;
    if (Math.abs(w - lastVW) < 40 && Math.abs(h - lastVH) < 40) return;
    lastVW = w; lastVH = h;
    applySize();
  }, true);
})();
