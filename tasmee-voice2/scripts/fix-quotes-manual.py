# -*- coding: utf-8 -*-
"""الست نقل اللي مااتطابقوش آليًا: بتتحل بإيد من نص المصحف اللي في data/quran."""
import json, re

PATH = 'data/stories-source.json'
D = json.load(open(PATH, encoding='utf-8'))

def v(s, a):
    j = json.load(open('data/quran/%03d.json' % s, encoding='utf-8'))
    return {x['n']: x['t'] for x in j['verses']}[a]

def cut(s, start, end=None):
    i = s.index(start)
    j = s.index(end, i) + len(end) if end else len(s)
    return s[i:j]

cases = [
    # (قصة, رقم الفقرة, الإحالة القديمة, النص الجديد, الإحالة الجديدة)
    ('ashab-sabt', 5, '2:65', v(7, 166), '7:166'),
    ('ibrahim', 2, '6:77', v(6, 77), '6:77'),
    ('ibrahim', 2, '6:78', v(6, 78), '6:78'),
    ('ibrahim', 6, '21:65', cut(v(21, 65), 'لَقَدْ'), '21:65'),
    ('tubba', 0, '50:14', v(50, 14), '50:14'),
    ('hud', 2, '7:69', cut(v(7, 69), 'وَٱذْكُرُوٓا۟', 'بَصْۜطَةً'), '7:69'),
]
for story, pi, oldref, newtext, newref in cases:
    txt = D[story]['paras'][pi]
    pat = re.compile(r'«[^»]{4,}»\s*\{' + re.escape(oldref) + r'\}')
    m = pat.search(txt)
    assert m, (story, pi, oldref)
    txt = txt[:m.start()] + '«%s» {%s}' % (newtext, newref) + txt[m.end():]
    D[story]['paras'][pi] = txt
    print('OK', story, pi, oldref, '→', newref, '|', newtext[:50])
json.dump(D, open(PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('WROTE', PATH)
