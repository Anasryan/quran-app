/* غيث الرحمن — مسار التسميع بالصوت (محرك tasmee كـWebAssembly)
   الخطوات، بالترتيب اللي اتقاس:
   ١) المسار المتصل هو الأساس.
   ٢) القطع عند السكوت لما الجلسة تقف عن التقدم، مش استباقي.
   ٣) مسار تحديد الآية يحرّك المؤشر ويملأ الكلمات الصح بس، ومابيحكمش بغلط أبدًا.
   ٤) بعد نهاية الجلسة: محاذاة النص الكامل لاكتشاف «غلط — صحّحها القارئ».
   ٥) سكتة لحد ١٠ ثواني مافيهاش أي تنبيه، وبعدها بس يسأل «كمّل ولا خلصت؟». */
(function () {
  'use strict';
  if (window.GhTasmeeEngine) return;
  window.GhTasmeeEngine = 1;

  var SELF = (document.currentScript && document.currentScript.src) || location.href;
  var BASE = new URL('./', SELF).href;
  var RATE = 16000, CHUNK = 1600;
  var STALL_SEC = 2.5;      /* مفيش كلمة جديدة اتثبتت */
  var QUIET_RATIO = 0.06;   /* السكوت: أقل من ٦٪ من أعلى مقطع */
  var PROMPT_SEC = 10;      /* قاعدة أنس */
  var MIN_SLIP = 10;        /* أقل حجم لمجموعة أحرف = غلطة مصحّحة، صفر إنذار كاذب على الاستوديو */

  var tasmee = null, loading = null;
  var sess = null;

  function load() {
    if (tasmee) return Promise.resolve(tasmee);
    if (loading) return loading;
    loading = import(BASE + 'src/tasmee.js').then(function (m) {
      return m.Tasmee.load({
        wasm: BASE + 'tasmee.wasm',
        wasmNoSimd: BASE + 'tasmee-nosimd.wasm',
        model: BASE + 'model.tsm',
        spans: BASE + 'word_spans.json'
      }).then(function (t) { tasmee = t; return t; });
    });
    return loading;
  }

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  function skeleton(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0x0621 && c <= 0x064A && !(c >= 0x064B && c <= 0x0652)) out += s[i];
    }
    return out;
  }
  function grams(s, n) {
    var g = Object.create(null);
    for (var i = 0; i + n <= s.length; i++) g[s.substr(i, n)] = 1;
    return g;
  }
  function overlap(a, b) {
    var n = 0;
    for (var k in a) if (b[k]) n++;
    var total = 0; for (var k2 in a) total++;
    return total ? n / total : 0;
  }

  /* ---------- الجلسة ---------- */
  function Session(opts) {
    this.sura = opts.sura; this.first = opts.first; this.last = opts.last;
    this.onUpdate = opts.onUpdate || function () {};
    this.onPrompt = opts.onPrompt || function () {};
    this.onDone = opts.onDone || function () {};
    this.recorded = [];        /* الصوت كامل، للمرور الأخير */
    this.checker = null;
    this.settled = 0; this.lastChange = 0; this.t = 0; this.cuts = 0;
    this.quietRun = 0; this.peak = 0.001;
    this.prompted = false; this.silence = 0;
    this.running = false;
    this.dbg = { pieces: 0, texts: 0, located: 0, noloc: 0 };
  }

  Session.prototype.expectedOf = function (ay) {
    if (!this._exp) {
      this._exp = {};
      var ck = tasmee.checker(this.sura, this.first, this.last);
      var self = this;
      ck.ayahs.forEach(function (a) {
        self._exp[a.number] = skeleton(a.words.map(function (w) { return w.expected; }).join(' '));
      });
      this._expChecker = ck;   /* نسيبه عايش: نصوص الكلمات بتتقري منه */
    }
    return this._exp[ay] || '';
  };

  Session.prototype.ayahs = function () {
    return this.checker ? this.checker.ayahs : [];
  };

  /* المايك بيوصل ٥٠ مللي في المرة، والمحرك بيشتغل بقطع ١٠٠ مللي: بنجمّع الباقي
     بدل ما نرميه (قبل كده أي بلوك أصغر من ١٠٠ مللي كان بيضيع تمامًا). */
  Session.prototype.push = function (samples) {
    if (!this.running) return;
    var buf;
    if (this._buf && this._buf.length) {
      buf = new Float32Array(this._buf.length + samples.length);
      buf.set(this._buf, 0); buf.set(samples, this._buf.length);
    } else {
      buf = samples;
    }
    var i = 0;
    for (; i + CHUNK <= buf.length; i += CHUNK) this.feedChunk(buf.subarray(i, i + CHUNK));
    this._buf = i < buf.length ? buf.slice(i) : null;
    this.onUpdate(this.ayahs());
  };

  Session.prototype.feedChunk = function (chunk) {
    var c = this.checker;
    var rms = 0;
    for (var i = 0; i < chunk.length; i++) rms += chunk[i] * chunk[i];
    rms = Math.sqrt(rms / chunk.length);
    if (rms > this.peak) this.peak = rms;

    this.recorded.push(new Float32Array(chunk));
    c.feed(chunk);
    this.t += chunk.length / RATE;

    var settled = 0;
    var ay = c.ayahs;
    for (var a = 0; a < ay.length; a++)
      for (var w = 0; w < ay[a].words.length; w++) {
        var s = ay[a].words[w].status;
        if (s === 'correct' || s === 'wrong' || s === 'harakat') settled++;
      }
    if (settled > this.settled) { this.settled = settled; this.lastChange = this.t; }

    var quiet = rms < Math.max(this.peak * QUIET_RATIO, 0.0015);
    /* ٥) قاعدة العشر ثواني: سكوت متواصل = مفيش تنبيه غير بعد ١٠ ثواني */
    if (quiet) {
      this.silence += chunk.length / RATE;
      if (this.silence >= PROMPT_SEC && !this.prompted) { this.prompted = true; this.onPrompt(); }
    } else { this.silence = 0; this.prompted = false; }

    /* ٢) قطع عند السكوت لما الجلسة تقف عن التقدم */
    if (quiet) this.quietRun += chunk.length / RATE; else this.quietRun = 0;
    if ((this.t - this.lastChange) >= STALL_SEC && this.quietRun >= 0.2) {
      c.end();                 /* ينتهي المقطع ويُقيَّم، واللي بعده يبدأ مقطع جديد */
      this.cuts++; this.lastChange = this.t; this.quietRun = 0;
    }
  };

  Session.prototype.finish = function () {
    this.running = false;
    if (this.checker) this.checker.end();
    /* لو المسار الحقيقي قيّم كل الكلمات، مفيش داعي للمرور الأخير:
       بيمسك الشاشة ثواني وبيرجع نفس النتيجة. بيشتغل بس لو فيه كلمات لسه معلّقة. */
    var pending = 0;
    this.ayahs().forEach(function (a) { a.words.forEach(function (w) { if (w.status === 'pending' || w.status === 'current') pending++; }); });
    this.pendingAtEnd = pending;
    if (!pending) return Promise.resolve({ filled: 0, slips: [], skipped: true });
    return this.finalPass();
  };

  /* ---------- ٣+٤) المرور الأخير على الصوت المسجّل ---------- */
  Session.prototype.finalPass = function () {
    var t = tasmee, self = this;
    var all = new Float32Array(this.recorded.reduce(function (n, a) { return n + a.length; }, 0));
    var at = 0;
    this.recorded.forEach(function (a) { all.set(a, at); at += a.length; });
    if (!all.length) return Promise.resolve({ filled: 0, slips: [] });

    /* نص الجلسة كامل (سكربت الفونيمات) */
    var transcript = t.transcribe(all).join('');
    var heard = skeleton(t.readable(transcript || ''));

    /* المتوقع، آية آية، بنفس الشكل المقروء */
    var ck = t.checker(this.sura, this.first, this.last);
    var expected = [], bounds = [], acc = '';
    ck.ayahs.forEach(function (a) {
      acc += skeleton(a.words.map(function (w) { return w.expected; }).join(' '));
      expected.push(acc); bounds.push(a.number);
    });
    ck.free && ck.free();

    /* ٣) تحديد الآية: نجزّئ، نحدد، وناخد الصح بس */
    var merged = {}, filled = 0, step = 4.0, dur = all.length / RATE;
    for (var s0 = 0; s0 < dur - 1; s0 += step) {
      var s1 = Math.min(s0 + step, dur);
      var piece = all.subarray(Math.floor(s0 * RATE), Math.floor(s1 * RATE));
      var txt = t.transcribe(piece).join('');
      self.dbg.pieces++;
      if (!txt || skeleton(txt).length < 10) continue;
      self.dbg.texts++;
      /* تحديد بالنص: كل آية بنسبة تطابق خمسيات الحروف، ونقيّم المدى اللي طلع */
      var sk = skeleton(t.readable(txt));
      var hits = [];
      for (var ay = self.first; ay <= self.last; ay++) {
        var ph = self.expectedOf(ay);
        if (!ph) continue;
        if (overlap(grams(ph, 5), grams(sk, 5)) >= 0.5) hits.push(ay);
      }
      if (!hits.length) { self.dbg.noloc++; continue; }
      self.dbg.located++;
      var a0 = Math.min.apply(null, hits), a1 = Math.max.apply(null, hits);
      if (self.lastDone) a0 = Math.max(a0, self.lastDone);
      a1 = Math.min(self.last, Math.max(a1, a0) + 1);
      var sub = t.check(piece, self.sura, a0, a1);
      sub.forEach(function (ay) {
        if (ay.complete) self.lastDone = ay.number + 1;
        ay.words.forEach(function (w, wi) {
          var key = ay.number + ':' + wi;
          if (w.status === 'correct' && !merged[key]) { merged[key] = 'correct'; filled++; }
        });
      });
    }

    /* نطبّق نتيجة المرور الأخير على اللي معروض على الشاشة */
    var shown = this.ayahs();
    shown.forEach(function (a) {
      a.words.forEach(function (w, wi) {
        if (merged[a.number + ':' + wi] === 'correct') w.status = 'correct';
      });
    });
    this.onUpdate(shown);

    /* ٤) الغلطات اللي اتصلحت فورًا */
    var slips = [];
    var expAll = expected.length ? expected[expected.length - 1] : '';
    if (expAll && heard.length > 40) slips = findSlips(expAll, heard, bounds, self.sura, self.first, self.last, t);

    var out = { filled: filled, slips: slips, transcript: transcript, dbg: this.dbg };
    this.onDone(out);
    return Promise.resolve(out);
  };

  /* محاذاة كاملة (Levenshtein بنطاق محدود) بين المتوقع والمسموع.
     كل حرف في المسموع مالوش مقابل = كلام زايد؛ ومجموعة ≥ MIN_SLIP = غلطة اتصلحت. */
  function findSlips(expected, heard, bounds, sura, first, last, t) {
    var n = expected.length, m = heard.length, band = 300, INF = 1e9;
    if (!n || !m) return [];
    var prev = {}, back = [];
    prev[0] = 0;
    for (var i = 1; i <= n; i++) {
      var cur = {}, row = {};
      var lo = Math.max(0, i - band), hi = Math.min(m, i + band);
      for (var j = lo; j <= hi; j++) {
        var best = INF, op = null;
        if ((j - 1) in prev) { var c1 = prev[j - 1] + (expected[i - 1] === heard[j - 1] ? 0 : 1); if (c1 < best) { best = c1; op = 'd'; } }
        if (j in prev) { var c2 = prev[j] + 1; if (c2 < best) { best = c2; op = 'u'; } }
        if ((j - 1) in cur) { var c3 = cur[j - 1] + 1; if (c3 < best) { best = c3; op = 'l'; } }
        if (op) { cur[j] = best; row[j] = op; }
      }
      prev = cur; back.push(row);
      if (!Object.keys(prev).length) return [];
    }
    var ii = n, jj = m, ins = [];
    while (ii > 0 && jj >= 0) {
      var op2 = back[ii - 1][jj];
      if (op2 === 'd') { ii--; jj--; }
      else if (op2 === 'u') { ii--; }
      else if (op2 === 'l') { ins.push(jj - 1); jj--; }
      else break;
    }
    ins.sort(function (a, b) { return a - b; });
    var groups = [], cur2 = null;
    ins.forEach(function (k) {
      if (cur2 && k - cur2[cur2.length - 1] <= 2) cur2.push(k);
      else { cur2 = [k]; groups.push(cur2); }
    });
    var out = [];
    groups.filter(function (g) { return g.length >= MIN_SLIP; }).forEach(function (g) {
      var frag = heard.substring(g[0], g[g.length - 1] + 1);
      var fg = grams(frag, 5), best2 = 0, bestAyah = first;
      for (var a = first; a <= last; a++) {
        var ck2 = t.checker(sura, a, a);
        var ph = skeleton(ck2.ayahs[0].words.map(function (w) { return w.expected; }).join(' '));
        /* نسيب ck2 عايش لنفس السبب */
        (window.__ghKeep || (window.__ghKeep = [])).push(ck2);
        var sc = overlap(fg, grams(ph, 5));
        if (sc > best2) { best2 = sc; bestAyah = a; }
      }
      /* الآية اللي كان فيها: آخر حدّ سبق موضع الإدخال */
      var ay = bestAyah;
      for (var b = 0; b < bounds.length; b++) {
        if (g[0] <= expected.length * ((b + 1) / bounds.length)) { ay = bounds[b]; break; }
      }
      out.push({ ayah: ay, matchedAyah: bestAyah, heard: frag, score: Math.round(best2 * 100) / 100 });
    });
    return out;
  }

  /* ---------- واجهة الاستخدام ---------- */
  window.GhTasmeeEngine = {
    load: load,
    version: function () { return tasmee ? tasmee.version : null; },
    create: function (opts) {
      var s = new Session(opts);
      return load().then(function (t) {
        s.checker = t.checker(opts.sura, opts.first, opts.last);
        s.running = true;
        return s;
      });
    },
    /* للمعاينة والاختبار: تشغيل ملف صوتي بدل المايك */
    runFile: function (opts, samples) {
      var self = this;
      return this.create(opts).then(function (s) {
        s.push(samples);
        return s.finish();
      });
    }
  };
})();
