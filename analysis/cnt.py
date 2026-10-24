#!/usr/bin/env python3
"""Count regex matches (multi-line) in the exported FO and BO src trees.

usage: cnt.py <label> <regex> [--list] [--exclude <substr>]
prints: label | FO files/occ | first example | BO files/occ | first example
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
TREES = {'FO': os.path.join(ROOT, 'fo-src', 'src'), 'BO': os.path.join(ROOT, 'bo-src', 'src')}
EXTS = ('.js', '.ts', '.vue', '.mjs')

args = sys.argv[1:]
label, pattern = args[0], args[1]
listing = '--list' in args
excludes = [args[i + 1] for i, a in enumerate(args) if a == '--exclude']
rx = re.compile(pattern, re.M | re.S)

out = [label]
for name, tree in TREES.items():
    files = 0
    occ = 0
    example = ''
    hits = []
    for dirpath, _, filenames in os.walk(tree):
        for fn in sorted(filenames):
            if not fn.endswith(EXTS):
                continue
            path = os.path.join(dirpath, fn)
            rel = os.path.relpath(path, os.path.dirname(tree))
            if any(e in rel for e in excludes):
                continue
            with open(path, encoding='utf-8', errors='replace') as fh:
                text = fh.read()
            found = list(rx.finditer(text))
            if not found:
                continue
            files += 1
            occ += len(found)
            for m in found:
                line = text.count('\n', 0, m.start()) + 1
                snippet = ' '.join(m.group(0).split())[:90]
                hits.append(f'{rel}:{line}: {snippet}')
            if not example:
                example = hits[-len(found)]
    out.append(f'{name} {files}f/{occ}o')
    out.append(example)
    if listing:
        print(f'--- {name}')
        for h in hits:
            print('  ' + h)
print(' | '.join(out))
