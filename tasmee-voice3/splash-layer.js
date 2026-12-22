/* غيث الرحمن — شاشة البداية المتحركة: مرة واحدة في الجلسة، وتتشال بعد ما تخلص */
(function () {
  'use strict';
  var KEY = 'gh.splash.done';
  var el = document.getElementById('gh-splash');
  function already() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function kill() {
    if (el && el.parentNode) el.parentNode.removeChild(el);
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }
  if (!el) return;
  if (already()) { kill(); return; }
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  setTimeout(kill, reduce ? 400 : 1950);
})();
