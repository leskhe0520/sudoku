#!/usr/bin/env python3
"""한지와 칠판, 찍은 숫자와 손으로 쓴 숫자 → art.json, 아이콘
글꼴은 npm의 @fontsource/hahmlet, @fontsource/nanum-pen-script (둘 다 OFL). python3 art/render_art.py 글꼴폴더"""
import base64, io, json, pathlib, sys
import numpy as np, cv2
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.varLib.instancer import instantiateVariableFont
R = pathlib.Path(__file__).parent; F = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/f'); N = 1200; k = N/1000; M = 26; C = (1000-2*M)/9; rng = np.random.default_rng(5)
def noise(s, o=1): a = rng.normal(0, 1, (max(2, int(N/s))+3,)*2).astype(np.float32); a = cv2.resize(a, (N, N), interpolation=cv2.INTER_CUBIC); return a/a.std()*o
def fibers(n, lo, hi, w, wob):
    """구불구불한 닥 섬유"""
    m = np.zeros((N, N), np.float32)
    for _ in range(n):
        p = rng.uniform(0, N, 2); a = rng.uniform(0, 6.3); L = int(rng.uniform(lo, hi)); q = []
        for _ in range(L): q.append(p.copy()); a += rng.normal(0, wob); p += 7*np.array([np.cos(a), np.sin(a)])
        t = np.zeros((N, N), np.uint8); cv2.polylines(m, [np.int32(np.array(q)*8)], False, float(rng.uniform(.35, 1)), w, cv2.LINE_AA, 3)
    return m
def grid(jit, g=9):
    """줄: 상자 줄은 굵게. 먹이 고르지 않게 묻는다"""
    m = np.zeros((N, N), np.float32)
    C = (1000-2*M)/g
    for i in range(g+1):
      for s in (0, 1):
        big = i % (2 if g == 4 else 3 if g == 9 or s else 2) == 0; t = (7.2 if big else 1.9)*k; x = (M+C*i)*k; a, b = (M-3.4)*k, (1000-M+3.4)*k
        y0, y1, x0, x1 = (a, b, x-t/2, x+t/2) if s else (x-t/2, x+t/2, a, b); q = np.zeros_like(m); cv2.fillPoly(q, [np.int32(np.array([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])*16)], float(1 if big else .74), cv2.LINE_AA, 4); m = np.maximum(m, q)
    return np.clip(m*(1+jit), 0, 1)
def edge(r, amp):
    """손으로 뜬 종이의 가장자리"""
    y, x = np.mgrid[0:N, 0:N].astype(np.float32); q = np.maximum(np.abs(x-N/2), np.abs(y-N/2)); h = N/2-3; dx, dy = np.maximum(np.abs(x-N/2)-(h-r), 0), np.maximum(np.abs(y-N/2)-(h-r), 0); d = np.where((dx > 0) & (dy > 0), np.hypot(dx, dy)+h-r, q)
    return np.clip(h-d+noise(9, amp)+noise(30, amp), 0, 1.6)/1.6
def out(rgb, a, q=82):
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1)*255]).astype(np.uint8), 'RGBA'); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); print(len(b.getvalue())//1024, 'KB'); return im, 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
# 한지: 따뜻한 흰빛, 닥 섬유, 발 자국
h = np.zeros((N, N, 3), np.float32)+np.float32([249, 243, 226]); lum = noise(260, 2.4)+noise(60, 1.5)+noise(7, .9)+noise(1.5, 1.3); lum += .8*np.sin(np.arange(N)[:, None]*2*np.pi/9)
f = cv2.GaussianBlur(fibers(520, 10, 46, 2, .16), (0, 0), .8); g = cv2.GaussianBlur(fibers(170, 6, 30, 2, .22), (0, 0), .7); bark = fibers(26, 2, 6, 2, .3)
h += lum[..., None]+f[..., None]*np.float32([6, 7, 12])-g[..., None]*np.float32([13, 17, 27])-bark[..., None]*np.float32([60, 74, 88])
base, a, ns, A = h, edge(16, .8), noise(5, .1)+noise(40, .07), {}
for g in (9, 6, 4): ink = grid(ns, g); A['paper'+('' if g == 9 else str(g))] = out(base*(1-ink[..., None]*.9)+np.float32([38, 33, 30])*ink[..., None]*.9-(cv2.GaussianBlur(1-a, (0, 0), 7)*42)[..., None], a)[1]
# 칠판: 닦은 분필 자국
s = np.zeros((N, N, 3), np.float32)+np.float32([38, 52, 50]); sm = np.zeros((N, N), np.float32)
for _ in range(60):
    p = rng.uniform(0, N, 2); an = rng.normal(-.5, .35); L = rng.uniform(150, 620); q = p+L*np.array([np.cos(an), np.sin(an)]); cv2.line(sm, tuple(map(int, p)), tuple(map(int, q)), float(rng.uniform(.2, 1)), int(rng.uniform(40, 110)), cv2.LINE_AA)
sm = cv2.GaussianBlur(sm, (0, 0), 24); st = cv2.GaussianBlur(rng.normal(0, 1, (N, N)).astype(np.float32), (0, 0), sigmaX=13, sigmaY=.9); st /= st.std()
s += (sm*(7+2.5*st)+noise(180, 1.6)+noise(1.4, 1.6))[..., None]; a, ns = edge(16, .1), -.12+noise(1.7, .3)+noise(24, .12)
for g in (9, 6, 4): ch = grid(ns, g); A['slate'+('' if g == 9 else str(g))] = out(s*(1-ch[..., None]*.7)+np.float32([226, 230, 218])*ch[..., None]*.7-(cv2.GaussianBlur(1-a, (0, 0), 5)*50)[..., None], a, 78)[1]
def glyphs(path, wght=None, H=100):
    f = TTFont(path)
    if wght and 'fvar' in f: f = instantiateVariableFont(f, {'wght': wght})
    gs, cm, o, hs = f.getGlyphSet(), f.getBestCmap(), [], []
    for d in '123456789': b = BoundsPen(gs); gs[cm[ord(d)]].draw(b); hs.append(b.bounds[3]-b.bounds[1])
    z = H/np.median(hs)
    for d in '123456789':
        b = BoundsPen(gs); g = gs[cm[ord(d)]]; g.draw(b); x0, y0, x1, y1 = b.bounds; p = SVGPathPen(gs, lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')); y = z*(H/(z*(y1-y0)))if 0 else z
        g.draw(TransformPen(p, (y, 0, 0, -y, -y*(x0+x1)/2, y*(y0+y1)/2))); o.append(p.getCommands())
    return o
fd = lambda n, w: next(F.glob(f'fontsource-{n}*/package/files/{n}-latin-{w}-normal.woff2'))
A['print'] = glyphs(fd('hahmlet', 600)); A['pen'] = glyphs(fd('nanum-pen-script', 400))
(R/'art.json').write_text(json.dumps(A, separators=(',', ':'))); print((R/'art.json').stat().st_size//1024, 'KB')
