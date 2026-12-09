#!/usr/bin/env python3
"""Compare two directories of data/meanings files and report every differing cell.

usage: compare-meanings.py OLD_DIR NEW_DIR [--known 2:1,2:181,...]

Files are compared byte for byte first. For every file that differs, the ayah
keys and word cells are listed. With --known, the run fails (exit 1) if any
differing ayah falls outside that list, so a regeneration can only replace the
files when the known spots are the only thing that moved.
"""
import json, os, sys


def main(argv):
    args = [a for a in argv[1:] if not a.startswith('--')]
    known = set()
    for i, a in enumerate(argv[1:]):
        if a == '--known':
            known = {x.strip() for x in argv[2 + i].split(',') if x.strip()}
    if len(args) < 2:
        print(__doc__)
        return 2
    old_dir, new_dir = args[0], args[1]

    changed, identical, total_pos = [], 0, 0
    detail, ayahs = [], set()
    names = sorted(set(os.listdir(old_dir)) | set(os.listdir(new_dir)))
    for f in names:
        if not f.endswith('.json'):
            continue
        o = open(os.path.join(old_dir, f), encoding='utf-8').read()
        n = open(os.path.join(new_dir, f), encoding='utf-8').read()
        if o == n:
            identical += 1
            continue
        O, N = json.loads(o), json.loads(n)
        diffs = []
        keys = list(dict.fromkeys(list(O.keys()) + list(N.keys())))
        for k in keys:
            a, b = O.get(k), N.get(k)
            if a == b:
                continue
            ayahs.add(k)
            if a is None or b is None:
                diffs.append((k, 'key present in one file only', len(a or []), len(b or [])))
                continue
            if len(a) != len(b):
                diffs.append((k, 'cell count', len(a), len(b)))
            for i in range(max(len(a), len(b))):
                x = a[i] if i < len(a) else None
                y = b[i] if i < len(b) else None
                if x != y:
                    diffs.append((k, 'cell %d' % i, (x or '')[:70], (y or '')[:70]))
        changed.append(f)
        total_pos += len(diffs)
        detail.append((f, diffs))

    print('files compared:', identical + len(changed))
    print('files byte-identical:', identical)
    print('files changed:', len(changed), changed)
    print('total differing positions:', total_pos)
    for f, diffs in detail:
        print('== %s : %d positions' % (f, len(diffs)))
        for d in diffs:
            print('   ', d)
    print('ayahs touched:', sorted(ayahs))
    if known:
        outside = sorted(ayahs - known)
        print('known ayahs allowed:', sorted(known))
        print('outside the known list:', outside if outside else 'none')
        print('VERDICT:', 'FAIL - differences outside the known ayahs' if outside else 'PASS - only the known ayahs moved')
        return 1 if outside else 0
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
