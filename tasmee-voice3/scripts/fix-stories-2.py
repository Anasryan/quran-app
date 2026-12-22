# -*- coding: utf-8 -*-
"""Remove the last edition/publisher mentions from the story texts and normalise digits."""
import json

P = 'data/stories-source.json'
d = json.load(open(P, encoding='utf-8'))

old_fil = '، وفي موقع sunnah.com: حسن (دار السلام).'
assert old_fil in d['fil']['paras'][1]
d['fil']['paras'][1] = d['fil']['paras'][1].replace(old_fil, '.')

old_ab = 'ولم يزد ابن كثير في الصفحة التي فُتحت لها شيئًا من الشرح.'
assert old_ab in d['abu-lahab']['paras'][0]
d['abu-lahab']['paras'][0] = d['abu-lahab']['paras'][0].replace(old_ab, 'ولم يزد ابن كثير على ذلك شيئًا من الشرح.')

lat = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
d['abu-lahab']['src'] = 'نص الآيات من بيانات المصحف (المسد ١ إلى ٥). السرد مبني على تفسير ابن كثير، وهو مطبوع قديم في الملك العام. حديث سبب النزول في صحيح البخاري (٤٩٧١) و(٤٩٧٢).'
d['ashab-ukhdud']['src'] = 'نص الآيات من بيانات المصحف (البروج ٤ إلى ٨). السرد مبني على تفسير ابن كثير، وهو مطبوع قديم في الملك العام. وأصل القصة ملخّص من صحيح مسلم ٣٠٠٥، والاقتباسات منه بلفظها.'

json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('fil p1 tail:', d['fil']['paras'][1][-120:])
print('abulahab p0 tail:', d['abu-lahab']['paras'][0][-90:])
print('srcs:', d['abu-lahab']['src'])
