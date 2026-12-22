// طبقة الإضافات — ملف مستقل بيشتغل فوق التطبيق المنشور من غير تعديل كوده.
// بتضيف: شاشة مراجعة إضافات المستخدمين (IndexedDB مستقلة) + تمديد خطة المراجعة.
(function () {
  'use strict';
  var INITIAL_HASH = (typeof window !== 'undefined' && window.__GH_ENTRY_HASH) || (typeof location !== 'undefined' && location.hash) || '';
  var DB = 'ghaith-additions';
  var STORE = 'items';
  var FILTER = 'pending';
  var LABEL = { local: 'عند صاحبها', submitted: 'مقدَّمة للمراجعة', approved: 'معتمدة', rejected: 'مرفوضة' };
  var KIND = { mutashabihat: 'متشابهات', tadheel: 'تذييل' };

  function open() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () {
        try { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { keyPath: 'id' }); } catch (e) {}
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function all() {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var q = db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
        q.onsuccess = function () { db.close(); res((q.result || []).sort(function (a, b) { return (a.updatedAt || '') < (b.updatedAt || '') ? 1 : -1; })); };
        q.onerror = function () { db.close(); rej(q.error); };
      });
    });
  }
  function put(item) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(item);
        tx.oncomplete = function () { db.close(); res(item); };
        tx.onerror = function () { db.close(); rej(tx.error); };
      });
    });
  }
  function del(id) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(id);
        tx.oncomplete = function () { db.close(); res(); };
        tx.onerror = function () { db.close(); rej(tx.error); };
      });
    });
  }

  // ── تمديد خطة المراجعة: نفس منطق plan.js القديم، على مفتاح rafiq.reviewPlan ──
  function dayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function offset(key, days) { var p = key.split('-').map(Number); var dt = new Date(p[0], p[1] - 1, p[2]); dt.setDate(dt.getDate() + days); return dayKey(dt); }
  function diff(a, b) { var x = a.split('-').map(Number), y = b.split('-').map(Number); return Math.round((new Date(y[0], y[1] - 1, y[2]) - new Date(x[0], x[1] - 1, x[2])) / 86400000); }

  function extendPlan() {
    var raw = null;
    try { raw = localStorage.getItem('rafiq.reviewPlan'); } catch (e) { return null; }
    if (!raw) return null;
    var p;
    try { p = JSON.parse(raw); } catch (e) { return null; }
    if (!p || !p.fromPage || !p.toPage || !p.startDate) return null;
    var today = dayKey(new Date());
    var total = p.toPage - p.fromPage + 1;
    var done = Object.keys(p.completed || {}).filter(function (k) { return p.completed[k] && p.completed[k].done; })
      .reduce(function (s, k) { return s + (p.completed[k].to - p.completed[k].from + 1); }, 0);
    var remaining = Math.max(0, total - done);
    var elapsed = Math.max(0, diff(p.startDate, today));
    var remainingDays = p.days + (p.extendedDays || 0) - elapsed;
    var basePerDay = Math.max(1, Math.ceil(total / p.days));
    var maxPerDay = Math.max(1, Math.ceil(basePerDay * 1.25));
    var needed = remaining > 0 ? Math.ceil(remaining / maxPerDay) : 0;
    if (needed > remainingDays) {
      p.extendedDays = (p.extendedDays || 0) + (needed - remainingDays);
      try { localStorage.setItem('rafiq.reviewPlan', JSON.stringify(p)); } catch (e) {}
      return { added: needed - remainingDays, extendedDays: p.extendedDays };
    }
    return { added: 0, extendedDays: p.extendedDays || 0 };
  }


  // ── حماية بيانات المستخدم: نسخة من localStorage + IndexedDB، واسترجاع خطة المراجعة لو اتمسحت ──
  function snapshotLocal() {
    try {
      var ls = {};
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); ls[k] = localStorage.getItem(k); }
      localStorage.setItem('gh.userdata.backup', JSON.stringify({ at: new Date().toISOString(), ls: ls }));
    } catch (e) {}
  }
  function restorePlan() {
    try {
      var b = JSON.parse(localStorage.getItem('gh.userdata.backup') || 'null');
      if (!b || !b.ls) return false;
      if (!localStorage.getItem('rafiq.reviewPlan') && b.ls['rafiq.reviewPlan']) {
        localStorage.setItem('rafiq.reviewPlan', b.ls['rafiq.reviewPlan']);
        return true;
      }
    } catch (e) {}
    return false;
  }
  function snapshotItems() {
    return all().then(function (items) {
      try { localStorage.setItem('gh.userdata.additions', JSON.stringify({ at: new Date().toISOString(), items: items })); } catch (e) {}
    }).catch(function () {});
  }

  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  var root = null;
  // الشريط السفلي بيفضل شغال: الطبقات بتقف فوقه مش عليه
  function navH() {
    var n = document.querySelector('nav');
    if (!n) return 0;
    var r = n.getBoundingClientRect();
    return r && r.height ? Math.round(r.height) : 0;
  }
  function liftAboveNav(node) {
    if (!node || !node.style) return;
    var h = navH();
    node.style.bottom = h ? h + 'px' : '0px';
  }
  window.addEventListener('resize', function () {
    liftAboveNav(root);
    liftAboveNav(document.getElementById('gh-addsheet'));
  });
  window.addEventListener('orientationchange', function () {
    liftAboveNav(root);
    liftAboveNav(document.getElementById('gh-addsheet'));
  });

  function mount() {
    if (root) return root;
    root = el('<div id="gh-additions" dir="rtl"><div class="gh-wrap"><div class="gh-head"><b></b><button class="gh-x" aria-label="إغلاق">×</button></div><div class="gh-tabs"></div><div class="gh-body"></div></div></div>');
    document.body.appendChild(root);
    liftAboveNav(root);
    root.querySelector('.gh-x').addEventListener('click', close);
    // الضغط على الخلفية يقفل كمان، عشان المستخدم مايتحاصرش لو الزر صغير
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    return root;
  }
  function close() { openFlag = false; if (root) { root.remove(); root = null; } }

  var KIND_LABEL = { mutashabihat: 'متشابهات', tadabbur: 'تدبر', wasaya: 'وصايا', tadhyil: 'تذييل' };

  // مصدر شاشة المراجعة: عناصر السيرفر (من الكاش) + العناصر المحلية على الجهاز
  function reviewItems() {
    var out = [];
    try {
      var c = window.GhaithAdditions.cachedAdditions();
      (c.items || []).forEach(function (it) {
        out.push({
          id: it.id, kind: it.kind, ayahRef: it.ayah_ref, body: it.body,
          submitter: it.submitter, status: it.status, note: it.note, source: 'server'
        });
      });
    } catch (e) {}
    try {
      (window.GhaithAdditions.listLocal() || []).forEach(function (it) {
        out.push({
          id: it.id, kind: it.kind, ayahRef: it.ayahRef, body: it.body,
          submitter: it.submitter, status: it.state === 'sent' ? 'pending' : 'local',
          note: it.error || '', source: 'local', state: it.state
        });
      });
    } catch (e) {}
    return out;
  }

  // حذف الطلب من السيرفر — الكارت مش بيتشالش غير لما السيرفر يأكد
  function deleteFromServer(id) {
    return window.GhaithAdditions.deleteAddition(id).then(function () {
      try {
        var c = JSON.parse(localStorage.getItem('ghaith.additions.cache') || 'null');
        if (c && c.items) {
          c.items = c.items.filter(function (x) { return x.id !== id; });
          localStorage.setItem('ghaith.additions.cache', JSON.stringify(c));
        }
      } catch (e) {}
      return true;
    });
  }

  function statusLabel(st) {
    return ({ pending: 'مقدَّمة للمراجعة', approved: 'معتمدة', rejected: 'مرفوضة', local: 'على جهاز صاحبها' })[st] || st;
  }

  function renderLogin(r) {
    r.querySelector('.gh-tabs').innerHTML = '';
    r.querySelector('.gh-body').innerHTML =
      '<div class="gh-login" id="gh-login">'
      + '<input class="gh-note" id="gh-email" placeholder="الإيميل" inputmode="email" autocomplete="username">'
      + '<input class="gh-note" id="gh-pass" type="password" placeholder="كلمة السر" autocomplete="current-password">'
      + '<div class="gh-msg" id="gh-login-msg"></div>'
      + '<div class="gh-acts"><button data-a="login">دخول</button></div>'
      + '</div>';
    var msg = r.querySelector('#gh-login-msg');
    r.querySelector('[data-a="login"]').addEventListener('click', function () {
      var email = r.querySelector('#gh-email').value.trim();
      var pass = r.querySelector('#gh-pass').value;
      if (!email || !pass) { msg.textContent = 'اكتب الإيميل وكلمة السر.'; msg.className = 'gh-msg err'; return; }
      msg.textContent = 'بيدخل…'; msg.className = 'gh-msg';
      window.GhaithAdditions.signIn(email, pass).then(function () {
        return window.GhaithAdditions.isAdmin();
      }).then(function (ok) {
        if (!ok) { msg.textContent = 'الإيميل أو كلمة السر مش مظبوط.'; msg.className = 'gh-msg err'; return; }
        try { localStorage.setItem('gh.role', 'admin'); } catch (e) {}
        FILTER = 'pending';
        render();
      }).catch(function () {
        // رسالة واحدة ثابتة: مش بنقول إذا كان الإيميل موجود ولا لأ
        msg.textContent = 'الإيميل أو كلمة السر مش مظبوط.';
        msg.className = 'gh-msg err';
        var pe = r.querySelector('#gh-pass'); if (pe) pe.value = '';
      });
    });
  }

  function render() {
    // اللوحة مش بتترسم غير بعد ما المستخدم يفتحها بنفسه (أيقونة غيث أو صف المراجعة).
    // أي نداء تلقائي وقت الإقلاع بيتجاهل تمامًا.
    if (!userOpened) return;
    var r = mount();
    var hasSession = false;
    try { hasSession = !!window.GhaithAdditions.currentEmail(); } catch (e) {}
    var hd = r.querySelector('.gh-head b');
    if (hd) hd.textContent = hasSession ? 'المراجعة' : 'تسجيل الدخول';
    if (!hasSession) { renderLogin(r); return; }
    var items = reviewItems();
    var counts = { pending: 0, approved: 0, rejected: 0, local: 0 };
    items.forEach(function (i) { counts[i.status] = (counts[i.status] || 0) + 1; });

    r.querySelector('.gh-tabs').innerHTML = ['pending', 'approved', 'rejected', 'local'].map(function (k) {
      return '<button data-f="' + k + '" class="' + (FILTER === k ? 'on' : '') + '">' + statusLabel(k) + ' (' + counts[k] + ')</button>';
    }).join('');
    r.querySelectorAll('.gh-tabs button').forEach(function (b) {
      b.addEventListener('click', function () { FILTER = b.getAttribute('data-f'); render(); });
    });

    var shown = items.filter(function (i) { return i.status === FILTER; });
    var body = r.querySelector('.gh-body');
    // شريط التحديث: لو السيرفر رافض القراءة، السبب يبان بالنص بدل قايمة فاضية
    var bar = '<div class="gh-refresh"><button data-a="refresh">تحديث من السيرفر</button><span class="gh-msg" id="gh-refresh-msg"></span></div>';
    body.innerHTML = bar + (shown.length ? shown.map(function (it) {
      return '<div class="gh-card">'
        + '<div class="gh-h">' + esc(KIND_LABEL[it.kind] || it.kind || '—') + ' • ' + esc(arDigits(it.ayahRef || '—')) + '</div>'
        + '<div class="gh-tx">' + esc(it.body || '') + '</div>'
        + '<div class="gh-mt"><span class="gh-chip">' + esc(statusLabel(it.status)) + '</span><span>' + esc(it.submitter || 'بدون اسم') + '</span></div>'
        + (it.status === 'pending' ? '<input class="gh-note" data-note="' + esc(it.id) + '" placeholder="ملاحظة المراجعة (اختياري)">' : '')
        + (it.status === 'pending' || it.status === 'local'
          ? '<div class="gh-acts">'
            + (it.status === 'pending' ? '<button data-a="approve" data-id="' + esc(it.id) + '">اعتماد</button>'
              + '<button data-a="reject" data-id="' + esc(it.id) + '">رفض</button>'
              + '<button data-a="del-server" data-id="' + esc(it.id) + '">حذف الطلب</button>' : '')
            + (it.source === 'local' ? '<button data-a="del" data-id="' + esc(it.id) + '">حذف من جهازي</button>' : '')
            + '</div>'
          : '')
        + '</div>';
    }).join('') : '<div class="gh-empty">مفيش إضافات في الحالة دي.</div>');

    var refreshMsg = body.querySelector('#gh-refresh-msg');
    var refreshBtn = body.querySelector('[data-a="refresh"]');
    if (refreshBtn) refreshBtn.addEventListener('click', function () {
      refreshMsg.textContent = 'بيحدّث…'; refreshMsg.className = 'gh-msg';
      window.GhaithAdditions.listAdditions().then(function () {
        refreshMsg.textContent = 'اتحدّث.'; refreshMsg.className = 'gh-msg ok'; render();
      }).catch(function (e) {
        refreshMsg.textContent = 'السيرفر رفض القراءة: ' + (e && e.message ? e.message : 'خطأ');
        refreshMsg.className = 'gh-msg err';
      });
    });

    body.querySelectorAll('[data-a]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-id'), a = b.getAttribute('data-a');
        var noteEl = body.querySelector('[data-note="' + id + '"]');
        var note = noteEl ? noteEl.value.trim() : '';
        var found = items.filter(function (x) { return x.id === id; })[0];
        if (!found) return;
        if (a === 'del') {
          if (!confirm('تحذفها من جهازك؟')) return;
          window.GhaithAdditions.removeLocal(id); render(); return;
        }
        if (a === 'del-server') {
          if (!confirm('تحذف الطلب من السيرفر نهائي؟')) return;
          deleteFromServer(id).then(function () { render(); }, function (e) {
            alert('مش قادر أحذف من السيرفر: ' + (e && e.message ? e.message : 'خطأ'));
          });
          return;
        }
        if (found.source === 'local') { alert('دي لسه على جهاز صاحبها، مش مرفوعة.'); return; }
        window.GhaithAdditions.decideAddition(id, a === 'approve' ? 'approved' : 'rejected', note)
          .then(function () { render(); })
          .catch(function (e) { alert('مش قادر أنفّذ: ' + (e && e.message ? e.message : 'خطأ')); });
      });
    });
  }

  // الأدمن بس: الدور بيتأكد من السيرفر (is_admin) — مفيش مفتاح محلي بيفتح الشاشة لوحده
  function isAdmin() {
    try { return localStorage.getItem('gh.role') === 'admin'; } catch (e) { return false; }
  }

  function verifyAdmin(cb) {
    var api = window.GhaithAdditions;
    if (!api || !api.isAdmin) { cb(false); return; }
    Promise.resolve().then(function () { return api.isAdmin(); }).then(function (ok) {
      try { if (ok) localStorage.setItem('gh.role', 'admin'); else localStorage.removeItem('gh.role'); } catch (e) {}
      cb(!!ok);
    }).catch(function () { cb(false); });
  }

  var openFlag = false;
  var userOpened = false;  // الفتح بفعل المستخدم (أيقونة غيث أو صف المراجعة) — مش فتح تلقائي

  // الشريط السفلي زي المنشور بالظبط: مفيش أي زرار من عندنا (قرار أنس النهائي)
  function addNav() { return; }

  // اللوحة بتفتح من أيقونة غيث بس. مسار #/additions مايفتحهاش لوحده — لا أول ما التطبيق يفتح
  // ولا لو التطبيق رجّع آخر مسار كان مفتوح. بنرجّع المسار للرئيسية بهدوء.
  function healAdditionsHash() {
    if ((location.hash || '') !== '#/additions') return false;
    try { location.replace('#/home'); } catch (e) { location.hash = '#/home'; }
    return true;
  }

  function route() {
    var wanted = false;
    try { wanted = sessionStorage.getItem('gh.admin.open') === '1'; } catch (e) {}
    if (wanted) { try { sessionStorage.removeItem('gh.admin.open'); } catch (e) {} }
    healAdditionsHash();
    if (wanted) openFlag = true;
    if (openFlag) render(); else close();
  }

  /* ---------- إضافة متشابه من جوّه ركن المتشابهات (المستخدم العادي) ---------- */
  var GH_ADD_VERSE = null;

  function arDigits(t) {
    return String(t == null ? '' : t).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  function currentVerseKey() {
    var h = location.hash || '';
    var m = h.match(/^#\/(?:read|tafsir)\/(\d+)\/(\d+)/);
    if (m) return m[1] + ':' + m[2];
    m = h.match(/^#\/mutashabihat\/(\d+):(\d+)/);
    if (m) return m[1] + ':' + m[2];
    return null;
  }

  function openAddSheet(verseKey) {
    if (document.getElementById('gh-addsheet')) return;
    var wrap = el('<div id="gh-addsheet" class="gh-sheet">'
      + '<div class="gh-sheet-in">'
      + '<div class="gh-sheet-h" id="gh-sheet-title">أضف متشابهة للآية ' + esc(arDigits(verseKey)) + '</div>'
      + '<div class="gh-kinds">'
      + '<button data-kind="mutashabihat" class="on">متشابهات</button>'
      + '<button data-kind="tadabbur">تدبر</button>'
      + '<button data-kind="wasaya">وصايا</button>'
      + '</div>'
      + '<label class="gh-lbl">الآية المتشابهة (سورة:آية)<input class="gh-in" id="gh-target" placeholder="مثال: 3:2" inputmode="numeric"></label>'
      + '<label class="gh-lbl" id="gh-note-lbl">وجه الشبه (اختياري)<textarea class="gh-in" id="gh-note" rows="3" maxlength="500" placeholder="اكتب وجه الشبه في سطر"></textarea></label>'
      + '<div class="gh-count" id="gh-count">٠ / ٥٠٠</div>'
      + '<div class="gh-msg" id="gh-sheet-msg"></div>'
      + '<div class="gh-q">عايزها ليك لوحدك ولا تظهر للكل؟</div>'
      + '<div class="gh-sheet-acts">'
      + '<button class="gh-primary" data-do="upload">تظهر للكل</button>'
      + '<button data-do="keep">ليك لوحدك</button>'
      + '<button data-do="cancel">رجوع</button>'
      + '</div>'
      + '<div class="gh-hint">اللي تختار «تظهر للكل» بيتراجع الأول قبل ما يظهر للناس — حتى إضافاتنا بتعدي على المراجعة. واللي «ليك لوحدك» بيفضل على جهازك ويظهر لك في الآية.</div>'
      + '</div></div>');
    document.body.appendChild(wrap);
    liftAboveNav(wrap);
    var msg = wrap.querySelector('#gh-sheet-msg');
    var chosenKind = 'mutashabihat';
    wrap.querySelectorAll('[data-kind]').forEach(function (b) {
      b.addEventListener('click', function () {
        chosenKind = b.getAttribute('data-kind');
        var ttl = wrap.querySelector('#gh-sheet-title');
        if (ttl) {
          ttl.textContent = (chosenKind === 'tadabbur' ? 'أضف تدبر للآية ' : chosenKind === 'wasaya' ? 'أضف وصية للآية ' : 'أضف متشابهة للآية ') + arDigits(verseKey);
        }
        var tgt = wrap.querySelector('#gh-target');
        var noteLbl = wrap.querySelector('#gh-note-lbl');
        var isMut = chosenKind === 'mutashabihat';
        if (tgt && tgt.parentNode) tgt.parentNode.style.display = isMut ? '' : 'none';
        if (noteLbl) noteLbl.firstChild.textContent = isMut ? 'وجه الشبه (اختياري)' : 'النص';
        var noteEl = wrap.querySelector('#gh-note');
        if (noteEl) noteEl.placeholder = isMut ? 'اكتب وجه الشبه في سطر' : 'اكتب النص هنا';
        wrap.querySelectorAll('[data-kind]').forEach(function (x) { x.className = ''; });
        b.className = 'on';
      });
    });
    var noteBox = wrap.querySelector('#gh-note');
    var cntBox = wrap.querySelector('#gh-count');
    function updCount() {
      if (cntBox && noteBox) cntBox.textContent = arDigits(String(noteBox.value.length)) + ' / ٥٠٠';
    }
    if (noteBox) {
      noteBox.addEventListener('input', function () {
        if (noteBox.value.length > 500) noteBox.value = noteBox.value.slice(0, 500);
        updCount();
      });
      updCount();
    }
    var tgtBox = wrap.querySelector('#gh-target');
    if (tgtBox) tgtBox.setAttribute('maxlength', '8');

    function draft() {
      var t = wrap.querySelector('#gh-target').value.trim();
      var n = wrap.querySelector('#gh-note').value.trim();
      if (n.length > 500) { msg.textContent = 'النص أطول من ٥٠٠ حرف.'; msg.className = 'gh-msg err'; return null; }
      // الرموز دي ممنوعة في القاعدة نفسها كمان (دفاع في العمق) — بنقولها هنا برسالة واضحة بدل خطأ سيرفر
      if (/[<>]/.test(n)) { msg.textContent = 'الرموز < و > مش مسموحة في النص. شيلها وابعت تاني.'; msg.className = 'gh-msg err'; return null; }
      if (chosenKind === 'mutashabihat') {
        if (!t) { msg.textContent = 'اكتب الآية المتشابهة الأول.'; msg.className = 'gh-msg err'; return null; }
        if (!/^[0-9]{1,3}:[0-9]{1,3}$/.test(t)) { msg.textContent = 'الآية المتشابهة تتكتب سورة:آية، مثال 3:2.'; msg.className = 'gh-msg err'; return null; }
        return { kind: chosenKind, ayahRef: verseKey, body: (n ? n + ' — ' : '') + 'مقابل ' + t };
      }
      if (!n) { msg.textContent = 'اكتب النص الأول.'; msg.className = 'gh-msg err'; return null; }
      return { kind: chosenKind, ayahRef: verseKey, body: n };
    }
    wrap.querySelector('[data-do="cancel"]').addEventListener('click', function () { wrap.remove(); });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
    wrap.querySelector('[data-do="keep"]').addEventListener('click', function () {
      var d = draft(); if (!d) return;
      try {
        window.GhaithAdditions.addLocal(d);
        msg.textContent = 'اتحفظت على جهازك، وهتلاقيها في متشابهات الآية.';
        msg.className = 'gh-msg ok';
        setTimeout(function () { wrap.remove(); }, 1400);
      } catch (e) { msg.textContent = 'مقدرتش أحفظها على الجهاز.'; msg.className = 'gh-msg err'; }
    });
    wrap.querySelector('[data-do="upload"]').addEventListener('click', function () {
      var d = draft(); if (!d) return;
      if (!window.GhaithAdditions) { msg.textContent = 'الرفع مش متاح دلوقتي.'; msg.className = 'gh-msg err'; return; }
      // فاصل زمني: إضافة واحدة كل ٦٠ ثانية من نفس الجهاز
      var lastSend = 0;
      try { lastSend = +(localStorage.getItem('gh.lastsend') || 0); } catch (e) {}
      var leftSec = 60 - Math.floor((Date.now() - lastSend) / 1000);
      if (lastSend && leftSec > 0) {
        msg.textContent = 'استنى ' + arDigits(String(leftSec)) + ' ثانية قبل ما تبعت إضافة تانية.';
        msg.className = 'gh-msg err';
        return;
      }
      var it = null;
      try { it = window.GhaithAdditions.addLocal(d); } catch (e) {}
      window.GhaithAdditions.uploadLocal(it && it.id).then(function () {
        try { localStorage.setItem('gh.lastsend', String(Date.now())); } catch (e) {}
        msg.textContent = 'اتبعتت للمراجعة. مش هتظهر للناس غير لما تتعتمد.';
        msg.className = 'gh-msg ok';
        setTimeout(function () { wrap.remove(); }, 1600);
      }, function (e) {
        var raw = (e && e.message) ? String(e.message) : '';
        if (/rate_limited/.test(raw)) {
          msg.textContent = 'استنى دقيقة قبل ما تبعت إضافة تانية.';
        } else if (/daily_limit/.test(raw)) {
          msg.textContent = 'وصلنا الحد اليومي للإضافات. جرّب تاني بكرة.';
        } else if (/queue_full/.test(raw)) {
          msg.textContent = 'قايمة المراجعة مليانة دلوقتي. جرّب تاني بعد شوية.';
        } else if (/invalid_input|additions_body_len_check|additions_ayah_ref_check|additions_kind_check|additions_no_markup/.test(raw)) {
          msg.textContent = 'النص أو الآية مش في الحدود المسموح بها.';
        } else {
          msg.textContent = 'مش قادر يرفع دلوقتي (' + (raw || 'مفيش نت') + ') — محفوظة عندك وهتترفع لما النت يرجع.';
        }
        msg.className = 'gh-msg err';
      });
    });
  }

  function addVerseButton(target, mode) {
    if (!target || !window.GhaithAdditions) return;
    if (target.querySelector('[data-gh-add]')) return;
    var vk = currentVerseKey();
    if (!vk) return;
    var b = el('<button data-gh-add="1" class="gh-addbtn">أضف متشابهة من عندك</button>');
    b.addEventListener('click', function () { openAddSheet(vk); });
    if (mode === 'empty') target.parentNode.insertBefore(b, target.nextSibling);
    else if (mode === 'after') target.parentNode.insertBefore(b, target.nextSibling);
    else target.appendChild(b);
  }

  // بنرصد لوحة المتشابهات في ركن المتشابهات: فاضية أو فيها قائمة

  /* ---------- دمج القائمة: البيانات الأصلية + إضافات المستخدم + المعتمدة ---------- */
  function localFor(vk) {
    try {
      return (window.GhaithAdditions.listLocal() || []).filter(function (it) { return it.ayahRef === vk; });
    } catch (e) { return []; }
  }
  function approvedFor(vk) {
    try {
      var c = window.GhaithAdditions.cachedAdditions();
      return (c.items || []).filter(function (it) { return it.ayah_ref === vk && it.status === 'approved'; });
    } catch (e) { return []; }
  }
  function mergedCard(title, body, badge, kind) {
    return '<div class="card hl-right gh-merged-card' + (kind === 'local' ? ' gh-local' : '') + '" style="width:100%;text-align:right">'
      + '<div class="h">' + esc(title) + '</div>'
      + '<div class="q">' + esc(body) + '</div>'
      + '<div class="badge">' + esc(badge) + '</div></div>';
  }
  function renderMerged(box, vk) {
    var out = [];
    localFor(vk).forEach(function (it) {
      var st = it.state === 'sent' ? 'إضافتك · مستنية المراجعة' : 'إضافتك · على جهازك';
      out.push(mergedCard('متشابهات', it.body, st, 'local'));
    });
    approvedFor(vk).forEach(function (it) {
      out.push(mergedCard('متشابهات', it.body, 'معتمدة', 'approved'));
    });
    box.innerHTML = out.join('');
  }


  /* ---------- عنصر المراجعة جوه الإعدادات (للأدمن بس، مش في الشريط) ---------- */
  var taps = [];

  function addSettingsItem() {
    if ((location.hash || '').indexOf('#/settings') !== 0) return;
    var view = document.querySelector('main.view');
    if (!view) return;

    // مفتاح إقفال إرجاع اللينك العميق (لكل المستخدمين، مفتوح افتراضيًا)
    if (!view.querySelector('[data-gh-deeplink]')) {
      var off = false;
      try { off = localStorage.getItem('gh.nodeeplink') === '1'; } catch (e) {}
      var row = el('<div class="setting-row" data-gh-deeplink="1">'
        + '<div><div class="lbl">افتح الرابط على الآية اللي جواه</div>'
        + '<div class="sub">لو قفلتها، التطبيق يفتح على الرئيسية مهما كان الرابط</div></div>'
        + '<button class="switch ' + (off ? '' : 'on') + '" aria-label="افتح الرابط على الآية اللي جواه"></button></div>');
      row.querySelector('.switch').addEventListener('click', function () {
        var isOff = false;
        try { isOff = localStorage.getItem('gh.nodeeplink') === '1'; } catch (e) {}
        var next = isOff ? '0' : '1';
        try { localStorage.setItem('gh.nodeeplink', next); } catch (e) {}
        this.className = 'switch' + (next === '1' ? '' : ' on');
      });
      view.appendChild(row);
    }

    // دخول الأدمن من غير ما يحفظ لينك: ٧ دقات سريعة على عنوان «الإعدادات» في الهيدر
    if (!window.__ghTapBound) {
      window.__ghTapBound = 1;
      document.addEventListener('click', function (ev) {
        if ((location.hash || '').indexOf('#/settings') !== 0) return;
        var bar = ev.target && ev.target.closest ? ev.target.closest('header.appbar') : null;
        if (!bar || bar.textContent.indexOf('الإعدادات') < 0) return;
        var now = Date.now();
        taps = taps.filter(function (t) { return now - t < 3000; });
        taps.push(now);
        if (taps.length >= 7) { taps = []; openFlag = true; render(); }
      }, true);
    }

    // عنصر المراجعة للأدمن بس — مش بيظهر غير بعد ما السيرفر يقول إن الحساب أدمن
    if (view.querySelector('[data-gh-review]')) return;
    if (!isAdmin() && !(window.GhaithAdditions && window.GhaithAdditions.currentEmail && window.GhaithAdditions.currentEmail())) return;
    verifyAdmin(function (ok) {
    if (!ok || !view.isConnected || view.querySelector('[data-gh-review]')) return;
    var row2 = el('<button class="setting-row" data-gh-review="1" style="width:100%;background:transparent;border:0;text-align:right;font-family:inherit;cursor:pointer;color:inherit">'
      + '<div><div class="lbl">المراجعة</div><div class="sub">اعتماد أو رفض اللي المستخدمين بعتوه</div></div>'
      + '<div style="opacity:.45;font-size:18px">›</div></button>');
    row2.addEventListener('click', function () { userOpened = true; openFlag = true; render(); });
    view.appendChild(row2);
    });
  }

  function watchSettings() {
    if (!window.MutationObserver) return;
    var t = null;
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = null; addSettingsItem(); }, 250);
    }).observe(document.body, { childList: true, subtree: true });
  }

  function watchMutashabihat() {
    if (!window.MutationObserver) return;
    var t = null;
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () {
        t = null;
        // ١) لوحة المتشابهات جوه شيت الآية (أزرار)
        var empties = document.querySelectorAll('.loading');
        for (var i = 0; i < empties.length; i++) {
          if ((empties[i].textContent || '').indexOf('لا توجد متشابهات') > -1) addVerseButton(empties[i], 'empty');
        }
        var lists = document.querySelectorAll('button.card.hl-right');
        if (lists.length) {
          var parent = lists[0].parentNode;
          if (parent && !parent.querySelector('[data-gh-add]')) addVerseButton(parent, 'list');
        }
        // ٢) شاشة المتشابهات الكاملة (div.card.hl-right جوه main.view)
        var views = document.querySelectorAll('main.view');
        for (var v = 0; v < views.length; v++) {
          var view = views[v];
          // بنعيد الدمج كل مرة (رخيص) عشان الإضافات الجديدة تظهر من غير reload
          var hasList = view.querySelector('.card.hl-right');
          var emptyTxt = (view.textContent || '');
          var looksEmpty = emptyTxt.indexOf('لا توجد متشابهات') > -1 || /٠\s*موضع/.test(emptyTxt);
          if (!hasList && !looksEmpty) continue;
          var cards = view.querySelectorAll('.card.hl-right');
          var vk = currentVerseKey();
          var anchor = cards.length ? cards[cards.length - 1] : (view.querySelector('.card') || view);
          var merged = view.querySelector('[data-gh-merged]');
          if (!merged && vk) {
            merged = el('<div data-gh-merged="1" class="gh-merged"></div>');
            anchor.parentNode.insertBefore(merged, anchor.nextSibling);
          }
          if (merged && vk) {
            renderMerged(merged, vk);
            // نخفي أي سطر «لا توجد متشابهات» من التطبيق لو عندنا إضافات بتاعتنا
            var all2 = view.querySelectorAll('div,p,section');
            for (var e2 = 0; e2 < all2.length; e2++) {
              var el2 = all2[e2];
              var tx2 = (el2.textContent || '');
              if (tx2.indexOf('لا توجد متشابهات') > -1 && !el2.querySelector('[data-gh-merged]') && el2 !== view) {
                el2.style.display = merged.children.length ? 'none' : '';
              }
            }
            if (!view.querySelector('[data-gh-add]')) addVerseButton(merged, 'after');
          } else if (!view.querySelector('[data-gh-add]')) addVerseButton(anchor, cards.length ? 'after' : 'list');
        }
      }, 250);
    }).observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    // حماية بيانات المستخدم: نسخة قبل أي تعديل، واسترجاع خطة المراجعة لو اتمسحت
    try { snapshotLocal(); } catch (e) {}
    try { restorePlan(); } catch (e) {}
    // طابور الرفع: بيرفع اللي اتساب أوفلاين لما النت يرجع
    try {
      if (window.GhaithAdditions && window.GhaithAdditions.watchQueue) {
        window.GhaithAdditions.watchQueue(function (n) {
          if (n > 0) { try { window.dispatchEvent(new CustomEvent('gh-queue-flushed', { detail: n })); } catch (e) {} }
        });
        window.GhaithAdditions.retryQueued();
      }
    } catch (e) {}
    addNav();
    watchMutashabihat();
    watchSettings();
    addSettingsItem();
    route();
    // ضمانة أخيرة: أي فتح تلقائي وقت الإقلاع يتقفل، إلا لو المستخدم هو اللي فتح
    setTimeout(function () { if (!userOpened) { openFlag = false; close(); } }, 0);
    setTimeout(function () { if (!userOpened) { openFlag = false; close(); } }, 400);
    // الراوتر بيرسم #bottomnav من جديد، فنرصد التغيير ونرجّع زرنا
    var nav = document.getElementById('bottomnav');
    if (nav && window.MutationObserver) {
      new MutationObserver(function () { addNav(); }).observe(nav, { childList: true });
    }
    // أيقونة غيث اللي فوق شمال = مدخل لوحة المراجعة. من غير جلسة أدمن بتظهر شاشة الدخول،
    // فالمستخدم العادي مش هيشوف غيرها (ومش هيشوف قايمة ولا بيانات).
    if (!window.__ghMarkBound) {
      window.__ghMarkBound = 1;
      document.addEventListener('click', function (ev) {
        // ضغطة المستخدم بس: أي ضغطة مبرمجة (isTrusted=false) بتتجاهل
        if (!ev.isTrusted) return;
        var t = ev.target;
        if (!t || !t.closest) return;
        if (!t.closest('.appbar .brand-mark')) return;
        userOpened = true;
        openFlag = true;
        render();
      }, true);
    }

    // الشاشة بتتقفل لوحدها أول ما المستخدم يتنقل لأي شاشة تانية
    window.addEventListener('hashchange', function () {
      // أي انتقال لمسار #/additions بيترجّع للرئيسية؛ اللوحة مش بتفتح من المسار خالص
      healAdditionsHash();
      // أي تنقل بين الشاشات بيقفل اللوحة (نفس سلوك النسخة القديمة)
      openFlag = false;
      setTimeout(function () { addNav(); close(); }, 0);
    }, true);
    try { snapshotLocal(); restorePlan(); } catch (e) {}
    try { snapshotItems(); } catch (e) {}
    try { extendPlan(); snapshotLocal(); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.GHAdditions = { open: render, close: close, extendPlan: extendPlan };
})();
