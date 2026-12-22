# -*- coding: utf-8 -*-
"""قصص القرآن: العنونة الفرعية الخمسة الباقية، وتوحيد صوت السرد في الخمس قصص، وتوحيد أسماء الحقول."""
import json

P = 'data/stories-source.json'
d = json.load(open(P, encoding='utf-8'))

SUBS = {
    'qarun': 'خرج في زينته، فتمنّى من في الأرض مثله، ثم خسف الله به وبداره.',
    'mumin-fir': 'رجل من آل فرعون يكتم إيمانه، تكلّم في اللحظة التي هُدّد فيها موسى.',
    'qarya-yasin': 'ثلاثة مرسلين إلى قرية، ورجل من أقصى المدينة قال كلمة الحق فقتلوه.',
    'musa-firawn': 'علا في الأرض واستضعف قومًا، وأمر ببناء صرح، فغرق هو وجنوده.',
    'ashab-kahf': 'فتية سابوا قومهم بدينهم، وناموا سنين، ثم استيقظوا على عالم جديد.',
}
for k, v in SUBS.items():
    assert not (d[k].get('sub') or '').strip(), k
    d[k]['sub'] = v

REPL = [
    ('ولم أذكر له اسمًا', 'فلم نُثبت له اسمًا'),
    ('ولم أذكره لأنه رواية', 'ولم نذكره لأنه رواية'),
    ('فلم أجزم له باسم ولا بحرفة', 'فلم نجزم له باسم ولا بحرفة'),
    ('فلم أجزِم بها', 'فلم نجزم بها'),
]
for k in ('qarun', 'mumin-fir', 'qarya-yasin', 'musa-firawn', 'ashab-kahf'):
    body = d[k]['body']
    for i, p in enumerate(body):
        for a, b in REPL:
            if a in p:
                body[i] = p.replace(a, b)
                print('FIX', k, i, a, '->', b)

# آخِر فقرة في الكهف كانت قائمة نقط داخل فقرة واحدة: تُكتب نثرًا
last = d['ashab-kahf']['body'][-1]
assert last.startswith('ما لم يذكره القرآن وتركته'), last[:60]
d['ashab-kahf']['body'][-1] = (
    'وما لم يذكره القرآن لم نُثبته: عدد الفتية وأسماؤهم واسم كلبهم وبلادهم، '
    'فالقرآن لا يذكرها، وابن كثير ينقلها بصيغة «ذكروا» و«يقال»، فلم نجزم بها. '
    'واسم الملك ذكرناه بلفظه: «يقال له: دقيانوس». '
    'وأما الحديث الذي ذكره ابن كثير في تفسير آية ٢١ في اتخاذ القبور مساجد فلم نبنِ عليه هنا، '
    'لأن القصة لا تتوقف عليه. والآيتان ٢٣ و٢٤ خطاب للنبي ﷺ في الاستثناء، ليستا من سرد أصحاب الكهف، فتركناهما.'
)

# توحيد أسماء الحقول: paras/src زي الـ٢٨ الباقية، والـbody/sources بيتشالوا
for k in ('qarun', 'mumin-fir', 'qarya-yasin', 'musa-firawn', 'ashab-kahf'):
    s = d[k]
    if not (s.get('paras') or []):
        s['paras'] = s.pop('body')
    else:
        s.pop('body', None)
    if not (s.get('src') or '').strip():
        s['src'] = s.pop('sources')
    else:
        s.pop('sources', None)
    s.pop('brief', None)
    s.pop('points', None)

json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for k in ('qarun', 'mumin-fir', 'qarya-yasin', 'musa-firawn', 'ashab-kahf'):
    s = d[k]
    print(k, 'paras', len(s['paras']), 'src', len(s['src']), 'sub', s['sub'][:40], 'verses', s['verses'][:30])
print('no-sub:', [k for k, s in d.items() if not (s.get('sub') or '').strip()])
