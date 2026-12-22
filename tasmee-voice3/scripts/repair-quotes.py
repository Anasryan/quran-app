# -*- coding: utf-8 -*-
"""تصليح النقول القرآنية في القصص على نص المصحف اللي في data/quran.

بيشتغل على الرسم (skeleton): بيشيل التشكيل وعلامات الوقف والحروف الضعيفة،
وبيفك الشدّة (الحرف المشدّد = حرفين) عشان فرق رسم «ٱلَّيْل» و«الليل» مايبقاش خطأ.
بيلاقي النقل في السورة، ولو لقاه مرة واحدة بيحط مكانه النص الأصلي من المصحف
بالتشكيل الكامل، ولو الآية اللي فيها النص مختلفة عن الإحالة بيصلّح الإحالة.
اللي مالوش تطابق واضح بيتسجل في التقرير وما بيتغيرش لوحده.

  python3 scripts/repair-quotes.py            # تقرير بس
  python3 scripts/repair-quotes.py --apply    # يكتب data/stories-source.json
"""
import json, re, sys

APPLY = '--apply' in sys.argv
PATH = 'data/stories-source.json'
D = json.load(open(PATH, encoding='utf-8'))

DIAC = re.compile(r'[\u064B-\u0650\u0652-\u0655\u0670\u0640\u06D6-\u06ED\u08F0-\u08F2\u0610-\u061A]')
WEAK = re.compile(r'[اوياءأإآٱؤئى]')
SHADDA = '\u0651'

def sk_map(t):
    """skeleton: تشكيل وعلامات وقف وحروف ضعيفة بتتشال، والحرف المكرر بيتحسب مرة.
    بيرجّع النص + موضع أول حرف + موضع آخر حرف لكل حرف في الـskeleton."""
    res, i0, i1 = [], [], []
    for i, ch in enumerate(t):
        if ch in (' ', '\n', '\t'):
            if res and res[-1] != ' ':
                res.append(' '); i0.append(i); i1.append(i)
            continue
        if ch == SHADDA or DIAC.match(ch) or WEAK.match(ch):
            continue
        base = 'ت' if ch == 'ة' else ch
        if res and res[-1] == base:
            i1[-1] = i
            continue
        res.append(base); i0.append(i); i1.append(i)
    return ''.join(res), i0, i1

def sk(t):
    return sk_map(t)[0].strip()

SURA = {}
def verses(n):
    if n not in SURA:
        SURA[n] = json.load(open('data/quran/%03d.json' % n, encoding='utf-8'))['verses']
    return SURA[n]

def build(n):
    vs = verses(n)
    txt = ' '.join(v['t'] for v in vs)
    s, i0, i1 = sk_map(txt)
    bounds, pos = [], 0
    for v in vs:
        bounds.append((v['n'], pos, pos + len(v['t']) - 1))
        pos += len(v['t']) + 1
    return txt, s, (i0, i1), bounds

def ayah_of(bounds, a, b):
    hits = [n for n, x, y in bounds if not (b < x or a > y)]
    return hits[0] if hits else None, hits[-1] if hits else None

REF = re.compile(r'«([^»]{4,})»\s*\{(\d+):(\d+)(?:-(\d+))?\}')

report, fixed, unfixed = [], 0, 0

def find_span(su, quote, want=None):
    """يرجّع (start,end) في نص السورة الأصلي لو التطابق واحد، وإلا None + السبب"""
    txt, s, idx, bounds = build(su)
    q = sk(quote)
    hits, start = [], 0
    while True:
        p = s.find(q, start)
        if p < 0:
            break
        hits.append(p); start = p + 1
    if len(hits) > 1 and want:
        # لو النقل متكرر في السورة، نفضّل اللي واقع في الآية المذكورة في الإحالة
        txt0, s0, idx0, bd0 = build(su)
        inside = []
        for h in hits:
            aa, bb = idx0[0][h], idx0[1][min(h + len(q) - 1, len(idx0[1]) - 1)]
            a1, a2 = ayah_of(bd0, aa, bb)
            if want[0] <= (a1 or 0) and (a2 or 0) <= want[1]:
                inside.append(h)
        if len(inside) == 1:
            hits = inside
    if len(hits) == 1:
        p = hits[0]
        a, b = idx[0][p], idx[1][min(p + len(q) - 1, len(idx[1]) - 1)]
        while a > 0 and txt[a - 1] != ' ':
            a -= 1
        while b + 1 < len(txt) and txt[b + 1] != ' ':
            b += 1
        return txt[a:b + 1].strip(), (a, b), bounds
    return None, ('ambiguous' if hits else 'none', len(hits)), bounds

for k, st in D.items():
    fields = [('paras', st.get('paras') or []), ('lessons', st.get('lessons') or []),
              ('ibra', [st['ibra']] if st.get('ibra') else []), ('q', [st['q']] if st.get('q') else [])]
    for fname, arr in fields:
        for pi in range(len(arr)):
            def repl(m):
                global fixed, unfixed
                quote, su, ay, ay2 = m.group(1), int(m.group(2)), int(m.group(3)), m.group(4)
                want = (int(ay), int(ay2) if ay2 else int(ay))
                span, info, bounds = find_span(su, quote, want)
                if span is None:
                    # جرّب تقسيم النقل على «. » (أكتر من آية)
                    parts = [x.strip() for x in quote.split('.') if x.strip()]
                    if len(parts) > 1:
                        spans, ok, bd_first, bd_last = [], True, None, None
                        first_ab = last_ab = None
                        for part in parts:
                            sp, inf, bd = find_span(su, part, want)
                            if sp is None:
                                ok = False; break
                            spans.append(sp)
                            if bd_first is None:
                                bd_first, first_ab = bd, inf
                            bd_last, last_ab = bd, inf
                        if ok and bd_first and bd_last:
                            a1 = ayah_of(bd_first, first_ab[0], first_ab[1])[0]
                            a2 = ayah_of(bd_last, last_ab[0], last_ab[1])[1]
                            ref = '%d:%d' % (su, a1) if a1 == a2 else '%d:%d-%d' % (su, a1, a2)
                            newq = '. '.join(spans)
                            fixed += 1
                            report.append(('FIXED-SPLIT', k, fname, pi, '{%d:%s}' % (su, m.group(3)), '→', '{%s}' % ref, newq[:50]))
                            return '«%s» {%s}' % (newq, ref)
                    unfixed += 1
                    report.append(('UNFIXED', k, fname, pi, '{%d:%s}' % (su, m.group(3)), info, quote[:70]))
                    return m.group(0)
                (a, b) = info
                a1, a2 = ayah_of(bounds, a, b)
                ref = '%d:%d' % (su, a1) if a1 == a2 else '%d:%d-%d' % (su, a1, a2)
                newref = '{%s}' % ref
                oldref = m.group(0)[m.end(1) + 1:].strip()
                if ref != ('%d:%s' % (su, m.group(3)) if not ay2 else '%d:%s-%s' % (su, m.group(3), ay2)):
                    report.append(('REF CHANGED', k, fname, pi, oldref, '→', newref))
                if span == quote and newref == oldref:
                    return m.group(0)
                fixed += 1
                report.append(('FIXED', k, fname, pi, oldref, quote[:55], '→', span[:55]))
                return '«%s» %s' % (span, newref)
            arr[pi] = REF.sub(repl, arr[pi])

print('changed', fixed, '| unfixed', unfixed)
for r in report:
    print(*r, sep=' | ')
if APPLY:
    json.dump(D, open(PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('WROTE', PATH)
