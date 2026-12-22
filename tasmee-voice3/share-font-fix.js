/* غيث الرحمن — صورة مشاركة الآية
   نص المصحف مكتوب برموز خاصة (PUA) مالهاش شكل غير في خط الصفحة نفسه (qcfpN).
   لو الخط ده مش متسجل أو لسه مبيتحمّلش ساعة الرسم، الـcanvas بيرسم مربعات فاضية.
   هنا بنتأكد إن الخط متسجل ومحمّل قبل ما الصورة تترسم، ولو مش متسجل بنجيبه بنفسنا. */
(function () {
  'use strict';
  if (window.__ghEnsureFont) return;

  // document.fonts.check() بيقول true لأي خط بديل يقدر يرسم النص، فمش دليل إن خط الصفحة نفسه موجود.
  // الاختبار الصح: الخط مسجّل في document.fonts وحالته loaded.
  function famLoaded(fam) {
    var ok = false;
    try {
      document.fonts.forEach(function (f) {
        var n = (f.family || '').replace(/["']/g, '');
        if (n === fam && f.status === 'loaded') ok = true;
      });
    } catch (e) { ok = false; }
    return ok;
  }
  function check(fam, px, sample) { return famLoaded(fam); }

  function grab(fam, page) {
    var urls = ['./fonts/qcf/p' + page + '.woff2',
      'https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p' + page + '.woff2'];
    var i = 0;
    function next() {
      if (i >= urls.length) return false;
      var u = urls[i++];
      return fetch(u).then(function (r) {
        if (!r.ok) return next();
        if ((r.headers.get('content-type') || '').indexOf('html') >= 0) return next();
        return r.arrayBuffer().then(function (buf) {
          if (!buf || buf.byteLength < 2000) return next();
          var ff = new FontFace(fam, buf);
          return ff.load().then(function () {
            document.fonts.add(ff);
            return famLoaded(fam) ? true : next();
          }).catch(next);
        });
      }).catch(next);
    }
    return next();
  }

  window.__ghEnsureFont = function (fam, size, sample) {
    var px = Math.max(12, Math.round(size || 22)), txt = sample || 'ب';
    if (!fam) return Promise.resolve(false);
    if (famLoaded(fam)) return Promise.resolve(true);
    return Promise.resolve()
      .then(function () { return document.fonts.load(px + 'px "' + fam + '"', txt); })
      .catch(function () {})
      .then(function () {
        if (famLoaded(fam)) return true;
        var m = /^qcfp(\d+)$/.exec(String(fam));
        if (!m) return false;
        return grab(fam, parseInt(m[1], 10));
      })
      .then(function () { return famLoaded(fam); })
      .catch(function () { return false; });
  };

  /* بديل آمن: لو خط الصفحة مش جاهز، ممنوع نرسم رموز private-use بخط بديل.
     نرسم نص الآية اليونيكود بخط عربي متاح، ولو الخط العربي نفسه مش موجود نوقف بخطأ واضح. */
  window.__ghAyahFallback = function (ctx, ayah, top, boxH, cardW, R, ink) {
    var txt = (ayah && (ayah.t || ayah.text)) || '';
    if (!txt) throw new Error('gh:ayah-text-missing');
    var fam = 'Amiri Quran';
    var ready = false;
    try { ready = document.fonts.check('60px "' + fam + '"', txt); } catch (e) { ready = false; }
    if (!ready) throw new Error('gh:arabic-font-missing');
    var maxW = cardW - 2 * R;
    function wrap(size) {
      ctx.font = size + 'px "' + fam + '"';
      var words = String(txt).split(/\s+/), lines = [], cur = '';
      for (var i = 0; i < words.length; i++) {
        var t = cur ? cur + ' ' + words[i] : words[i];
        if (ctx.measureText(t).width <= maxW || !cur) cur = t;
        else { lines.push(cur); cur = words[i]; }
      }
      if (cur) lines.push(cur);
      return lines;
    }
    var size = 64, lines = wrap(size), lh = 1.55;
    while (size > 18 && lines.length * size * lh > boxH) { size -= 2; lines = wrap(size); }
    ctx.font = size + 'px "' + fam + '"';
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var totalH = lines.length * size * lh,
      y0 = top + boxH / 2 - totalH / 2 + size * lh / 2;
    for (var k = 0; k < lines.length; k++) ctx.fillText(lines[k], cardW / 2, y0 + k * size * lh);
    return true;
  };

  /* هل النص اللي هنرسمه رموز خط مصحف مش حروف عربية عادية؟
     خطوط المصحف بتستخدم نطاقات العرض والتخصيص: FB50-FDFF و FE70-FEFF و E000-F8FF والفئة 15. */
  window.__ghIsPua = function (k) {
    try {
      var w = k && k[0] && k[0].words && k[0].words[0];
      var t = w ? (w.node.textContent || '') : '';
      var chars = Array.from(t);
      for (var i = 0; i < chars.length; i++) {
        var cp = chars[i].codePointAt(0);
        if ((cp >= 0xE000 && cp <= 0xF8FF) || (cp >= 0xFB50 && cp <= 0xFDFF) ||
            (cp >= 0xFE70 && cp <= 0xFEFF) || cp >= 0xF0000) return true;
      }
      return false;
    } catch (e) { return false; }
  };
})();
