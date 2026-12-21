/* غيث الرحمن — إصلاح مشاركة الصورة
   المشكلة: زر «مشاركة» في شيت الصورة كان بيعمل blob + <a download>، وفي ويب-فيو
   تلجرام/هواوي التنزيل بيتلغى فيفتح المتصفح رابط الـblob = صفحة فاضية مظلمة.
   الحل: مفيش أي فتح لصفحة. لو المشاركة الأصلية اشتغلت، تمام؛ وإلا الصورة تتعرض
   جوه الشيت نفسها مع سطر «اضغط مطوّل على الصورة واحفظها» وزرار تنزيل في المتصفحات
   العادية بس. */
(function () {
  'use strict';

  var UA = navigator.userAgent || '';
  var inApp = /Telegram|TelegramBot|FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|MicroMessenger/i.test(UA) || !!window.TelegramWebviewProxy;

  function inline(panel, btn, blob) {
    if (!panel || !document.contains(panel)) return;
    if (panel.querySelector('.gh-share-done')) return;
    var url = URL.createObjectURL(blob);
    var box = document.createElement('div');
    box.className = 'gh-share-done';
    var img = document.createElement('img');
    img.className = 'gh-share-img';
    img.src = url;
    img.alt = 'الصورة';
    var tip = document.createElement('p');
    tip.className = 'gh-share-tip';
    tip.textContent = 'اضغط مطوّل على الصورة واحفظها';
    box.appendChild(img);
    box.appendChild(tip);
    if (!inApp) {
      var a = document.createElement('a');
      a.className = 'btn gh-share-dl';
      a.href = url;
      a.download = 'ghaith-card.png';
      a.textContent = 'تنزيل الصورة';
      box.appendChild(a);
    }
    var acts = panel.querySelector('.share-actions');
    if (acts) acts.parentNode.replaceChild(box, acts);
    else panel.appendChild(box);
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var btn = t.closest('.share-do');
    if (!btn) return;
    var panel = btn.closest('.share-panel');
    var canvas = panel && panel.querySelector('.share-prev canvas');
    if (!canvas) return; // نسيب السلوك الأصلي لو مفيش كانفس
    ev.preventDefault();
    ev.stopImmediatePropagation();

    canvas.toBlob(function (blob) {
      if (!blob) return;
      var file = null;
      try { file = new File([blob], 'ghaith-card.png', { type: 'image/png' }); } catch (e) { file = null; }
      var shared = false;
      if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).then(function () { shared = true; }, function () {
          inline(panel, btn, blob);
        });
        // لو المشاركة مافتتحتش خلال ٦ ثواني (بعض الويب-فيو بيرفض بهدوء) نعرض الصورة
        setTimeout(function () { if (!shared) inline(panel, btn, blob); }, 6000);
        return;
      }
      inline(panel, btn, blob);
    }, 'image/png');
  }, true);
})();
