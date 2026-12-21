/* طبقة مواقيت الصلاة: صف الشروق، عدّاد الإقامة عند اللمس، والتذكير الصوتي بأصوات الجهاز.
   إضافة فقط — لا تعدّل أي ملف من البيلد. */
(function () {
  'use strict';
  if (window.__ghPrayer) return;
  window.__ghPrayer = 1;

  var KEY_IQ = 'rafiq.iqama';
  var KEY_VOICE = 'rafiq.voice';
  var DEFAULT_IQ = { fajr: 30, dhuhr: 20, asr: 20, maghrib: 15, isha: 20 };
  var NAMES = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  var ORDER = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  function readJSON(k, def) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : def; } catch (e) { return def; }
  }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function iqama() { var v = readJSON(KEY_IQ, {}); var o = {}; ORDER.forEach(function (p) { o[p] = typeof v[p] === 'number' ? v[p] : DEFAULT_IQ[p]; }); return o; }
  function voiceCfg() { var v = readJSON(KEY_VOICE, {}); return { on: !!v.on, voiceURI: v.voiceURI || '', rate: typeof v.rate === 'number' ? v.rate : 1 }; }

  function coords() {
    var c = readJSON('rafiq.coords', null);
    if (c && typeof c.lat === 'number') return c;
    return { lat: 30.0444, lng: 31.2357, label: 'القاهرة' };
  }

  /* وقت الشروق — بنفس معادلة التطبيق نفسه (Solar Position / USNO) عشان ما يختلفش مع باقي المواقيت */
  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }
  function Wt(x, m) { return x - m * Math.floor(x / m); }
  function solar(t) {
    var e = t - 2451545;
    var n = Wt(357.529 + 0.98560028 * e, 360);
    var s0 = Wt(280.459 + 0.98564736 * e, 360);
    var a = Wt(s0 + 1.915 * Math.sin(rad(n)) + 0.02 * Math.sin(rad(2 * n)), 360);
    var inc = 23.439 - 36e-8 * e;
    var r = Wt(deg(Math.atan2(Math.cos(rad(inc)) * Math.sin(rad(a)), Math.cos(rad(a)))), 360) / 15;
    return { decl: deg(Math.asin(Math.sin(rad(inc)) * Math.sin(rad(a)))), eqt: s0 / 15 - r };
  }
  function sunriseHours(date, lat, lng) {
    var tz = -date.getTimezoneOffset() / 60;
    var c = date.getTime() / 864e5 + 2440587.5 + tz / 24;
    var u = Math.floor(c - 0.5) + 0.5;
    var sol = solar(u);
    var noon = 12 - sol.eqt - lng / 15;
    var cosH = (-Math.sin(rad(0.833)) - Math.sin(rad(sol.decl)) * Math.sin(rad(lat))) / (Math.cos(rad(sol.decl)) * Math.cos(rad(lat)));
    if (cosH > 1 || cosH < -1) return null;
    var H = deg(Math.acos(cosH)) / 15;
    var h = noon - H + tz;
    return Math.round(h * 60) / 60;
  }

  function arNum(str) {
    return String(str).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function arDigits(str) {
    return String(str || '').replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
  }
  function parseTimeText(txt) {
    var m = arDigits(txt).match(/(\d{1,2}):(\d{2})\s*([صم])/);
    if (!m) return null;
    var h = parseInt(m[1], 10) % 12;
    if (m[3] === 'م') h += 12;
    return h + parseInt(m[2], 10) / 60;
  }
  function fmtHours(h) {
    var hh = Math.floor(h) % 24, mm = Math.round((h - Math.floor(h)) * 60);
    if (mm === 60) { hh = (hh + 1) % 24; mm = 0; }
    var s = (hh + 11) % 12 + 1, ap = hh >= 12 ? 'م' : 'ص';
    return arNum(s + ':' + String(mm).padStart(2, '0') + ' ' + ap);
  }
  function fmtLeft(ms) {
    var mins = Math.max(0, Math.round(ms / 60000));
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h <= 0) return arNum(m) + ' دقيقة';
    if (m === 0) return arNum(h) + ' ساعة';
    return arNum(h) + ' س ' + arNum(m) + ' د';
  }
  function nowHours() { var d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }

  function card() { return document.querySelector('#view .pray-card'); }
  function rows() { return card() ? [].slice.call(card().querySelectorAll('.pray-row')) : []; }
  function timesFromDom() {
    var out = {};
    rows().forEach(function (r) {
      var n = r.querySelector('.pray-name'), t = r.querySelector('.pray-time');
      if (!n || !t) return;
      var name = (n.textContent || '').trim();
      for (var k in NAMES) if (NAMES[k] === name) out[k] = parseTimeText(t.textContent);
    });
    return out;
  }

  /* ---------- صف الشروق ---------- */
  function ensureSunrise() {
    var c = card(); if (!c) return;
    var first = c.querySelector('.pray-row'); if (!first) return;
    var sun = c.querySelector('.pray-row.gh-sunrise');
    var co = coords();
    var sh = sunriseHours(new Date(), co.lat, co.lng);
    if (sh == null) return;
    if (!sun) {
      sun = document.createElement('div');
      sun.className = 'pray-row gh-sunrise';
      sun.innerHTML = '<div class="pray-l"><span class="pray-name">الشروق</span></div><span class="pray-time"></span>';
      if (first.nextSibling) c.insertBefore(sun, first.nextSibling); else c.appendChild(sun);
    }
    var tEl = sun.querySelector('.pray-time');
    var txt = fmtHours(sh);
    if (tEl.textContent !== txt) tEl.textContent = txt;
    sun.dataset.ghAt = String(sh);
  }

  /* ---------- عدّاد ---------- */
  function atFor(key) {
    if (key === 'sunrise') { var s = card() && card().querySelector('.gh-sunrise'); return s ? parseFloat(s.dataset.ghAt) : null; }
    var t = timesFromDom()[key];
    if (t == null) return null;
    return t + (iqama()[key] || 0) / 60;
  }
  function leftAt(key) {
    var at = atFor(key); if (at == null) return null;
    var d = new Date();
    var target = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
    target = new Date(target.getTime() + at * 3600000);
    var tomorrow = false;
    if (target.getTime() < d.getTime() - 60000) { target = new Date(target.getTime() + 86400000); tomorrow = true; }
    return { ms: target.getTime() - d.getTime(), tomorrow: tomorrow };
  }
  function leftMs(key) { var r = leftAt(key); return r ? r.ms : null; }

  /* ---------- شيت الإقامة ---------- */
  function closeSheet() { var s = document.querySelector('.gh-iq-sheet'); if (s) s.remove(); }
  function openSheet(key) {
    closeSheet();
    var isSun = key === 'sunrise';
    var wrap = document.createElement('div');
    wrap.className = 'gh-iq-sheet';
    wrap.innerHTML = '<div class="gh-iq-ov"></div><div class="gh-iq-panel" role="dialog">' +
      '<div class="gh-iq-grab"></div>' +
      '<div class="gh-iq-h">' + (isSun ? 'الشروق' : 'إقامة صلاة ' + NAMES[key]) + '</div>' +
      '<div class="gh-iq-left"></div>' +
      (isSun ? '<div class="gh-iq-note">الشروق ملوش إقامة، فالعدّ للشروق نفسه.</div>' : '<div class="gh-iq-adj"><span>الإقامة بعد الأذان</span><div><button class="icon-btn" data-d="-1">−</button><b class="gh-iq-min"></b><button class="icon-btn" data-d="1">+</button></div></div>') +
      '<div class="gh-iq-acts"><button class="btn ghost gh-iq-close">رجوع</button></div></div>';
    document.body.appendChild(wrap);
    var leftEl = wrap.querySelector('.gh-iq-left');
    var tick = function () {
      var r = leftAt(key);
      if (!r) { leftEl.textContent = '—'; return; }
      var lab = (isSun ? 'فاضل للشروق' : 'فاضل على الإقامة') + (r.tomorrow ? ' (بكرة)' : '');
      leftEl.innerHTML = '<span class="gh-iq-big">' + fmtLeft(r.ms) + '</span><span class="gh-iq-sub">' + lab + '</span>';
    };
    tick();
    var iv = setInterval(tick, 20000);
    if (!isSun) {
      var minEl = wrap.querySelector('.gh-iq-min');
      var paintMin = function () { minEl.textContent = arNum(iqama()[key]) + ' د'; };
      paintMin();
      wrap.querySelectorAll('.gh-iq-adj .icon-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = iqama(); v[key] = Math.max(0, Math.min(90, v[key] + parseInt(b.dataset.d, 10)));
          writeJSON(KEY_IQ, v); paintMin(); tick();
        });
      });
    }
    var close = function () { clearInterval(iv); wrap.remove(); };
    wrap.querySelector('.gh-iq-ov').addEventListener('click', close);
    wrap.querySelector('.gh-iq-close').addEventListener('click', close);
  }

  /* ---------- تفعيل الصفوف ---------- */
  function wire() {
    ensureSunrise();
    rows().forEach(function (r) {
      if (r.dataset.ghWired) return;
      r.dataset.ghWired = '1';
      r.setAttribute('role', 'button');
      r.setAttribute('tabindex', '0');
      var name = (r.querySelector('.pray-name') || {}).textContent || '';
      var key = null;
      for (var k in NAMES) if (NAMES[k] === name.trim()) key = k;
      if (!key && r.classList.contains('gh-sunrise')) key = 'sunrise';
      if (!key) return;
      r.addEventListener('click', function (e) { e.preventDefault(); openSheet(key); });
    });
  }

  /* ---------- التذكير الصوتي ---------- */
  function voices() {
    try { return (window.speechSynthesis && speechSynthesis.getVoices()) || []; } catch (e) { return []; }
  }
  function pickVoice(cfg) {
    var v = voices();
    if (cfg.voiceURI) { for (var i = 0; i < v.length; i++) if (v[i].voiceURI === cfg.voiceURI) return v[i]; }
    for (var j = 0; j < v.length; j++) if (/^ar/i.test(v[j].lang || '')) return v[j];
    return v[0] || null;
  }
  function speak(text) {
    if (!('speechSynthesis' in window)) return false;
    var cfg = voiceCfg();
    var u = new SpeechSynthesisUtterance(text);
    var v = pickVoice(cfg);
    if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = cfg.rate || 1;
    try { speechSynthesis.cancel(); speechSynthesis.speak(u); return true; } catch (e) { return false; }
  }
  function firedKey(p) { var d = new Date(); return 'rafiq.vf.' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + '.' + p; }
  /* تشغيل الأذان لصلاة معيّنة: الملف الأول، وبعده صوت الجهاز */
  function fireAdhan(p) {
    var played = false;
    var fileMode = false;
    try { fileMode = !!(window.GHAdhan && window.GHAdhan.enabled() && window.GHAdhan.has()); } catch (e) {}
    if (fileMode) { try { played = window.GHAdhan.play(); } catch (e) { played = false; } }
    if (!played && voiceCfg().on) speak('حان الآن وقت صلاة ' + NAMES[p]);
    return played;
  }
  function checkVoice() {
    var cfg = voiceCfg();
    var fileMode = false;
    try { fileMode = !!(window.GHAdhan && window.GHAdhan.enabled() && window.GHAdhan.has()); } catch (e) {}
    if (!cfg.on && !fileMode) return;
    var t = timesFromDom(); if (!t.fajr) return;
    var n = nowHours();
    ORDER.forEach(function (p) {
      if (t[p] == null) return;
      if (Math.abs(n - t[p]) * 60 <= 1 && !localStorage.getItem(firedKey(p))) {
        try { localStorage.setItem(firedKey(p), '1'); } catch (e) {}
        fireAdhan(p);
      }
    });
  }
  /* مدخل تجربة للتطوير بس: يشتغل لو الرابط فيه ?ghdebug=1 أو الإعداد gh.debug = '1'.
     ما بيغيّرش أي منطق في الإنتاج. */
  try {
    var devOn = /(^|[?&])ghdebug=1/.test(location.search) || localStorage.getItem('gh.debug') === '1';
    if (devOn) window.GHAdhanDebug = { fire: fireAdhan, check: checkVoice };
  } catch (e) {}

  /* ---------- إعدادات الإقامة والصوت ---------- */
  function settingsCard() {
    var v = voiceCfg();
    var box = document.createElement('div');
    box.className = 'card gh-iq-set';
    box.innerHTML = '<div class="h">الإقامة والتذكير الصوتي</div>' +
      '<div class="muted" style="margin-bottom:8px">الإقامة = الأذان + الدقايق اللي تحددها. غيّرها على مزاج مسجدك.</div>' +
      '<div class="gh-iq-rows"></div>' +
      '<div class="gh-vo"><label class="lbl-s">تذكير صوتي بالصلاة</label>' +
      '<div class="gh-vo-row"><label class="gh-sw"><input type="checkbox" class="gh-vo-on"' + (v.on ? ' checked' : '') + '><span></span></label><span class="muted">يتكلم وقت دخول الصلاة</span></div>' +
      '<select class="gh-vo-pick picker"></select>' +
      '<div class="gh-vo-row"><button class="btn ghost gh-vo-test" type="button">جرّب الصوت</button><span class="gh-vo-note muted"></span></div>' +
      '<div class="muted gh-vo-warn">الصوت من أصوات جهازك، وبيشتغل أوفلاين. في المتصفح التذكير بيشتغل والتطبيق مفتوح؛ جوه تطبيق الأندرويد هيشتغل بصوت النظام.</div></div>';
    var rowsBox = box.querySelector('.gh-iq-rows');
    ORDER.forEach(function (p) {
      var r = document.createElement('div');
      r.className = 'adj-row';
      r.innerHTML = '<span>' + NAMES[p] + '</span><div><button class="icon-btn" data-d="-1">−</button><b></b><button class="icon-btn" data-d="1">+</button></div>';
      var paint = function () { r.querySelector('b').textContent = arNum(iqama()[p]) + ' د'; };
      paint();
      r.querySelectorAll('.icon-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          var val = iqama(); val[p] = Math.max(0, Math.min(90, val[p] + parseInt(b.dataset.d, 10)));
          writeJSON(KEY_IQ, val); paint();
        });
      });
      rowsBox.appendChild(r);
    });
    var sel = box.querySelector('.gh-vo-pick');
    var paintVoices = function () {
      var list = voices();
      sel.innerHTML = '';
      if (!list.length) { sel.innerHTML = '<option value="">مفيش أصوات متاحة على الجهاز</option>'; return; }
      list.forEach(function (vo) {
        var op = document.createElement('option');
        op.value = vo.voiceURI;
        op.textContent = vo.name + ' — ' + vo.lang;
        if (vo.voiceURI === voiceCfg().voiceURI) op.selected = true;
        sel.appendChild(op);
      });
    };
    paintVoices();
    try { speechSynthesis.onvoiceschanged = paintVoices; } catch (e) {}
    box.querySelector('.gh-vo-on').addEventListener('change', function (e) {
      var c = voiceCfg(); c.on = e.target.checked; writeJSON(KEY_VOICE, c);
      box.querySelector('.gh-vo-note').textContent = c.on ? 'التذكير شغال' : 'التذكير مقفول';
    });
    sel.addEventListener('change', function () { var c = voiceCfg(); c.voiceURI = sel.value; writeJSON(KEY_VOICE, c); });
    box.querySelector('.gh-vo-test').addEventListener('click', function () { speak('حان الآن وقت صلاة الظهر'); });
    return box;
  }
  function ensureSettings() {
    if (!/^#\/settings/.test(location.hash)) return;
    var view = document.getElementById('view'); if (!view) return;
    if (view.querySelector('.gh-iq-set')) return;
    view.appendChild(settingsCard());
  }

  /* ---------- مراقبة ---------- */
  function pump() {
    if (card()) wire(); else closeSheet();
    ensureSettings();
  }
  var mo = new MutationObserver(function () { setTimeout(pump, 60); });
  document.addEventListener('DOMContentLoaded', function () { mo.observe(document.getElementById('view') || document.body, { childList: true, subtree: true }); setTimeout(pump, 500); });
  window.addEventListener('hashchange', function () { setTimeout(pump, 200); });
  setInterval(function () { pump(); checkVoice(); }, 20000);
  setTimeout(function () { try { mo.observe(document.getElementById('view') || document.body, { childList: true, subtree: true }); } catch (e) {} pump(); }, 800);
})();
