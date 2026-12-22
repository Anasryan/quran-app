/* غيث الرحمن — «إيه اللي حفظته؟» أول مرة في الحفظ، وتحويله تلقائيًا لخطة مراجعة */
(function () {
  'use strict';
  var K_MEM = 'gh.hifz.mem', K_NEW = 'gh.hifz.new', K_PLAN = 'rafiq.reviewPlan', K_LOG = 'gh.wird.log', K_CUR = 'gh.wird.cursor';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  function toast(t) { var b = document.getElementById('toast'); if (!b) return; b.textContent = t; b.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { b.hidden = true; }, 2600); }

  var meta = null, div = null, pmap = null, loading = false, waiters = [];
  function load(cb) {
    if (meta && div && pmap) { if (cb) cb(); return; }
    if (cb) waiters.push(cb);
    if (loading) return;
    loading = true;
    var left = 3;
    function done() { if (--left === 0) { loading = false; var q = waiters.splice(0); q.forEach(function (f) { try { f(); } catch (e) {} }); } }
    fetch('./data/meta.json').then(function (r) { return r.json(); }).then(function (d) { meta = d.chapters || []; done(); }).catch(done);
    fetch('./data/divisions.json').then(function (r) { return r.json(); }).then(function (d) { div = d; done(); }).catch(done);
    fetch('./data/pagemap.json').then(function (r) { return r.json(); }).then(function (d) { pmap = d.pages || {}; done(); }).catch(done);
  }
  function pageOf(s, a) {
    if (!pmap) return 1;
    var lo = 1, hi = 604, best = 1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1, st = pmap[mid];
      if (!st) { hi = mid - 1; continue; }
      if (st.s < s || (st.s === s && st.a <= a)) { best = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return best;
  }
  var UNITS = [
    { k: 'juz', t: 'أجزاء' }, { k: 'rub', t: 'أرباع' }, { k: 'page', t: 'صفحات' },
    { k: 'surah', t: 'سور' }, { k: 'ayah', t: 'آيات' }
  ];
  var ranges = [], unit = 'juz', days = 0;

  function unitRange(u, i) {
    if (u === 'juz') {
      var j = div.juz[i - 1];
      var nxt = div.juz[i];
      return { from: j.page, to: nxt ? nxt.page - 1 : 604, label: 'الجزء ' + ar(i) };
    }
    if (u === 'rub') {
      var r = div.rub[i - 1], rn = div.rub[i];
      return { from: r.page, to: rn ? rn.page - 1 : 604, label: 'الربع ' + ar(i) };
    }
    if (u === 'page') return { from: i, to: i, label: 'صفحة ' + ar(i) };
    var c = meta[i - 1];
    return { from: c.pages[0], to: c.pages[1], label: c.name_arabic };
  }
  function unitMax(u) {
    if (u === 'juz') return 30;
    if (u === 'rub') return 240;
    if (u === 'page') return 604;
    if (u === 'surah') return 114;
    return 114;
  }
  function unitLabel(u, i) {
    if (u === 'juz') return 'الجزء ' + ar(i);
    if (u === 'rub') return 'الربع ' + ar(i);
    if (u === 'page') return 'صفحة ' + ar(i);
    return meta[i - 1].name_arabic;
  }
  function union(rg) {
    var iv = rg.map(function (r) { return [Math.min(r.from, r.to), Math.max(r.from, r.to)]; }).sort(function (a, b) { return a[0] - b[0]; });
    var out = [];
    iv.forEach(function (x) {
      var last = out[out.length - 1];
      if (last && x[0] <= last[1] + 1) last[1] = Math.max(last[1], x[1]);
      else out.push([x[0], x[1]]);
    });
    return out;
  }
  function pagesOf(rg) { return union(rg).reduce(function (n, x) { return n + (x[1] - x[0] + 1); }, 0); }

  function paintSetup(box) {
    box.innerHTML = '';
    var card = el('<div class="card gh-hifz-setup">' +
      '<div class="h">إيه اللي حفظته لحد دلوقتي؟</div>' +
      '<div class="muted" style="margin-bottom:10px">حدّد اللي حفظته (تقدر تجمع أكتر من نطاق)، والتطبيق يحوّله لمحفوظك ويفتح له خطة مراجعة ويقسّمها على ورد المراجعة لوحده.</div>' +
      '<div class="seg gh-unit"></div>' +
      '<div class="picker-row gh-range"></div>' +
      '<button class="btn ghost gh-add" style="width:100%">ضيف للمحفوظ</button>' +
      '<div class="gh-mem-list"></div>' +
      '<div class="gh-mem-sum muted" style="margin-top:8px"></div>' +
      '<div class="picker-row gh-days" style="margin-top:10px"><span class="muted">أيام المراجعة</span><select class="picker gh-days-sel"></select></div>' +
      '<button class="btn gh-start" style="width:100%;margin-top:10px">حوّله للمراجعة وابدأ</button>' +
      '</div>');
    box.appendChild(card);

    var seg = card.querySelector('.gh-unit');
    UNITS.forEach(function (u) {
      var b = el('<button data-u="' + u.k + '" class="' + (u.k === unit ? 'on' : '') + '">' + u.t + '</button>');
      b.addEventListener('click', function () { unit = u.k; paintSetup(box); });
      seg.appendChild(b);
    });

    var rangeBox = card.querySelector('.gh-range');
    function sel(min, max, cur, fmt) {
      var s = document.createElement('select'); s.className = 'picker';
      for (var i = min; i <= max; i++) {
        var o = document.createElement('option'); o.value = i; o.textContent = fmt(i);
        if (i === cur) o.selected = true;
        s.appendChild(o);
      }
      return s;
    }
    if (unit === 'ayah') {
      var sSel = sel(1, 114, 1, function (i) { return meta[i - 1].name_arabic; });
      var aFrom = document.createElement('select'); aFrom.className = 'picker';
      var aTo = document.createElement('select'); aTo.className = 'picker';
      function fillAyah() {
        var n = meta[+sSel.value - 1].verses_count;
        aFrom.innerHTML = ''; aTo.innerHTML = '';
        for (var i = 1; i <= n; i++) {
          var o1 = document.createElement('option'); o1.value = i; o1.textContent = 'من ' + ar(i); aFrom.appendChild(o1);
          var o2 = document.createElement('option'); o2.value = i; o2.textContent = 'إلى ' + ar(i); aTo.appendChild(o2);
        }
        aTo.value = n;
      }
      sSel.addEventListener('change', fillAyah); fillAyah();
      rangeBox.appendChild(sSel); rangeBox.appendChild(aFrom); rangeBox.appendChild(aTo);
      card.querySelector('.gh-add').addEventListener('click', function () {
        var s = +sSel.value, f = +aFrom.value, t = +aTo.value;
        if (t < f) { var x = f; f = t; t = x; }
        ranges.push({ from: pageOf(s, f), to: pageOf(s, t), label: meta[s - 1].name_arabic + ' ' + ar(f) + (t !== f ? '–' + ar(t) : '') });
        renderList();
      });
    } else {
      var max = unitMax(unit);
      var fSel = sel(1, max, 1, function (i) { return unitLabel(unit, i); });
      var tSel = sel(1, max, 1, function (i) { return unitLabel(unit, i); });
      rangeBox.appendChild(fSel); rangeBox.appendChild(tSel);
      card.querySelector('.gh-add').addEventListener('click', function () {
        var f = +fSel.value, t = +tSel.value;
        if (t < f) { var x = f; f = t; t = x; }
        var a = unitRange(unit, f), b = unitRange(unit, t);
        var label = (f === t) ? a.label : (unit === 'surah' ? a.label + ' — ' + b.label : (a.label + ' إلى ' + b.label.replace(/^(الجزء|الربع|صفحة)\s*/, '')));
        ranges.push({ from: a.from, to: b.to, label: label });
        renderList();
      });
    }

    function renderList() {
      var list = card.querySelector('.gh-mem-list'); list.innerHTML = '';
      ranges.forEach(function (r, i) {
        var row = el('<div class="prayer" style="cursor:default"><span>' + r.label + '</span><span class="muted" style="margin-inline-start:auto">صفحة ' + ar(Math.min(r.from, r.to)) + '–' + ar(Math.max(r.from, r.to)) + '</span></div>');
        var x = el('<button class="chip" style="margin-inline-start:8px">×</button>');
        x.addEventListener('click', function () { ranges.splice(i, 1); renderList(); });
        row.appendChild(x);
        list.appendChild(row);
      });
      var pages = pagesOf(ranges);
      var u = union(ranges);
      card.querySelector('.gh-mem-sum').textContent = pages ?
        ('محفوظك: ' + ar(pages) + ' صفحة' + (u.length === 1 ? ' (من صفحة ' + ar(u[0][0]) + ' إلى ' + ar(u[0][1]) + ')' : ' في ' + ar(u.length) + ' نطاقات')) :
        'لسه مضفتش حاجة.';
      var ds = card.querySelector('.gh-days-sel');
      if (!ds.options.length) {
        for (var d = 4; d <= 14; d++) { var o = document.createElement('option'); o.value = d; o.textContent = ar(d) + ' يوم'; ds.appendChild(o); }
      }
      var auto = Math.max(4, Math.min(14, Math.ceil((pages || 1) / 20)));
      if (!days) days = auto;
      ds.value = days;
      ds.onchange = function () { days = +ds.value; };
      var st = card.querySelector('.gh-start'); st.disabled = !pages; st.style.opacity = pages ? '1' : '.45';
    }
    renderList();

    card.querySelector('.gh-start').addEventListener('click', function () {
      if (!ranges.length) return;
      var u = union(ranges), pages = pagesOf(ranges);
      var unionLabels = u.map(function (seg) {
        var hit = ranges.filter(function (r) { return Math.min(r.from, r.to) >= seg[0] && Math.max(r.from, r.to) <= seg[1]; });
        return hit.length === 1 ? hit[0].label : ('صفحة ' + ar(seg[0]) + '–' + ar(seg[1]));
      });
      var mem = { ranges: ranges.slice(), union: u, unionLabels: unionLabels, fromPage: u[0][0], toPage: u[0][1], pages: pages, createdAt: new Date().toISOString() };
      set(K_MEM, mem);
      var newest = ranges[ranges.length - 1];
      set(K_NEW, { fromPage: Math.min(newest.from, newest.to), toPage: Math.max(newest.from, newest.to), days: 4, startedAt: new Date().toISOString() });
      set(K_PLAN, {
        fromPage: u[0][0], toPage: u[u.length - 1][1], days: days, dayIndex: 0, slots: [],
        startedAt: new Date().toISOString(), fromMemorized: true
      });
      toast('اتحفظ محفوظك (' + ar(pages) + ' صفحة' + (u.length > 1 ? ' في ' + ar(u.length) + ' نطاقات' : '') + ')، والمراجعة على ' + ar(days) + ' يوم');
      setTimeout(function () { location.hash = '#/review/review'; }, 700);
    });
  }

  function paintMem(box) {
    var mem = get(K_MEM, null);
    if (!mem) return;
    var plan = get(K_PLAN, null);
    box.innerHTML = '';
    var c = el('<div class="card">' +
      '<div class="h">محفوظك: ' + ar(mem.pages) + ' صفحة</div>' +
      '<div class="muted">من صفحة ' + ar(mem.fromPage) + ' إلى ' + ar(mem.toPage) +
      (plan ? ' • في المراجعة على ' + ar(plan.days) + ' يوم' : '') + '</div>' +
      '<button class="btn ghost" style="margin-top:8px">تعديل المحفوظ</button></div>');
    c.querySelector('.btn').addEventListener('click', function () {
      if (confirm('تعديل المحفوظ هيعيد ترتيب خطة المراجعة. نكمل؟')) { ranges = (mem.ranges || []).slice(); paintSetup(box); }
    });
    box.appendChild(c);
  }

  function paintNew(box) {
    var act = newActive();
    if (!act) return;
    var nw = act.nw, dayNo = act.dayNo;
    var c = el('<div class="card">' +
      '<div class="h">مراجعة الجديد — يوم ' + ar(dayNo) + ' من ' + ar(nw.days) + '</div>' +
      '<div class="muted">الجديد اللي حفظته: صفحة ' + ar(nw.fromPage) + ' إلى ' + ar(nw.toPage) + '. راجعه النهارده قبل القديم، وبعد ' + ar(nw.days) + ' أيام بيتحوّل للمراجعة الدورية.</div></div>');
    box.appendChild(c);
  }

  function newActive() {
    var nw = get(K_NEW, null);
    if (!nw) return null;
    if (typeof nw.doneDays === 'number') return nw.doneDays < nw.days ? { nw: nw, dayNo: nw.doneDays + 1 } : null;
    var dayNo = Math.floor((Date.now() - new Date(nw.startedAt || Date.now()).getTime()) / 86400000) + 1;
    return dayNo <= nw.days ? { nw: nw, dayNo: dayNo } : null;
  }
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function rangesFor(ranges, exclude) {
    if (!exclude) return ranges.slice();
    var out = [];
    ranges.forEach(function (r) {
      var a = r[0], b = r[1];
      if (exclude[1] < a || exclude[0] > b) { out.push([a, b]); return; }
      if (exclude[0] > a) out.push([a, exclude[0] - 1]);
      if (exclude[1] < b) out.push([exclude[1] + 1, b]);
    });
    return out;
  }
  function segsFor(ranges, days, dayIdx) {
    var total = ranges.reduce(function (n, r) { return n + (r[1] - r[0] + 1); }, 0);
    if (!total) return [];
    var per = Math.max(1, Math.ceil(total / days));
    var start = dayIdx * per, end = start + per - 1;
    var acc = 0, out = [];
    ranges.forEach(function (r) {
      var len = r[1] - r[0] + 1, rStart = acc, rEnd = acc + len - 1;
      var a = Math.max(start, rStart), b = Math.min(end, rEnd);
      if (a <= b) out.push([r[0] + (a - rStart), r[0] + (b - rStart)]);
      acc += len;
    });
    return out;
  }
  function mergeSegs(segs) {
    var iv = segs.map(function (x) { return [Math.min(x[0], x[1]), Math.max(x[0], x[1])]; }).sort(function (a, b) { return a[0] - b[0]; });
    var out = [];
    iv.forEach(function (x) {
      var last = out[out.length - 1];
      if (last && x[0] <= last[1] + 1) last[1] = Math.max(last[1], x[1]); else out.push([x[0], x[1]]);
    });
    return out;
  }
  function subtractSegs(a, b) {
    var out = mergeSegs(a), cut = mergeSegs(b);
    cut.forEach(function (c) {
      var next = [];
      out.forEach(function (x) {
        if (c[1] < x[0] || c[0] > x[1]) { next.push(x); return; }
        if (c[0] > x[0]) next.push([x[0], c[0] - 1]);
        if (c[1] < x[1]) next.push([c[1] + 1, x[1]]);
      });
      out = next;
    });
    return out;
  }
  function segsFrom(ranges, start, count) {
    var end = start + count - 1, acc = 0, out = [];
    ranges.forEach(function (r) {
      var len = r[1] - r[0] + 1, rStart = acc, rEnd = acc + len - 1;
      var a = Math.max(start, rStart), b = Math.min(end, rEnd);
      if (a <= b) out.push([r[0] + (a - rStart), r[0] + (b - rStart)]);
      acc += len;
    });
    return out;
  }
  function segText(segs) {
    if (!segs.length) return '';
    return segs.map(function (s) { return s[0] === s[1] ? ('صفحة ' + ar(s[0])) : ('صفحة ' + ar(s[0]) + '–' + ar(s[1])); }).join(' و ');
  }
  function fixRanges(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), n, list = [];
    while ((n = walker.nextNode())) {
      var p = n.parentNode;
      if (!p || (p.className && String(p.className).indexOf('gh-rng') >= 0)) continue;
      if (!/[٠-٩]+[\s]*[–-][\s]*[٠-٩]+/.test(n.nodeValue || '')) continue;
      list.push(n);
    }
    for (var i = 0; i < list.length; i++) {
      var tn = list[i], t = tn.nodeValue, m = t.match(/[٠-٩]+[\s]*[–-][\s]*[٠-٩]+/);
      if (!m || !tn.parentNode) continue;
      var before = t.slice(0, m.index), rng = m[0], after = t.slice(m.index + rng.length);
      var span = document.createElement('span');
      span.className = 'gh-rng';
      span.setAttribute('dir', 'ltr');
      span.style.cssText = 'unicode-bidi:bidi-override;direction:ltr;display:inline-block';
      span.textContent = rng;
      var frag = document.createDocumentFragment();
      if (before) frag.appendChild(document.createTextNode(before));
      frag.appendChild(span);
      if (after) frag.appendChild(document.createTextNode(after));
      tn.parentNode.replaceChild(frag, tn);
    }
  }
  function patchAppText(segs) {
    if (!segs.length) return;
    var t = segText(segs);
    var nodes = document.querySelectorAll('#view .card .h, #view .card .muted');
    for (var i = 0; i < nodes.length; i++) {
      var el2 = nodes[i];
      if (el2.dataset.ghPatched === '1') continue;
      var txt = el2.textContent || '';
      var m = txt.match(/^ورد اليوم: صفحة [٠-٩]+ إلى [٠-٩]+(.*)$/);
      if (m) { el2.textContent = 'ورد اليوم: ' + t + (m[1] || ''); el2.dataset.ghPatched = '1'; continue; }
      if (/^صفحة [٠-٩]+ إلى [٠-٩]+/.test(txt)) {
        el2.textContent = txt.replace(/^صفحة [٠-٩]+ إلى [٠-٩]+/, t);
        el2.dataset.ghPatched = '1';
      }
    }
  }
  function streakDays() {
    var log = get(K_LOG, {}), n = 0, d = new Date();
    for (var i = 0; i < 400; i++) {
      var k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      var e = log[k];
      var hit = e && ((e.pages || 0) > 0 || e.done);
      if (hit) { n++; d.setDate(d.getDate() - 1); continue; }
      if (i === 0) { d.setDate(d.getDate() - 1); continue; }
      break;
    }
    return n;
  }
  function paintProgress(total, cursor) {
    var pct = total ? Math.round(cursor / total * 100) : 0;
    var ring = document.querySelector('#view .ring');
    if (ring) {
      ring.style.background = 'conic-gradient(var(--accent) 0 ' + pct + '%, var(--line) ' + pct + '% 100%)';
      var b = ring.querySelector('b'), sp = ring.querySelector('span');
      if (b) b.textContent = ar(pct) + '٪';
      if (sp) sp.textContent = 'من محفوظك';
    }
    var st = document.querySelector('#view .streak');
    if (st) {
      var n = streakDays();
      var label = n === 1 ? ' يوم واحد' : (n === 2 ? ' يومين متتاليين' : (' ' + ar(n) + ' أيام متتالية'));
      var mine = st.querySelector('.gh-streak-txt');
      if (!mine) {
        mine = document.createElement('span');
        mine.className = 'gh-streak-txt';
        st.appendChild(mine);
      }
      for (var ci = st.childNodes.length - 1; ci >= 0; ci--) {
        var cn = st.childNodes[ci];
        if (cn.nodeType === 3 && /[٠-٩]/.test(cn.nodeValue || '')) st.removeChild(cn);
      }
      if (mine.textContent !== label) mine.textContent = label;
    }
  }

  function paintExtra(box) {
    var mem = get(K_MEM, null), plan = get(K_PLAN, null);
    if (!mem || !plan) return;
    var u = mem.union || [[mem.fromPage, mem.toPage]];
    var total = u.reduce(function (n, r) { return n + (r[1] - r[0] + 1); }, 0);
    if (!total) return;
    var days = Math.max(1, plan.days || 7), per = Math.max(1, Math.ceil(total / days));
    var cursor = get(K_CUR, null);
    if (cursor === null) { cursor = Math.min(total, (plan.dayIndex || 0) * per); set(K_CUR, cursor); }
    cursor = Math.max(0, Math.min(total, cursor));
    var act = newActive();
    var rot = act ? rangesFor(u, [Math.min(act.nw.fromPage, act.nw.toPage), Math.max(act.nw.fromPage, act.nw.toPage)]) : u;
    var remaining = Math.max(0, total - cursor);
    var segs = segsFrom(u, cursor, Math.min(per, remaining));
    var today = dayKey(), log = get(K_LOG, {}), late = [];
    Object.keys(log).forEach(function (k) {
      if (k < today && log[k] && !log[k].done && log[k].segs && log[k].segs.length) late = late.concat(log[k].segs);
    });
    var prev = log[today] || {};
    log[today] = {
      dayIdx: Math.floor(cursor / per),
      segs: (prev.done && prev.segs && prev.segs.length) ? prev.segs : segs,
      done: !!prev.done,
      pages: prev.pages || 0
    };
    set(K_LOG, log);
    patchAppText(mergeSegs(segs.concat(late)));
    var subs = document.querySelectorAll('#appbar *');
    for (var si = 0; si < subs.length; si++) {
      var se = subs[si];
      if (se.children.length) continue;
      if (/^صفحات [٠-٩]+[–-][٠-٩]+ على/.test(se.textContent || '')) {
        se.textContent = 'محفوظك ' + ar(mem.pages) + ' صفحة على ' + ar(days) + ' يوم';
      }
    }
    if (!segs.length && !late.length) { fixRanges(box); return; }
    var pct = Math.round(cursor / total * 100);
    paintProgress(total, cursor);
    var card = el('<div class="card gh-wird-card">' +
      '<div class="h">ورد النهارده من كل محفوظك</div>' +
      '<div class="muted" style="margin-bottom:4px">' + segText(segs) + '</div>' +
      '<div class="gh-step" style="display:flex;align-items:center;justify-content:center;gap:16px;margin:12px 0 4px">' +
        '<button class="btn ghost gh-minus" style="width:52px;padding:10px 0;font-size:20px">−</button>' +
        '<div style="text-align:center"><b class="gh-num" style="font-size:24px">' + ar(Math.min(per, remaining)) + '</b>' +
        '<div class="muted gh-numlbl">صفحة من أصل ' + ar(remaining) + '</div></div>' +
        '<button class="btn ghost gh-plus" style="width:52px;padding:10px 0;font-size:20px">+</button>' +
      '</div>' +
      '<button class="btn gh-done" style="width:100%">خلّصت ورد النهارده</button>' +
      '<div class="muted" style="margin-top:8px">زوّد لو خلّصت أكتر، نقّص لو أقل. الباقي بينزل بكره الأول، والمؤشر بيتحرك بالكمية دي. خلّصت ' + ar(cursor) + ' من ' + ar(total) + ' صفحة (' + ar(pct) + '٪).</div>' +
      '</div>');
    var perMax = remaining;
    var chosen = Math.min(per, remaining);
    var numEl = card.querySelector('.gh-num'), lblEl = card.querySelector('.gh-numlbl');
    function sync() { numEl.textContent = ar(chosen); lblEl.textContent = 'صفحة من أصل ' + ar(perMax); }
    card.querySelector('.gh-plus').addEventListener('click', function () { chosen = Math.min(perMax, chosen + 1); sync(); });
    card.querySelector('.gh-minus').addEventListener('click', function () { chosen = Math.max(0, chosen - 1); sync(); });
    card.querySelector('.gh-done').addEventListener('click', function () {
      var nc = Math.min(total, cursor + chosen);
      set(K_CUR, nc);
      var p2 = get(K_PLAN, null);
      if (p2) { p2.dayIndex = Math.min(days - 1, Math.floor(nc / per)); set(K_PLAN, p2); }
      var lg = get(K_LOG, {}), k2 = dayKey();
      if (lg[k2]) {
        lg[k2].pages = (lg[k2].pages || 0) + chosen;
        lg[k2].done = chosen > 0;
        if (chosen > 0) lg[k2].segs = segsFrom(mem.union || [[mem.fromPage, mem.toPage]], cursor, chosen);
        set(K_LOG, lg);
      }
      var nw = get(K_NEW, null);
      if (nw && newActive() && chosen > 0) { nw.doneDays = (typeof nw.doneDays === 'number' ? nw.doneDays : 0) + 1; set(K_NEW, nw); }
      toast('اتسجل ' + ar(chosen) + ' صفحة. بكره يبدأ من صفحة ' + ar(Math.min(total, nc + 1)));
      setTimeout(function () { paint(); }, 60);
    });
    box.appendChild(card);
    var lateOnly = subtractSegs(late, segs);
    if (lateOnly.length) {
      box.appendChild(el('<div class="card"><div class="h" style="color:#a2541f">متأخر من أيام فاتت — لسه مستحق</div><div class="muted">' + segText(lateOnly) + '</div></div>'));
    } else if (late.length) {
      box.appendChild(el('<div class="card"><div class="muted" style="color:#a2541f">مترحّل من امبارح — نفس الورد لسه مستحق، ماتخطّاش</div></div>'));
    }
    var btns = document.querySelectorAll('#view button');
    for (var bi = 0; bi < btns.length; bi++) {
      if (/خلّصت ورد النهارده/.test(btns[bi].innerText || '') && !btns[bi].classList.contains('gh-done')) btns[bi].style.display = 'none';
    }
    fixRanges(document.getElementById('view'));
  }

  function refresh() {
    if (!/^#\/review\/review(\/|$)/.test(location.hash || '')) return;
    var w = document.querySelector('.gh-new-wrap');
    if (!w) { paint(); fixRanges(document.getElementById('view')); return; }
    var tmp = document.createElement('div');
    paintNew(tmp); paintExtra(tmp);
    var a = (w.innerText || '').replace(/\s+/g, ''), b = (tmp.innerText || '').replace(/\s+/g, '');
    if (a === b) return;
    w.innerHTML = '';
    while (tmp.firstChild) w.appendChild(tmp.firstChild);
    fixRanges(w);
  }

  function paint() {
    var h = location.hash || '', view = document.getElementById('view');
    if (!view) return;
    var mem = get(K_MEM, null);
    if (/^#\/review\/hifz/.test(h)) {
      if (view.querySelector('.gh-hifz-wrap')) return;
      load(function () {
        if (!/^#\/review\/hifz/.test(location.hash)) return;
        var v2 = document.getElementById('view'); if (!v2 || v2.querySelector('.gh-hifz-wrap')) return;
        var wrap = document.createElement('div'); wrap.className = 'gh-hifz-wrap';
        v2.insertBefore(wrap, v2.firstChild);
        if (!mem) paintSetup(wrap); else paintMem(wrap);
      });
    } else if (/^#\/review\/review(\/|$)/.test(h)) {
      if (view.querySelector('.gh-new-wrap')) return;
      var wrap2 = document.createElement('div'); wrap2.className = 'gh-new-wrap';
      paintNew(wrap2); paintExtra(wrap2);
      if (wrap2.children.length) view.insertBefore(wrap2, view.firstChild);
    }
    fixRanges(view);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest('button');
    if (!b || !/خلّصت ورد النهارده/.test(b.innerText || '')) return;
    var log = get(K_LOG, {}), k = dayKey();
    if (log[k]) { log[k].done = true; set(K_LOG, log); }
    var nw = get(K_NEW, null);
    if (nw && newActive()) { nw.doneDays = (typeof nw.doneDays === 'number' ? nw.doneDays : 0) + 1; set(K_NEW, nw); }
  }, true);
  window.addEventListener('hashchange', function () { setTimeout(paint, 300); setTimeout(paint, 900); });
  setInterval(function () { try { refresh(); } catch (e) {} }, 1500);
  document.addEventListener('DOMContentLoaded', function () { load(); setTimeout(paint, 400); });
  if (document.readyState !== 'loading') { load(); setTimeout(paint, 400); }
})();
