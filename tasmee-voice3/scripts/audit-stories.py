# -*- coding: utf-8 -*-
"""فحص اكتمال قصص القرآن: سرد وآيات ودروس وعبرة وسؤال وعنوان فرعي وسطر مصدر لكل قصة."""
import json
D = json.load(open('data/stories-source.json', encoding='utf-8'))
need = ['title', 'sub', 'kind', 'surah', 'from', 'to', 'verses', 'paras', 'lessons', 'ibra', 'q', 'src']
bad = 0
words = 0
for k, s in D.items():
    miss = [f for f in need if not s.get(f)]
    n = sum(len(p.split()) for p in (s.get('paras') or []))
    words += n
    if miss or n < 150 or len(s.get('paras') or []) < 3 or len(s.get('lessons') or []) < 2:
        bad += 1
        print('INCOMPLETE', k, '| missing:', miss, '| paras:', len(s.get('paras') or []),
              '| words:', n, '| lessons:', len(s.get('lessons') or []))
print('stories', len(D), '| total words', words, '| avg', round(words / len(D)), '| incomplete', bad)

# فحص الحقول اللي الترتيب واللينك بيقوموا عليها
order = sorted(D.values(), key=lambda s: (s['surahNo'], s['from']))
prev = None
for s in order:
    sn = s.get('surahNo')
    if not isinstance(sn, int) or not (1 <= sn <= 114):
        print('BAD SURAH NO', s['id'], repr(sn)); bad += 1
    if not isinstance(s.get('surah'), str) or s['surah'].isdigit():
        print('BAD SURAH NAME', s['id'], repr(s.get('surah'))); bad += 1
    key = (sn, s['from'])
    if prev and key < prev:
        print('ORDER BROKEN', s['id'], key, '<', prev); bad += 1
    prev = key
print('order:', ' → '.join('%s(%d)' % (s['id'], s['surahNo']) for s in order[-4:]))
print('final bad:', bad)
