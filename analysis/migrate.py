#!/usr/bin/env python3
"""What « Pinia with its own API » would make the applications rewrite, file by file.

usage: migrate.py <FO src dir> <BO src dir> [--list]

Ownership: every member a plugin grafts on the store (`store.x =`, `Object.assign(store, {x:`) and every first-level
state key it writes (`state.x =`) belongs to that plugin, which becomes one Pinia store; the Hydra plugin's methods and
`state.items`/`state.endpoints` belong to the Hydra store. Then, for every file outside the plugins, the members it
touches through a variable named `store` (`store.x`, `store.ns.f`, `store.state.k`), the owners they map to, and what a
codemod cannot rewrite on its own: the store passed as a value, `this.store`, computed access, destructuring.
"""
import collections
import os
import re
import sys

EXTS = ('.js', '.ts', '.vue')
PLUGIN_FILES = ('src/store/plugins/', '-plugin.js', 'src/store/index.js', 'components/confirmation/confirmation.js',
                'components/toast/toast.js')
HYDRA = {'storeItem', 'removeItem', 'clearItems', 'getItem', 'fetchItem', 'fetchCollection', 'createItem', 'updateItem',
         'upsertItem', 'deleteItem', 'getRelation', 'getRelations', 'endpoint', 'getItemsByType', 'factory',
         'state.items', 'state.endpoints', 'reconciliate', 'use'}

graft = re.compile(r'(?<![\w$.])store\.([A-Za-z_$][\w$]*)\s*=[^=]')
assign = re.compile(r'Object\.assign\(\s*store\s*,\s*\{\s*([A-Za-z_$][\w$]*)\s*:')
state_write = re.compile(r'(?<![\w$])(?:store\.)?state\.([A-Za-z_$][\w$]*)\s*=[^=>]')
member = re.compile(r'(?<![\w$.])store\.([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?')
# A function of the application that takes the whole store as a parameter (helpers, route guards, classmap)
param = re.compile(r'(?:function\s*[\w$]*\s*|(?<![\w$])(?:async\s*)?)\(([^()]*(?<![\w$.])store(?![\w$.])[^()]*)\)'
                   r'(?:\s*:\s*[^={;]+?)?\s*(?:=>|\{)')
# The whole store passed to a call: a helper, a filter, app.use; useStore() itself is not
call_arg = re.compile(r'(?<![\w$.])(?!useStore\()[\w$.]+\(\s*(?:[^()]*?,\s*)?\{?\s*store(?![\w$.:])')
item_filter = re.compile(r'new\s+\w*Filter\([^)]*\{\s*store\s*\}')
this_store = re.compile(r'this\.store\b')
computed_access = re.compile(r'(?<![\w$.])store\[')
destructure = re.compile(r'\{[^}]+\}\s*=\s*(?:useStore\(\)|store\s*;)')
template_use = re.compile(r'<template>.*(?<![\w$.])store\..*</template>', re.S)
uses_store = re.compile(r'useStore\(|(?<![\w$.])store\.')


def files(tree):
    for dirpath, _, filenames in os.walk(tree):
        for fn in sorted(filenames):
            if fn.endswith(EXTS):
                path = os.path.join(dirpath, fn)
                yield os.path.relpath(path, os.path.dirname(tree)), open(path, encoding='utf-8', errors='replace').read()


def plugin_name(rel):
    return os.path.basename(rel).replace('-plugin.js', '').replace('.js', '')


def analyse(app, tree, listing):
    owners = {k: 'hydra' for k in HYDRA}
    plugin_lines = {}
    sources = list(files(tree))
    for rel, text in sources:
        if not any(p in rel for p in PLUGIN_FILES) or rel.endswith('store/index.js'):
            continue
        name = plugin_name(rel)
        found = [m.group(1) for m in graft.finditer(text)] + [m.group(1) for m in assign.finditer(text)]
        found = [k for k in found if k != 'state']
        keys = set(found) | {f'state.{m.group(1)}' for m in state_write.finditer(text)} - {'state.items'}
        if not keys and 'install(' not in text:
            continue
        plugin_lines[name] = text.count('\n')
        for k in keys:
            owners.setdefault(k, name)

    # Dependencies between plugins: a plugin reading what another one owns
    deps = collections.defaultdict(set)
    for rel, text in sources:
        if not any(p in rel for p in PLUGIN_FILES) or plugin_name(rel) not in plugin_lines:
            continue
        me = plugin_name(rel)
        for m in member.finditer(text):
            key = f'state.{m.group(2)}' if m.group(1) == 'state' else m.group(1)
            owner = owners.get(key)
            if owner and owner != me:
                deps[me].add(owner)

    per_file = []
    unmapped = collections.Counter()
    for rel, text in sources:
        if any(p in rel for p in PLUGIN_FILES) or not uses_store.search(text):
            continue
        touched = collections.Counter()
        for m in member.finditer(text):
            key = f'state.{m.group(2)}' if m.group(1) == 'state' and m.group(2) else m.group(1)
            owner = owners.get(key)
            if owner is None:
                unmapped[key] += 1
                owner = '?'
            touched[owner] += 1
        flags = []
        defs = [m for m in param.finditer(text) if 'useStore' not in m.group(1) and '==' not in m.group(1)]
        if defs:
            flags.append('param')
            helper_defs[app] += len(defs)
        if item_filter.search(text):
            flags.append('filter')
        elif call_arg.search(text):
            flags.append('arg')
        if template_use.search(text):
            flags.append('template')
        if this_store.search(text):
            flags.append('this.store')
        if computed_access.search(text):
            flags.append('store[')
        if destructure.search(text):
            flags.append('destructure')
        if '?' in touched:
            flags.append('unmapped')
        per_file.append((rel, touched, flags))

    print(f'===== {app}')
    print(f'plugins (owners): {len(plugin_lines)}, lines {sum(plugin_lines.values())}')
    sizes = collections.Counter('S <50' if n < 50 else 'M 50-149' if n < 150 else 'L >=150' for n in plugin_lines.values())
    print('plugin sizes:', dict(sizes))
    for name, n in sorted(plugin_lines.items(), key=lambda x: -x[1]):
        print(f'  {name:40s} {n:4d} l  reads from: {", ".join(sorted(deps[name])) or "-"}')
    print(f'files outside the plugins touching the store: {len(per_file)}')
    dist = collections.Counter(len([o for o in t if o != "?"]) for _, t, _ in per_file)
    print('distinct owners per file:', dict(sorted(dist.items())))
    by_owner = collections.Counter()
    for _, t, _ in per_file:
        for o in t:
            by_owner[o] += 1
    print('files per owner:', dict(by_owner.most_common()))
    hydra_only = sum(1 for _, t, f in per_file if set(t) <= {'hydra'} and not f)
    print(f'files touching only Hydra, nothing flagged: {hydra_only}')
    mechanical = {'destructure', 'template', 'filter'}
    clean = sum(1 for _, _, f in per_file if set(f) <= mechanical)
    print(f'files a codemod rewrites alone (no flag, or only {sorted(mechanical)}): {clean}; '
          f'needing a hand (param, arg, unmapped, this.store, store[): {len(per_file) - clean}')
    flag_count = collections.Counter(fl for _, _, f in per_file for fl in f)
    print('flags:', dict(flag_count), f'helper definitions taking the store: {helper_defs[app]}')
    print('unmapped members:', dict(unmapped.most_common(20)))
    if listing:
        for rel, t, f in per_file:
            if f:
                print(f'  {rel}: {dict(t)} {f}')


helper_defs = collections.Counter()
args = [a for a in sys.argv[1:] if not a.startswith('--')]
for app, tree in zip(('FO', 'BO'), args):
    analyse(app, tree, '--list' in sys.argv)
