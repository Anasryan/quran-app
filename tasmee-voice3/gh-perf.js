/* غيث الرحمن — عدّاد إطارات مخفي للقياس على الموبايل
   يتفتح بـ٥ دوسات سريعة على عنوان الهيدر، أو بإضافة ?perf=1 للرابط. بيعرض الإطارات/ثانية
   وعدد الـlong tasks وآخر زمن أطول مهمة. بيتقفل بنفس الدوسة عليه. */
(function () {
  'use strict';
  if (window.__ghPerf) return; window.__ghPerf = 1;

  var on = /[?&]perf=1/.test(location.search) || localStorage.getItem('gh.perf') === '1';
  var badge = null, raf = 0, frames = 0, t0 = 0, longTasks = 0, worst = 0, mo = null;

  function paint() {
    if (!badge) return;
    var now = performance.now();
    var fps = Math.round(frames / ((now - t0) / 1000));
    badge.querySelector('.gh-perf-fps').textContent = fps + ' fps';
    badge.querySelector('.gh-perf-lt').textContent = 'long: ' + longTasks + ' • أطول: ' + Math.round(worst) + 'ms';
    badge.querySelector('.gh-perf-dom').textContent = 'DOM: ' + document.getElementsByTagName('*').length;
    frames = 0; t0 = now;
  }
  function tick() { frames++; raf = requestAnimationFrame(tick); }

  function start() {
    if (badge) return;
    badge = document.createElement('div');
    badge.className = 'gh-perf';
    badge.setAttribute('dir', 'rtl');
    badge.innerHTML = '<b class="gh-perf-fps">—</b><span class="gh-perf-lt"></span><span class="gh-perf-dom"></span>';
    badge.addEventListener('click', function () { stop(); });
    document.body.appendChild(badge);
    try {
      mo = new PerformanceObserver(function (l) {
        l.getEntries().forEach(function (e) { longTasks++; if (e.duration > worst) worst = e.duration; });
      });
      mo.observe({ entryTypes: ['longtask'] });
    } catch (e) {}
    t0 = performance.now(); frames = 0; tick();
    badge.__iv = setInterval(paint, 700);
    paint();
  }
  function stop() {
    localStorage.setItem('gh.perf', '0');
    cancelAnimationFrame(raf); raf = 0;
    if (badge) { clearInterval(badge.__iv); badge.remove(); badge = null; }
    if (mo) { try { mo.disconnect(); } catch (e) {} mo = null; }
  }

  // ٥ دوسات على عنوان الهيدر
  var taps = [];
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest || !t.closest('.appbar .t')) return;
    var now = Date.now();
    taps.push(now);
    taps = taps.filter(function (x) { return now - x < 2500; });
    if (taps.length >= 5) {
      taps = [];
      if (badge) { stop(); return; }
      localStorage.setItem('gh.perf', '1');
      start();
    }
  }, true);

  if (on) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
  try { window.__ghPerfApi = { start: start, stop: stop }; } catch (e) {}
})();
