/* غيث الرحمن — أساسيات iOS: تثبيت من Safari، تخزين مستقر، وتفعيل الصوت بأول لمسة */
(function () {
  'use strict';
  try {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persisted().then(function (ok) {
        if (!ok) navigator.storage.persist().catch(function () {});
      }).catch(function () {});
    }
  } catch (e) {}

  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        var ctx = new AC();
        var b = ctx.createBuffer(1, 1, 22050);
        var src = ctx.createBufferSource();
        src.buffer = b;
        src.connect(ctx.destination);
        src.start(0);
        setTimeout(function () { try { ctx.close(); } catch (e) {} }, 120);
      }
    } catch (e) {}
    try {
      var a = document.createElement('audio');
      a.setAttribute('playsinline', '');
      a.src = 'data:audio/mp3;base64,//uQxAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAACcQCA';
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
    document.removeEventListener('pointerdown', unlock, true);
    document.removeEventListener('touchstart', unlock, true);
  }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('touchstart', unlock, true);

  try {
    var standalone = (window.navigator.standalone === true) ||
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    document.documentElement.classList.toggle('ios-standalone', !!standalone);
    document.documentElement.classList.add('ios');
  } catch (e) {}
})();
