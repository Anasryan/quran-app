/* غيث الرحمن — دليل الاستخدام: ١٢ خطوة أساسية
   بيشتغل على طبقة الإضاءة GhSpot: العنصر بيفضل في مكانه، تعتيم حواليه + إطار مضيء + سطر شرح.
   مفيش scrollIntoView ولا تحريك لأي عنصر. الباقي تلميحات سياقية بتظهر من بيانات data/guide.json. */
(function () {
  'use strict';
  if (window.GhGuide) return;

  var KEY_SEEN = 'rafiq.gh12';
  var KEY_TOUR = 'rafiq.tourSeen';
  var KEY_GUIDE = 'rafiq.guideSeen';

  var STEPS = [
    { hash: '#/home', sel: '.home-strip',
      say: 'فوق: الصلاة الجاية ومعادها، محسوبين على جهازك من غير نت.' },
    { hash: '#/home', sel: '.home-tile', match: 'المصحف',
      say: 'كل بوابات التطبيق هنا: المصحف، الفهرس، التفسير، الورد، الحفظ، المراجعة، التسميع، دروس التجويد.' },
    { hash: '#/home', sel: '.navitem', all: true,
      say: 'الشريط ده ثابت في كل شاشة: الرئيسية، المصحف، التسميع، المراجعة، الإعدادات. والباقي هيجيلك تلميح مرة واحدة أول ما تفتح كل شاشة.' }
  ];

  var i = 0, running = false, timer = null;

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function seen() { try { return localStorage.getItem(KEY_SEEN) === '1'; } catch (e) { return true; } }
  function markSeen() { try { localStorage.setItem(KEY_SEEN, '1'); localStorage.setItem(KEY_TOUR, 'true'); localStorage.setItem(KEY_GUIDE, 'true'); } catch (e) {} }

  function visible(e) {
    var b = e.getBoundingClientRect();
    return b.width > 4 && b.height > 12 && b.top >= 40 && b.bottom <= window.innerHeight - 4;
  }

  function pick(st) {
    var els = [];
    try { els = [].slice.call(document.querySelectorAll(st.sel)); } catch (e) { els = []; }
    if (st.match) els = els.filter(function (e) { return (e.textContent || '').replace(/\s+/g, ' ').indexOf(st.match) >= 0; });
    if (!els.length) return null;
    if (st.all) {
      var vis = els.filter(visible);
      return vis.length ? vis : els;
    }
    var v = els.filter(visible);
    return v.length ? v[0] : els[0];
  }

  function sameRoute(h) {
    if (h === '#/read') return location.hash.indexOf('#/read') === 0;
    return location.hash === h;
  }

  function waitFor(st, ms, cb) {
    var t0 = Date.now();
    (function loop() {
      if (!running) return;
      var el = pick(st);
      if (el) return cb(el);
      if (Date.now() - t0 > ms) return cb(null);
      setTimeout(loop, 150);
    })();
  }

  function finish() {
    running = false;
    if (timer) { clearInterval(timer); timer = null; }
    window.GhSpot.hide();
    markSeen();
    try { window.dispatchEvent(new CustomEvent('guideclosed')); } catch (e) {}
    maybeTip();
  }

  function go(n) {
    if (!running) return;
    if (n < 0) n = 0;
    if (n >= STEPS.length) return finish();
    i = n;
    var st = STEPS[n];
    if (!sameRoute(st.hash)) { location.hash = st.hash; }
    waitFor(st, 5000, function (el) {
      if (!running || i !== n) return;
      var last = n === STEPS.length - 1;
      window.GhSpot.show({
        target: el,
        text: st.say,
        counter: ar(n + 1) + ' من ' + ar(STEPS.length),
        ok: last ? 'خلصنا' : 'التالي',
        showBack: n > 0,
        showSkip: true,
        onBack: function () { go(n - 1); },
        onSkip: finish,
        onDone: function () { last ? finish() : go(n + 1); }
      });
    });
  }

  function ready() {
    // استنى لحد ما الرئيسية تترسم وسplash يختفي
    var t0 = Date.now();
    (function loop() {
      var splash = document.querySelector('.splash');
      var home = document.querySelector('.home-tile');
      if (home && !splash) return go(0);
      if (Date.now() - t0 > 12000) return;
      setTimeout(loop, 250);
    })();
  }

  function start(force) {
    if (running) return false;
    if (!force && seen()) return false;
    if (!window.GhSpot) return false;
    running = true;
    ready();
    return true;
  }

  /* التلميحات السياقية: لو التطبيق ماعرضش تلميح الشاشة دي (بيحصل مع شاشة المصحف
     لأن المسار بيتغيّر لـ #/read/1/1)، نعرضه إحنا بنفس طبقة tips-once. */
  function tipKeys(h) {
    if (h.indexOf('#/read') === 0) return ['mushaf', 'mushaf2'];
    if (h.indexOf('#/tasmee') === 0) return ['tasmee'];
    if (h.indexOf('#/surahs') === 0) return ['surahs'];
    if (h.indexOf('#/settings') === 0) return ['settings'];
    return [];
  }
  function maybeTip() {
    if (!seen()) return;
    var keys = tipKeys(location.hash || '');
    if (!keys.length) return;
    var done = {};
    try { done = JSON.parse(localStorage.getItem('rafiq.guideTips') || '{}') || {}; } catch (e) { done = {}; }
    var k = null;
    for (var i = 0; i < keys.length; i++) { if (!done[keys[i]]) { k = keys[i]; break; } }
    if (!k) return;
    setTimeout(function () {
      if (!seen()) return;
      var now = tipKeys(location.hash || '');
      if (now.indexOf(k) < 0) return;
      if (document.querySelector('.tip')) return;
      if (k === 'mushaf') {
        var mark = document.querySelector('.surah-head .sh-hint');
        if (mark) {
          mark.classList.add('gh-ring');
          setTimeout(function () { mark.classList.remove('gh-ring'); }, 6500);
        }
      }
      if (window.GHShowTip) window.GHShowTip(k);
    }, 1400);
  }
  window.addEventListener('hashchange', maybeTip);

  window.GhGuide = { start: start, finish: finish, steps: STEPS.length, tip: maybeTip };

  function boot() {
    if (seen()) return;
    // لو الجولة القديمة اشتغلت لأي سبب، اقفلها قبل ما نبدأ
    var old = document.querySelector('.tour-ov');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    start(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
