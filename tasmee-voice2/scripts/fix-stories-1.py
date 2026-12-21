# -*- coding: utf-8 -*-
"""Fill the two missing `verses` fields and the four subtitles that don't depend on new narration."""
import json, re, io

P = 'data/stories-source.json'
d = json.load(open(P, encoding='utf-8'))

# 1) verses for the two stories that lack them
d['abu-lahab']['verses'] = '111:1,111:2,111:3,111:4,111:5'
d['ashab-ukhdud']['verses'] = '85:4,85:5,85:6,85:7,85:8'

# 2) subtitles for the four complete stories that have none
subs = {
    'adam': 'ملائكةٌ سجدت، وإبليسُ أبى، وشجرةٌ نُهي عنها، وكلماتُ توبةٍ بعدها.',
    'fil': 'جيشٌ جاء لهدم الكعبة، فرجع مُنقَّصًا لم يرَ ما أراد.',
    'abu-lahab': 'دعوةٌ في أعزّ الناس عليه، فكان الجواب كلمةً نزلت فيها سورة.',
    'ashab-ukhdud': 'أخدودٌ من نار، وإيمانٌ لم يرجع عنه أصحابه.',
}
for k, v in subs.items():
    assert not (d[k].get('sub') or '').strip(), k
    d[k]['sub'] = v

json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# 3) audit: any page / volume / publisher / checker mention inside the stories
bad = re.compile(r'صفحة|الصفحة|الجزء|أجزاء|دار [^\s،]+|تحقيق|المحقق|الطبعة|طبعة')
for k, s in d.items():
    for field in ('paras', 'src', 'ibra', 'lessons', 'lead', 'sub'):
        v = s.get(field)
        items = v if isinstance(v, list) else ([v] if isinstance(v, str) else [])
        for i, txt in enumerate(items):
            for m in bad.finditer(txt or ''):
                print('AUDIT', k, field, i, '->', txt[max(0, m.start()-60):m.start()+60].replace('\n', ' '))
print('done')
