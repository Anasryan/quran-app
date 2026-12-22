/* غيث الرحمن — تجميع صفحة الإعدادات في خمس مجموعات بالترتيب:
   القراءة والمصحف / الصلاة والأذان / الحفظ والمراجعة / بياناتي ونسختي الاحتياطية / إعدادات عامة.
   بنعيد ترتيب نفس العناصر الموجودة (مش بنعمل نسخ)، فكل إعداد بيحتفظ بوظيفته بالظبط.
   وزرار الاستيراد/التصدير بيتشال من الإعدادات ويتحط جوه «وصاياي». */
(function () {
  'use strict';
  if (window.__ghSetGroups) return; window.__ghSetGroups = 1;

  var GROUPS = [
    { id: 'read', title: 'القراءة والمصحف', keys: ['افتح التطبيق على الرئيسية', 'افتح الرابط على الآية', 'الوضع الليلي', 'حجم خط المصحف', 'القارئ الافتراضي', 'اسمع الآية بصوت', 'صوت رسالة النهارده'] },
    { id: 'salah', title: 'الصلاة والأذان', keys: ['مواقيت اليوم', 'الأذان', 'من هنا تختار ملف أذان', 'الإقامة والتذكير الصوتي', 'تذكير الورد قبل كل صلاة', 'بصراحة عن الإشعارات'] },
    { id: 'hifz', title: 'الحفظ والمراجعة', keys: ['تذكير الورد (كل يومين', 'مسار دروس التجويد', 'شاشة طلابي'] },
    { id: 'data', title: 'بياناتي ونسختي الاحتياطية', keys: ['وصاياي', 'رسائل التشجيع والتذكير', 'تنزيل التطبيق أوفلاين', 'تنزيل أوفلاين', 'نزّل التطبيق أوفلاين'] },
    { id: 'misc', title: 'إعدادات عامة', keys: ['الدليل خطوة بخطوة', 'المصادر والتراخيص', 'غيث الرحمن • نسخة'] }
  ];

  var MOVE_OUT = ['صدّر وصاياي', 'استورد وصاياي'];   // مكانها شاشة وصاياي

  function labelOf(el) {
    var l = el.querySelector && el.querySelector('.lbl');
    if (l) return (l.textContent || '').trim();
    return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function groupOf(el) {
    var t = labelOf(el);
    for (var i = 0; i < GROUPS.length; i++) {
      for (var j = 0; j < GROUPS[i].keys.length; j++) {
        if (t.indexOf(GROUPS[i].keys[j]) > -1) return GROUPS[i].id;
      }
    }
    return 'misc';
  }

  function isMovedOut(el) {
    var t = labelOf(el);
    for (var i = 0; i < MOVE_OUT.length; i++) if (t.indexOf(MOVE_OUT[i]) > -1) return true;
    return false;
  }

  var stash = window.__ghDataBtns || (window.__ghDataBtns = []);

  function buildSettings() {
    var view = document.querySelector('main.view') || document.getElementById('view');
    if (!view || (location.hash || '').indexOf('#/settings') !== 0) return;
    var kids = [].slice.call(view.children);
    var buckets = { read: [], salah: [], hifz: [], data: [], misc: [] };

    kids.forEach(function (el) {
      if (el.classList.contains('gh-set-h') || el.classList.contains('gh-set-group')) return;
      if (isMovedOut(el)) {
        el.setAttribute('data-gh-moved', '1');
        el.style.display = 'none';
        if (stash.indexOf(el) < 0) stash.push(el);
        return;
      }
      buckets[groupOf(el)].push(el);
    });

    // لو مفيش حاجة في مجموعة، منعرضهاش
    var any = false;
    GROUPS.forEach(function (g) { if (buckets[g.id].length) any = true; });
    if (!any) return;

    var want = [];
    GROUPS.forEach(function (g) { buckets[g.id].forEach(function (r) { want.push(g.id + ':' + labelOf(r).slice(0, 18)); }); });
    var have = [].slice.call(view.children).filter(function (e) { return !e.classList.contains('gh-set-h'); })
      .filter(function (e) { return e.getAttribute('data-gh-moved') !== '1'; })
      .map(function (e) {
        var t = labelOf(e).slice(0, 18);
        for (var i = 0; i < GROUPS.length; i++) {
          for (var j = 0; j < GROUPS[i].keys.length; j++) if (labelOf(e).indexOf(GROUPS[i].keys[j]) > -1) return GROUPS[i].id + ':' + t;
        }
        return 'misc:' + t;
      });
    if (want.length === have.length && want.join('|') === have.join('|') &&
        view.querySelectorAll('.gh-set-h').length === GROUPS.filter(function (g) { return buckets[g.id].length; }).length) return;

    var frag = document.createDocumentFragment();
    GROUPS.forEach(function (g) {
      var rows = buckets[g.id];
      if (!rows.length) return;
      var head = document.createElement('div');
      head.className = 'gh-set-h';
      head.setAttribute('data-gh-group', g.id);
      head.textContent = g.title;
      frag.appendChild(head);
      rows.forEach(function (r) { frag.appendChild(r); });
    });

    // أي عنصر مالوش تصنيف: يروح لآخر مجموعة
    kids.forEach(function (el) {
      if (el.parentNode !== view) return;
      if (el.getAttribute('data-gh-moved') === '1') return;
      if (el.classList.contains('gh-set-h')) return;
      if (el.getAttribute('data-gh-placed') === '1') return;
    });

    view.innerHTML = '';
    view.appendChild(frag);
  }

  function buildNotes() {
    var view = document.querySelector('main.view') || document.getElementById('view');
    if (!view || (location.hash || '').indexOf('#/notes') !== 0) return;
    if (view.querySelector('[data-gh-data-card]')) return;
    if (!stash.length) return;
    var card = document.createElement('div');
    card.className = 'card gh-data-card';
    card.setAttribute('data-gh-data-card', '1');
    var h = document.createElement('div');
    h.className = 'h';
    h.textContent = 'نسختي الاحتياطية';
    card.appendChild(h);
    var p = document.createElement('div');
    p.className = 'muted';
    p.style.cssText = 'margin-bottom:8px;font-size:13px;line-height:1.9';
    p.textContent = 'صدّر وصاياك في ملف صغير تحفظه، أو استورد ملف صدّرته قبل كده.';
    card.appendChild(p);
    stash.forEach(function (el) {
      el.style.display = '';
      card.appendChild(el);
    });
    view.appendChild(card);
  }

  function apply() {
    buildSettings();
    buildNotes();
  }

  function boot() {
    var busy = false;
    function tick() {
      if (!busy && (location.hash || '').indexOf('#/settings') === 0) {
        busy = true;
        try { buildSettings(); } catch (e) {}
        busy = false;
      }
      if ((location.hash || '').indexOf('#/notes') === 0) {
        busy = true;
        try { buildNotes(); } catch (e) {}
        busy = false;
      }
      setTimeout(tick, 500);
    }
    window.addEventListener('hashchange', function () { setTimeout(tick, 120); }, true);
    tick();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
