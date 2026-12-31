# غيث الرحمن — حالة الشغل (آخر تحديث 2026-12-26 14:58)

## الحي
- version.json = **203** · sw.js = **v203**
- آخر كوميت: 8593f34 (site zip 59, v204) — الريجريشن الحي: ٢١ شاشة، صفر ٤٠٤، التسميع ٠ fit
- **طريقة النشر:** الـworkflow بيفكّ **أحدث زيب** في الريبو (نمط `NN-quran-app-pages.zip`) وينشره. رفع الملفات لوحدها **مش بينشر**. كل رفعة = زيب جديد برقم أكبر.
- نسخ احتياطية: `/home/sandbox/backups/quran-app-v200-LIVE-20261226.zip` و`quran-app-v202-20261226.zip`

## شجرة الشغل الحالية
- `/tmp/base200` = شجرة v202 (بعد التنضيف)
- `/tmp/z198` = v200 + شغل لسه مش منشور: hifz-goal.js، hifz-cal.js (هدف الحفظ + تقويم شهري)، نقل صوت الأذان لشاشة المواقيت، prayer-layer معدّل. **مش متطابق مع الحي** — أي دمج لازم يبدأ من base200.

## v205 (محلية، فريماتها اتبعتت)
- hifz-tree.js (جديد): شجرة الحفظ — ٣٠ جزء (كل جزء يفتح أرباعه) + ١١٤ سورة، حدود حقيقية من data/divisions.json و data/meta.json
- hifz-rev.js (جديد): خطة المراجعة المكثفة بموعد — وقفات متباعدة ٠/١/٣/٧ لكل مقطع، آخر أيام محجوزة (اختبار + مراجعة أخطاء)، دالة buildPlan قابلة للاختبار
- **متبقّي:** نصوص التطبيق (قايمة ١٥ نص اتبعتت للموافقة)، ومزامنة خطة المراجعة مع شاشة المراجعة

## v204 (مرفوعة — v204 على الحي)
- hifz-goal.js: هدف الحفظ بوضعين (مدة / مكثفة بموعد) + prefill من الخطة المحفوظة + «احفظ التعديل» + سطر الفرق «كان: → بقى:»
- hifz-cal.js: تقويم شهري تحت كارت الهدف + «متأخر بـ X يوم» + صندوق نصيحة تعويض حسب حجم التأخير + لينك «عدّل الخطة»
- hifz-report.js (جديد): التقرير الشهري (نسبة الالتزام hero + ٤ خانات + أسابيع + تصدير txt)
- prayer.css: بلوكات gh-g-* / gh-c-* / gh-rep-*
- **متبقّي:** شجرة الحفظ (أجزاء/أرباع + تاب سور)، خطة المراجعة المكثفة بالتكرار المتباعد على سجل الأخطاء

## v203 (مرفوعة)
- الإعدادات: كارت «مواقيت اليوم» مخفي + سطر واحد «المواقيت والتنبيهات» → #/prayer (prayer-layer.js + settings-groups.js)
- صوت الأذان/التنبيهات على شاشة المواقيت (adhan-file.js + prayer-layer.js)
- محرر الإقامة تنفيذ واحد = الشيت، وفيه شرايط الصلوات الخمس؛ كارت الصفوف اتشال؛ زرار «موعد الإقامة بالمسجد» بيفتح الشيت
- سطر النسخة بقى بيقرا version.json (reader-fixes.js) → «النسخة 203 • الكاش v203»

## بند ٨ و١٠: مالهمش شغل حقيقي (اتأكد)
- spotlight.js محرك الإضاءة، guide.js الدليل ١٢ خطوة، tips-once.js فقاعات سياقية، guide-page.js شاشة الدليل. مش ٤ أنظمة متعارضة.
- الجولة القديمة (٢١ خطوة) مبطّلة بسكربت جسر في index.html سطر ٣٥ (rafiq.tourSeen). كودها جوّه الباندل — مش مستاهل تعديل.
- `.tasmee-dock` اسم كلاس مشترك بين ٣ مواضع = صيانة، مش عيب مرئي.

## دروس
- الشانك `assets/index-Nab438908.js` **لازم يفضل باسمه**: التطبيق نفسه بيستورده من lesson-*.js و esm-*.js. تغيير اسمه كسر شاشة الدروس في v201 (اتصلح في v202).
- أي تنضيف يتأكد **بعد** النشر على الحي (مسح ٢١ شاشة + مراقبة 404)، مش قبله بس.
- إصلاح تعليق التسميع: `review-page-fix.js` ما بيكتبش في `--mfs/--mlh/--mfw` بتاعة التطبيق (كانت بتتخانق مع ResizeObserver بتاعه)؛ التكبير بـzoom محسوب من قيمه. القياس: ٠ fit لكل انتقالة آية، الصفحة ثابتة ٤٠٢×٥٤٥.

## 2026-12-26 15:57 (v205 candidate state)
- wording.js fixed: walks document.body (not #view), observes body, hides any element whose text contains "APK" (display:none), regex converts «النسخة N • الكاش vN» → «الإصدار ٢٠٤».
- Verified 7 routes: no APK/كاش/نسخة المتصفح leftovers; settings has exactly 1 prayer row; prayer header «القاهرة» + chip «القاهرة تغيير»; «الإصدار ٢٠٤» footer.
- Frames sent: v207_settings_top.png, v207_settings_bottom.png, v207_prayer_top.png (agentmsg-01MASA7R5CZ21FP5JAVVZ2Y0KE).
- STILL TODO: (1) mushaf tap bug from parent (single tap anywhere in mushaf = toggle bars only, never open sheet; long-press ~500ms on ayah = open sheet; must work in normal + tajweed modes, no conflict with swipe; find why v197 fix doesn't apply to ayah text on live v204 — likely an older click handler still bound on ayah text nodes). (2) re-shoot revision-plan frame. (3) bump version.json/sw.js to 205, zip 60, wait for approval, upload, live regression.
- Nothing uploaded. Live still v204 (8593f34).

## 2026-12-26 17:50 — v205 منشورة، v206 جاهزة (بانتظار موافقة)
- v205 على الحي: commit 430420a، zip 60، run 51969928745 success، version.json=205، sw=v205. ريجريشن: ٢١ شاشة، صفر 404، #/search 107 (baseline)، التسميع 0 fit / 402×545.
- إصلاح باج المصحف في reader-fixes.js: (أ) .mw/.mnum مش «عنصر تفاعلي» في mpage ولا read؛ (ب) اعتراض click على الكلمة في الوضعين (__ghAllowWordClick للسماح)؛ (ج) الضغطة المطولة 500ms شغالة في الوضعين مع fallback el.click().
- متأكد محليًا: mpage/read/tajweed — دوسة=بار، مطولة=شيت، سحب 5→6 سليم، صفر أخطاء.
- فريمات اتبعتت: tap1_bars / tap2_hidden / tap3_sheet (agentmsg-01MASGQFEM6DR170H2W5AAWWWD).
- /tmp/61-quran-app-pages.zip جاهز (v206، 19.3MB). **مش مرفوع** — مستني موافقة.

## 2026-12-26 20:01 — v206 على الحي (إصلاح الدوسة/الضغطة المطولة)
- commit 83d798a · zip 61 · run 51986043213 success · version.json=206 · sw=v206.
- ريجريشن حي: ٢١ شاشة، صفر 404، #/search 107 (baseline)، التسميع 0 fit / 402×545.
- اختبار اللمس على الحي: read — دوسة=أشرطة بلا قايمة، مطولة=شيت؛ tajweed — نفس النتيجة (4/4).
- فريمات: live_tap_hidden.png / live_long_sheet.png (agentmsg-01MASR6ZZEF8YC0E9KG6KX01VD).
- ملاحظة مفتوحة (قديمة): التطبيق بيطلب data/personal/tadabbur/NNN.json والمجلد مش موجود في البيلد → 404 + fallback. مش تراجع.
- الجلسة الجاية: باقي من الدفعة؟ (خطة المراجعة اتبعتت من الحي؛ الترقيم ٢٠٦). لو أنس طلب حاجة جديدة تبدأ من /tmp/base200 (v206 = الحي).

## 2026-12-26 20:47 — ملفات التدبر + تربيط اجتهادي (بانتظار موافقة)
- data/personal/tadabbur/001.json (الفاتحة ٧) و 002.json (البقرة ١-٢٠) — الـ404 راح.
- data/tarbit-ijtihad.json (١٠ وجوه: 1:2-1:7, 2:2-2:5) + tarbit-ijtihad.js (كارت في شيت الآية) + script tag في index.html.
- wording.js: «تدبر وعمل» → «تدبر اجتهادي لتثبيت الحفظ — مش تفسير معتمد».
- سبب الفصل: شريط التربيطة في جلسة الحفظ فيه سطر مصدر ثابت «المختصر… CC BY 4.0» — أي نص مُؤلَّف في tarbit.json كان هيطلع منسوب للمختصر.
- mutashabihat.json موجود أصلًا (١٥٣٢ مدخل بنص الآيات) — السؤال المفتوح: هل نضيف سطر «الفرق» اجتهادي لكل آية؟
- الحالة: محليًا شغال (فريم v206_tadabbur2.png). الزيب ٦١ المرفوع هو v206 قبل الشغل ده، فأي رفع جديد = ٦٢ / v207.

## 2026-12-26 20:52 — دفعة إصلاحات محلية (لسه مش مرفوعة)
- فوائد الآيات: خلفية معتمة (var(--card)) + z-index 61 فوق الـoverlay (كان 45 للاتنين) + overlay 0.55 → prayer.css. متأكد بالقياس + فريم v206_faw_after.png.
- التجويد: منع دوسة الكلمة في `.ght-ayah` (reader-fixes.js، __ghTajweedLongPress، مطولة 500ms بس).
- تبديل التجويد: pageMode() بقى يقرا gh_tajweed_page (كان بيقرا rafiq.tjMode ويكتب التاني) + تصفير transform/عرض على .mpage عند التبديل (tajweed-layer.js).
- **مفتوح**: (١) باج «الصفحة مزحوقة لليمين + فقاعة عالقة» — ما اتكررش محليًا؛ محتاج تسلسل من أنس. (٢) سطر «الفرق» للمتشابهات (دفعة ١: البقرة/آل عمران + يس/الصافات/الرحمن). (٣) رفع الدفعة (هيبقى v207 / زيب 62).
- data/mutashabihat-farq.json اتكتب (١٥ آية / ٢٤ زوج: البقرة، آل عمران، يس، الصافات، الرحمن، الطور، الواقعة، القلم، الإسراء، الأنفال، النساء، لقمان، النمل، الصف). الصيغة: {srcKey: {label: "الفرق"}} — لازم طبقة mutashabihat-farq.js تقراها وتحقن سطر «الفرق — اجتهادي» في كارت المتشابهات في شيت الآية وشاشة #/mutashabihat.
- سموك بعد التعديلات: ٥ شاشات نظيفة (home/read/mpage/settings/review-hifz) صفر أخطاء.

## 2026-12-26 21:04
- زرار الإقامة في الرئيسية: كان goSettings() → بقى openSheet(nextKey()) في prayer-layer.js (addStripBtn). متأكد: hash #/home + .gh-iq-sheet موجود. فريم home_iqama4.png.
- docs/CHECKLIST.md اتكتب (٦٠ بند، ٨ مجموعات، معيار قابل للقياس لكل بند + جدول ببنود النهاردة) + docs/checklist-run-1.js (رنر للبنود اللي تتأتمت).
- أول رن: H1 21/21، صفر 404 (غير fonts/qcf محليًا)، H2=107، A2 ✓، E4 ✓. A5 وE1 محتاجين سيلكتور أصح.
- **مفتوح**: التقليب (B5/C6) ما اتكررش محليًا؛ سطر «الفرق» (البيانات جاهزة، الطبقة لسه).
- الدفعة الجاهزة للرفع: فوائد الآيات + دوسة التجويد + الإقامة + تصفير تبديل الوضع + التدبر/التربيط الاجتهادي. أي رفعة = v207 / زيب 62.

## 2026-12-26 21:34 — v207 على الحي
- commit baa56c3 · zip 62 · run 51997222868 success · version.json=207 · sw=v207.
- شيك ليست حي: H1 21/21، صفر 404، H2=107، B9 (خلفية الشيت) ✓، C1 صفر فتح، C2 يفتح، B5 ٤ تقليبات ✓، C6 ٣ تقليبات ✓، A2 ✓، E4 ✓.
- باج التقليب ما اتكررش على الحي (٧ تقليبات) — محتاج تسلسل من أنس.
- farq: mutashabihat-farq.js اتكتب واتربط في index.html (flag=1، البيانات بتتحمل)، **بس الحقن مش شغال** لأن تاب «المتشابهات» في شيت الآية ما بيتغيّرش لما بنضغط `.tab` بالكود — محتاج إما ضغط حقيقي (mouse) أو التمسك بحدث التطبيق. الخطوة الجاية: جرّب `pg.mouse.click` على التاب بدل `.click()`، ولو لسه، راقب `.sheet-body` بعد التغيير.
- farq تشخيص إضافي: التاب «المتشابهات (٣)» كان بره الشاشة (سكرول أفقي)، وبعد scrollIntoView + mouse.click على (138,409) الشيت لسه بيرجع تاب «تدبر». الاحتمال: التاب بيستجيب لـpointerdown، أو في حاجة بتعيد رسم البانل. الخطوة الجاية: جرّب pointerdown+pointerup يدوي على التاب، أو افتح شاشة #/mutashabihat/2:3 مباشرة واختبر الحقن هناك (أسهل مسار).

## 2026-12-26 21:48 — تحقيق السكرولر
- الحي v207: `.scrub` موجود وظاهر في #/mpage («صفحة ٣ من ٦٠٤»، ٢٠٨px، تحت النص) — فريم live_scrub.png.
- #/read: صفر عناصر `.scrub` (قبل/بعد التقليب والسحب) — التطبيق ما بيبنيهوش في وضع القراءة أصلًا.
- مقارنة زيبات 57/59/60/61/62: نفس الشرط `^#/mpage/` موجود من v202 — مفيش كوميت شاله.
- اتصلح في كودي: reader-fixes.css كان `body:not(.gh-mpage) .scrub{display:none!important}` → بقى `body:not(.mushaf-mode)` (لسه مش منشور).
- **مستني رد**: أنهي شاشة يقصدها أنس.

## 2026-12-26 22:51 — السكرولر في وضع القراءة (v208 مرشّح)
- السبب: scrubGuard() في reader-fixes.js كان بيمسح أي .scrub خارج #/mpage. بقى بيعتبر #/mpage و #/read.
- pageOf() بقى يفهم #/readpage/N و #/read/... (رقم الصفحة من هيدر الشاشة)، buildScrub شغال في الوضعين، والسحب في وضع القراءة بيودّي على #/readpage/N.
- متأكد: قراءة صفحة ٢ → سحب → صفحة ٢٣؛ دوسة=صفر فتح، مطولة=شيت، تبديل التجويد شغال، mpage زي ما هو، صفر أخطاء.
- فريمات: v208_read_scrub.png / v208_read_scrub_drag.png (agentmsg-01MAT1YYXB9RRWTZNBMJRPRTGX).
- CHECKLIST: بند B13 اتضاف (الإجمالي ٦١).
- **مستني موافقة الرفع** → v208 / زيب 63 (مع تصفير تبديل الوضع + قاعدة CSS للسكرولر).

## 2026-12-27 06:48 — السكرولر السريع + بند القصة (v209 مرشّح، مش مرفوع)
- السكرولر: rAF للكتابة، شيل قراءة layout أثناء السحب، K_MIN 0.07/K_SPEED 6/K_MAX 1.8، ease-out 240ms على المؤشر بعد الإفلات، تنقّل مباشر #/read/S/A من data/pagemap.json، وتخطي بوابة الانتظار للتقليب الجاي من السكرولر (__ghScrubTurn).
- قياس محلي: per-move 0–1ms (أول حركة 35ms)، release→hashchange 23ms.
- بند القصة: **مفتوح**. اللمعان ظاهر (138 .sglow)، الموديول موجود، openStoryCard('adam') من الكود بيفتح .qs-ov. لكن الدوسة على كلمة ملمعة ما بتعملش أي حاجة (حتى البارات ما بتتغيّر) → الـclick مش واصل لهاندلر الكلمة في وضع القراءة. اتجربت 3 مسارات (تمرير الـclick، فتح يدوي من __storyHot، فتح من نطاقات stories-source + rafiq.storyAnswers) وكلها ما ظهرش معاها كارت.
- الخطوة الجاية: (١) هل الهاندلر متسجل في وضع القراءة أصلًا (ولا في #/mpage بس)؟ (٢) جرّب الدوسة من .mnum. (٣) اطبع storyAt('2:30').
- طلب جديد لسه ما اشتغلتش عليه: الشروق بوقت وعدّاد زي باقي الصلوات في كارت الرئيسية وشاشة الصلاة (من غير أذان/إقامة). حاليًا الشروق له صف في شاشة الصلاة بس (pray-row gh-sunrise) و`sunriseHours()` موجودة.

## 2026-12-27 06:52 — بند القصة اشتغل (v210 مرشّح)
- reader-fixes.js: storyWord() بيقرا data/stories-source.json + rafiq.storyAnswers؛ لو القصة غير مقروءة → openStory(st) بعد 40ms (import assets/stories-d4f0843b.js + openStoryCard). الـclick بيتوقف على كلمات القصص.
- متأكد: .qs-ov موجود من 200ms لـ2.5s؛ storyAt('2:30')='adam'؛ العنصر فوق الكلمة هو الكلمة نفسها (مفيش طبقة بتاكل اللمسة).
- فريمات: v210_story_open.png / v210_glow_before.png (agentmsg-01MATXFPYH56M5W9R4DZ853EZS).
- CHECKLIST: C8/C9 اتضافوا.
- **متبقي في v210**: الشروق بوقت وعدّاد في كارت الرئيسية + «سطر الفرق».

## 2026-12-27 (R-117/R-118 — unified check harness)
- scripts/check-all.js: 25 states, per-item report (شغال/واقع/مش قابل للفحص+السبب/خارج التطبيق), writes docs/REPORT-<label>.md and appends a summary line to docs/CHECKLIST.md, exit 1 on any failure.
- scripts/preflight.sh: runs check-all locally, refuses to zip on any failure, else builds the next numbered zip; prints the post-publish live command.
- EN fixes found by the harness and applied: وضع القراءة, السورة, السورة والنطاق والقارئ, مقصد السورة, رتّب وردك اليومي, من/إلى آية, اقرأ نطاق محدد, resume card strings (كمّل من حيث كنت, وقفت هنا النهارده • من نفس الآية), aria (الكمية/تكبير الصفحة/لأعلى/أقل/أكتر), tips from guide.json, patterns for اقرأ من صفحة N لصفحة M, • فاضل N د على <prayer>, العلامات المحفوظة (N), city+survey note, <surah> — آية N (صفحة M). map now 680.
- Last run: 20 ok / 1 fail (the resume sub-line, now translated) / 11 manual / 4 out. Final confirmation run started; expect 0.
- NOTE: the harness surfaces one Arabic string at a time per state; it is now converged.
- English tafsir still blocked: data/tafsir/95 + app.renamed.js `ot` entry added, but #/tafsirread/<idx>/... still opens الميسر — the first segment is not the ot index; read the route parser next.

## 29 Dec 18:18 — EN pass 3 (story chips + search note)
- 18:07 run: 21 ok / 2 fail / 11 manual / 4 out. The 2 old fails (search empty-note, chip «بني إسرائيل») are gone, but the same two areas surfaced the next layer:
  - search: empty-note still flagged because my English text kept the Arabic examples «الرحمن الرحيم»/«قل هو الله» (audit AR regex /[\u0600-\u06FF]/). Fixed: Arabic-free sentence.
  - stories: all 33 card meta lines («١ • قصة نبي • البقرة • الآيات ٣٠ إلى ٣٩»), the 33 subtitles, read-time labels («قراءة في ٣ دقائق»), search placeholder/aria-label, «↑ لأعلى».
- 18:18 applied to data/i18n-en.json (map now 757): 33 story short names, Arabic-free search note, «جرّب كلمة أقصر…», chrome: ابحث في آيات القرآن / اكتب كلمة أو جزء من آية… / ابحث في القصص / ابحث باسم القصة أو النبي أو السورة / قراءة التفسير / ↑ لأعلى / القصة دي مش موجودة. / read-time labels 1..5 min.
- STILL OPEN: 33 card meta lines + 33 card subtitles (source: data/stories-source.json: kind, surah, from/to, lead). Meta is composed in JS from kind/surah/from/to with Arabic-Indic digits; needs either generated map keys or a template lookup in i18n-layer. Also tafsirread header «التفسير الميسر • سورة البقرة» and ayah titles «آية ٣» (dynamic) — check if audit allows them.
- pkill lesson: `pkill -f "[c]heck-all.js"` in the same shell that launches check-all kills our own bash (cmdline contains the literal). Kill in a separate call, or only kill chrome.
- 18:27 patched g() in assets/app.renamed.js: Latin digits when body.gh-en (backup /tmp/app.renamed.bak.js). Covers «۝٣», «• صفحة ٢», «٢٨٦ آية», «آية ٣», story meta numbers. Words still Arabic in those templates.

## 29 Dec 19:07 — EN pass 4 (patterns + parent decision)
- Parent 18:55: Quran + tafsir text stays Arabic in EN by the user's explicit request. Change the check to measure UI chrome only, report TWO numbers separately (UI must be 0, content = declared count). Story summaries/body: parent asked the user, answer pending. Meanwhile translate the ~235 UI strings (tadabbur, divisions index, review plan, bookmarks).
- Fixed this pass (verified in run 19:07, 21 ok / 2 fail / 11 manual / 4 out):
  • g() digit patch REVERTED (it broke the pattern layer, which expects Arabic-Indic digits). Backup of the original bundle at /tmp/app.renamed.bak.js — assets/app.renamed.js is the original.
  • i18n-layer.js: new patterns (Al-Muyassar tafsir header, «• صفحة N», «۝N», «N آية», «· N آية», «· صفحة N», «الآيات X إلى Y», «الآية N», numbered story-card meta «N • kind • surah • range», unnumbered story meta) + surahList() helper splitting «أ و ب» on ' و'. The existing «⌃ سورة X • rest» rule now recurses on the rest.
  • tr(): if the app rewrites the original text after we translated it, translate again (done.delete) instead of leaving Arabic.
  • data/i18n-en.json map 757: 33 story names, story kinds (Prophet/People/Man's/Short story), search note without Arabic examples, chrome (search placeholders, tafsir title, ↑ Top, story-not-found, read-time labels).
- Harness: scripts/check-all.js now also writes docs/AUDIT-FULL-<label>.json (full bad lists per state, not truncated).
- REMAINING (19:00 audit, 306 nodes): tafsirread 37 (content — allow), stories 34 (summaries — pending user), tadabbur 118, divisions 93, reviewReview 16, bookmarks 8.
- NEXT: add '.tr-ayah' and '.tr-item p' to ALLOW in check-all.js SCAN + count allowed-content nodes separately so the report prints UI-remaining and content counts; add pattern «^آية (\d+)$» → 'Ayah n'; then translate the ~235 UI strings from docs/AUDIT-FULL-local.json.

## 29 Dec 21:48 — EN pass 5 (UI zero within reach)
- Parent 21:24: story summaries/body stay Arabic (deferred, not in v215); v215 gate = zero Arabic in UI chrome, content Arabic declared with a count. New post-v215 requests logged in docs/REQUESTS.md: R-123 (full hadith/quote under each niyyat item, not just takhrij), R-124 (share button on the niyyat card itself), R-125 (stories stay Arabic).
- Harness now splits counts: SCAN has CONTENT = ['.tr-ayah', '.tr-item p', '.qs-sub', '.qs-rows p'] and writes window.__ghCnt; report prints «عربي المحتوى المسموح: N نص». UI failures are the only fails.
- Progress: 21:47 run = 22 ok / 1 fail / 11 manual / 4 out, content 172 nodes. Last fail «الكل (0)» because «الكل» had no map entry; added «الكل»→All (map 786).
- i18n-layer patterns added this pass: juz cells «الجزء N، سورة ص», «ص N»→p. N, «N الجزء • من بيانات quran.com», «N سورة», generic «X (n)» paren rule (Latin+Arabic digits), «سورة N» style «NAME n», «آية N»→Ayah N.
- MAP additions: divisions/bookmarks/review-plan/tadabbur chrome (~30 keys), plus «آية/صفحة/تفسير/متشابه» tab labels.

## 29 Dec 22:20 — v215 LIVE + EN margin fixes (local, not yet uploaded)
- v215 uploaded in two commits: f2664ca (content) + f69391b (version bump to 215). Pages run 52603283783 success. Live check 22:16: 23 ok / 0 fail / 11 manual / 4 out, UI Arabic 0, content Arabic 172.
- Harness fix: reachability probe now uses require('https') when BASE starts with https (it was http-only and refused the live run).
- version.json was still 214 in the first zip — caught it, bumped to 215 and re-uploaded (zip 71). ALWAYS bump version.json before zipping.
- Parent's 3 EN-only visual notes: (1) divisions note flush to the edge (2) tadabbur search + count touching edges (3) «suras» vs «surahs».
  - Fixed (1)+(2) with an EN-only stylesheet injected by i18n-layer (enCss(): body.gh-en .div-note/.qs-search padding-inline:16px, .qs-search input min-width:0). Verified locally with fix-divisions-en.png / fix-tadabbur-en.png.
  - (3): grep found no «suras» anywhere; both strings are «surahs». Reported.
  - Open: back arrow appeared at the right in one local EN frame — verify on live after upload.
- NEXT: full local check → zip 72 → upload → live check → live confirmation screenshots → then R-123/R-124 (niyyat: full hadith under each item + share button on the card), then hifz tree/calendar/intensive plan, then reels items.

## 29 Dec 23:08 — v216 + v217 live, EN fixes confirmed
- v216 (1712768): back arrow left in LTR + margins. Live check had 1 fail: niyyat source «التبيان للنووي، الباب السادس: الاستعاذة والترتيل» untranslated.
- v217 (a47ff7f6ec, run 52612131787 success): + that source translated. Live check 23:07 = 23 ok / 0 fail / 11 manual / 4 out, UI Arabic 0, content 172.
- LESSON (important): never put a hadith string in the map — R-114 asserts no key starts with «صحيح مسلم: «; the existing pattern in i18n-layer already renders "Sahih Muslim: «…»" while keeping the Arabic quote.
- LESSON: i18n-layer's css() uses id 'gh-en-css' and returns early if it exists — a second style function with the same id silently kills the older rules (that's what made the back arrow stay right). Keep one block.
- LESSON: appbar in LTR puts .actions (back) at the right; EN rule `.appbar .actions:has(> button[data-act="back"]:only-child){order:-1}` + svg scaleX(-1) + titles text-align:right gives the approved look.
- Live EN screenshots: /downloads/live-v217-divisions-en.png, live-v217-tadabbur-en.png. AR unchanged verified with ar-divisions.png / ar-tadabbur.png.
- NEXT: R-123 (full hadith/quote under each niyyat item), R-124 (share button on the niyyat card), then hifz tree/calendar/intensive plan, then reels items.

## 29 Dec 23:10 — R-123/R-124 built (local, NOT uploaded; waiting on parent)
- niyyat.html: +11 CSS lines (.cd-q block, .cd-share button, .nq-toast) and one <script src="niyyat-full.js">. Nothing existing changed (diff in /downloads/niyyat-diff.txt, backup /tmp/niyyat.bak.html).
- niyyat-full.js (new, 92 lines): loops ALL 76 .cd cards, adds a share button to each (navigator.share → clipboard fallback + «اتنسخ ✓» toast), and renders a «النص» block from data/niyyat-text.json when an entry exists.
- data/niyyat-text.json ships EMPTY {} — no religious text added by me.
- BLOCKER reported to parent: full texts for 76 items need an approved source; also found a citation conflict — card niyya-02 cites «مسلم ٨٠٤» for the shafa'a hadith, but Muslim 804 in the standard Arabic edition is «لا ينصرف حتى يسمع صوتًا أو يجد ريحًا». Asked: source (sunnah.com?), matn-only vs full isnad, and how to source the 30 al-Tibyan items.
- Preview screenshots (3 sample entries, data restored to {} after): /downloads/niyyat-preview-ar.png, niyyat-preview-en.png, niyyat-shipped-ar.png.
- Do NOT upload until the parent approves.

## 29 Dec 23:11 — R-123 sample 5 items (local, waiting on Anas's review)
- Parent decisions: Muslim 804 citation confirmed correct (sunnah.com/muslim:804a). Label must be English in EN mode. Fill from sunnah.com, matn only (no isnad). al-Tibyan items from the book text; any item without a verified text stays without a block — never fill from my own words. 5 samples first, no upload.
- niyyat-full.js: EN labels via rec.label_en, English toast/aria, share button now appended INSIDE .cd-s (inline icon) so it never covers text and no card padding changes.
- data/niyyat-text.json now holds 5 verified matns (byte-sliced from fawazahmed0 hadith-api Arabic = sunnah.com text, not retyped): niyya-02 (Muslim 804), niyya-03 (Muslim 223), niyya-27 (Muslim 780), niyya-28 (Bukhari 5009), adab-21 (Bukhari 5033).
- Method for the rest: match the card theme to the hadith TEXT (diacritic-insensitive search over ara-bukhari/ara-muslim), never trust the app's number alone — several app numbers do not match the theme (e.g. مسلم ٧٨٠ pointed at a different hadith in the flat numbering, مسلم ٢٢٣ too).
- Artifacts: /downloads/niyyat-5sample-{ar,en}-{top,mid}.png, /downloads/niyyat-5sample-text.txt, diff /downloads/niyyat-diff.txt.
- 71 items remain. No upload until the parent says so.

## 30 Dec 07:00 — sample resent; source policy updated
- Anas approved sources: sunnah.com for numbers/texts + dorar.net (الموسوعة الحديثية) for review/grading of the hadith.
- Parent's /downloads was cleaned; resent the 5-sample bundle (text file + 4 screenshots) on 30 Dec 07:00.
- Still waiting on Anas's verdict on the sample before filling the remaining 71. No upload.

## 30 Dec 07:20 — Anas's 5 edits applied (local, no upload)
- niyya-27 title/body rewritten (Surat al-Baqarah specifically, Shaytan flees), niyya-02 body → intercessor, niyya-28 body → «آيتان تكفيانك في ليلتك», adab-21 title → «تعهّد ما حفظته، فهو أسرع تخلصًا من الإبل في عُقُلها.» (imperative), niyya-03 title → «أنوي أن يكون القرآن حجةً لي لا عليّ.»
- EN mirrors updated in data/niyyat-en.json. Backups: /tmp/niyyat.bak2.html, /tmp/niyyat-en.bak.json.
- Adab tab census (40 cards): 0 «أنوي», 12 imperative, 8 نهي, 17 «يُستحب», 3 «يُكره».
- Screenshots: /downloads/edits-{ar,en}-{top,mid,adab21}.png. Waiting on Anas's verdict before the remaining 71. No upload.

## 30 Dec 07:20 — niyya-03 body corrected
- niyya-03 body: «القرآن شهيد لك أو شهيد عليك» → «القرآن حجة لك أو عليك.» / EN "The Quran is a proof for you or a proof against you." (Anas caught شهادة vs حجة, same class of error as niyya-02 شفاعة).
- Rule reinforced: the body line must use the hadith's own wording, not a synonym.
- Screenshots: /downloads/fix-niyya03-{ar,en}.png. Still no upload; waiting to fill the remaining 71.

## 30 Dec 07:21 — R-123 batch 1 (11/76 filled)
- Filled: niyya-01 (Bukhari 1), niyya-04 (Bukhari 5027), niyya-07 (Muslim 798, dorar hukm صحيح), niyya-09 (Quran 25:30), niyya-13 (35:29-30), niyya-14 (8:2 — ayah text taken from the app's own data/quran/NNN.json, byte-exact).
- WORKING METHOD for the rest: dorar.net search (Arabic matn + «خلاصة حكم المحدث» + «الصفحة أو الرقم» + التخريج) is the review source; sunnah.com confirms numbering; Quran-cited cards take the ayah text from data/quran.
- Flagged to parent (app numbers do not match the sources): niyya-08 cites Bukhari 7375/Muslim 813 but dorar has Bukhari 5023/Muslim 792; niyya-06 (Tirmidhi 2910) has an isnad critique in dorah; niyya-10 (Hakim 2116), niyya-11 (Ahmad 6799), niyya-12 (Ahmad 3712) still unverified.
- Waiting on the parent's call on mismatched numbers before batch 2. No upload.

## 30 Dec 07:22 — niyya-08 fixed with the correct hadith (12/76 filled)
- Parent corrected me: Bukhari 7375 / Muslim 813 IS the 'Aisha hadith about the man who ended his prayer with «قل هو الله أحد» and «أخبروه أن الله يحبه». Filled with that matn, numbers unchanged.
- RULE (from the parent, applies to every remaining item): before calling an app number wrong, open that number on sunnah.com and read its matn. The number is usually right and my assumption was wrong.
- sunnah.com pages DO contain the Arabic hadith text after the English block — extract with: find 'حَدَّثَنَا' in the page text, slice from the matn start phrase, cut at '| Reference'.
- Cross-box note: fetched JSON lands in the tools box /tmp; run the extraction there, write the matn JSON, then `tools workspace put --path` before merging into data/niyyat-text.json.
- 06, 10, 11, 12 stay empty until number+matn are both proven. No upload.

## 30 Dec 07:24 — verification of niyya-06/10/11/12 (no numbers changed)
- niyya-06 Tirmidhi 2910: number+matn correct; sunnah.com grade Hasan (Darussalam), Tirmidhi: حسن صحيح غريب; Bukhari's note on Muhammad b. Ka'b (via dorar).
- niyya-10 Hakim 2116: Mustadrak not on sunnah.com. The «تاجًا» hadith is **ضعيف** (Albani, Da'if Abi Dawud 1453; al-Munawi), takhrij Abu Dawud 1453 + Ahmad 15645 — not Hakim 2116.
- niyya-11 Ahmad 6799: correct («اقرأ وارتق ورتل…»), takhrij Abu Dawud 1464/Tirmidhi 2914/Nasai 8056/Ahmad 6799; hasan sahih (Albani).
- niyya-12 Ahmad 3712: number correct (Ahmad 3712, Ibn Hibban 972, Tabarani 10/210) but «إسناده ضعيف» (Shu'ayb Arna'ut) and al-Mundhiri lists two defects.
- Reported to parent; 10 and 12 wait for Anas's decision (no text block / label the grade / reword the intention). No upload.

## 30 Dec 07:34 — niyya-10/12 published with «ضعيف» label (14/76)
- niyya-10: citation «أبو داود ١٤٥٣، أحمد ١٥٦٤٥ — ضعيف», body «يُروى في فضل من قرأ القرآن وعمل به، وأن برّه يتعدى إلى والديه.», block with grade chip «ضعيف».
- niyya-12: citation «أحمد ٣٧١٢ — ضعيف», body «يُروى دعاءٌ لجعل القرآن ربيع القلب وجلاء الحزن.», grade chip.
- niyyat-full.js now renders an optional grade chip from data (`grade` / `grade_en`); CSS `.cd-q-grade`. Rule from the parent: light weakness → publish with «ضعيف»; very weak/munkar/maudu' → remove the item and list it in «للتشاور».
- Proposed two generalised wordings for niyya-10's intention to the parent (a: «أنوي أن أبرّ والديّ بكتاب الله…», b: «أنوي أن تكون تلاوتي وعملي بالقرآن برًّا لوالديّ…»).
- Backups: /tmp/niyyat.bak3.html, /tmp/niyyat-en.bak2.json. No upload.

## 30 Dec 07:42 — batch 2 done (20/76), niyya-10 wording (a) applied
- niyya-10 title = «أنوي أن أبرّ والديّ بكتاب الله: بتلاوته والعمل به، وأسأل الله أن ينفعهم بما أقرأ.» (crown only in the weak-text block).
- Batch 2 filled: niyya-06 (Tirmidhi 2910, حسن), niyya-11 (Ahmad 6799, حسن صحيح), niyya-19 (Muslim 803, صحيح), niyya-29 (Bukhari 6464 + Muslim 2818, صحيح), niyya-24 (Quran 73:4), niyya-26 (Quran 17:82 — ayah text from data/quran).
- Grade chips render from data (`grade`/`grade_en`): حسن / حسن صحيح / ضعيف.
- Workflow that works: sunnah.com page for the number (English + Arabic in the same page) → dorar.net search by the matn's opening words for «خلاصة حكم المحدث» + التخريج → slice matn, put in data/niyyat-text.json.
- Next: niyya-20 (Tirmidhi 2915, taj al-karama — expect weak), then niyya-15/16/17/18/21/22/23/25/30/31/32/34/35/36, then the al-Tibyan adab items (need the book text — separate sourcing decision).

## 30 Dec 07:42 — niyya-10 final wording + batch plan sent
- niyya-10 title final: «أنوي أن أبرّ والديّ بكتاب الله: بتلاوته والعمل به، وأسأل الله أن ينفعهم به.» (Anas's tweak «به» instead of «بما أقرأ»).
- Sent the parent the remaining-56 plan in 3 batches: b3 = 10 niyya with explicit hadith numbers (20,21,22,23,25,30,31,34,35,36); b4 = 7 (05,15,16,17,18,32,33); b5 = 39 adab (01-20, 22-40).
- Flagged: batch 5 needs a copy of al-Tibyan (shamela/print) for the non-hadith adab items; asked for the parent's call on doing only the hadith-backed adab (14,16,25,26,27) and leaving the rest without a block.

## 30 Dec 07:44 — batch 3 (28/76 filled, 2 held)
- Filled: niyya-21 (Muslim 817, صحيح), niyya-23 (Abu Dawud 5082 + Tirmidhi 3575, صحيح), niyya-25 (Tirmidhi 2917, حسن), niyya-30 (Bukhari 2311), niyya-31 (Abu Dawud 1400, حسن), niyya-34 (Bukhari 3554), niyya-35 (Bukhari 5027), niyya-36 (Bukhari 5013).
- HELD for the parent: niyya-20 (Tirmidhi 2915 = Hasan on sunnah.com, but dorar shows a near-identical wording graded باطل — needs Anas's call); niyya-22 (Ahmad 21578 — dorar's «حبل ممدود» hit is the Thaqalayn hadith, number not confirmed).
- Extraction tip: sunnah.com Arabic needs a diacritic-insensitive search + index mapping to slice the matn; when that fails, dorar's matn is cleaner.
- Next: batch 4 = niyya-05, 15, 16, 17, 18, 32, 33; then the hadith-backed adab items (14, 16, 25, 26, 27) and the final count of adab left without a block.

## 30 Dec 07:45 — matn-only cleanup + batch 4 (31/76)
- Parent rule: the text block must contain the MATN only — no isnad, no muhaddith commentary. Fixed niyya-25 (Tirmidhi's isnad note removed), niyya-29 («وفي رواية…» note removed), niyya-30 (story tail trimmed). All 31 blocks audited; a global trailing-quote/dot cleanup pass applied.
- Batch 4 filled: niyya-17 (Ibn Majah 215, صحيح — Albani, Sahih al-Jami' 2165), niyya-18 (Tirmidhi 2913, ضعيف — Albani Da'if al-Targhib 871, Darussalam Da'if; published with the «ضعيف» chip), niyya-32 (Bukhari 5736 + Muslim 2201, صحيح).
- Held: niyya-16 (Hakim 2067 vs dorar's Hakim 2041 — number conflict), niyya-15 (no matching wording found), niyya-05 and niyya-33 (al-Tibyan / athar — no numbered hadith).
- Counts: 31 of 76 have a text block; 45 left (mostly the 39 adab items, of which only ~5 have an explicit hadith number).

## 30 Dec 07:51 — niyya-20 filled (32/76); niyya-22 held with evidence
- niyya-20: Tirmidhi 2915 matn from the sunnah.com page (Arabic is on the page but my «حَدَّثَنَا» anchor failed — use a regex for the longest Arabic block instead), chip «حسن» (Darussalam Hasan; Tirmidhi: حسن صحيح). No user-facing note about the رفع/وقف difference.
- niyya-22: sunnah.com/muslim:2408 = the Thaqalayn narration, and it does NOT contain «حبل الله الممدود» (zero «حبل» on the page). Reported back instead of filling, with three options for the parent.
- Sent the verbatim niyya-15 / niyya-16 texts (intention + body + citation) as asked.
- Extraction lesson: sunnah.com Arabic blocks are found by regex for the longest Arabic run, not by a fixed «حَدَّثَنَا» anchor (diacritic forms vary between pages).

## 30 Dec 07:52 — niyya-16 recitation + adab batch (36/76)
- niyya-16: citation changed to «الحاكم ٢٠٤١» (parent's correction; the matn «من قرأ عشر آيات في ليلة لم يُكتب من الغافلين», صحيح لغيره — Albani, Sahih al-Targhib 1587), EN citation "Hakim 2041".
- adab-14 (Muslim 2699), adab-16 (Abu Dawud 1468), adab-27 (Abu Dawud 1394) filled — all Sahih per Albani where graded.
- Held: adab-25 (Bukhari 5060's matn is «اقرءوا القرآن ما ائتلفت قلوبكم…», not «لا تجادل…»), adab-26 (no number in the card).
- Adab tab final shape: 4 confirmed blocks (14,16,21,27) + 2 possible (25,26) = at most 6 of 40; the other 34 stay without a block (al-Tibyan, no numbered hadith).
- niyya-22 and niyya-15 remain held per the parent.

## 30 Dec 07:53 — final adab counts (37/76)
- adab-26 filled: Muslim 479 (verified on sunnah.com), matn from «كشف رسول الله ﷺ الستارة…» to «…فقمين أن يُستجاب لكم». AR+EN screenshots b7-a26-{ar,en}.png.
- adab-25 untouched per parent (source line still names Bukhari 5060; the card's matn is not 5060's). Awaiting Anas's decision.
- Final: 76 cards = 36 niyya + 40 adab. Blocks: 37 (32 niyya + adab 14,16,21,26,27). No block: 39 → 3 held (niyya-15, niyya-22, adab-25) + 36 by rule (34 adab from al-Tibyan, niyya-05, niyya-33).
- adab-10 candidate: source says «ومسلم» with no number; Muslim 772 wording differs from the card («تسبيح/سؤال/تعوّذ» vs «رحمة/عذاب»). Reported, not filled.

## 30 Dec 07:58 — final decisions applied (38/76, zero held)
- niyya-22: block on Ahmad 21578 (Zayd ibn Thabit), matn cut at «كتاب الله حبل ممدود ما بين السماء والأرض», no «وعترتي», no Muslim 2408, chip «صحيح بشواهده» (Shu'ayb's ruling). Parent can drop the chip on request.
- niyya-15: left exactly as is — no block, no grade (Ibn Hibban 361 dropped per Anas: Ibrahim b. Hisham al-Ghassani is a kadhdhab per Abu Hatim/Abu Zur'a; Albani's li-ghayrih comes from the sum of chains; his wording is «ذكر لك في السماء ونور لك في الأرض», not «ذخر»).
- adab-25: source line now «التبيان للنووي، باب آداب الناس كلهم مع القرآن» (AR+EN), no block.
- Final counts: 76 cards, 38 with a text block (33/36 niyya, 5/40 adab), 38 without, 0 held. 10 grade chips.
- Open (optional, not held): adab-10 — source says «ومسلم» with no number; Muslim 772 wording differs from the card.
- Backups: /tmp/niyyat.bak4.html, /tmp/nt.bak5.json, /tmp/ne.bak3.json. Screenshots b8-*.

## 30 Dec 07:58 — review file delivered
- /downloads/niyyat-review.pdf (56 pages, 76 cards in order niyya-01..36 then adab-01..40; per card: id+category+badge, AR title/body/source, grade, full block or «بدون بلوك نص», then EN mirror). Generated from niyyat.html + data/niyyat-text.json + data/niyyat-en.json by /tmp/rev/gen.py; HTML source /downloads/niyyat-review.html; txt twin /downloads/niyyat-review.txt.
- Summary page: 38 blocks (33/36 niyya, 5/40 adab), 38 without, 10 grade chips, 0 pending; adab-10 noted as the only optional open item.
- Rendered and visually checked pages 1, 6, 18, 47, 56.

## 30 Dec 08:08 — Anas's 11 fixes applied (39/76 blocks)
- niyya-15: source line deleted entirely (AR+EN); card = title+body+share only.
- niyya-22: chip «صحيح بشواهده» → «حسن».
- niyya-11: source + block label → «أحمد ٦٧٩٩، الترمذي ٢٩١٤»; chip kept «حسن صحيح» (Tirmidhi 2914's ruling).
- niyya-17: body fixed → «إن لله أهلًا من الناس، وهم أهل القرآن.» («أهلين» was wrong).
- niyya-33: reworded as an intention («أنوي أن أقرأ سورة الكهف يوم الجمعة»); block verified & added: «من قرأ سورة الكهف في يوم الجمعة أضاء له من النور ما بين الجمعتين» — Siyuti, al-Jami' al-Saghir 8910 (صحيح), takhrij Bayhaqi 6209 (his wording) + Hakim 3392; Albani صحيح, Irwa' al-Ghalil 626. Chip «صحيح»; source line now carries both numbers.
- niyya-23: source → «أبو داود ٥٠٨٢، الترمذي ٣٥٧٥»; title now names «قل هو الله أحد» + المعوذتين.
- niyya-29: source → «البخاري ٦٤٦٤، مسلم ٢٨١٨». niyya-32: source → «البخاري ٥٧٣٦، مسلم ٢٢٠١».
- adab-26: source → «مسلم ٤٧٩». adab-27: Ibn Hibban removed from source; title → «…في أقل من ثلاث ليالٍ».
- niyya-31: chip → «حسن لغيره» (Shu'ayb, Takhrij Sunan Abi Dawud 1400; Albani says حسن).
- adab-08 left untouched per parent.
- Counts now: 39 with block (34/36 niyya, 5/40 adab), 37 without, 11 grade chips, 0 pending.
- Review PDF/txt regenerated (56 pages) and sent with screenshots b9-*. Backups: /tmp/niyyat.bak5.html, /tmp/nt.bak6.json, /tmp/ne.bak4.json.

## 30 Dec 13:18 — قسم «أسماء الله الحسنى» مبني محليًا (مش مرفوع)
- ملفات جديدة: `asma-layer.js` (١٣.٨KB)، `asma.css`، `data/asma.json` (نفس ملف أنس بالبايت، MD5 a58cb1dcaeeb408305d9554267bbc2b0)، `books/asma-allah.pdf` (٦٩٣ ص · ٤٬٣٦٤٬٠٨٣ بايت · MD5 3db5c73e5c18189ab5bd7b41c4ad8935). `index.html` +٢ سطر بس في الآخر (backup /tmp/index.bak-asma.html).
- المداخل: شريحة «أسماء الله الحسنى» أول شرائح `.tr-bar .tr-chips` (insertBefore) + «۞ علاقة الآية» أول `.sheet .chips` (بتظهر بس لو الآية ليها مدخلات) + عنصر جاهز في `.amenu-list`.
- البيانات: ٢٦٠٢ مدخل · ٦٧ اسم · ١٠٤ سورة · ٢٥٩٧ آية. اللي عندهم مصدر مسمّى ١٣٥ (السعدي ١٢٦، ابن كثير ١٦، البغوي ٥) و٢٤٦٧ بلا مصدر → بيتكتب تحتهم «اجتهادي (بلا مصدر مسمّى)» حسب R-203 (مستني قرار أنس على الصيغة).
- ٥٩:٢٣ عندها ٤ مداخل (مش ٢) — ١:١ عندها ٢، ٥٩:٢٤ عندها ٢ = فرق ٥.
- **دروس**: (١) الهاش في #/read بيفضل على أول آية في الصفحة، فالآية الصح تتقرا من `.sheet .ref` مش من الهاش. (٢) التطبيق بيبلع الـclick اللي بعد الضغطة المطولة (reader-fixes capture) → أي زرار جديد يتربط على `pointerdown` كمان. (٣) أرقام هندية ٥/٥٠ بتتقري ٠/٠٠ في الحجم الصغير — أنس شافها غلط؛ الرقم صح والدليل فريمات ٣× (`proof-card-ref.png`, `proof-ref.png`)؛ مستني قراره: هندي زي التطبيق ولا لاتيني في القسم.
- REQUESTS.md: ٧٠ بند (منفّذ ٣٢ · محليًا/مش مرفوع ١٨ · مش منفّذ ٥ · قيد التنفيذ ٤ · خارج ٤ · مؤجل ٣ · يحتاج فحص ٣ · قرار ١). R-305/R-501/R-502 بقوا «مش منفّذ» بقرار أنس، وبند جديد R-137 (السكرولر).
- **الجاي**: R-137 (سكرولر أكبر وأنعم + تقليب المصحف كله بلمسة) → R-305 (حركة التقليب) → R-502 (تضليم الفوائد) → R-501 (سطر مصدر صغير) → دفعة المراجعة والحفظ الستة. مفيش رفع.

## 30 Dec 13:22 — R-137 (سكرولر) + R-305 (حركة التقليب) خلصوا محليًا
- **R-137**: `reader-fixes.js` — استبدال معالجات السكرولر بمنطق مطلق: السكة = المصحف كله (١..٦٠٤، يمين = ١)، والمقبض = ضبط ناعم ٠٫٢٥ صفحة/بكسل؛ `pageFromX()` + مودين fine/absolute؛ `<b class="sc-thumb">` في الـinnerHTML وبيتحدث في `paintNow()`. `reader-fixes.css`: بلوك في الأول (46px ارتفاع، سكة 10px، مقبض 22px). المقاسات: 206×28 → 379×46، سكة 86×4 → 249×10. قياس: سحب واحد ٢ → ٥٩٤ وقلب على `#/read/89/23`. فريمات scrub-before/after/drag/end.png.
- **R-305**: البوابة كانت مستنية `.mpage.glyph` (مش موجود في المصحف العادي) → الصفحة تفضل مخفية ٦٠٥ms بعد كل تقليب. بقت تستنى المحتوى (`.mw` > ٢٠ أو نص > ٢٠٠ حرف)، استقرار ٢ فريم، أقل مدة ٦٠ms، سقف ٢٦٠ms + CSS `transform/animation/transition:none` على `.mpage`/`.page-pane`/`#view` وقت البوابة. قياس بعد: الصفحة بتظهر في نفس إطار التركيب (٢٣٧/٣٤٦ms)، top ثابت ٢٢px.
- **ملاحظات للرد**: فقاعة `.tip` (tips-once.js, HIDE_MS=5000) بتختفي بعد ٥ث وتتسجل في `gh.tips.seen`. صفحة ٣ بتبدأ من نص ٢:١٧ (طبيعي)، أول كلمة top=26 جوّه الصفحة، scrollHeight=clientHeight → مفيش قص؛ بس السطر ملزوق ٤px من الحد العلوي (اقتراح: padding-top ٨–١٠px، مستني موافقة).
- نسخ: `/tmp/rf.bak1.js`, `/tmp/rfc.bak1.css`. الجاي: R-502 ثم R-501. مفيش رفع.

## 30 Dec 13:26 — إصلاحات القارئ (محلي، مش مرفوع)
- **رقم صفحة السكرولر**: `pageOf()` كان بيقرا «صفحة N» من نص الشريط/الشاشة (بيغلط لما البارات مخفية). بقى يحسب من الآية في المسار على `data/pagemap.json` (خريطة معكوسة `pageByAyah` + fallback أول كلمة `.mw`). اتأكد: 2:1→٢، 2:17→٤، 35:45→٤٤٠، 1:1→١، و«التالي» 1:1→2:1، وكلها مطابقة لشريط التطبيق ولـpagemap.
- **مسافة علوية**: `body.mushaf-mode .mpage{padding-top:10px}` — الصفحة بتطول ٦px، آخر سطر بيفضل ٤px فوق الحد، الخط ٢٤.٠٩px ما اتغيّرش، scrollH=clientH في صفحات ٣/١٠٠/٦٠٤. أنس وافق.
- **غطاء الشريط لآخر سطر**: حجز مسافة تحت (`#view{padding-bottom}`) مالوش تأثير (التطبيق مش بيعيد الـfit)، و`max-height` بيكسر الصفحة. الحل المتّبع: `body.bars-hidden .scrub{transform:translateX(-50%) translateY(150%);opacity:0}` — الشريط ينزل مع البارات. قياس: صفحة ٣ و١٠٠ آخر سطر ٨٩٣ والشريط ٩٣٠ وقت القراءة → مش مغطّى.
- **مشكلة منفصلة مفتوحة**: صفحة ٦٠٤ الصندوق ٢٢..٩٤٢ والشاشة ٩١٥ → آخر سطر (٩٣٨) بره الشاشة حتى بدون الشريط (عيب fit أصلي في آخر صفحة). مستني قرار أنس.
- **R-502 (تشخيص مبدئي)**: `.faw-panel` خلفيته `rgb(255,255,255)` معتمة، z-index ٦١، مفيش backdrop-filter؛ اللي بيبان تحته طبقة `.sheet-overlay`. محتاج فريم + قياس قبل أي تعديل.
- الجاي: R-502 ثم R-501. مفيش رفع.

## 30 Dec 13:38 — R-502 + R-501 خلصوا (محلي، مش مرفوع)
- **R-502**: `.sheet-overlay.open` كان `rgba(0,0,0,.55)` فوق المصحف عند فتح لوحة فوائد الآيات (اللوحة نفسها كانت سليمة: أبيض معتم، z 61). الحل: IIFE في reader-fixes.js بيراقب `.faw-panel.open` ويحط `body.gh-faw-open`، + CSS `body.gh-faw-open .sheet-overlay.open{background:rgba(0,0,0,.10)}`. القياس: 0.55 → 0.1، والكلاس بيتشال عند القفل.
- **R-501**: ملف جديد `src-min.js` (+سطر في index.html + 3 سطور CSS): سطر «المصدر: بيانات المتشابهات المفتوحة (CC0)» بخط ٨.٥px شفافية ٧٥٪ تحت كل بند في `#/mutashabihat`. اتأكد ٤/٤ كروت في 2:3.
- **حارس الملء (صفحة ٦٠٤)**: التطبيق بيكبّر خط الصفحات القصيرة (٦٠١–٦٠٤) فتخرج عن الشاشة عند الدخول المباشر. حارس في reader-fixes.js: بيقيس بعد استقرار الصفحة (٩٠٠/١٦٠٠ms بعد تبدّل عقدة `.mpage`) ولو آخر سطر عدّى الحد بيصغّر بـ`transform: scale` بالنسبة المطلوبة. نتيجة: ٦٠١–٦٠٤ آخر سطر ٩٠٩ ≤ ٩١٥ بمقياس ٠٫٩٦٦–٠٫٩٧٠، والصفحات السليمة `scale:none`. مسح كامل ٦٠٤ صفحة بالتقليب: صفر تجاوز (أقصى ٨٩٨/٩١٥).
- الشريط العائم: بينزل مع البارات (`body.bars-hidden .scrub{translateY(150%);opacity:0}`) — أنس أكّد ده بنفسه.
- نسخ: /tmp/rf.bak1.js, /tmp/rfc.bak1.css, /tmp/index.bak-asma.html.
- **الجاي**: دفعة المراجعة والحفظ الستة (مستني إشارة أو أبدأ). مفيش رفع.

## 30 Dec 13:42 — دفعة المراجعة والحفظ: جرد + بداية سجل الأخطاء
- **موجود ومتأكد بجولة فعلية**: (١) المحفوظ القديم في `hifz-setup.js` — ضفت نطاقين (الفاتحة، الفاتحة—البقرة) وحوّلتهم: `gh.hifz.mem.pages=49` + `rafiq.reviewPlan{days:4}`، والشجرة بقت «٤٩ صفحة من ٦٠٤ (٨٪)». (٢) خطة المراجعة ٤–١٤ يوم موجودة في نفس الكارت. (٣) الشجرة + التقويم + هدف الحفظ (مدة/مكثفة) + خطة المراجعة المكثفة ظاهرين.
- **ناقص**: (٤) سجل الأخطاء — بدأت `mistakes-log.js` (كارت في `#/review` + شاشة كاملة: KPIs + توزيع الأنواع + قايمة لكل سورة/آية + دوسة تفتح الآية). اتأكد على بيانات تجريبية: ٨ كلمات/٤ آيات/سورتين. **ناقص فيه: «آخر مرة» (البيانات مفيهاش تواريخ) + تصدير.** اتصلح عرض أسماء الأنواع (كانت بتطلع مفاتيح إنجليزي).
- **ناقص تمامًا**: (٥) ربط الآيات للحفظ، (٦) خطة المرحلة الأولى.
- الجاي: إكمال ٤ (تواريخ عبر اعتراض كتابة `rafiq.tasmeeMistakes` + تصدير txt) ثم ٥ ثم ٦. مفيش رفع.

## 30 Dec 14:04 — الرفع: عقبة التوكن + بداية الفحص
- **قرار أنس بالرفع وصل من الـmain** (رسالة 310449073، ٣٠ ديسمبر ١:٥٦م) — «ارفع الدفعة كلها نسخة واحدة».
- **مفيش توكن GitHub في البيئة**: لا متغير بيئة، لا ملف، لا `.git` في `/tmp/base200`. تكامل github في الأدوات `unavailable` (ومافيهوش رفع ملفات أصلًا). التوكنات في الـVault («GitHub quran-app push token (Anasryan)» و«GitHub token — quran-app preview push (7 days, Contents RW)») والـVault مش بيعرض القيم.
- **مسار الرفع = المتصفح**: github.com بحساب أنس + فلّ التوكن من الـVault، ورفع **ملف واحد** (الزيب `NN-quran-app-pages.zip`) لأن الـworkflow بينشر أحدث زيب.
- **`scripts/check-all.js` علّق** محليًا (٤ دقايق، صفر مخرجات) → قُتل. بديل: فحص مستهدف ٩ شاشات (smoke): ٧ سليمة صفر أخطاء، المصحف فيه 404 معروف (`data/personal/tadabbur`)، البحث ١٠٩ = baseline. الميزات الجديدة موجودة: asma chip ✓ · scrub ✓ · src-min ٤ ✓.
- **لسه مطلوب قبل الرفع**: `scripts/en-audit.js` (صفر عربي في الواجهة + صفر أرقام هندية) → بعدها version.json/sw.js إلى ٢١٨ → zip → رفع بالمتصفح → متابعة الـworkflow → سكرين من الحي.
- مفيش رفع حصل. الريبو ما اتلمسش.

## 30 Dec 14:20 — الفحص عدّى + الزيب 75 جاهز + lease جاهز (لسه مفيش رفع)
- **check-all محلي: صفر واقع** — «كله شغال · شغال ٢٣ · مش قابل للفحص ١١ · خارج التطبيق ٤»، محتوى مسموح ١٧٢. (docs/REPORT-local.md، ٣٦٢s)
- الجولة الأولى كان فيها ١٠ واقع: ٥ منهم كودي (كارت «سجل الأخطاء» عربي في EN) → اتحل بـL() ثنائي اللغة في mistakes-log.js + src-min.js، و٥ أعطال فاحص (Protocol error) عدّت في الجولة التانية.
- **version.json = 218 · sw.js = v218**. الزيب: `/downloads/75-quran-app-pages.zip` = ٢٥٬٧٣١٬٢٧٧ بايت (حد أداة الرفع ٢٦٬٢١٤٬٤٠٠ — فاضل ٤٨٣KB بس، أي إضافة كبيرة تحتاج تقسيم).
- **lease**: `L-acacecqvd3acfdqu5gi7puec46fro3kp` على config-h (مسجّل github، rarely blocked، ٣ رفعات ناجحة آخر ٢٤س)، منتهي ١٦:٢٠، idle release ٣٠ دقيقة. الصفحة المفتوحة: `/upload/main` (input ملفات + Commit changes).
- **الجاي فورًا**: cloud_browser upload-file للزيب → Commit على main → متابعة workflow → فتح الحي وتصوير قسم الأسماء. ثم REQUESTS.md إلى «منفّذ».

## 30 Dec 14:25 — v218 مرفوعة على الحي ✅
- **كوميت** `e3717783976a94519c39f5669e0f681aae623fbc` · **Run 132** من Deploy Pages = completed successfully · `version.json` على الحي = **218** · PDF على الحي 200 و4,364,083 بايت.
- الرفع اتعمل من المتصفح السحابي (config-h مسجّل دخول): `upload-file` على ref زر «Choose your files» → ٢٥٬٧٣١٬٢٧٧ بايت اتسلّمت للصفحة → رسالة كوميت → Commit. الجلسة قطعت بعد الكوميت فاتحقق من الحي بجلسة نظيفة (الموقع عام).
- **درس**: أداة الرفع حدها ٢٥MiB (26,214,400) — الزيب بقى ٢٥٬٧٣١٬٢٧٧ (فاضل ٤٨٣KB). الرفعة الجاية محتاجة ضغط أو استبعاد ملفات.
- **درس**: `.click()` من JS على زرار بيتغطى بـcapture handler (التطبيق) — لازم دوسة ماوس حقيقية (pointerdown).
- **باگ اتصلح محليًا (مش على الحي)**: `.gh-asm-lock` كان بيظهر بار فاضي لأن `display:flex` بتتغلّب على `[hidden]` → اتضاف `.gh-asm-lock[hidden]{display:none}`.
- **سجل الأخطاء**: شاشة + ملخص + قايمة + شيت حل لكل نوع (تشكيل→إعراب+تفسير · متشابهة→تفسير+متشابهات · كلمة/حفظ→تسميع+تفسير · +أسماء الله للآية). **الناقص**: شريط اختيار النوع في شاشة التسميع.
- REQUESTS.md: ٧٠ بند (منفّذ ٥٨ · يحتاج فحص ٣ · مؤجل ٣ · مش منفّذ ١ · خارج ٤ · قرار ١)، والهيدر v218.

## 30 Dec 14:27 — بند ٤ (سجل الأخطاء) خلص محليًا
- `tasmee-types.js`: الأنواع بقت الأربعة بتاعة أنس (hifz/word/similar/tashkeel) — القديمة (pron/tajweed/forgot) لسه بتتقري.
- `mistakes-log.js`: شاشة سجل + ملخص (كلمات/آيات/سور + توزيع الأنواع) + قايمة لكل سورة/آية + **«آخر مرة»** (من `mist.updated`) + **تصدير txt** + **شيت حل لكل نوع**: تشكيل→إعراب+تفسير · متشابهة→تفسير+متشابهات · كلمة/حفظ→تسميع+تفسير · +«أسماء الله في الآية» + «افتح الآية». كله ثنائي اللغة.
- تحقق كامل: كلمة→شريط الأنواع→«تشكيل غلط»→`gh.tasmee.types={"2:1:0":"tashkeel"}`→السجل «آية ١ · تشكيل غلط · آخر مرة النهارده»→شيت الحل→تصدير نزّل `mistakes-log-2026-12-30.txt` بالمحتوى الصحيح.
- **الجاي**: بند ٥ (ربط الآيات للحفظ) ثم ٦ (خطة المرحلة الأولى)، وبعدهم رفعة فيها: إصلاح البار الفاضي + سجل الأخطاء.

## 30 Dec 14:29 — تصحيح: شيت الأخطاء كان بيفضل مفتوح + إجابة عن «الصفحة الفاضية»
- **عيب حقيقي اتصلح**: `mistakes-review.js` كان بيسيب شيت «أخطاء سورة X» مفتوح بعد الخروج من `#/tasmee` فيغطي شاشات تانية (بان في فريمات سجل الأخطاء). اتضاف `closeIfLeaving()` على hashchange — بيتأكد: بعد `#/review` العنصر مش موجود.
- **مش عيب**: شاشة التسميع بتخفي الكلمات بـ`visibility:hidden` (٣٥ من ٣٦ في 2:5) — وضع التسميع بالتصميم. الخط `qcfp2` متحمّل (`document.fonts.check` = true) فمش سبب.
- الفريمات النضيفة: `ml-remedy3.png` (شيت الحل كامل) · `tasmee-types2.png` (الأنواع الأربعة).
- **الجاي**: بند ٥ (ربط الآيات للحفظ) ثم ٦ (خطة المرحلة الأولى)، وبعدهم رفعة: إصلاح البار الفاضي + سجل الأخطاء + إغلاق شيت الأخطاء.

## 30 Dec 14:35 — بند ٥ + بند ٦ خلصوا محليًا + زيب v219 جاهز (مفيش رفع)
- **بند ٥ ربط الآيات**: `mistakes-log.js` — بلوك «ربط الحفظ» (معلّم «اجتهادي») في شيت الحل: آخر كلمة في الآية + أول كلمة اللي بعدها من `data/quran/NNN.json`، وربط المستخدم في `gh.hifz.links`، وبيبان «ربط: …» في صف الغلطة. مقاس على 2:5: «ٱلمفلحون» + «إن» — آخر حرف واحد.
- **بند ٦ خطة المرحلة الأولى**: ملف جديد `stage1-plan.js` + CSS + سطر في `index.html`. كارت فوق `#/review/hifz` + شاشة `#/review/plan1`. افتراضي (جزء ٣٠ · ٥ آيات · ٦ أيام · ٤ أسابيع) = ٢٤ يوم حفظ + ٤ راحة، المرحلة النبإ ١ ← عبس ٣٤، مراجعة اليوم اللي قبله بـ٤ أيام (بتقرا `rafiq.reviewPlan`). التقدم في `gh.hifz.stage1` لوحده.
- **إثبات التعارض الوهمي**: نفس المفتاح، قبل التعليم ٠/٢٤ ٠٪ → بعد التعليم ١/٢٤ ٤٪ (شاشة + كارت + بعد reload).
- **زيب ٧٦**: `/downloads/76-quran-app-pages.zip` = ٢٥٬٢٣٨٬٤١٠ بايت (فاضل ٩٧٥٬٩٩٠) — ١٣٦٩ مدخل، `version.json`=219، `sw.js`=v219، `stage1-plan.js` جواه. مبني من نفس قائمة زيب ٧٥ + الملف الجديد، بـ`zip -9`. مفيش محتوى اتشال.
- **مستني**: إشارة الرفع من الأب + رد أنس عن معنى «المرحلة الأولى».

## 30 Dec 15:04 — جولة EN الكاملة + إصلاحات الاتجاه (محلي، مفيش رفع)
- **جذر المشكلة**: الترجمة كانت بتشتغل قبل وصول `data/i18n-en.json` (أسماء السور)، وقاعدة «التفسير الميسر • سورة X» كانت بترجّع نص نص-نص وتعلّمه كـ«خلص» → يفضل عربي للأبد. دلوقتي: القاعدة مابتطبّقش لو اسم السورة مش موجود، وأول ما القاموس يوصل بنعيد `walk(true)` بـWeakMaps جديدة.
- **قاموس `data/i18n-en.json`**: +34 مدخل (أذكار، تسميع، إعراب، تحميل، تجويد، إعدادات) + patterns جديدة في `i18n-layer.js` (شريط الصلاة، «N موضع»، «الآية الحالية»، عدّاد التقييم، «N ذكر»، «كلمة x:y»، «الشاهد:»).
- **الأذكار**: `data/adhkar.json` + `title_en` (١١ قسم) و`label_en` (٧٣ عنوان وصفي)؛ `adhkar-layer.js` بقى L() لكل نصوص الواجهة + عدّادات لاتينية في EN + CSS اتجاه (النص العربي rtl جوه الواجهة الإنجليزية). النتيجة: «Remembrances / 31 remembrances / Copy / Hadith / Reset / Source: / Grade:» والنص عربي.
- **السكرولر LTR**: الرِيل اتجاهه LTR دايمًا، المقبض بـ`left%` + `translateX(-50%)` في LTR، والرقم عرضه ٨٤px بخط ١١.٥px. القياس: EN rail 249×10 · thumb 22 · bar 379×46 · num 84 — **مطابق للعربي بالحرف**.
- **ظهور السكرولر**: شال الـtransition (كان ٢٢٠ms) + أي تغيير صفحة بيشيل `bars-hidden` في نفس الفريم.
- **الهيدر**: ellipsis للعنوان في EN (`reader-fixes.css`).
- **الفحص**: ١٦ راوت × EN → باقي نص عربي واجهة واحد (اقتباس حديث في شاشة الأسماء = محتوى). ٠ أخطاء كونسول.
- **لسه**: لوحة «قواعد الكلمة» في التجويد (الترجمات اتضافت، الفحص الآلي محتاج دوسة حقيقية على كلمة — مش اتأكد) · الحركة الرأسية للصفحة وقت التقليب (القياس محلي: top ثابت ٢٢ في العربي والإنجليزي — مسار السحب لسه) · زيب v219 محتاج إعادة بناء بعد التغييرات دي.
- **فريمات**: `en-home4.png` · `en-adhkar.png` · `scrub2-en.png`/`scrub2-ar.png` · `scrub-en.png` (ده كان مغطى ببوب أب الجولة).

## 30 Dec 15:10 — اتجاه + تجويد + حدود الجولة
- **السكرولر LTR**: اتأكد بالعين (`bar-en.png` / `bar-ar.png` مقصوصين على الشريط). المقاسات متطابقة ٣٧٩×٤٦ / ٢٤٩×١٠ / ٢٢.
- **قواعد الكلمة (التجويد)**: ترجمات في القاموس (Word rules، From the mushaf page، Open the ayah on its own، Ayah menu…، Reference: Al-Jazariyyah…، Word 40:4) — **لسه مش متأكد منها بالعين**: `GHTajweed.open()` بيفتح شاشة تانية (دليل الألوان)، واللوحة بتفتح بدوسة على كلمة في وضع التجويد.
- **دليل الألوان**: اتضاف «نص ملوّن بقواعد التجويد» و«دليل الألوان في الآية دي»؛ أسماء القواعد نفسها سايبها عربي بقرار أنس.
- **(٧) الصفحة من تحت**: مش قادر أعيد إنتاجها محليًا (١٤ لقطة على ٤٦٥ms: top ثابت ٢٢، مفيش transform/animation، مفيش keyframes بtranslateY على الصفحة). طلبت من الأب يحدد المسار (سحب بإصبع ولا دوسة حافة) — مستني.
- الـlease بتاع المتصفح اتقفل واتسجل (anasryan.github.io · success/found).

## 30 Dec 15:26 — بند ١٠ (وقت/تاريخ) + بند ٧ (خط الصفحة) + High contrast
- **بند ١٠**: `i18n-layer.js` — خريطة `DAY` جديدة + قواعد: «الأربع ٣٠ ديسمبر» ← «Wed, Dec 30» · «المغرب ٥:٠٤ م» ← «Maghrib 5:04 AM/PM» (كان في `clock` أصلًا) · «باقي ١٠ دقايق» ← «10 min left». و`stage1-plan.js` + `mistakes-log.js` بقوا يطلعوا أرقام لاتينية وتواريخ إنجليزية في وضع EN (`num()` بدل `ar()`).
- **فحص**: ٧ شاشات EN — ٠ رقم هندي في الواجهة، ٠ اسم يوم/شهر عربي، ٠ وقت بـ«ص/م». (الوحيد اللي فيه أرقام هندية هو اقتباس السيوطي في فوائد المصحف = محتوى.)
- **بند ٧**: `reader-fixes.js` — preload لخطوط `qcfp<N±1>` و`N+2` بعد كل صفحة، وحجز ارتفاع الصفحة (`minHeight`) قبل التقليب، والبوابة بتستنى خط الصفحة الهدف (سقف ٧٠٠ms) والسقف العام ٤٢٠ms. القياس: `document.fonts.check` لـqcfp330/328/329 = true بعد زيارة صفحة ٣٢٩. **محتاج تأكيد على جهاز حقيقي** (مسار السحب مش بيتقاس محليًا).
- **High contrast**: **مش موجود في البناء الحالي** — مفيش أي توكن `contrast`/`hc` في أي ملف، ولا مفتاح في localStorage، وصف الإعدادات فيه «الوضع الليلي» بس. لازم يتبني.

## 30 Dec 15:31 — High contrast اتبنى + قايمة نهائية اتبعتت
- ملف جديد `contrast-layer.js` (مربوط في index.html): صف إعدادات Auto/On/Off محفوظ في `gh.contrast`، بيتبع prefers-contrast في الوضع التلقائي، بيدرك الوضع الليلي من خلفية body، بيغيّر توكنز النص/الحدود بس (الورق زي ما هو).
- **القياس**: نص ثانوي 3.41 → 8.67 نهارًا؛ 10.69 (ثانوي) و17.14 (أساسي) ليلًا؛ عناصر الشاشة 206 → 206 (مفيش اختفاء). الهايلايت بقى شريط متدرّج مش بوكس.
- **مشكلة فريم**: بوب أب الجولة «1 من 3» بيرجع في كل لقطة وبيرمي طبقة غامقة على الشاشة؛ مش لاقي مفتاح إخفاء. الأرقام من الـDOM.
- **قايمة الرفعة (v219) اتبعتت للأب**: EN نصوص/أذكار/اتجاه/وقت-تاريخ + التقليب (preload خطوط) + التباين العالي + بنود الأخطاء/الربط/الخطة/البار.
- **لسه محتاج تأكيد على جهاز**: (أ) السحب والتقليب (الصفحة من تحت) (ب) لوحة قواعد الكلمة.
- **زيب 76**: لازم يتعاد بعد التغييرات دي (قاموس + أذكار + contrast-layer + stage1 + mistakes-log + reader-fixes + CSS).

## 30 Dec 15:34 — فريمات التباين + زيب ٧٦ جاهز (مفيش رفع)
- **سبب تغطية الفريمات**: الطبقة اللي بتغطي الشاشة هي `.in > .gs-card` (دليل/سبوت‌لايت) مش `.tour-ov`. الحل: `display:none!important` على `.in,.gs-card,.gs-acts,.tour-*` بـMutationObserver.
- **فريمات**: `hc1-ar-on.png` (رئيسية عربي HC مشغّل) · `hc2-ar-off.png` (نفسها مقفول) · `hc3-en-on.png` (تفسير إنجليزي HC). عدد العناصر ١٠٢/١٠٢ (مفيش اختفاء).
- **إصلاح إضافي**: نص الشريط الأخضر (الصلاة الجاية/الإقامة/فاضل) بقى أبيض واضح في HC.
- **زيب ٧٦**: `/downloads/76-quran-app-pages.zip` = ٢٥٬٢٤٥٬٠٧٦ بايت · ١٣٧٠ ملف · version 219 · sw v219 · فيه stage1-plan.js وcontrast-layer.js. فاضل ٩٦٩٬٣٢٤ بايت عن الحد.
- **مستني**: كلمة الرفع من الأب.

## 30 Dec 15:42 — اسم الأسماء بالإنجليزي + زيب ٧٦ معاد
- `asma-layer.js`: «The Most Beautiful Names» ← **Asma' Allah al-Husna** في ٣ مواضع (chip · h2 · aria-label). متأكد في المتصفح (CHIP/TITLE/ARIA كلهم الاسم الجديد، ٠ خطأ).
- **زيب ٧٦ النهائي**: `/downloads/76-quran-app-pages.zip` = ٢٥٬٢٤٥٬٠٧٤ بايت · ١٣٧٠ ملف · فاضل ٩٦٩٬٣٢٦ · version 219 · sw v219.
- جاهز للرفع فور إشارة الأب (المسار: متصفح github.com + توكن من الـVault + رفع زيب واحد لأن الـworkflow بينشر أحدث زيب).

## 30 Dec 15:56 — أسماء الله EN + زر ليلي (بنيان جديد) + تفسير إنجليزي
- `asma-layer.js`: سطر المرجع بقى «Surah Al-Fatihah • ayah 1» من خريطة `surah` في `data/i18n-en.json`؛ placeholder البحث «Search name or word» (١٤٥px جوه ١٤٥px — مش مقصوص).
- **التفسير الإنجليزي مش ضايع**: `data/tafsir/95/` = ١١٤ ملف · ٦٢٣٦ آية (نسخة تانية: `data/tafsir/mukhtasar_en/`) · مسجّل في `ot` كـ`{id:95, name:"المختصر (إنجليزي)"}` · اتأكد في المتصفح: `#/tafsirread/95/1/1` بيفتح إنجليزي. ملاحظة STATE القديمة (سطر ١٢٨) كانت غلط في فهم الراوت: أول جزء = id المصدر مش ترتيبه.
- `tafsir-en.js` (جديد): EN → المصدر ٩٥ افتراضي + شيب أول + `.tr-text` LTR للمصدر ٩٥ بس + سطر إسناد «Source: Al-Mukhtasar in Tafsir — Markaz Tafsir (CC BY)» + «N ayat» ← «N ayahs».
- `theme-toggle.js/.css` (جديد): زر الليلي/النهاري **جوه الـlayout** في صف `.home-links` (مش عايم) → تقاطع مع الكروت = ٠. الكشف: قطع مكافئ (تحدّب ٩٠px + تمويج ١٦px + ميل ‎-19°‎) عبر View Transitions، ٥٠٠ms، ويحفظ في `rafiq.theme`.
- **درس فريمات**: `page.screenshot` بيتأخر ~٣٠٠ms فبيلقط بعد نهاية الأنيميشن — الحل: `document.getAnimations()` → `pause()` + `currentTime=80` ثم اللقطة.
- زيب ٧٦: 25,254,922 بايت · 1373 ملف (فيه theme-toggle + tafsir-en).
- **مستني**: R-416 (التجويد إنجليزي) · R-417 (نافذة الدخول) · R-418 (document.title) · R-419 (مسح المودالات/التوستات) + قايمة النصوص العربية المترجمة. مفيش رفع لحد إشارة الأب.

## 30 Dec 16:01 — فحص آلي للنصوص العربية في الوضع الإنجليزي
- سكربت: `/home/sandbox/quran-en/scan.js` (puppeteer من `/tmp/pptr`) — ٢٦ راوت، يسحب text nodes + placeholder/title/aria-label/alt من `body *`، يستثني حاويات النص المقدّس، مخرج JSON في `scan1.json` (١٧٢ نص).
- توزيع أولي: tadabbur ١١٤ · stories ٣٤ · read/readpage ١٣ · credits ٦ · notes ٢ · exam+mutashabihat ٢ (حديث مسموح) · settings ١.
- واجهي فعلي محتاج ترجمة: ٩ نصوص (فوائد الآيات · مناسبتها لما قبلها · تمرير سريع بين الصفحات · وصاياك على الآيات · رسالة مفيش وصايا · نزّل التطبيق أوفلاين).
- **قرار مطلوب من أنس**: ملخصات مقاصد السور (١١٤) ووصف القصص (٣٤) — تفضل عربي كتفسير/شرح ولا تتترجم؟
- اتصلح: هيدر التفسير «Al-Mukhtasar (English) • Al-Fatihah» · ترتيب الشيبس (المختصر أول، الأسماء آخر) · منحنى الكشف بقى موجة S (٧٨px/٧٨٠px، ميل ‎-19°‎) والفريم `tg4-reveal-s.png`.
- زيب ٧٦: 25,255,632 بايت · 1373 ملف. مفيش رفع.

## 30 Dec 17:42 — R-416 (عيّنة ٣ دروس) + R-417 + R-418
- **R-417**: `additions.js` — دالة `T(ar,en)` + نافذة الدخول إنجليزي (Sign in / Email / Password / Sign in + رسائل). القياس: `#gh-additions .gh-head b`=Sign in. ملاحظة: البانل بيتفتح بـ`page.click` حقيقي فقط (`isTrusted` مطلوب).
- **R-418**: `i18n-layer.js` — `document.title` = «Ghayth Al-Rahman» في EN و«غيث الرحمن» في AR + MutationObserver.
- **R-416 عيّنة**: `data/tajweed-en.json` (١٢٤ مدخل للدروس ١،٢،١٠) + `tajweed-en.js` (استبدال بالحرف، سكيب `.ls-matn`). الفحص: ٢١٦ → ١٠٠ (الباقي متن/كلمات قرآن/أحرف). **مستني موافقة الأب على العيّنة قبل الـ٢٢ درس الباقيين.**
- **درس مهم**: استبدال النص في طبقة + MutationObserver من غير علم بالاتجاه = flip-flop (يرجع عربي). الحل: `orig` WeakMap + استرجاع فقط لما اللغة تتغير (`restore()`), مش في كل walk.
- عيّنة المقاصد/القصص (٥+٣) اتبعتت في `maqasid-sample.txt` — **مستني موافقة**.
- زيب ٧٦: 25,264,024 بايت · 1375 ملف (فيه tafsir-en.js · tajweed-en.js · theme-toggle.* · data/tajweed-en.json).
- سكربتات الفحص: `/home/sandbox/quran-en/scan.js` (٢٦ راوت) · `scan_tj.js` (٢٥ درس) · `scan2.js` (راواوت محددة).

## 30 Dec 17:49 — R-416 تقدّم: ١٠ دروس من ٢٥
- `data/tajweed-en.json` = **٣٥١ مدخل** (دروس ١–١٠). السكربتات: `mk_tj.py` (L1,L2,L10) · `add34.py` (L3,L4) · `add56.py` (L5,L6) · `add789.py` (L7,L8,L9) · `rebuild_map.py` (يعيد البناء بمفاتيح النص الكامل).
- **مهم**: `tj_all.json` القديم كان بيقطع النص عند ٢٠٠ حرف → المفاتيح ما كانتش بتطابق. الحل: `tj_full.json` (نص كامل ٤٠٠٠ حرف) + `ft()` بيكمّل النص المقطوع بالبحث بالبادئة. أي درس جديد لازم يعدّي على `ft()`.
- المتبقي: **٨٥٢ نص** في الـ٢٥ درس، منهم دروس ١–١٠ بقى فيها متن/قرآن/حروف بس (٨٨ نص مش واجهة). الـ١٥ درس الباقيين (١١–٢٥) = ~٧٦٤ نص واجهي.
- عناوين الـ٢٥ درس كلها إنجليزي (صفر عربي) بعد تنظيف ٦٢ مدخل في `data/i18n-en.json`.
- زيب ٧٦: 25,264,024 بايت · 1375 ملف (آخر بناء بعد إضافة tajweed-en).

## 30 Dec 17:50 — R-416: ١٢ درس من ٢٥
- `data/tajweed-en.json` = **٤٢١ مدخل** (دروس ١–١٢). السكربتات المضافة: `add1112.py` (L11, L12).
- المتبقي: ١٣–٢٥ (١٣ = ٧٥ نص، ٢١ = ٧٧، ١٥ = ٦٣ — الأطول). إجمالي المتبقي الواجهي ~٧٠٠.
- كل درس جديد: انسخ نفس نمط `add1112.py` (قاموس مرقّم + `ft()` للنص الكامل) ثم شغّل `scan2.js` على الدرس.
- بعده: R-419 (مسح المودالات/التوستات) + القايمة النهائية قبل/بعد.

## 30 Dec 20:20 — R-416: ١٣ درس + نظام «المتن وتحته المعنى»
- قرار أنس: المتن يفضل عربي وتحته سطر معناه بالإنجليزي (معنى مش وزن). اتنفّذ لدرس الإظهار الحلقي كعيّنة: `data/matn-en.json` (٣ مداخل) + `matnPass()` في `tajweed-en.js` + `.gh-matn-en` في CSS. الفريم: `matn-lesson1.png`، الملف: `matn-lesson1.txt`. **مستني موافقة**.
- `data/tajweed-en.json` = **٤٨٢ مدخل** (دروس ١–١٣). سكربت L13: `add13.py`.
- المتبقي: دروس ١٤–٢٥ (~٦٠٠ نص واجهي) + معاني المتن لكل الدروس.
- زيب ٧٦ محتاج إعادة بناء بعد الدروس الجديدة.

## 20:33 — dup-guard + stories + matn lessons 2–4
- LIVE BUG confirmed (v218): #/lesson/N renders renderLesson twice → 20 .card, 2 #view>.lesson. Stacks: app.renamed.js?v=v152:6242 AND assets/index-Nab438908.js:593. renderLessons clears (innerHTML="") so #/lessons fine.
- FIX: new file dup-guard.js (removes duplicate #view>.lesson siblings, class-only, safe). index.html now loads dup-guard.js + content-en.js after tajweed-en.js.
- Measured after fix: #/lesson/1,4,13 → 10 cards, 1 lesson.
- content-en.js: goals-en.json (114) applied on #/tadabbur (0 Arabic left) + stories-en.json (104 entries incl. 33 'sub' short lines) → #/stories 0 Arabic.
- Story DETAIL pages (#/story/x) still all Arabic (narrative/lessons/benefits/sources) — awaiting parent decision.
- matn-en.json: 11 entries (lessons 1–4). Lessons 5 & 6 matn = Quran verses → left Arabic, asked parent.
- matn_all.json: 29 lesson files, 350 lines extracted (/home/sandbox/quran-en/matn_all.json).
- Not uploaded. Zip still old build.

## 20:44 — EN body translation (lessons 14–20) + matn 1–22
- i18n-en.json map = 1164 entries. Body done: lessons 14,15,16,17,18,19,20 (+ all matn `from` attribution lines).
- Remaining body: lessons 21,22,23,24,25 (body1415.json holds extracted strings: 21=47, 22=41, 23=39, 24=41, 25=48; lessons 26–31 files also exist, 777 total).
- Remaining matn: lessons 23–29 (matn-en.json = 83 entries; matn_all.json has all lines).
- i18n-layer.js patches: (a) skip .gh-ar/.gh-matn-en + single Arabic letter in tr(); (b) numbered quiz "٣. …" → Latin digit + map lookup.
- tajweed-en.js: fillRich() wraps Arabic runs inside matn notes in .gh-ar; .gh-ar CSS = Plex Arabic, 1.45em, isolate (theme-toggle.css).
- reader-fixes.css: EN appbar subtitle now wraps 2 lines (was nowrap+ellipsis).
- Rules applied: every Arabic letter/mnemonic phrase shown in Arabic + transliteration (16 in matn, 8 in body); matn wording de-literalised per parent.
- Not uploaded. Zip still old.

## 21:29 — rules file + matn 23–29 + body 21–25
- TRANSLATION-RULES.md created in repo root (13 rules + stories rules + pre-frame checklist). Read before each batch; reports carry «القواعد متحققة: ١–١٣».
- Body done: 14–25. Body PARTIAL: 26 (28 of 55 strings done; level line + definition paras remain).
- Body remaining: 26 (rest), 27, 28, 29, 30, 31 (31 lessons total in app, not 25).
- Matn done: 1–29. matn-en.json = 174 entries. 28/29 use option (أ) short lines; 26/27 from app commentary (option ب).
- Guillemets «» stripped from matn-en + i18n-en (149 spots) — they caused bidi reversal.
- Arabic lists now use " · " separator OUTSIDE the span; Arabic-to-Arabic commas replaced (13 entries).
- Regex fix: Arabic span no longer swallows the trailing space (tajweed-en.js fillRich/setRich + content-en.js).
- Stories: narrative text lives in assets/stories-d4f0843b.js but NOT in `paras` (empty in that copy); paragraphs were found by grep of "تبدأ القصة بإعلان" in the same file — need to locate the real field name before translating (stories_all.json has title/kind/lead/brief/sub only).
- Not uploaded. Zip old.

## 21:52 — جسم ٢٦–٣١ خلص + القصص بدأت (آدم + بني إسرائيل) + ٥ أنواع غلط
- body 26–31 كامل: +٢٨٧ نص. `i18n-en.json` map = **١٦٧٧**.
- `stories-en.js` (جديد) + `data/stories-full-en.json`: مفاتيح = نص الفقرة كامل بعلامة ⟦2:30⟧، والقيمة إنجليزي بنفس العلامة؛ الليير بيعيد بناء الفقرة ويحافظ على لينكات الآيات بأرقام لاتينية. **تحويل {x:y}→لينك بيشتغل على النص الإنجليزي بس** (أي نص فيه عربي بيعدّيه) — ده كان سبب ريجريشن الملخص.
- مترجم من القصص: **آدم (١٤ فقرة)** + **بني إسرائيل (١٤ فقرة)** = ٢٨ مدخل. المتبقي: **٣١ قصة · ~٢٧٩ فقرة** + فوائد/أسئلة كل قصة (~١٦٠ نص).
- CSS: `body.gh-en .qs-body-p{line-height:1.7}` · `.ls-title{line-height:1.35;font-size:23px}` · appbar سطرين من غير ellipsis.
- شريط نوع الغلط: **٥ أنواع** (wording · tajweed · hifz · mix · similar) + `LEGACY` map (word/pron/tashkeel→wording · forgot→hifz) في `tasmee-types.js` و`mistakes-log.js` (نفس الليبل → العدّ بيتجمع لوحده). شبكة ٣ أعمدة `grid-auto-rows:1fr`، قياس: عربي ٣٤/٣٤px · إنجليزي ٥١/٥١px، الحافة اليمين ٤٢٢ من ٤٣٠.
- REQUESTS.md: R-424 (ترشيح تاب بعد الغلطة) · R-425 (تقويم شهري واحد في الرئيسية، موك أب أولًا). TRANSLATION-RULES.md بند ١٤ (زود بس متشيلش).
- حي: R-409 شغال · R-408 شغال · R-407 مش شغال (اتبلّغ).
- مفيش رفعة.

## 22:02 — قصص: ١١ قصة اتترجمت
- stories-full-en.json = **٧٦ مدخل** · مترجم: آدم · بني إسرائيل · أصحاب السبت · بقرة بني إسرائيل · إبراهيم · السامري · ذو القرنين · الخضر · إدريس · الفيل · قوم تُبَّع.
- المتبقي: **٢٢ قصة · ~٦٨ ألف حرف**. الأكبر: يوسف (٢٥ فقرة) · عيسى (١٨) · زكريا (١٥).
- شريط نوع الغلط بقى ٥ ليبلات قصيرة (نطق · تجويد · حفظ · كلمة · متشابهة) — اتقاس: عربي ٣٤/٣٤px · إنجليزي ٣٤/٣٤px على ٤٣٠px.
- سطر «آية N من M في النطاق» اتضاف كـregex في i18n-layer.

## 22:15 — قصص: ٢٢ قصة خلصت (stories-full-en = ٣١٠ مدخل)
- خلصت: آدم · بني إسرائيل · أصحاب السبت · بقرة بني إسرائيل · إبراهيم · السامري · ذو القرنين · الخضر · إدريس · الفيل · تُبَّع · قريش/يس · المسد · ثمود · عاد · نوح · بلعام · يعقوب · طالوت · قارون · صاحب الجنتين · أهل الكهف + أسطر المصادر.
- **مفتاح المطابقة اتظبط**: `nkey()` في stories-en.js بيشيل ⟦⟧⟪⟫ و`{x:y}` ويحوّل الأرقام للاتيني **ويشيل التشكيل** — ده كان سبب إن فقرات مترجمة كانت ترجع عربي (فرق ترتيب الشدة/الفتحة).
- المتبقي: **ismail ١٢ · samiri ١٤ · zakariya ١٦ · isa ١٩ · yusuf ٢٥** + سطرين صغيرين (~٨٩ فقرة).
- بعده: فحص ٢١ شاشة (عربي/إنجليزي) + صفر عربي غير مستثنى + زيب `v219-release.zip` (حجم + عدد ملفات) — مفيش رفع.

## 22:21 — كل فقرات القصص الـ٣٣ اتترجمت (٠ عربي في <p>) · باقي الفوائد/الوقفة
- `data/stories-full-en.json` = **٤٧٢ مدخل**. فحص آلي على ٣٣ صفحة قصة في الوضع الإنجليزي: **٠ فقرة عربي**.
- **اللي لسه عربي في صفحات القصص: ٢٠٢ نص** — نقاط «الفوائد من القصة» + سؤال «وقفة» (٣٣ قصة × ~٥) + شظايا آيات مقطوعة (زي «, فَبَدَّلَ …»). دي في عناصر مش `<p>` (li/div فيها عناصر جوّه) فاللاير ما بيمسكهاش لسه.
- مفتاح المطابقة `nkey()` + إعادة ربط بـdifflib: ده اللي خلّى ٥٩ فقرة كانت فالتة تتطابق (اختلاف رسم الحروف/التشكيل).
- الخطوة الجاية: توسيع اللاير لعناصر الفوائد/الوقفة + ترجمة الـ٢٠٢ نص، بعدها فحص ٢١ شاشة + زيب `v219-release.zip`. مفيش رفعة.
- تفصيل الـ٢٠٢: نقاط «الفوائد» في `<li>` (بدون أطفال) + سؤال «وقفة» في `div.qs-q` — اللاير بيغطي li دلوقتي، الناقص بس **الترجمة** (مش العناصر). + شظايا آيات مقطوعة تبدأ بفاصلة (ناتجة عن span.qs-ayah جوه فقرة) — تحتاج ترجمة الشظية أو تجاهلها لأنها جزء آية.
- ملفات العمل: `/tmp/left_all.json` (الـ٢٠٢ نص بالقصص) · `/tmp/addtr.py` (يدمج ترجمات مع تطبيع) · `/home/sandbox/quran-en/scan_story_all.js` (فحص عربي في صفحات القصص) · `scan_left.js` (فحص الفقرات).
- **23:45** — خلصت الـ١٨٢ نص: ٤ فوائد + سؤال وقفة لكل قصة + «إجابتك بتتحفظ على جهازك» + placeholders (بحث القصص / خانة الإجابة). `data/stories-full-en.json` = **656** مدخل. `stories-en.js` v3: زودت `.qs-q .qs-saved .qs-ibra-t` + linkRefs (أرقام الآيات في الترجمة بتتحول لينك).
- **النتيجة**: صفحات القصص إنجليزي — صفر عربي غير مستثنى (اللي فاضل آيات/أحاديث/تفسير جوّه الفقرات المترجمة).
- **ريجريشن ٢١ شاشة (٢٤ في الحقيقة)**: صفر pageerror · الـ404 الوحيدة `fonts/qcf/p1..p4.woff2` (خطوط المصحف محليًا مش موجودة، بتتجاب من CDN على الحي).
- **لينكات الآيات (EN vs AR)**: yusuf 69/69 · ashab-kahf 15/15 · qarun 10/10 · ibrahim 40/40 · abu-lahab 5/5 · adam 14/14 · musa-firawn 12/11 · **ناقص: nuh 71:5 و54:11 · salih 15:84** (نطاقات آيات).
- **الزيب**: `/downloads/v219-release.zip` = 25,953,972 بايت · 1417 ملف · version.json=219 · sw=v219. سقف الرفع 26,214,400 (فاضل ~260KB).
- **باقي عربي في الوضع الإنجليزي (١٤٠ مدخل في ١٣ شاشة)**: الرئيسية ٤٣ (براند + عناوين التايلات) · lesson13 ١٩ (كلمات قرآن = مستثنى) · hifz ١٣ أرقام هندية · surahs/juz ١٨ أرقام هندية · settings ٥ · notes ٢ · read/mpage aria-label + تفسير السيوطي (مستثنى) · tadabbur حرفين «ص/ق» · credits ١.
- **قايمة شغل إنجليزي جاهزة**: `/tmp/en_todo.json` — home ٤٣ نص · settings ٥ · notes ٢ · read ٥ · mpage ٦ · tadabbur ٢ (حروف) + أرقام هندية ٣١ (hifz ١٣ · surahs ٩ · juz ٩ · review ١ · credits ١).
- **الترتيب المقترح (مستني رد الأب)**: (أ) الرئيسية+settings+notes إنجليزي + الأرقام الهندية → (ب) موك أب R-425.
- **23:50** — إصلاحات الرئيسية: (١) `body.gh-en .appbar .titles` بقى flex column + gap 2px + `.s{margin-top:4px}` → الفجوة بقت +6px بدل -2px (التراكب اتصلح). (٢) عدد الدروس: `data/i18n-en.json` بقى «31 lessons» + `fixLessons()` في i18n-layer بتحوّل «٢٥ درس»→«٣١ درس» في العربي. (٣) i18n-layer.js?v=2.
- **تصحيح تقريري**: الـ٤٣ نص «عربي» اللي قلت عليهم في الرئيسية كانوا **عناصر مخفية** (فحصي مكانش بيفلتر بـgetClientRects) + فريم العربي اللي فيه إنجليزي كان **غلط من الهارنس**: `goto(BASE+'#/home')` بعد `goto(BASE)` = تنقل هاش من غير إعادة تحميل، فالصفحة فضلت على الإنجليزي. تحميل نضيف بـAR: الشريط كله عربي («الصلاة الجاية • القاهرة» · «فاضل ٥ س ٢٨ د» · «الإقامة») و٣٢ نص عربي كله سليم.
- **كارت «أدب اليوم»**: مش بيظهر في **أي** لغة في بروفايل نضيف (localStorage.clear + 5.2s) — يعني مش عيب خاص بالعربي، لكن لسه محتاج أعرف الشرط اللي بيظهر بيه (`NiqShowOnce`) قبل ما أأكد.
- **00:12 (٣١ ديسمبر)** — فحص ظاهر فقط: EN **٨٣** نص عربي ظاهر، منهم ٤٠ أرقام هندية (اتصلحوا)، ١٩ كلمات قرآن في درس ١٣ (مستثنى)، ٢٠ آية جوّه قصص مترجمة (مستثنى)، ١ بسملة (مستثنى)، ١ حديث (مستثنى)، ٢ حروف فواتح (بقوا «Ṣād (ص)» و«Qāf (ق)» = قاعدة ٢). **صفر غير مستثنى**.
- AR فيه **١٩** نص إنجليزي: تفسير ١٠ (نص التفسير نفسه إنجليزي) + credits ٩ (أسماء/روابط ترخيص). مش من شغلي.
- **باج اتصلح**: أنكورات الآيات في القصص كانت **مزحلقة بواحد** (نص «15:84» كان بيفتح 15:83) لأن الـhref كان بياخد ترتيب أنكورات العربي. بقى بيتحسب من رقم الآية نفسه. + أنكورات ناقصة اتزودت (نوح ٧١:٥ و٥٤:١١ · صالح ١٥:٨١). النتيجة: صالح ١٦/١٦ · يوسف ٦٩/٦٩ · إبراهيم ٤٠/٤٠ · الكهف ١٥/١٥ · قارون ١٠/١٠ · نوح ١٨ مقابل ١٩ (١١:٤٠ أنكور زيادة في الإنجليزي).
- **كارت الأدب**: الشرط `NiqShould()` — `niqDay` + `niqOpens` في localStorage: بيظهر لما `(opens+1) % 3 === 0`، والفرع بتاع «أول فتح في اليوم» بيستهلكه رندر تاني في نفس التحميل فبيختفي. نفسه بالظبط في العربي والإنجليزي → مش عيب لغة. متعدلش.
- **الزيب**: 25,954,949 بايت · 1417 ملف · v219. مفيش رفع.
- **00:16** — الزيب اتقسّم: `v219-part1.zip` (13,500,000) + `v219-part2.zip` (12,454,949) → `cat part1 part2 > v219-release.zip`. sha256 الأصلي: `1b12bba0731833cc4d6eddd28f6d58f0070c9892fab78abe40ef8fe60ae647f3`. `gh` مش مسجّل دخول → مفيش رفع لريبو نسخ احتياطي (محتاج توصيل GitHub أو اسم الريبو).
- **R-425 موك أب جاهز**: `/downloads/r425/mockup.html` + `p1..p4.png` (عربي/إنجليزي: كارت الرئيسية + شاشة الشهر). الهجري بـ`Intl` أم القرى، الشهر يبدأ بالأحد، الأرقام هندية في العربي ولاتينية في الإنجليزي. **مستني رد أنس على ٤ أسئلة** (مكان الكارت · عدد الآيات على اليوم · الشهر الافتراضي · أول يوم الأسبوع) قبل أي كود.
- **00:18** — تصحيح الموك أب: التسمية الهجرية بقت **مدى** بيتحسب بـ`Intl` على أول وآخر يوم في الشهر الميلادي («جمادى الآخرة – رجب ١٤٤٨ هـ» · «Jumada II – Rajab 1448 AH»)، والتاريخ الهجري الدقيق في تفاصيل اليوم بس (٦ ديسمبر = ٢٦ جمادى الآخرة). + عدد الآيات تحت النقاط في الشاشة الكبيرة.
- **قرارات الأب على R-425 (قابلة لتغيير أنس):** الكارت تحت شريط الصلاة وفوق التايلات · النقاط في الكارت + عدد الآيات في الشاشة الكبيرة · يفتح على الشهر الحالي دايمًا · الأسبوع يبدأ بالأحد.
- **00:24** — كود التقويم اتبنى (طبقة إضافة): `calendar-month.js` + `calendar-month.css`، مربوطة في `index.html` بعد mistakes-log. الكارت بيتحط تلقائي **تحت `.home-strip` وفوق التايلات**، والشاشة الكاملة شيت (`#ghc-card .more`) فيها تنقّل شهور + تفاصيل اليوم. السجل: `gh.cal.act` = `{ 'YYYY-MM-DD': {h,hn,r,rn,t,tn} }` + `window.GhCal.log(kind, n, label)`.
- **اتأكد في العربي**: الكارت ظاهر في المكان الصح، ٣٣ خلية، التسمية «جمادى الآخرة – رجب ١٤٤٨ هـ · ديسمبر ٢٠٢٦»، الشيت بيفتح وبيدي تفاصيل اليوم (٣١ ديسمبر = ٢٢ رجب ١٤٤٨).
- **فاضل**: فريم نضيف للعربي والإنجليزي (بوب-أب التلميحات كان مغطي الكارت، ومحتاج أخفيه في الفريم) + التأكد إن مفيش ريجريشن في الرئيسية. الشيت/التحميل بطيء في البيئة (٣٠ث+ للصفحة) فبيوصل timeout.
- **00:45** — إصلاحات فريم التقويم: (١) **سطر أسماء الأيام كان مكرر** — `grid()` كان بيحط الهيدر جوّه الشبكة وكمان `.ghc-wk` لوحده؛ بقى الهيدر سطر واحد بس (٧ خلايا، ٣٣ خلية شبكة). (٢) منع رندر متكرر: `paint()` بقى بيتخطى لو مفيش تغيير (sig) + interval ٣ ثواني بدل ١.٥، عشان ميعملش لوب مع طبقة اللغة. (٣) الشيت بقى ٩٢vh وخلايا ٣٦px.
- **فريم إنجليزي لسه مش موجود**: ريندرر كروم بيقع على الرئيسية الإنجليزية في البيئة دي (٢٣٧ عملية zombie + ٢GB رام) — اتأكدت إنه **مش من الكود**: نفس السقوط بيحصل وطبقة التقويم متعطلة. محتاج إعادة تشغيل البيئة أو محاولة أخف.
- **00:51** — **عدد الآيات بقى محسوب من المدى** (`rangeCount`): «البقرة ١–٢٥» = ٢٥ · «٢٥٥–٢٥٨» = ٤ · آية واحدة = ١. النقاط بقت من `eff()` والرقم تحت الشبكة = مجموع اليوم (٤+٢٥ = ٢٩). اتأكد في العربي والإنجليزي.
- **الفريم الإنجليزي**: الرئيسية الإنجليزية بتوقّع ريندرر كروم في البيئة (٢ جيجا رام) حتى بعد إعادة تشغيل الساندبوكس وحتى مع حجب ملفات البيانات الكبيرة وتعطيل الطبقة. اتعمل فريم إنجليزي من **هارنس للمكوّن** (`/downloads/r425/harness.html`) بنفس الـCSS/JS بتاع التطبيق — بيوري الكارت والشيت بالإنجليزي بس مش الشاشة الكاملة.
- **05:26 (٣١ ديسمبر) — v219 LIVE**: كوميت `06375db` «site zip 76: v219 — ...» · Run #134 completed successfully · `version.json` على الحي = **219** · الرئيسية والمصحف بيفتحوا (سكرينات من الحي).
- **درس رفع مهم**: الـworkflow `pages.yml` بينشر أحدث ملف اسمه `*quran-app-pages.zip` بس. أول رفعة باسم `v219-release.zip` مطابقتش النمط فالرن «نجح» ونشر v218 القديم. **أي رفعة لازم اسمها ينتهي بـ`quran-app-pages.zip`**. ملف `v219-release.zip` الغلط لسه في جذر الريبو (مستني قرار أنس بالحذف).
- **تعديلات أنس على التقويم**: الكارت **تحت التايلات** وأصغر · **مفيش عدد آيات** في الكارت ولا في شبكة الشهر (نقاط بس) · العدد في تفاصيل اليوم بس. المقاسات: كارت ٢٨٩px · خلية ٥٢×٢٧ · خط ١٠.٥px · صفر `.ghc-cnt`.
- **05:29** — **الربط الحقيقي اتعمل بدون لمس كود التطبيق**: `GhCal.sync()` بيقرا `gh.hifz.new` (startedAt + مدى الصفحات → حفظ بالصفحات) و`reviewLog[day]` (عدد الخانات → مراجعة بجلسات) و`rafiq.tasmeeMistakes` (حقل `updated` لكل آية → تسميع بآيات). بيشتغل عند الفتح وكل ٣ ثواني.
- شكل السجل بقى `gh.cal.act = { 'YYYY-MM-DD': { h:{v,u,from,to}, r:{...}, t:{...} } }` و`GhCal.log(kind, v, {unit, from, to})`. الليبلات بتتبني وقت العرض (عربي/إنجليزي) فمفيش نص عالق بلغة.
- **ريجريشن الرئيسية (عربي)**: كارت ٢٨٩px · ١٢ تايل · **٠ نص إنجليزي** · ٠ pageerror · ٠ رد 4xx · مفيش overflow أفقي · ارتفاع الصفحة 1524px. الإنجليزي بيتأكد من الهارنس (تحميل الرئيسية الإنجليزية لسه بيوقّع الريندرر في البيئة).
- قرار المقاس: **٢٧px** زي ما الأب قرر (الكارت ملخص، والضغط الحقيقي في شاشة الشهر).

## 05:52 — تصحيح من الأب + شغل جديد
- الأب: **متضيفش راوتس ولا تعدل الراوتر** → تم شيل `route-keep.js` بالكامل (الملف + السكربت + سطرين beginner/waqf). نسخة محفوظة: /home/sandbox/quran-en/route-keep.js.bak. النسخة قبل تعديل البوت: /tmp/index.before-bootfix.html
- الجولة ٣ محطات بالكود (guide.js) — متتلمسش. القديمة ٢١ مبطّلة بجسر index.html سطر ٣٦.
- بند ٥ (متشابهات): اتبعت — 1479/2710 مشحون مقابل 1532/3038 خام = فلترة. لا نقص.
- بند ٤ (عناوين القصص EN): اتبعت مع سكرين الحي.
- بند ٢ (أول فتح بارد): السبب من الكود — watchdog ثابت 6000ms في index.html (سطر ~٩٩) بيرمي «الصفحة مش راضية تفتح» لو #view فاضي، ومش بيشيل الرسالة بعدين. الباتش مطبّق: 12s + self-heal + شيل splash جوّه showNote. **لسه متحقّقش تحت throttling** (السكربت مات بـ "Execution context destroyed" بسبب SW reload).
- بند ١ (TypeError 't'): تشغيل cold profile على الحي عبر 5 شاشات → ٠ errors. لسه مش متكرر.
- بند ٣ (EN في المصحف: «فوائد الآيات» + السكرولر) — لسه ما بدأش.
- السكربتات: cold1.js, coldlive.js, coldslow.js, bootfix.js في /home/sandbox/quran-en/.
- 05:55 بند ٣ (EN في المصحف): اتضاف ٣ مدخلات في data/i18n-en.json (من فوائد الآيات / مناسبتها لما قبلها / تدبر وعمل) + قاعدتين في pattern() بـ i18n-layer.js + i18n-layer.js?v=6. متحقّق: «مناسبتها لما قبلها» بقت EN. **باقي:** aria-label بتاع زرار page-fawaed لسه عربي («فوائد الآيات في صفحة ١ (٤)») — attrsIn بيشتغل على العُقد المضافة بس والـMutationObserver مش بيراقب attributes؛ محتاج مقارنة قبل setAttribute عشان مايحصلش loop. + رأس اللوحة نفسه لسه متأكدش منه (اللوحة مفتحتش في البروب).
- 05:55 خطأ الكونسول (reading 't') اتصلح: K() بتتحقق من جزئين، Ts() بتحرس NaN/غير موجود وبتعرض empty-note، Ha() بتتحمل t undefined (كان بيرمي reading 'brand' على نفس المسار). اختبار: #/mutashabihat/2/255 → 0 errors + note، #/mutashabihat/2:255 → 0 errors + صفحة عادية. سكرين: /downloads/mut-bad.png, mut-good.png. نسخة الباندل قبل التعديل: /tmp/app.before-mutash.html
- 06:00 بند ٣ محسّن: dict 1686، pattern rules للفوائد، attrsIn بيقارن + observer على attributes + MAP guard، i18n-layer?v=8. متحقّق: رأس اللوحة EN + aria-label EN + 0 errors. **باقي:** «فاضل ٥٠ دقيقة» في الرئيسية EN — ٥ قواعد جربتها علّقت الطبقة (page unresponsive) واترجعوا؛ محتاج تحديد القاعدة الغلط. سكرين /downloads/en-faw-panel.png.
- السيرفر المحلي: /tmp/srv8899.py (ThreadingTCPServer على 127.0.0.1:8899 من /tmp/base200) — استخدمه بدل python -m http.server (الأحادي كان بيهنج). متعملش pkill -f بالاسم الحرفي (بيقتل الشل نفسه) — استخدم 'htt[p]\.server'.
- 06:28 البند ٦ (reload كامل): اتصلح في assets/app.renamed.js — guard بـ`__hadController` قبل location.reload على controllerchange. اتأكد: SW بقى controller (sw:true) والصفحة ما عملتش reload (marker عاش، swReload=null، 0 exceptions). ملاحظة: أول باتش كان فيه قوس زيادة (`})(),` جوه `&& (`) → SyntaxError Unexpected token ')' — اتصلح بـ`&& ((function(){...})(), window...)`.
- الجولة: guide.js بقى ١١ محطة خطّية + زرار إعادة في الإعدادات (بيتبني بالكود). فريمات /downloads/tour-٣,٦,٧,٩,١٠.png. المحطة ٧ اتغيّرت لـ`.card` match «جلساتك».
- contrast-layer.js: syncLang لإعادة بناء صف التباين لما اللغة تتغيّر. i18n-layer.js: باترن للوقت «5:00 م/ص» → PM/AM، v=10.
- sweep مقاسات ٣٢٠–٦٠٠ عربي/إنجليزي ليلي: مفيش كسر ولا spread ولا overflow.
- باقي: تكرار بلوك الأوفلاين/Sources، عدّاد «فاضل X دقيقة» في EN (الـ٥ قواعد بتعلّق الطبقة)، سكرولر RTL، أسماء الله، تراكب شريط الصفحات مع «فوائد الآيات»، أسماء أزرار قايمة الآية.
- 06:29 WebView test (UA Android10 Chrome90 wv + تغيير ارتفاع 780→700) على 360/412/576: مفيش كسر، 1 mpage، لا overflow، 0 errors. سكرين /downloads/wv-*.png. مفيش 100vh/dvh في CSS المصحف (بس 92vh/82vh/34vh في شيتات). الأوفلاين: لوحة واحدة وصف مخفي واحد في AR وEN محليًا (مفيش تكرار). باقي: SW fallback في صف التنزيل، وتكرار Sources، والعداد EN، والسكرولر، وأسماء الله، وتراكب شريط الصفحات.
- 06:31 SW fallback: الباندل بيحط window.__ghNoSW عند فشل التسجيل، وoffline-layer بيعرض صف توضيحي بدل لوحة التنزيل. متحقّق (nosw.png). الوضع الطبيعي ما اتغيرش.
- بند ١٤ (مقاس الصفحة بين وضعي المصحف): الوضع العادي ٢٨٩×٥٢٤.٧ على ٣٩٠. مفتاح rafiq.tjMode ما اشتغلش من localStorage، وصف «مصحف التجويد» مفيهوش سويتش بالسلكتور اللي جربته — محتاج إيجاد السويتش الصح.
- بند ١٥ (الصفحة تظهر فجأة بعد التقليب) — لسه ما بدأش.
- 06:32 المراجعة الأوتوماتيك: hifz-setup.js — commitMem() جديدة، «ضيف للمحفوظ» بيناديها فورًا (الجزء/الصفحة + الآية)، والزرار بقى نقل بس. متحقّق: ضغطة واحدة → gh.hifz.mem + gh.hifz.new(4d) + rafiq.reviewPlan(fromMemorized)، والمراجعة بتعرض «مراجعة الجديد — يوم ١ من ٤». سكرين auto-review.png.
- بند ١٤: القياس في ٤ حالات (نهاري/ليلي × عادي/تجويد) = 289×524.7 وخط 22.81 في الأربع → متطابق. سكرين q-light-off.png, q-dark-on.png.
- بند ١٥ (ظهور الصفحة أثناء التقليب) لسه.
- 06:36 بند ١٥: reader-fixes.css + fade-in على .mpage/.page-pane (transition opacity .16s)، وreader-fixes.js سقف البوابة 420→300 وstable>=1 بعد 40ms. القياس: opacity 0→0→0→0.54→0.82→0.98→1 خلال ~300ms، العرض ثابت 299px. سكرين flip-clean.png.
- جواب المراجعة بعد ٤ أيام: مفيش spaced repetition — rafiq.reviewPlan نافذة ثابتة (fromPage,toPage,days,dayIndex,slots,startedAt,fromMemorized)، مفيش nextReview/dueAt/ease/interval في أي ملف؛ الغياب بيتراكم («متأخر من أيام فاتت — لسه مستحق»)؛ مفيش تقييم لكل عنصر فمفيش تقصير فاصل؛ مفيش سقف.
- 06:37 R-606: دورة مراجعة جديدة بتبدأ أول يوم جديد (cycle/cycleDoneAt) — متحقّق بسكرين cycle.png. قرار أنس: تبدأ بكره مش نفس اليوم.
- i18n: قاعدة «فاضل X دقيقة» اتضافت لوحدها (v=11) والصفحة بتحمّل عادي — بس الاختبار طلع عربي فمحتاج تأكيد EN.
- REQUESTS.md: R-606, R-607 مضافة.
- سؤال «أخطاء في المراجعة»: اتبعت جواب — مفيش تسجيل أخطاء لكل صفحة؛ rafiq.tasmeeMistakes لكل آية من التسميع؛ مفيش needsRedo؛ شاشة المراجعة فيها عدّاد + خلّصت بس. مستني قرار (أ) اشتقاق من tasmeeMistakes ولا (ب) زرار «فيها أخطاء».
- 06:38 R-608 «فيها أخطاء»: زرار gh-redo في كارت الورد + كارت «أول النهارده — صفحات فيها أخطاء» + شيل تلقائي بعد يوم. الستوريج rafiq.reviewPlan.redo={page:{since,appeared}}. متحقّق AR+EN + سيناريو الشيل. سكرين redo.png / redo-en-dark.png.
- مكتشف: شاشة المراجعة في EN فيها بقايا عربي كتير (محفوظك/ورد النهارده/خلّصت ورد النهارده/صفحة من أصل/أيام/أسبوعي) — لازم تتضاف للقاموس.
- 07:48 الإنجليزي: ٥ قواعد «فاضل» كلها شغالة (Next prayer · Cairo Dhuhr 11:58 AM in 4h 12m). تصحيح: اللي علّق الطبقة كان لوب guide.js مش الترجمة.
- شاشة المراجعة EN: 25→0 عربي (19 مدخل قاموس + 8 قواعد). شاشة الحفظ EN: 4→0. القاموس 1705، i18n-layer?v=17.
- مسح EN شامل ٣٦٠px: صفر عربي في home/stories/settings/review/hifz/tasmee/lessons/surahs/adhkar. باقي: مرجع السيوطي في المصحف، و«Ṣād (ص)/Qāf (ق)» في التدبر (مقصود).
- سكرينز: en-reviewreview.png, en-home.png, en-reviewhifz.png.
- التالي: تكرار Sources/offline، السكرولر، تراكب شريط الصفحات، أسماء أزرار القايمة، أسماء الله (تقرير أولًا).
- 07:50 تصحيح: subtitle «محفوظك ٢١ صفحة على ٤ يوم» كان في .appbar .s بره #view → سكان #view ما شافهوش. اتضاف باترن + الفحص بقى على body كله. «Dhuhur» مش موجودة (grep 0) والتهجئة Dhuhr صح. دايرة 0% مش متراكبة (فاصل 17px قبل الشريط). درس: أي «صفر» لازم يتأكد من body كامل + السكرين بالعين.
- 07:52 تكرار 0-day streak: اتصلح (شيل أي نص قديم في .streak مش بس اللي فيه أرقام عربية) — EN/AR متحقّق بسكرين.
- تكرار تنزيل الأوفلاين: hideOriginal() في offline-layer + البحث بالعربي والإنجليزي — AR/EN لوحة واحدة وصف مخفي.
- Sources and licences: ذكر واحد بس في v220 EN (سطر 91) — مش متكرر محليًا.
- فاضل: السكرولر، تراكب شريط الصفحات، أسماء أزرار القايمة، أسماء الله (قايمة الآية)، بيان الترخيص.
- 07:54 فحص الحي v219 (lease L-oxqojn3ag4camowkwmi3cf6jfjkpjaqe، اترجع): «Sources and licences» مرة واحدة (مش متكرر) — سكرين cloud-browser-20261231-055409.png. تكرار الأوفلاين موجود على الحي: زر عربي «نزّل التطبيق أوفلاين» + صف Offline downloads + لوحة gh-off.
- بيان الترخيص: دقيق — credits.json فيه قسمين (Quran.com للتفاسير الأربعة 14/16/91/94، ومركز تفسير CC BY 4.0 للمختصر/المقاصد/الفوائد). عيّنة data/tafsir/14/001.json = ابن كثير.
- فاضل: السكرولر، تراكب شريط الصفحات، أسماء أزرار القايمة، أسماء الله في قايمة الآية.
- 07:58 جذر تكرار «المصادر/الأوفلاين»: دالة رسم شاشة الإعدادات في الباندل (~سطر 4137-4150) بتضيف زر الدليل + زر المصادر + كارت الاعتمادات بـappendChild من غير t.innerHTML='' في الأول → أي re-render مزدوج (mobile viewport change) بيكرر القسم. v220 محليًا ما بيكررهاش (3 دورات + resize على 360). الإصلاح المقترح: t.innerHTML='' أول الدالة — متحقّقش لسه من أثر الراوتر.
- leases: L-oxqojn... و L-d3kuhn... اترجعوا.
- فاضل: السكرولر، تراكب شريط الصفحات، أسماء أزرار القايمة، أسماء الله في قايمة الآية.
- 08:02 السكرولر: reader-fixes.js — الرِيل LTR دايمًا، pos=ltr?pct:100-pct، fill width=pct + marginLeft في RTL، thumb translateX(-50%) في CSS للاتجاهين، pageFromX direction-aware. قياس: AR 25%→صفحة 453، EN 25%→152، المقبض والـfill متطابقين.
- صندوق الصفحة: 360/460/576 × خط 20/24/28 — مفيش إزاحة ولا overflow (576: 531 متوسّطة). الشك في الزوم (zoomed + transform RTL) أو كاش قديم.
- sw.js: version.json network-first + تأكيد مسح الكاشات القديمة في activate.
- فاضل: زرار الوضع الليلي فوق البار، تراكب شريط الصفحات مع فوائد الآيات، أسماء أزرار القايمة، أسماء الله في قايمة الآية.
- 08:03 رجعت حارس العرض في reader-fixes.js (كان مبني على فرض غلط: الإزاحة كانت لحظة تقليب). البوابة: opacity 0→1 في ~180ms على مقاسات 20/24/28 — مفيش تأخير مرتبط بالخط.
- theme-toggle.css: #gh-theme-fab z-index 40 → 28 (البار 40، كان متساوي فبيطفو فوقه).
- 08:05 التقليب الأفقي: السبب R-305 في reader-fixes.css سطر 155 (transform:none !important على .mpage/.page-pane) كان بيلغي translate التطبيق أثناء السحب. اتغيّر: البوابة بتحجب animation/transition على #view بس. القياس: سحب 90px → matrix(1,0,0,1,±90,0) وopacity 100% (كان transform:none + opacity 0). سكرين flip-mid.png يوضح الصفحة المجاورة داخلة. نسخة قبل التعديل /tmp/rfc.before-flip.css.
- الباندل فيه التقليب الأصلي بالسحب حوالين سطر 1732.
- theme-toggle z-index 28.
- 08:06 صفحة النظرة (pane-peek) أثناء التقليب: قياس AR 390px → الحالية w=299، النظرة w=188. السبب: .mpage width:max-content؛ النظرة بتترسم قبل ما الخط/العرض يستقر. جرّبت قاعدة CSS (var(--mfw)) وسكربت نسخ العرض كل 120ms — الاتنين فشلوا. الخطوة: التدخل عند s(L) في الباندل (~1652) أو الانتظار fonts.ready قبل السماح بالسحب. reader-fixes.css?v=2 و reader-fixes.js?v=3 في index.html.
- التقليب الأفقي متأكد: translate3d على الصفحتين + opacity 100% طول السحب.
- 08:47 صفحة النظرة اتظبطت: width/min/max بـsetProperty(...,'important') + top sync في reader-fixes.js (سكربت كل 120ms). القياس: AR 25% → 299/299 فرق left 390؛ 75% → 390؛ EN معكوس. سكرين flip-ar-75.png, flip-en-25.png. reader-fixes.js?v=5.
- فاضل: تراكب شريط الصفحات مع فوائد الآيات، أسماء أزرار القايمة، أسماء الله.
- 08:50 أسماء الله: موجودة في v220 — زرار «أسماء الله الحسنى» في شريط التفسير 111×33، visible، وداخل الشاشة على 360/390/576. data/asma.json فيه 2602 مدخل. قايمة الآية بتستخدم .amenu-list وطبقة asma بتحقن .gh-asm-mi — مطابق. سكرين asma-chip.png (576).
- قايمة الآية مش بتتفتح بلمسة برمجية (puppeteer tap) — محتاج جهاز حقيقي أو فتحها بكود التطبيق Tn().
- 09:09 تراكب الشريط: القياس الأول كان والبارات مخفية (الشريط bottom:8). لما تظهر البارات الشريط بيرتفع لـbottom:70 ويتراكب مع الزرار (662-696 vs 664-710 = 32px). الإصلاح: .page-fawaed bottom 132px + z-index 36 + max-width للشريط. بعد: 614-648 vs 664-710، overlap=false في 3 حالات. سكرين fawaed-scrub-360.png. reader-fixes.css?v=4.
- زرار الوضع الليلي: z-index 18 (theme-toggle.css?v=2).
- بند ٣ (قايمة الآية): مش بتتفتح بـtap/pointer في headless. openAyahSheet موجودة كـmodule export مش على window. محتاج ألاقي العنصر اللي بيستدعي Tn.
- طلب جديد من أنس: صفحة «ملفي» (بروفايل) — يتسجل في REQUESTS.md ويتعمل موك-أب قبل الكود. الأرقام من الداتا المحفوظة؛ لو حاجة مش متسجلة (زي صفحات التدبر المقروءة) لازم أقول الناقص قبل التصميم.
- 09:10 بند ٣: «لأول الشيت» → «لأعلى» في الباندل سطر 731، + 6 ترجمات إنجليزي للشيبس، + CSS يمنع القص (.amenu .chip). القايمة نفسها مش بتتفتح آليًا (Tn مش على window؛ tap/pointer/click فشلوا). محتاج سكرين من أنس.
- الستايلات المسجلة: R-601 فيها 3 بس بالاسم (خلفيات طبيعية / أبيض وأسود / كارت هوية) + عناصر (لوجو، خط المصحف، الآية بشكل المصحف، اسم السورة والآيات). STATE.md مفيهوش أي ذكر. مفيش قايمة 4-5.
- صفحة «ملفي»: طلب جديد — موك-أب قبل الكود. الداتا المتاحة: gh.cal.act (نشاط يومي)، gh.hifz.mem/new، rafiq.reviewPlan + gh.wird.log/cursor، rafiq.bookmarks، rafiq.tasmeeMistakes، rafiq.ayahMarks، gh.userdata.additions (وصايا/ملاحظات). ناقص: قراءة التدبر/التفسير مش متسجلة كعدّاد.
- 09:34 صفحة «ملفي»: جرد كامل + مَوك-أب 360px اتبعت لولي الأمر (profile-mock-full.png). مفيش كود. الملف /tmp/mock/profile.html.
  متسجل: wirdRead (صفحات)، lastRead، hifz.mem.union، wird/wirdDone، reviewPlan+reviewLog+rev.plan، hifz.daily+gh.wird.log (التزام)، tasmeeMistakes، bookmarks، gh.hl، rafiq.notes (وصايا)، tafsirReadLast، gh.cal.act (streak)، lessonProgress.
  مش متسجل: عدّاد تدبر منفصل، عدّاد تفسير، سجل قراءة حرة، تاريخ بداية، قايمة صفحات التقصير بالاسم، وقت قراءة.
- 09:59 tasmee-engine#13: اتبعت التقرير المستحق لولي الأمر (fp32: epoch-31.pt 366MB + tasmee-wasl-e31-fp32.pt 92MB؛ الوصفة في training/؛ CC BY-SA 4.0 + NOTICE؛ عايز النسخة ومدى الآيات وأول كلمة، ويقترح 0.4.8). لسه مفتوح، آخر رد 20 ديسمبر 10:10Z.
- 10:00 tasmee-engine#13 — دوّرت على النسخة/الآيات/أول كلمة: النسخة 0.4.9 (aar في /tmp/apk/libs، 23 ديسمبر). اختبار ٩ ديسمبر (الضحى) هو quran-asr-small: 38/40 آية-بآية مقابل 25/40 متصل — مش تسميع-إنجين. الناقص: الآيات اللي اتقاس عليها 21% PER، أول كلمة وقف عندها التتبع، نسخة القياس. مش مسجلين في أي ملف عندنا. (مؤجل لآخر القايمة)
- 10:33 قايمة مؤجلة بعد الرفعة + صفحة «ملفي» (متبلّغش لآنس دلوقتي):
  ١) خطأ كونسول متكرر (reading 't') — [عندي إصلاح محلي لـK()/Ts()/Ha، محتاج تأكيد إنه مش بيتكرر على بروفايل بارد].
  ٢) أول فتح للمصحف على بروفايل بارد: «الصفحة مش راضية تفتح»، بعد التحديث تفتح — [مرشح: boot watchdog/offline-layer، محتاج إعادة إنتاج ببروفايل نظيف].
  ٣) EN: لوحة «فوائد الآيات» + سطر السكرولر لسه عربي — [الشيبس اتترجمت ٦، اللوحة نفسها وسطر السكرولر لسه].
  ٤) عناوين القصص الإنجليزي مقطوعة بـ«...» — [محتاج فحص CSS القص في stories-en].
  ٥) عدد المتشابهات ١٤٧٩ آية/٢٧١٠ رابط على الحي مقابل ١٥٣٢/٣٠٣٨ في الذاكرة — [فرق يستاهل تحقيق في مصدر الداتا/العد].
- 10:43 تأكيد لولي الأمر: TRANSLATION-RULES.md (44 سطر، 14 قاعدة، 3.5KB، 30 ديسمبر) موجود محليًا في /tmp/base200 فقط — مش في ريبو Anasryan/quran-app ولا docs/REQUESTS.md (شجرة main: زيبس + GUIDE-AR + README + REGRESSION + assets + licenses + sw.js + version.json + v219-release.zip + reader-fixes.js + review-page-fix.js + assets/ayah-sheet.js).
- 10:43 مطلوب مع الرفعة الجاية: رفع TRANSLATION-RULES.md + docs/REQUESTS.md + quran-app-STATE.md جوه Anasryan/quran-app على main (طلب أنس عشان ميتوهوش). لازم يتذكروا في تقرير الرفعة. ملاحظة: pages.yml بينشر أحدث *quran-app-pages.zip بس، فالملفات دي هتكون كوميت عادي — أتأكد من مسار الـpush وقتها.
- 12:33 سجلت الستايلات المقفولة للريلز في docs/REQUESTS.md قسم «ز-١» تحت R-601…R-604: (١) صفحة المصحف كاملة بكلمة بكلمة v6 «خلصت النوع ده كده» (٢) صور طبيعية ١٦ Pexels (٣) كروما أبيض/أسود/كريمي (٤) كارت هوية باتجاهين: كاروسيل + كوفي مربع (موك-أبين). فاضل: الصورة الواحدة + الآية متقسمة على الوقف + لوجو Kufam.
