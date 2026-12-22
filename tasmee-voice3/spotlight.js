/* غيث الرحمن — طبقة الإضاءة (spotlight) للدليل والتلميحات
   القاعدة الملزمة: العنصر المستهدف يفضل في مكانه بالظبط — مفيش تحريك ولا تكبير ولا نسخة منه.
   التمييز: تعتيم على اللي حواليه + إطار مضيء حوالين العنصر نفسه + سطر شرح قصير.
   مفيش أي animation بيحرّك حاجة؛ بس ظهور/اختفاء ناعم للتعتيم. */
(function () {
  'use strict';
  if (window.GhSpot) return;

  var host = null, raf = null, current = null;

  function toEls(target) {
    if (!target) return [];
    if (typeof target === 'string') return [].slice.call(document.querySelectorAll(target));
    if (target.nodeType === 1) return [target];
    if (target.length != null) return [].slice.call(target);
    return [];
  }

  function unionRect(els) {
    var top = Infinity, left = Infinity, right = -Infinity, bottom = -Infinity, any = false;
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      any = true;
      if (r.top < top) top = r.top;
      if (r.left < left) left = r.left;
      if (r.right > right) right = r.right;
      if (r.bottom > bottom) bottom = r.bottom;
    }
    if (!any) return null;
    return { top: top, left: left, right: right, bottom: bottom, width: right - left, height: bottom - top };
  }

  function paint() {
    if (!current || !host) return;
    var r = current.rect ? current.rect() : null;
    var pad = 6, vw = window.innerWidth, vh = window.innerHeight;
    var card = host.querySelector('.gs-card');
    var cw = Math.min(300, vw - 24);
    card.style.width = cw + 'px';

    if (!r) {
      var parts0 = host.querySelectorAll('.gs-dim');
      for (var k = 0; k < 4; k++) parts0[k].style.cssText = 'top:0;left:0;right:0;bottom:0';
      host.querySelector('.gs-ring').style.display = 'none';
      var ch0 = card.offsetHeight || 96;
      card.style.left = Math.round((vw - cw) / 2) + 'px';
      card.style.top = Math.round((vh - ch0) / 2) + 'px';
      card.classList.remove('above');
      return;
    }

    var top = Math.max(2, Math.round(r.top - pad));
    var left = Math.max(2, Math.round(r.left - pad));
    var bottom = Math.min(vh - 2, Math.round(r.bottom + pad));
    var right = Math.min(vw - 2, Math.round(r.right + pad));
    var w = Math.max(8, right - left), h = Math.max(8, bottom - top);

    var parts = host.querySelectorAll('.gs-dim');
    parts[0].style.cssText = 'top:0;left:0;right:0;height:' + top + 'px';
    parts[1].style.cssText = 'top:' + bottom + 'px;left:0;right:0;bottom:0';
    parts[2].style.cssText = 'top:' + top + 'px;left:0;width:' + left + 'px;height:' + h + 'px';
    parts[3].style.cssText = 'top:' + top + 'px;left:' + right + 'px;right:0;height:' + h + 'px';

    var ring = host.querySelector('.gs-ring');
    ring.style.display = '';
    ring.style.cssText = 'display:block;top:' + top + 'px;left:' + left + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:' + Math.min(16, Math.max(8, Math.round(h / 4))) + 'px';

    var ch = card.offsetHeight || 96;
    var below = bottom + 14, aboveTop = top - ch - 14;
    var fitsBelow = below + ch <= vh - 10;
    var fitsAbove = aboveTop >= 10;
    var useAbove = !fitsBelow && fitsAbove;
    card.style.left = Math.max(12, Math.min(vw - cw - 12, Math.round(left + w / 2 - cw / 2))) + 'px';
    card.style.top = (useAbove ? aboveTop : Math.min(vh - ch - 10, below)) + 'px';
    card.classList.toggle('above', useAbove);
  }

  function onViewport() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = null; paint(); });
  }

  function show(opts) {
    hide();
    opts = opts || {};
    var els = toEls(opts.target);
    var rectFn = null;
    if (els.length) {
      rectFn = function () { return unionRect(els); };
    }
    host = document.createElement('div');
    host.id = 'gh-spot';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.innerHTML =
      '<div class="gs-dim"></div><div class="gs-dim"></div><div class="gs-dim"></div><div class="gs-dim"></div>' +
      '<div class="gs-ring" aria-hidden="true"></div>' +
      '<div class="gs-card">' +
        (opts.counter ? '<div class="gs-n"></div>' : '') +
        '<p class="gs-t"></p>' +
        '<div class="gs-acts">' +
          '<button class="gs-ok" type="button"></button>' +
          (opts.showBack ? '<button class="gs-back" type="button">رجوع</button>' : '') +
          (opts.showSkip ? '<button class="gs-skip" type="button">تخطّي</button>' : '') +
        '</div>' +
      '</div>';
    if (opts.counter) host.querySelector('.gs-n').textContent = opts.counter;
    host.querySelector('.gs-t').textContent = opts.text || '';
    host.querySelector('.gs-ok').textContent = opts.ok || 'تم';
    document.body.appendChild(host);
    current = { rect: rectFn, opts: opts };
    paint();
    requestAnimationFrame(function () { if (host) host.classList.add('in'); });

    function done() {
      var cb = current && current.opts && current.opts.onDone;
      hide();
      if (cb) try { cb(); } catch (e) {}
    }
    host.querySelector('.gs-ok').addEventListener('click', function (ev) { ev.stopPropagation(); done(); });
    var back = host.querySelector('.gs-back');
    if (back) back.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var cb = current && current.opts && current.opts.onBack;
      hide();
      if (cb) try { cb(); } catch (e) {}
    });
    var skip = host.querySelector('.gs-skip');
    if (skip) skip.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var cb = current && current.opts && current.opts.onSkip;
      hide();
      if (cb) try { cb(); } catch (e) {}
    });
    host.addEventListener('click', function (ev) {
      if (ev.target === host || ev.target.classList.contains('gs-dim')) done();
    });
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('scroll', onViewport, true);
    window.addEventListener('resize', onViewport);
    return true;
  }

  function onKey(ev) {
    if (ev.key === 'Escape' || ev.key === 'Enter') {
      ev.preventDefault();
      var cb = current && current.opts && (ev.key === 'Escape' ? current.opts.onSkip : current.opts.onDone);
      hide();
      if (cb) try { cb(); } catch (e) {}
    }
  }

  function hide() {
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('scroll', onViewport, true);
    window.removeEventListener('resize', onViewport);
    if (host && host.parentNode) host.parentNode.removeChild(host);
    host = null; current = null;
  }

  window.GhSpot = { show: show, hide: hide, refresh: onViewport };
})();
