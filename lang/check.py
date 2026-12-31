#!/usr/bin/env python3
"""번역이 한국어 원본과 줄마다 맞는지 본다: 묶음별 줄 수, 자리표시. 묶음 표시(#이름)는 원본과 같은 자리에 둔다"""
import pathlib, re, sys
R = pathlib.Path(__file__).parent
def groups(f, key):
    g, o = '', {}
    for l in f.read_text().strip('\n').split('\n'):
        if l.startswith('#'): g = l[1:]
        else: o.setdefault(g, []).append(tuple(l.split('|', 1)) if key else l)
    return o
def ph(t): return sorted(set(re.findall(r'\{(\w+)', t)))
def load():
    K = groups(R/'ko.txt', True); C = (R/'course/ko.txt').read_text().strip().split('\n'); out, bad = {'ko': {**dict(x for g in K.values() for x in g), 'course': C}}, []
    for f in sorted(R.glob('*.txt')):
        n = f.stem
        if n == 'ko': continue
        t = f.read_text().split('\n#course\n'); (R/'.tmp').write_text(t[0]); G = groups(R/'.tmp', False); (R/'.tmp').unlink(); d = {}
        for g, L in K.items():
            M = G.get(g, [])
            if len(M) != len(L): bad.append(f'{n} #{g}: {len(M)}줄, 원본 {len(L)}줄')
            for (k, s), m in zip(L, M):
                d[k] = m
                if ph(s) != ph(m): bad.append(f'{n} {k}: {ph(s)} / {ph(m)} | {m}')
        d['course'] = t[1].strip('\n').split('\n') if len(t) > 1 else []
        if len(d['course']) != len(C): bad.append(f'{n} course: {len(d["course"])}줄, 원본 {len(C)}줄')
        out[n] = d
    return out, bad
if __name__ == '__main__': o, b = load(); print('\n'.join(b) or '모두 맞음', list(o)); sys.exit(bool(b))
