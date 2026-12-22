#!/usr/bin/env python3
"""التحقق الآلي من بنك أسئلة الامتحانات.

الاستخدام:
    python3 scripts/validate-exam.py data/exam/level-2.json data/exam/level-3.json
    python3 scripts/validate-exam.py --selftest

بيرفض أي سؤال فيه: حقل ناقص، مصدر فاضي، correct بره ٠–٣، اختيارات مش ٤،
اختيارين بنفس النص (إجابتين صح)، سورة أو آية مش موجودة، سؤال مكرر.
"""
import json
import os
import re
import sys
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIELDS = ["level", "type", "sura", "aya", "question", "options", "correct", "answer", "source", "tazyeel_ref"]
TYPES = {2: {"farq", "ikmel", "siyaq", "adad"}, 3: {"why"}}
AR = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")


def norm(s):
    """تطبيع للمقارنة: من غير تشكيل ولا علامات وقف ولا مسافات زيادة."""
    s = unicodedata.normalize("NFKD", str(s))
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"[\u0670\u0640\u06D6-\u06ED\u08D3-\u08E1\u200f\u200e]", "", s)
    s = s.replace("ٱ", "ا").replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ى", "ي")
    s = re.sub(r"[«»\"'.,،؛:!؟?()\[\]]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def nonempty(v):
    if v is None:
        return False
    if isinstance(v, str):
        return bool(v.strip())
    if isinstance(v, (dict, list)):
        return bool(json.dumps(v, ensure_ascii=False).strip("{}[] \n\t,"))
    return True


def load_chapters():
    path = os.path.join(ROOT, "data", "meta.json")
    with open(path, encoding="utf-8") as f:
        meta = json.load(f)
    return {c["id"]: c["verses_count"] for c in meta["chapters"]}


def check_bank(path, chapters, seen_questions):
    errors = []
    try:
        with open(path, encoding="utf-8") as f:
            bank = json.load(f)
    except Exception as e:  # noqa: BLE001
        return [f"{path}: الملف مش JSON صالح ({e})"]
    level = bank.get("level")
    if level not in (2, 3):
        errors.append(f"{path}: level لازم يكون ٢ أو ٣، لقيت {level!r}")
        return errors
    if bank.get("schema") != FIELDS:
        errors.append(f"{path}: schema لازم تكون {FIELDS}")
    qs = bank.get("questions")
    if not isinstance(qs, list):
        errors.append(f"{path}: questions لازم تكون قائمة")
        return errors
    if bank.get("count") != len(qs):
        errors.append(f"{path}: count={bank.get('count')} مش مطابق لعدد الأسئلة {len(qs)}")
    ids = set()
    for i, q in enumerate(qs, 1):
        tag = f"{os.path.basename(path)} سؤال {i}" + (f" ({q.get('id')})" if isinstance(q, dict) and q.get("id") else "")
        if not isinstance(q, dict):
            errors.append(f"{tag}: السؤال مش كائن")
            continue
        missing = [f for f in FIELDS if f not in q]
        if missing:
            errors.append(f"{tag}: حقول ناقصة {missing}")
            continue
        if q.get("id"):
            if q["id"] in ids:
                errors.append(f"{tag}: id مكرر")
            ids.add(q["id"])
        if q["level"] != level:
            errors.append(f"{tag}: level={q['level']!r} مش مطابق للملف ({level})")
        if q["type"] not in TYPES[level]:
            errors.append(f"{tag}: type={q['type']!r} مش من {sorted(TYPES[level])}")
        sura, aya = q["sura"], q["aya"]
        if not isinstance(sura, int) or not (1 <= sura <= 114):
            errors.append(f"{tag}: sura مش رقم سورة صحيح ({sura!r})")
        elif not isinstance(aya, int) or not (1 <= aya <= chapters[sura]):
            errors.append(f"{tag}: aya مش موجودة في السورة {sura} ({aya!r})")
        if not nonempty(q["question"]) or len(str(q["question"]).strip()) < 15:
            errors.append(f"{tag}: نص السؤال فاضي أو قصير أوي")
        if not nonempty(q["source"]):
            errors.append(f"{tag}: المصدر فاضي")
        if not nonempty(q["tazyeel_ref"]):
            errors.append(f"{tag}: tazyeel_ref فاضي")
        opts = q["options"]
        if not isinstance(opts, list) or len(opts) != 4:
            errors.append(f"{tag}: options لازم تكون ٤ اختيارات ({len(opts) if isinstance(opts, list) else type(opts).__name__})")
        else:
            if any(not nonempty(o) for o in opts):
                errors.append(f"{tag}: فيه اختيار فاضي")
            seen = {}
            for o in opts:
                k = norm(o)
                if k in seen:
                    errors.append(f"{tag}: اختيارين بنفس النص (إجابتين صح): «{seen[k]}» و«{o}»")
                seen[k] = o
        correct = q["correct"]
        if not isinstance(correct, int) or isinstance(correct, bool) or not (0 <= correct <= 3):
            errors.append(f"{tag}: correct لازم رقم من ٠ لـ٣ ({correct!r})")
        elif isinstance(opts, list) and len(opts) == 4:
            ck = norm(opts[correct])
            dups = [o for j, o in enumerate(opts) if j != correct and norm(o) == ck]
            if dups:
                errors.append(f"{tag}: الإجابة الصح مكررة في اختيار تاني: «{dups[0]}»")
        ans = q["answer"]
        if not nonempty(ans):
            errors.append(f"{tag}: answer فاضي")
        elif (
            isinstance(opts, list)
            and len(opts) == 4
            and isinstance(correct, int)
            and not isinstance(correct, bool)
            and 0 <= correct <= 3
            and norm(opts[correct]) != norm(ans)
        ):
            errors.append(f"{tag}: correct بيشاور على «{opts[correct]}» مش على الإجابة «{ans}»")
        qk = norm(q["question"])
        if qk in seen_questions:
            errors.append(f"{tag}: سؤال مكرر (نفس نص السؤال في {seen_questions[qk]})")
        else:
            seen_questions[qk] = tag
    if len(qs) >= 8:
        cnt = [0, 0, 0, 0]
        for q in qs:
            c = q.get("correct") if isinstance(q, dict) else None
            if isinstance(c, int) and not isinstance(c, bool) and 0 <= c <= 3:
                cnt[c] += 1
        if max(cnt) > len(qs) * 0.4:
            errors.append(f"{path}: توزيع الإجابة الصح مش متوازن على الاختيارات {cnt}")
    return errors


BAD_CASES = [
    ("حقل ناقص", {"level": 2, "type": "farq", "sura": 2, "aya": 90, "question": "سؤال طويل كفاية للاختبار ده", "options": ["أ", "ب", "ج", "د"], "correct": 0, "answer": "أ", "tazyeel_ref": {"keys": ["2:90"]}}),
    ("مصدر فاضي", {"level": 2, "type": "farq", "sura": 2, "aya": 90, "question": "سؤال طويل كفاية للاختبار ده", "options": ["أ", "ب", "ج", "د"], "correct": 0, "answer": "أ", "source": "  ", "tazyeel_ref": {"keys": ["2:90"]}}),
    ("إجابتين صح", {"level": 2, "type": "farq", "sura": 2, "aya": 90, "question": "سؤال طويل كفاية للاختبار ده", "options": ["مُهِينٌ", "مهين", "ج", "د"], "correct": 0, "answer": "أ", "source": "x", "tazyeel_ref": {"keys": ["2:90"]}}),
    ("correct بره المدى", {"level": 2, "type": "ikmel", "sura": 2, "aya": 90, "question": "سؤال طويل كفاية للاختبار ده", "options": ["أ", "ب", "ج", "د"], "correct": 4, "answer": "أ", "source": "x", "tazyeel_ref": {"keys": ["2:90"]}}),
    ("آية مش موجودة", {"level": 2, "type": "ikmel", "sura": 2, "aya": 999, "question": "سؤال طويل كفاية للاختبار ده", "options": ["أ", "ب", "ج", "د"], "correct": 0, "answer": "أ", "source": "x", "tazyeel_ref": {"keys": ["2:999"]}}),
    ("correct مش على الإجابة", {"level": 2, "type": "ikmel", "sura": 2, "aya": 90, "question": "سؤال طويل كفاية للاختبار ده", "options": ["أ", "ب", "ج", "د"], "correct": 1, "answer": "أ", "source": "x", "tazyeel_ref": {"keys": ["2:90"]}}),
    ("تلات اختيارات", {"level": 2, "type": "ikmel", "sura": 2, "aya": 90, "question": "سؤال طويل كفاية للاختبار ده", "options": ["أ", "ب", "ج"], "correct": 0, "answer": "أ", "source": "x", "tazyeel_ref": {"keys": ["2:90"]}}),
]


def selftest():
    chapters = load_chapters()
    ok = True
    for name, q in BAD_CASES:
        bank = {"level": 2, "schema": FIELDS, "types": ["farq", "ikmel", "siyaq", "adad"], "count": 1, "questions": [q]}
        p = f"/tmp/exam-selftest-{norm(name).replace(' ', '-')}.json"
        with open(p, "w", encoding="utf-8") as f:
            json.dump(bank, f, ensure_ascii=False)
        errs = check_bank(p, chapters, {})
        os.unlink(p)
        if errs:
            print(f"  ✔ اترفض: {name} — {errs[0].split(': ', 1)[-1]}")
        else:
            ok = False
            print(f"  ✘ مااترفضش: {name}")
    good = {"id": "L2-001", "level": 2, "type": "farq", "sura": 2, "aya": 90,
            "question": "إيه الفرق بين الخاتمتين في الآيتين؟", "options": ["أ", "ب", "ج", "د"], "correct": 0,
            "answer": "أ",
            "source": {"quran": "Tanzil", "tazyeel": "data/tazyeel.json"},
            "tazyeel_ref": {"keys": ["2:90", "2:104"]}}
    bank = {"level": 2, "schema": FIELDS, "types": ["farq", "ikmel", "siyaq", "adad"], "count": 1, "questions": [good]}
    p = "/tmp/exam-selftest-good.json"
    with open(p, "w", encoding="utf-8") as f:
        json.dump(bank, f, ensure_ascii=False)
    errs = check_bank(p, chapters, {})
    os.unlink(p)
    if errs:
        ok = False
        print(f"  ✘ سؤال سليم اترفض: {errs}")
    else:
        print("  ✔ سؤال سليم عدّى")
    print("الاختبار الذاتي:", "نجح" if ok else "فشل")
    return 0 if ok else 1


def main(argv):
    if "--selftest" in argv:
        return selftest()
    paths = [a for a in argv[1:] if not a.startswith("-")]
    if not paths:
        paths = [os.path.join(ROOT, "data", "exam", "level-2.json"),
                 os.path.join(ROOT, "data", "exam", "level-3.json")]
    chapters = load_chapters()
    seen = {}
    errors = []
    for p in paths:
        errors += check_bank(p, chapters, seen)
    if errors:
        print(f"فيه {len(errors)} مشكلة:")
        for e in errors:
            print("  -", e)
        return 1
    total = 0
    for p in paths:
        with open(p, encoding="utf-8") as f:
            total += len(json.load(f)["questions"])
    print(f"تمام: {len(paths)} ملف، {total} سؤال، مفيش مشاكل.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))

# فحص أسماء السور: كل «آية <اسم> <رقم>» لازم يكون اسم سورة معروف
def check_sura_names(questions, meta_path):
    meta = json.load(open(meta_path, encoding="utf-8"))
    chs = meta["chapters"] if "chapters" in meta else meta["surahs"]
    names = {c["name_arabic"] for c in chs}
    bad = 0
    for q in questions:
        for m in re.finditer(r"(?:آية|سورة)\s+([\u0621-\u064A][\u0621-\u064A ]{1,14}?)\s+([٠-٩]+)", q["question"]):
            nm = m.group(1).strip()
            if nm not in names:
                print("SURA NAME", q["id"], "|", nm)
                bad += 1
    print("sura names checked, bad:", bad)
    return bad
