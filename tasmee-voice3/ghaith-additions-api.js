/* غيث الرحمن — طبقة الإضافات: محلي أولًا، والسيرفر خطوة اختيارية
   مفتاح publishable فقط. ممنوع أي مفتاح سيكرت/خدمة هنا. */
(function (global) {
  'use strict';

  var BASE = 'https://swgjjovxmyauaktqhltb.supabase.co';
  var PUBLISHABLE_KEY = 'sb_publishable_jsiKw2fPgfnS8GGJkEwZRw_ry0HD73O';
  var SESSION_KEY = 'ghaith.additions.session';
  var LOCAL_KEY = 'ghaith.additions.local';
  var CACHE_KEY = 'ghaith.additions.cache';
  var TIMEOUT_MS = 12000;

  var session = null;
  try { session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { session = null; }

  function saveSession(s) {
    session = s;
    if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else sessionStorage.removeItem(SESSION_KEY);
  }

  function headers(extra) {
    var h = {
      apikey: PUBLISHABLE_KEY,
      Authorization: 'Bearer ' + (session && session.access_token ? session.access_token : PUBLISHABLE_KEY)
    };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  function errorFrom(res, text) {
    var msg = text;
    try {
      var j = JSON.parse(text);
      msg = j.message || j.msg || j.error_description || text;
    } catch (e) {}
    return new Error(msg || ('HTTP ' + res.status));
  }

  // كل طلب ليه سقف زمني، عشان مفيش شاشة تقف مستنية السيرفر.
  async function request(url, opts) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : null;
    var o = opts || {};
    if (ctrl) o.signal = ctrl.signal;
    try {
      return await fetch(url, o);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function isOnline() {
    return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  }

// compact sync sha256 -> lowercase hex
var SHA256 = (function () {
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function utf8Bytes(s) {
    var out = [], i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) { out.push(0xc0 | (c >> 6), 0x80 | (c & 63)); }
      else if (c < 0xd800 || c >= 0xe000) { out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
      else {
        i++;
        c = 0x10000 + (((c & 0x3ff) << 10) | (s.charCodeAt(i) & 0x3ff));
        out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
    }
    return out;
  }
  return function (str) {
    var bytes = utf8Bytes(str), l = bytes.length;
    var withOne = l + 1;
    var total = ((withOne + 8 + 63) >> 6) << 6;
    var msg = new Array(total);
    for (var i = 0; i < l; i++) msg[i] = bytes[i];
    msg[l] = 0x80;
    for (i = l + 1; i < total; i++) msg[i] = 0;
    var bitsHi = Math.floor(l / 536870912), bitsLo = (l * 8) >>> 0;
    msg[total - 8] = (bitsHi >>> 24) & 255; msg[total - 7] = (bitsHi >>> 16) & 255;
    msg[total - 6] = (bitsHi >>> 8) & 255; msg[total - 5] = bitsHi & 255;
    msg[total - 4] = (bitsLo >>> 24) & 255; msg[total - 3] = (bitsLo >>> 16) & 255;
    msg[total - 2] = (bitsLo >>> 8) & 255; msg[total - 1] = bitsLo & 255;
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var w = new Array(64);
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var off = 0; off < total; off += 64) {
      for (var t = 0; t < 16; t++) {
        w[t] = (msg[off + t * 4] << 24) | (msg[off + t * 4 + 1] << 16) | (msg[off + t * 4 + 2] << 8) | msg[off + t * 4 + 3];
      }
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = '';
    for (var j = 0; j < 8; j++) out += ('00000000' + (H[j] >>> 0).toString(16)).slice(-8);
    return out;
  };
})();

  // تحدي حسابي خفيف: نلاقي رقم يخلي sha256(nonce.رقم) يبدأ بالبادئة المطلوبة.
  // الهدف تكلفة على البوتات مش تعذيب للمستخدم — بيتنفذ على دفعات عشان الشاشة ماتتجمّدش.
  function solvePow(nonce, prefix) {
    prefix = prefix || '0000';
    return new Promise(function (resolve) {
      var i = 0, CHUNK = 4000, LIMIT = 20000000;
      function step() {
        var end = i + CHUNK;
        for (; i < end; i++) {
          if (SHA256(nonce + '.' + i).slice(0, prefix.length) === prefix) { resolve(String(i)); return; }
        }
        if (i > LIMIT) { resolve(null); return; }
        setTimeout(step, 0);
      }
      step();
    });
  }

  async function fetchChallenge() {
    var res = await request(BASE + '/functions/v1/submit-addition', { method: 'GET', headers: headers() });
    if (!res.ok) throw new Error('challenge_failed');
    var j = await res.json();
    if (!j || !j.nonce || !j.sig) throw new Error('challenge_failed');
    return j;
  }

  /* ---------- السيرفر ---------- */

  // إضافة جديدة بحالة pending. مش محتاج حساب.
  // إرسال إضافة للمراجعة عبر دالة السيرفر submit-addition. دايمًا pending — مفيش طريق ينشر على طول.
  async function submitAddition(a) {
    var payload = {
      kind: a.kind,
      ayah_ref: a.ayahRef,
      body: a.body,
      submitter: a.submitter || null
    };
    try {
      var dev = localStorage.getItem('gh.devid');
      if (!dev) {
        dev = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        localStorage.setItem('gh.devid', dev);
      }
      payload.device_id = dev;
    } catch (e) {}

    // التحدي الحسابي: بنجيبه من السيرفر ونحله قبل الإرسال (بديل الكابتشا من غير خدمة خارجية)
    var ch = await fetchChallenge();
    var sol = await solvePow(ch.nonce, ch.prefix);
    if (sol === null) throw new Error('pow_failed');
    payload.pow = { nonce: ch.nonce, ts: ch.ts, sig: ch.sig, solution: sol };

    var res = await request(BASE + '/functions/v1/submit-addition', {
      method: 'POST',
      headers: headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload)
    });
    if (res.ok) return true;

    var text = await res.text();
    var code = '';
    try { code = (JSON.parse(text) || {}).code || ''; } catch (e) { code = ''; }
    if (code) throw new Error(code);
    if (res.status === 429) throw new Error('rate_limited');
    if (res.status === 400) throw new Error('invalid_input');
    throw errorFrom(res, text);
  }

  async function signIn(email, password) {
    var res = await request(BASE + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password })
    });
    var text = await res.text();
    if (!res.ok) throw errorFrom(res, text);
    var j = JSON.parse(text);
    saveSession({
      access_token: j.access_token,
      refresh_token: j.refresh_token,
      email: (j.user && j.user.email) || email,
      admin: null
    });
    return true;
  }

  function signOut() { saveSession(null); }

  function currentEmail() { return session ? session.email : null; }

  // الدور بيتحدد من السيرفر (profiles.role). النتيجة بتتخزن مع الجلسة عشان الشاشة تفتح أوفلاين.
  async function isAdmin() {
    if (!session) return false;
    if (session.admin === true || session.admin === false) return session.admin;
    try {
      var res = await request(BASE + '/rest/v1/rpc/is_admin', {
        method: 'POST',
        headers: headers({ 'Content-Type': 'application/json' }),
        body: '{}'
      });
      if (!res.ok) return false;
      var ok = (await res.json()) === true;
      saveSession(Object.assign({}, session, { admin: ok }));
      return ok;
    } catch (e) {
      return false;
    }
  }

  // بيرجع آخر قايمة متخزنة على الجهاز فورًا، والتحديث من السيرفر بيحصل في الخلفية.
  function cachedAdditions() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      return c && Array.isArray(c.items) ? c : { items: [], at: null };
    } catch (e) {
      return { items: [], at: null };
    }
  }

  async function listAdditions(status) {
    // ملاحظة: الأعمدة الحساسة (note, device_id, reviewed_by, reviewed_at) مسحوبة من anon على مستوى القاعدة.
    var url = BASE + '/rest/v1/additions?select=id,kind,ayah_ref,body,submitter,status,created_at&order=created_at.desc';
    if (status) url += '&status=eq.' + encodeURIComponent(status);
    var res = await request(url, { headers: headers() });
    if (!res.ok) throw errorFrom(res, await res.text());
    var items = await res.json();
    localStorage.setItem(CACHE_KEY, JSON.stringify({ items: items, at: new Date().toISOString() }));
    return items;
  }

  async function decideAddition(id, status, note) {
    var res = await request(BASE + '/rest/v1/additions?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: headers({ 'Content-Type': 'application/json', Prefer: 'return=representation' }),
      body: JSON.stringify({ status: status, note: note || null })
    });
    var text = await res.text();
    if (!res.ok) throw errorFrom(res, text);
    return JSON.parse(text);
  }

  // الأدمن بس: حذف الطلب نهائي من السيرفر
  async function deleteAddition(id) {
    if (!session) throw new Error('الحذف محتاج تسجيل دخول.');
    var res = await request(BASE + '/rest/v1/additions?id=eq.' + encodeURIComponent(id), {
      method: 'DELETE',
      headers: headers({ Prefer: 'return=representation' })
    });
    var text = await res.text();
    if (!res.ok) throw errorFrom(res, text);
    var rows = [];
    try { rows = JSON.parse(text); } catch (e) { rows = []; }
    // 200 من غير أي صف = مفيش حاجة اتمسحت فعلًا (صلاحية RLS ناقصة)
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error('السيرفر مردّش بأي صف محذوف — صلاحية الحذف غالبًا ناقصة.');
    }
    return rows;
  }

  /* ---------- محلي: من غير نت ومن غير حساب ---------- */

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch (e) { return []; }
  }

  function writeLocal(list) {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
    return list;
  }

  function newId() {
    return 'loc-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  // سيبها عندي: بتفضل هنا، ومش هتترفع غير لو المستخدم طلب.
  function addLocal(a) {
    var list = readLocal();
    var item = {
      id: newId(),
      kind: a.kind,
      ayahRef: a.ayahRef,
      body: a.body,
      submitter: a.submitter || null,
      createdAt: new Date().toISOString(),
      state: 'local',
      error: null
    };
    list.unshift(item);
    writeLocal(list);
    return item;
  }

  function patchLocal(id, patch) {
    var list = readLocal();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) for (var k in patch) list[i][k] = patch[k];
    }
    return writeLocal(list);
  }

  function listLocal() { return readLocal(); }

  function removeLocal(id) {
    return writeLocal(readLocal().filter(function (it) { return it.id !== id; }));
  }

  // رفع عنصر محلي. لو النت مقطوع أو الطلب فشل، العنصر بيفضل محلي بحالة queued وبيترفع لوحده لما النت يرجع.
  async function uploadLocal(id) {
    var list = readLocal();
    var item = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) item = list[i];
    if (!item) throw new Error('العنصر مش موجود على الجهاز');
    if (item.state === 'sent') return item;

    patchLocal(id, { state: 'sending', error: null });
    if (!isOnline()) {
      patchLocal(id, { state: 'queued', error: 'مفيش نت' });
      throw new Error('مفيش نت');
    }
    try {
      await submitAddition({ kind: item.kind, ayahRef: item.ayahRef, body: item.body, submitter: item.submitter });
      patchLocal(id, { state: 'sent', error: null, sentAt: new Date().toISOString() });
    } catch (e) {
      patchLocal(id, { state: 'queued', error: e.message || 'فشل الرفع' });
      throw e;
    }
    return item;
  }

  function queuedItems() {
    return readLocal().filter(function (it) { return it.state === 'queued'; });
  }

  // بيرفع كل اللي مستني، واحد ورا التاني. بيرجع عدد اللي نجح.
  async function retryQueued() {
    var items = queuedItems();
    var done = 0;
    for (var i = 0; i < items.length; i++) {
      try {
        await uploadLocal(items[i].id);
        done++;
      } catch (e) {
        break; // لسه مفيش نت، نسيب الباقي زي ما هو
      }
    }
    return done;
  }

  // بينده مرة واحدة عند تشغيل التطبيق: يرفع المستني لما النت يرجع، وبينده cb بعد كل محاولة عشان الشاشة تتحدث.
  function watchQueue(cb) {
    if (typeof window === 'undefined') return;
    function run() {
      retryQueued().then(function (n) { if (cb) cb(n); }, function () { if (cb) cb(0); });
    }
    window.addEventListener('online', run);
    if (isOnline()) run();
  }

  global.GhaithAdditions = {
    submitAddition: submitAddition,
    signIn: signIn,
    signOut: signOut,
    currentEmail: currentEmail,
    isAdmin: isAdmin,
    listAdditions: listAdditions,
    cachedAdditions: cachedAdditions,
    decideAddition: decideAddition,
    deleteAddition: deleteAddition,
    addLocal: addLocal,
    listLocal: listLocal,
    patchLocal: patchLocal,
    removeLocal: removeLocal,
    uploadLocal: uploadLocal,
    queuedItems: queuedItems,
    retryQueued: retryQueued,
    watchQueue: watchQueue,
    isOnline: isOnline
  };
})(window);
