#!/usr/bin/env python3
"""앱에 넣을 글꼴: 번역에 나오는 글자와 기본 글자만 골라 docs/fonts/에 둔다. python3 art/fonts.py 글꼴폴더(@fontsource 꾸러미를 푼 곳)"""
import glob, pathlib, sys
from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont
R = pathlib.Path(__file__).resolve().parent.parent; F = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/f'); O = R/'docs/fonts'; O.mkdir(exist_ok=True); T = R/'.fonts'; T.mkdir(exist_ok=True)
want = set(map(chr, range(0x20, 0x250)))|set('–—‘’“”…·×≠→↘↙✓⋮')|set(''.join(p.read_text() for p in (R/'lang').rglob('*.txt')))
# 이름과 지난 문장에 자주 쓰는 한글(KS X 1001의 2,350자)도 넣는다
for a in range(0xB0, 0xC9):
    for b in range(0xA1, 0xFF): want.add(bytes((a, b)).decode('euc-kr', 'ignore') or ' ')
for out, pkg, w, parts in (('head', 'hahmlet', 800, ('latin', 'latin-ext', 'vietnamese', 'korean')), ('text', 'ibm-plex-sans-kr', 400, ('latin', 'latin-ext', 'korean')), ('bold', 'ibm-plex-sans-kr', 600, ('latin', 'latin-ext', 'korean'))):
    fs, seen = [], set()
    for p in parts:
        f = TTFont(next(iter(F.rglob(f'{pkg}-{p}-{w}-normal.woff2')))); keep = {ord(c) for c in want if len(c) == 1} & set(f.getBestCmap()) - seen; seen |= keep
        if not keep: continue
        o = subset.Options(); o.layout_features = ['kern', 'tnum', 'lnum'] if p == 'latin' else []; o.hinting = False; o.notdef_outline = True; o.name_IDs = ['*']; s = subset.Subsetter(o); s.populate(unicodes=keep); s.subset(f); f.flavor = None
        for t in ('vhea', 'vmtx', 'VORG', 'STAT', 'fvar', 'gvar', 'avar', 'HVAR', 'MVAR', 'BASE', 'GDEF') + (() if p == 'latin' else ('GSUB', 'GPOS')):
            if t in f: del f[t]
        n = T/f'{out}-{p}.ttf'; f.save(n); fs.append(str(n))
    m = Merger().merge(fs); m.flavor = 'woff2'; m.save(O/f'{out}.woff2'); print(out, len(seen), (O/f'{out}.woff2').stat().st_size//1024, 'KB')
for x in T.iterdir(): x.unlink()
T.rmdir()
