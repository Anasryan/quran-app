# -*- coding: utf-8 -*-
"""فحص قصص القرآن: النقول القرآنية مطابقة، وأرقام الآيات موجودة، والحديث برقمه، ومفيش إحالة صفحة أو طبعة.

المقارنة على الرسم (skeleton): بنشيل التشكيل وعلامات الوقف والحروف الضعيفة (ا و ي ء وفروعها)،
لأن نص المصحف في التطبيق بالرسم العثماني والنقول في القصص بالإملاء، والفرق بينهم في الحروف الضعيفة بس.
"""
import json, re

D = json.load(open('data/stories-source.json', encoding='utf-8'))
QUR = {}
def verse(s, a):
    k = (s, a)
    if k not in QUR:
        try:
            j = json.load(open('data/quran/%03d.json' % s, encoding='utf-8'))
            QUR[k] = {v['n']: v['t'] for v in j['verses']}
        except FileNotFoundError:
            QUR[k] = {}
    return QUR[k].get(a)

DIAC = re.compile(r'[\u064B-\u0655\u0670\u0640\u06D6-\u06ED\u08F0-\u08F2]')
WEAK = re.compile(r'[اوياءأإآٱؤئى]')
def skel(t):
    t = DIAC.sub('', t)
    t = t.replace('ة', 'ه')
    t = WEAK.sub('', t)
    return re.sub(r'\s+', ' ', t).strip()

bad = 0
checked = 0
for k, s in D.items():
    texts = list(s.get('paras') or []) + [s.get('ibra') or ''] + list(s.get('lessons') or [])
    for ti, txt in enumerate(texts):
        for m in re.finditer(r'«([^»]{4,})»\s*\{(\d+):(\d+)(?:-(\d+))?\}', txt):
            quote, su, ay, ay2 = m.group(1), int(m.group(2)), int(m.group(3)), m.group(4)
            refs = [ay] if not ay2 else list(range(ay, int(ay2) + 1))
            full = ' '.join((verse(su, a) or '') for a in range(1, 300) if verse(su, a))
            window = ' '.join((verse(su, a) or '') for a in range(ay, (int(ay2) + 2) if ay2 else ay + 4) if verse(su, a))
            checked += 1
            if not window:
                print('MISSING VERSE', k, ti, su, ay); bad += 1; continue
            qsk = skel(quote.replace('. ', ' ').replace('.', ' '))
            if qsk not in skel(full):
                print('QUOTE MISMATCH', k, ti, '{%d:%s%s}' % (su, m.group(3), ('-' + ay2) if ay2 else ''), '|', quote[:80]); bad += 1
            elif qsk not in skel(window):
                print('REF WARN', k, ti, '{%d:%s%s}' % (su, m.group(3), ('-' + ay2) if ay2 else ''), '|', quote[:60])
    for r in re.split(r'[,\s]+', (s.get('verses') or '').strip()):
        if not r:
            continue
        if ':' not in r:
            print('BAD REF', k, r); bad += 1; continue
        su, ay = r.split(':')
        if not verse(int(su), int(ay)):
            print('NO SUCH AYAH', k, r); bad += 1
    for txt in texts + [s.get('src') or '']:
        for m in re.finditer(r'(صحيح البخاري|صحيح مسلم|سنن الترمذي|سنن أبي داود|مسند أحمد|صحيح ابن حبان|المستدرك)([^)»]{0,12})', txt):
            if not re.search(r'[0-9٠-٩]', m.group(2)):
                print('HADITH WITHOUT NUMBER', k, '|', txt[max(0, m.start()-40):m.start()+60]); bad += 1
    for txt in texts + [s.get('src') or '']:
        for m in re.finditer(r'الطبعة|دار النشر|المحقق', txt):
            print('EDITION MENTION', k, '|', txt[max(0, m.start()-40):m.start()+40]); bad += 1
print('quotes checked:', checked, '| ISSUES', bad)

