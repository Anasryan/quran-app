# -*- coding: utf-8 -*-
"""مزامنة حزمة القصص (assets/stories-*.js) مع data/stories-source.json.

الحزمة هي اللي التطبيق بيقرأ منها: body/sources/sub/verses/lead/lessons...
والملف المصدر بيسمي الحقول paras/src. السكربت بينقل:
  sub لكل الـ٣٣، verses للناقصين، وbody/sources/lead للخمسة اللي كانت بأسماء تانية.
"""
import json, os, re, hashlib

SITE = '/tmp/r/site'
CH = SITE + '/assets'
SRCJ = SITE + '/data/stories-source.json'


def load():
    f = [x for x in os.listdir(CH) if re.fullmatch(r'stories-[0-9a-f]{8}\.js', x)][0]
    s = open(CH + '/' + f, encoding='utf-8').read()
    start = s.index('[')
    depth = 0; instr = False; esc = False; i = start
    while i < len(s):
        c = s[i]
        if instr:
            if esc: esc = False
            elif c == '\\': esc = True
            elif c == '"': instr = False
        else:
            if c == '"': instr = True
            elif c == '[': depth += 1
            elif c == ']':
                depth -= 1
                if depth == 0: break
        i += 1
    return f, json.loads(s[start:i+1]), s[i+1:]


def save(f, D, tail):
    new = 'const D = ' + json.dumps(D, ensure_ascii=False) + tail
    h = hashlib.sha256(new.encode()).hexdigest()[:8]
    n = 'stories-%s.js' % h
    open(CH + '/' + n, 'w', encoding='utf-8').write(new)
    if n != f:
        os.remove(CH + '/' + f)
    for ff in os.listdir(CH):
        if ff.startswith('index-') and ff.endswith('.js'):
            p = CH + '/' + ff; t = open(p, encoding='utf-8').read()
            if f in t:
                open(p, 'w', encoding='utf-8').write(t.replace(f, n))
    p = SITE + '/sw.js'; t = open(p, encoding='utf-8').read()
    if f in t:
        open(p, 'w', encoding='utf-8').write(t.replace(f, n))
    return n


src = json.load(open(SRCJ, encoding='utf-8'))
f, D, tail = load()
changed = []
for st in D:
    s = src[st['id']]
    for fld, srcfld in (('sub', 'sub'), ('verses', 'verses'), ('lead', 'lead'), ('ibra', 'ibra'), ('q', 'q'),
                        ('lessons', 'lessons'), ('title', 'title'), ('kind', 'kind'), ('surah', 'surah'),
                        ('surahNo', 'surahNo'), ('from', 'from'), ('to', 'to'), ('vtext', 'vtext')):
        if s.get(srcfld) and st.get(fld) != s[srcfld]:
            st[fld] = s[srcfld]; changed.append((st['id'], fld))
    body = s.get('paras') or []
    if body and st.get('body') != body:
        st['body'] = body; changed.append((st['id'], 'body'))
    if s.get('src') and st.get('sources') != s['src']:
        st['sources'] = s['src']; changed.append((st['id'], 'sources'))
# ترتيب المصفوفة زي ترتيب المصحف في الملف المصدر
order = {k: i for i, k in enumerate(src)}
before = [st['id'] for st in D]
D.sort(key=lambda st: order[st['id']])
if [st['id'] for st in D] != before:
    changed.append(('__order__', 'reordered'))

n = save(f, D, tail)
print('bundle', f, '->', n)
print('fields updated:', len(changed))
ids = sorted({c[0] for c in changed})
print('stories touched:', len(ids), ids)
