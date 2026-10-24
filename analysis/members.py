#!/usr/bin/env python3
"""Inventory of the store members the applications touch: `store.<key>` and `store.<ns>.<key>(`.

Counts occurrences and files per key, for FO and BO, split between the store's own
setup (src/store/**, plus the two component plugins) and the rest of the application.
"""
import collections
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
TREES = {'FO': os.path.join(ROOT, 'fo-src', 'src'), 'BO': os.path.join(ROOT, 'bo-src', 'src')}
EXTS = ('.js', '.ts', '.vue')
PLUGIN_FILES = ('src/store/', 'components/confirmation/confirmation.js', 'components/toast/toast.js')

member = re.compile(r'(?<![\w$])store\.([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?(\s*\()?')

for name, tree in TREES.items():
    occ = collections.Counter()
    files = collections.defaultdict(set)
    example = {}
    for dirpath, _, filenames in os.walk(tree):
        for fn in filenames:
            if not fn.endswith(EXTS):
                continue
            path = os.path.join(dirpath, fn)
            rel = os.path.relpath(path, os.path.dirname(tree))
            where = 'plugin' if any(p in rel for p in PLUGIN_FILES) else 'app'
            text = open(path, encoding='utf-8', errors='replace').read()
            for m in member.finditer(text):
                first, second, call = m.group(1), m.group(2), m.group(3)
                if first == 'state':
                    key = f'state.{second}' if second else 'state'
                elif second and not call:
                    key = f'{first}.{second}'
                elif second:
                    key = f'{first}.{second}()'
                elif call:
                    key = f'{first}()'
                else:
                    key = first
                k = (key, where)
                occ[k] += 1
                files[k].add(rel)
                if k not in example:
                    line = text.count('\n', 0, m.start()) + 1
                    example[k] = f'{rel}:{line}'
    print(f'===== {name}')
    keys = sorted({k for k, _ in occ}, key=lambda k: -sum(occ[(k, w)] for w in ('app', 'plugin')))
    for key in keys:
        a, p = occ[(key, 'app')], occ[(key, 'plugin')]
        fa, fp = len(files[(key, 'app')]), len(files[(key, 'plugin')])
        ex = example.get((key, 'app')) or example.get((key, 'plugin'))
        print(f'{key:45s} app {a:4d}o/{fa:3d}f  plugins {p:4d}o/{fp:3d}f  {ex}')
