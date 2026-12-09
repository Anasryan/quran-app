#!/usr/bin/env python3
"""Build data/meanings/*.json from the Tafsir Center word-meaning database.

Source: Tafsir Center (tafsir.net), CC BY 4.0.
Database: huggingface.co/datasets/tafsircenter/tafsir-mcp-data -> quran.db
  tables: word_content_rasm(surahNo, ayahNo, wordNo, word, rasm)
          word_content_meaning(surahNo, ayahNo, wordNo, meaning)

Alignment is word by word. Each of our words is matched to the publisher word
with the same normalised spelling, so the publisher's wordNo is never used as
an index into our word list. The publisher counts the basmala as word 1 of 2:1
and splits a handful of words differently from us; indexing by wordNo is what
put the meanings on the wrong words before.

usage: build-meanings.py QURAN_DB QURAN_DIR OUT_DIR
  QURAN_DIR  directory holding NNN.json files (verses[].n, .t, .words)
  OUT_DIR    where the generated meanings files are written
"""
import sqlite3, json, re, os, sys

MARKS = re.compile('[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06E5\u06E6\u08F0-\u08FF\u06DD]')
def norm(w):
    w = MARKS.sub('', str(w or ''))
    w = re.sub('[\u0623\u0625\u0622\u0671]', '\u0627', w)
    w = w.replace('\u0649', '\u064A').replace('\u0626', '\u064A').replace('\u0624', '\u0648').replace('\u0629', '\u0647')
    return re.sub('[^\u0621-\u064A]', '', w)


def load_publisher(db_path):
    con = sqlite3.connect(db_path)
    pub_w = {}
    for s, a, wn, word in con.execute("select surahNo, ayahNo, wordNo, word from word_content_rasm"):
        pub_w.setdefault((s, a), []).append((wn, word))
    pub_m = {}
    for s, a, wn, m in con.execute("select surahNo, ayahNo, wordNo, meaning from word_content_meaning"):
        pub_m[(s, a, wn)] = m
    con.close()
    return pub_w, pub_m

def align(ours, pubs):
    """ours: list of our word strings; pubs: list of (wordNo, publisher word).
    Returns list, one entry per our word: list of publisher wordNo values."""
    A = [norm(w) for w in ours]
    B = [norm(w) for (_, w) in pubs]
    n, m = len(A), len(B)
    NEG = -10**6
    dp = [[NEG] * (m + 1) for _ in range(n + 1)]
    bk = [[None] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = 0
    def better(i, j, sc, op):
        if sc > dp[i][j]:
            dp[i][j] = sc; bk[i][j] = op
    for i in range(n + 1):
        for j in range(m + 1):
            if dp[i][j] == NEG:
                continue
            sc = dp[i][j]
            if i < n and j < m:
                better(i + 1, j + 1, sc + (5 if A[i] == B[j] else 1), ('pair', i, j, 1, 1))
            if i < n and j + 1 < m and A[i] == B[j] + B[j + 1]:
                better(i + 1, j + 2, sc + 6, ('mergePub', i, j, 1, 2))
            if i < n and j + 2 < m and A[i] == B[j] + B[j + 1] + B[j + 2]:
                better(i + 1, j + 3, sc + 6, ('mergePub', i, j, 1, 3))
            if i + 1 < n and j < m and A[i] + A[i + 1] == B[j]:
                better(i + 2, j + 1, sc + 6, ('mergeOur', i, j, 2, 1))
            if i + 2 < n and j < m and A[i] + A[i + 1] + A[i + 2] == B[j]:
                better(i + 3, j + 1, sc + 6, ('mergeOur', i, j, 3, 1))
            if j < m:
                better(i, j + 1, sc + 0, ('skipPub', i, j, 0, 1))
            if i < n:
                better(i + 1, j, sc + 0, ('skipOur', i, j, 1, 0))
    out = [[] for _ in range(n)]
    i, j = n, m
    while i or j:
        op, oi, oj, di, dj = bk[i][j]
        if op in ('pair', 'mergePub'):
            out[oi].extend([pubs[oj + k][0] for k in range(dj)])
        elif op == 'mergeOur':
            out[oi].extend([pubs[oj][0]])
        i, j = i - di, j - dj
    return out

def build(quran_dir, pub_w, pub_m):
    res = {}
    for s in range(1, 115):
        q = json.load(open(os.path.join(quran_dir, '%03d.json' % s), encoding='utf-8'))['verses']
        per = {}
        for v in q:
            a = v['n']
            ours = v.get('words') or v['t'].split()
            pubs = sorted(pub_w.get((s, a), []))
            groups = align(ours, pubs)
            cells = []
            for g in groups:
                txt = ' '.join((pub_m.get((s, a, wn)) or '').strip() for wn in g).strip()
                cells.append(txt)
            per['%d:%d' % (s, a)] = cells
        res[s] = per
    return res


def main(argv):
    if len(argv) != 4:
        print(__doc__)
        return 2
    db_path, quran_dir, out_dir = argv[1:4]
    pub_w, pub_m = load_publisher(db_path)
    os.makedirs(out_dir, exist_ok=True)
    data = build(quran_dir, pub_w, pub_m)
    for s, per in data.items():
        with open(os.path.join(out_dir, '%03d.json' % s), 'w', encoding='utf-8') as fh:
            fh.write(json.dumps(per, ensure_ascii=False))
    print('generated %d files into %s' % (len(data), out_dir))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
