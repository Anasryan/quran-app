/* غيث الرحمن — زر «تسميع بالصوت» في لوحة التسميع، مربوط بمحرك tasmee
   المسار: متصل → قطع عند السكوت لما يقف → تحديد الآية للصح بس → مرور أخير للغلطات المصحّحة.
   سكتة لحد ١٠ ثواني مافيهاش أي تنبيه. */
(function () {
  'use strict';
  if (window.GhTasmeeVoiceBridge) return;
  window.GhTasmeeVoiceBridge = 1;

  var btn = null, statusEl = null, promptEl = null, meterEl = null, session = null, mic = null;

  function onTasmee() { return /^#\/tasmee/.test(location.hash || ''); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  function pane() {
    var ps = [].slice.call(document.querySelectorAll('.mpage')), best = null, area = 0;
    ps.forEach(function (p) {
      if (!p.querySelector('.mw')) return;
      var r = p.getBoundingClientRect();
      var a = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      if (a > area) { area = a; best = p; }
    });
    return best;
  }

  /* آية → كلماتها. الصفحة بتدي كل كلمة data-id="سورة:آية:ترتيب" — بنعتمد عليه
     بدل نص العدد، لأن أرقام الآيات في المصحف مرسومة كرموز خط مش أرقام. */
  function mapWords(p) {
    var out = [], byKey = {};
    [].slice.call(p.querySelectorAll('.mw[data-id]')).forEach(function (n) {
      var id = (n.getAttribute('data-id') || '').split(':');
      var sura = parseInt(id[0], 10), ayah = parseInt(id[1], 10), wi = parseInt(id[2], 10);
      if (!sura || !ayah || isNaN(wi)) return;
      var k = sura + ':' + ayah;
      var g = byKey[k];
      if (!g) { g = byKey[k] = { num: ayah, sura: sura, words: [] }; out.push(g); }
      g.words[wi] = n;
    });
    out.forEach(function (g) { g.words = g.words.filter(Boolean); });
    return out;
  }

  function currentRange(p) {
    var gs = mapWords(p);
    if (!gs.length) return null;
    var sel = document.querySelector('.tasmee-dock .range-box select');
    var sura = sel ? parseInt(sel.value, 10) : gs[0].sura;
    if (!sura) sura = gs[0].sura;
    return { sura: sura, first: gs[0].num, last: gs[gs.length - 1].num, groups: gs };
  }

  function paint(groups, ayahs) {
    var byNum = {};
    (ayahs || []).forEach(function (a) { byNum[a.number] = a; });
    groups.forEach(function (g) {
      var a = byNum[g.num];
      if (!a) return;
      for (var i = 0; i < g.words.length && i < a.words.length; i++) {
        var st = a.words[i].status, el = g.words[i];
        el.classList.remove('ghv-correct', 'ghv-wrong', 'ghv-harakat', 'ghv-current');
        if (st === 'correct') el.classList.add('ghv-correct');
        else if (st === 'wrong') el.classList.add('ghv-wrong');
        else if (st === 'harakat') el.classList.add('ghv-harakat');
        else if (st === 'current') el.classList.add('ghv-current');
      }
    });
  }

  function ensure() {
    if (!onTasmee()) return;
    var dock = document.querySelector('.tasmee-dock');
    if (!dock) return;
    if (dock.querySelector('.ghv-btn')) return;
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ghv-btn';
    btn.textContent = '🎙 تسميع بالصوت';
    btn.style.cssText = 'display:block!important;position:fixed;bottom:132px;inset-inline-end:16px;z-index:9999;' +
      'margin:0;padding:10px 16px;border-radius:999px;border:1px solid #dcd6c8;background:#1f6f54;color:#fff;' +
      'font:inherit;font-weight:600;box-shadow:0 6px 18px rgba(0,0,0,.18);cursor:pointer';
    statusEl = document.createElement('span');
    statusEl.className = 'ghv-status';
    statusEl.style.cssText = 'margin-inline-start:8px;font-size:12px;color:#6f6a5e';
    promptEl = document.createElement('div');
    promptEl.className = 'ghv-prompt';
    promptEl.style.cssText = 'display:none;margin:8px;padding:10px;border-radius:12px;background:#fffdf8;border:1px solid #dcd6c8';
    promptEl.innerHTML = 'سكتت ١٠ ثواني — <b>كمّل ولا خلصت؟</b>';
    btn.addEventListener('click', toggle);
    meterEl = document.createElement('div');
    meterEl.className = 'ghv-meter';
    meterEl.style.cssText = 'position:fixed;bottom:186px;inset-inline-end:16px;width:149px;height:6px;' +
      'border-radius:3px;background:rgba(0,0,0,.14);z-index:9999;display:none;overflow:hidden';
    meterEl.innerHTML = '<i style="display:block;height:100%;width:0%;background:#1f6f54;border-radius:3px"></i>';
    dock.appendChild(btn);          /* بره .gh-dock-bar: التطبيق بيعيد رسم الشريط */
    dock.appendChild(statusEl);
    dock.appendChild(promptEl);
    dock.appendChild(meterEl);
  }

  function stop() {
    if (mic) { try { mic.close(); } catch (e) {} mic = null; }
    if (meterEl) { meterEl.style.display = 'none'; meterEl.firstChild.style.width = '0%'; }
    if (btn) btn.textContent = '🎙 تسميع بالصوت';
    if (promptEl) promptEl.style.display = 'none';
  }

  function toggle() {
    if (session) {
      var s = session; session = null; stop();
      if (statusEl) statusEl.textContent = 'خلص — بتراجع…';
      s.finish().then(function (out) {
        if (statusEl) statusEl.textContent = 'تم — ' + out.slips.length + ' غلطة اتصلحت';
        var p = pane(); if (p) paint(s.groups, s.ayahs());
      });
      return;
    }
    var p = pane(); if (!p) return;
    var range = currentRange(p);
    if (!range || !range.sura) { if (statusEl) statusEl.textContent = 'اختار السورة الأول'; return; }
    session = null;
    if (statusEl) statusEl.textContent = 'بحمّل المحرك…';
    GhTasmeeEngine.createWorker({
      sura: range.sura, first: range.first, last: range.last,
      onUpdate: function (ayahs) { paint(range.groups, ayahs); },
      onPrompt: function () { if (promptEl) promptEl.style.display = 'block'; },
      onDone: function (out) {
        if (statusEl) statusEl.textContent = 'مرور أخير: ' + out.filled + ' كلمة اتغطت، ' + out.slips.length + ' غلطة مصحّحة';
      }
    }).then(function (s) {
      s.groups = range.groups;
      session = s;
      btn.textContent = '⏹ وقف التسميع';
      if (statusEl) statusEl.textContent = 'بيسمع… اتكلم عادي';
      return import('./tasmee-engine/src/mic.js');
    }).then(function (micmod) {
      /* مايك المحرك نفسه: AudioWorklet + إعادة معايرة لـ١٦ كيلو.
         قبل كده كنا بنستخدم ScriptProcessor وبنفترض إن الكونتكست ١٦ كيلو —
         سفاري على الآيفون بيتجاهل الطلب ويديك ٤٨ كيلو، فالصوت كان بيتقيّم أسرع ٣ مرات. */
      return micmod.openMicrophone(function (samples) {
        if (!session) return;
        session.push(samples);
        if (promptEl) promptEl.style.display = session.silence >= 10 ? 'block' : 'none';
        /* إشارة إن المايك شغال فعلًا: مستوى الصوت بيتحرك مع كل بلوك */
        if (meterEl) {
          meterEl.style.display = 'block';
          var lvl = Math.min(1, (session.level || 0) * 14);
          meterEl.firstChild.style.width = Math.round(lvl * 100) + '%';
        }
        if (statusEl && session) {
          statusEl.textContent = session.lagSec > 1
            ? ('بيسمع… المحرك متأخر ' + ar(Math.round(session.lagSec)) + ' ث')
            : 'بيسمع… اتكلم عادي';
        }
      });
    }).then(function (m) {
      mic = m;
      if (statusEl) statusEl.textContent = 'بيسمع… (' + Math.round(m.deviceRate / 1000) + ' كيلو)';
    }).catch(function (err) {
      if (statusEl) statusEl.textContent = 'مشكلة: ' + err.message;
      session = null; stop();
    });
  }

  var css = document.createElement('style');
  css.textContent = '.ghv-correct{color:#1f7a4d!important;background:#e3f3e9!important;border-radius:.3rem}' +
    '.ghv-wrong{color:#a3261f!important;background:#fbe1dd!important;border-radius:.3rem}' +
    '.ghv-harakat{color:#8a5a00!important;background:#fdefc8!important;border-radius:.3rem}' +
    '.ghv-current{outline:2px solid #7a5a12!important;border-radius:.3rem}';
  document.head.appendChild(css);

  setInterval(ensure, 800);
  window.addEventListener('hashchange', function () { setTimeout(ensure, 300); });
})();
