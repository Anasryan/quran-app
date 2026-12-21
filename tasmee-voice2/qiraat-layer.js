/* فروق القراءات — كل حاجة هنا متقفلة على المفتاح اللي تحت.
   لو QIRAAT_ENABLED = false: مفيش صفحة، مفيش لينك، مفيش صف في الإعدادات، ومفيش أي تحميل لملف الداتا. */
(function () {
  'use strict';

  // المفتاح الوحيد. بيتفتح بعد موافقة المجمع وترخيص النصوص.
  var QIRAAT_ENABLED = false;

  if (!QIRAAT_ENABLED) return;

  var DATA_URL = 'data/qiraat.json';
  var dataPromise = null;
  var root = null;

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  // الداتا بتتحمّل مرة واحدة وقت فتح الصفحة، ومش جزء من كاش الـshell
  function loadData() {
    if (dataPromise) return dataPromise;
    dataPromise = fetch(DATA_URL + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return Array.isArray(j) ? j : null; })
      .catch(function () { return null; });
    return dataPromise;
  }

  function close() {
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }

  function row(item) {
    var card = el('div', 'ghq-card');

    var pair = el('div', 'ghq-pair');

    var c1 = el('div', 'ghq-col');
    c1.appendChild(el('div', 'ghq-lbl', 'حفص عن عاصم'));
    c1.appendChild(el('div', 'ghq-tx', item.hafs_text || '—'));

    var c2 = el('div', 'ghq-col');
    c2.appendChild(el('div', 'ghq-lbl', item.riwaya ? ('رواية ' + item.riwaya) : 'الرواية الأخرى'));
    c2.appendChild(el('div', 'ghq-tx', item.riwaya_text || '—'));

    pair.appendChild(c1);
    pair.appendChild(c2);
    card.appendChild(pair);

    var meta = el('div', 'ghq-meta');
    if (item.kind) meta.appendChild(el('span', 'ghq-chip', String(item.kind)));
    var refs = [];
    if (item.ref_hafs) refs.push('حفص: ' + String(item.ref_hafs));
    if (item.ref_riwaya) refs.push('الرواية: ' + String(item.ref_riwaya));
    if (refs.length) meta.appendChild(el('span', 'ghq-ref', refs.join(' · ')));
    card.appendChild(meta);

    if (item.note) card.appendChild(el('div', 'ghq-note', String(item.note)));

    return card;
  }

  function renderResults(box, items, query) {
    box.innerHTML = '';
    if (!items) { box.appendChild(el('div', 'ghq-empty', 'غير متاحة')); return; }
    if (!items.length) { box.appendChild(el('div', 'ghq-empty', 'غير متاحة')); return; }
    var hits = query ? items.filter(function (it) {
      return String(it.ref_hafs || '') === query || String(it.ref_riwaya || '') === query;
    }) : items;
    if (!hits.length) { box.appendChild(el('div', 'ghq-empty', 'مفيش فروق مسجّلة للآية دي.')); return; }
    hits.forEach(function (it) { box.appendChild(row(it)); });
  }

  function open(initial) {
    if (root) return;
    root = el('div', 'ghq-wrap');
    root.setAttribute('dir', 'rtl');

    var head = el('div', 'ghq-head');
    var back = el('button', 'ghq-x', '×');
    back.setAttribute('aria-label', 'إغلاق');
    back.addEventListener('click', close);
    head.appendChild(el('b', 'ghq-title', 'فروق القراءات'));
    head.appendChild(back);
    root.appendChild(head);

    var bar = el('div', 'ghq-bar');
    var input = el('input', 'ghq-in');
    input.setAttribute('placeholder', 'سورة:آية، مثال 2:255');
    input.setAttribute('inputmode', 'numeric');
    input.value = initial || '';
    var go = el('button', 'ghq-go', 'اعرض');
    bar.appendChild(input);
    bar.appendChild(go);
    root.appendChild(bar);

    var box = el('div', 'ghq-body');
    root.appendChild(box);

    document.body.appendChild(root);

    var started = false;
    function run() {
      var q = (input.value || '').trim();
      if (!/^[0-9]{1,3}:[0-9]{1,3}$/.test(q)) {
        box.innerHTML = '';
        box.appendChild(el('div', 'ghq-empty', 'اكتب الآية بالشكل سورة:آية.'));
        return;
      }
      if (!started) box.appendChild(el('div', 'ghq-empty', 'بيحمّل…'));
      loadData().then(function (items) { started = true; renderResults(box, items, q); });
    }
    go.addEventListener('click', run);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    if (initial) run();
  }

  // صف في الإعدادات: بيظهر بس لما المفتاح مفتوح
  function addSettingsRow() {
    if ((location.hash || '').indexOf('#/settings') !== 0) return;
    var view = document.querySelector('main.view');
    if (!view) return;
    if (view.querySelector('[data-gh-qiraat-row]')) return;
    var b = el('button', 'setting-row', null);
    b.setAttribute('data-gh-qiraat-row', '1');
    b.style.cssText = 'width:100%;background:transparent;border:0;text-align:right;font-family:inherit;cursor:pointer;color:inherit';
    var box = el('div');
    box.appendChild(el('div', 'lbl', 'فروق القراءات'));
    box.appendChild(el('div', 'sub', 'فرق النص بين حفص والروايات الأخرى'));
    var chev = el('div', null, '›');
    chev.style.cssText = 'opacity:.45;font-size:18px';
    b.appendChild(box);
    b.appendChild(chev);
    b.addEventListener('click', function () { open(''); });
    view.appendChild(b);
  }

  function boot() {
    if (window.MutationObserver) {
      var t = null;
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = null; addSettingsRow(); }, 300);
      }).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener('hashchange', function () { setTimeout(addSettingsRow, 0); }, true);
    if ((location.hash || '').indexOf('#/qiraat') === 0) open('');
    addSettingsRow();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
