#!/usr/bin/env python3
"""세계 여러 나라의 판. 무늬는 SVG로 그리고(크롬으로 옮긴다) 천, 유약, 돌, 나무의 결은 numpy로 입힌다.
python3 art/render_skins.py [이름 …] → docs/skins/이름.webp, 이름6.webp, 이름4.webp, art/skins.json(작은 그림과 색)"""
import base64, io, json, math, pathlib, sys
import numpy as np, cv2
from PIL import Image
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).parent; O = R.parent/'docs/skins'; O.mkdir(exist_ok=True); N = 1200; M = 54; Z = 1000-2*M
class S:
    """판 하나: 색 층(SVG)을 만들 때 쓰는 도구"""
    def __init__(s, g): s.g = g; s.c = Z/g; s.o = []; s.top = []; s.bw, s.bh = (2, 2) if g == 4 else (3, 3 if g == 9 else 2); s.r = np.random.default_rng(11)
    def add(s, *t): s.o += t; return s
    def bg(s, c): return s.add(f'<rect width="1000" height="1000" fill="{c}"/>')
    def field(s, c, r=0): return s.add(f'<rect x="{M}" y="{M}" width="{Z}" height="{Z}" fill="{c}" rx="{r}"/>')
    def boxes(s, f):
        """상자마다 f(x, y, 너비, 높이, 차례, 엇갈림)"""
        w, h = s.c*s.bw, s.c*s.bh
        for j in range(s.g//s.bh):
            for i in range(s.g//s.bw): s.o.append(f(M+i*w, M+j*h, w, h, j*(s.g//s.bw)+i, (i+j) % 2) or '')
        return s
    def cells(s, f):
        for j in range(s.g):
            for i in range(s.g): s.o.append(f(M+i*s.c, M+j*s.c, s.c, i, j))
        return s
    def grid(s, thin, tw, thick, bw, dash='', bdash='', extra=''):
        a = {0: '', 1: ''}
        for i in range(s.g+1):
            p = M+i*s.c; a[i % s.bw == 0] += f'M{p} {M}V{1000-M}'; a[i % s.bh == 0] += f'M{M} {p}H{1000-M}'
        return s.add(f'<path d="{a[0]}" stroke="{thin}" stroke-width="{tw}" stroke-dasharray="{dash}" {extra} fill="none"/><path d="{a[1]}" stroke="{thick}" stroke-width="{bw}" stroke-dasharray="{bdash}" {extra} fill="none" stroke-linecap="square"/>')
    def band(s, tile, corner=None, n=22, a=5, bg=None):
        """둘레 무늬: 45×45 칸 하나(tile(i))를 네 변에 돌려 가며 놓는다. 바깥쪽이 위"""
        z = (1000-2*a)/n
        if bg: s.add(f'<path fill="{bg}" fill-rule="evenodd" d="M{a} {a}H{1000-a}V{1000-a}H{a}zM{a+z} {a+z}V{1000-a-z}H{1000-a-z}V{a+z}z"/>')
        for k in range(4):
            t = ''.join(f'<g transform="translate({a+i*z} {a}) scale({z/45})">{(corner or tile)(i) if i == 0 else tile(i)}</g>' for i in range(n-1)); s.add(f'<g transform="rotate({90*k} 500 500)">{t}</g>')
        return s
    def over(s, *a, **k):
        """결을 입힌 뒤에 얹는 줄"""
        o, s.o = s.o, s.top; s.grid(*a, **k); s.o = o; return s
    def rim(s, c, w, at): return s.add(f'<rect x="{at}" y="{at}" width="{1000-2*at}" height="{1000-2*at}" fill="none" stroke="{c}" stroke-width="{w}"/>')
def petals(n, r, w, c, cx=22.5, cy=22.5, off=0): return ''.join(f'<ellipse cx="{cx}" cy="{cy-r}" rx="{w}" ry="{r}" fill="{c}" transform="rotate({360/n*i+off} {cx} {cy})"/>' for i in range(n))
dot = lambda x, y, r, c: f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
# ── 결 ──
rng = np.random.default_rng(4)
def noise(s, o=1): a = rng.normal(0, 1, (int(N/s)+4,)*2).astype(np.float32); a = cv2.resize(a, (N, N), interpolation=cv2.INTER_CUBIC); return (a/a.std()*o)[..., None]
def streak(sx, sy, o): a = cv2.GaussianBlur(rng.normal(0, 1, (N, N)).astype(np.float32), (0, 0), sigmaX=sx, sigmaY=sy); return (a/a.std()*o)[..., None]
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
def cloth(a, p=5, d=.09, fuzz=5): t = np.sin(xx*2*np.pi/p); u = np.sin(yy*2*np.pi/p); w = np.where(((xx//p+yy//p) % 2) == 0, np.abs(t), np.abs(u)); return a*(1-d+d*1.6*w[..., None])+streak(12, .7, fuzz*.5)+streak(.7, 12, fuzz*.5)+noise(90, 2)
def cracks(n, seed=1):
    r = np.random.default_rng(seed); m = np.ones((N, N), np.uint8)
    for x, y in r.uniform(0, N, (n, 2)): m[int(y), int(x)] = 0
    _, l = cv2.distanceTransformWithLabels(m, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); wob = lambda a: cv2.remap(a.astype(np.float32), xx+noise(26, 4)[..., 0], yy+noise(26, 4)[..., 0], cv2.INTER_NEAREST); l = wob(l); e = ((l != np.roll(l, 1, 0)) | (l != np.roll(l, 1, 1))).astype(np.float32); return cv2.GaussianBlur(e, (0, 0), .8)[..., None]
def gloss(a, k=9): g = np.exp(-(((xx-N*.3)/(N*.42))**2+((yy-N*.18)/(N*.2))**2)); return a+g[..., None]*k+noise(300, 1.5)
def bevel(a, w=10, k=26):
    d = np.minimum.reduce([xx, yy, N-1-xx, N-1-yy]); e = np.clip(1-d/w, 0, 1); lit = np.where((xx+yy) < N, 1, -1); return a+(e*lit*k)[..., None]
def soft(a, s): return cv2.GaussianBlur(a, (0, 0), s)
def knit(a, n=100):
    """색을 뜨개코로"""
    c = cv2.resize(a, (n, n), interpolation=cv2.INTER_AREA); z = N/n; ix, iy = (xx/z).astype(int).clip(0, n-1), (yy/z); u = xx/z-ix; v = iy+np.abs(u-.5)*.9; r = v.astype(int).clip(0, n-1); f = v-v.astype(int); h = np.sqrt(np.clip(1-((u % .5)/.5*2-1)**2, 0, 1))*np.sqrt(np.clip(1-(f*2-1)**2*.8, 0, 1)); return c[r, ix]*(.76+.3*h[..., None])+noise(1.3, 4)
def tesserae(a, z=12.0):
    """색을 돌조각으로"""
    r = np.random.default_rng(3); n = int(N/z)+1; gx, gy = xx/z, yy/z; i, j = gx.astype(int), gy.astype(int); jit = r.uniform(-.1, .1, (n+2, n+2, 2)); u, v = gx-i-.5+jit[j, i, 0], gy-j-.5+jit[j, i, 1]; c = cv2.resize(a, (n+2, n+2), interpolation=cv2.INTER_AREA) if False else a[(((j+.5)*z).astype(int)).clip(0, N-1), (((i+.5)*z).astype(int)).clip(0, N-1)]; d = np.maximum(np.abs(u), np.abs(v)); m = np.clip((.465-d)*14, 0, 1)[..., None]; tone = r.normal(0, 7, (n+2, n+2))[j, i][..., None]; return (c+tone+(u+v)[..., None]*-9)*m+np.float32([206, 192, 166])*(1-m)
def rounded(r):
    h = N/2; dx, dy = np.maximum(np.abs(xx-h+.5)-(h-r), 0), np.maximum(np.abs(yy-h+.5)-(h-r), 0); return np.clip(r-np.hypot(dx, dy)+.5, 0, 1)
def fringe(a0, n=170):
    """위아래 술"""
    return a0
# ── 판 ──  이름: (나라, 어두운 판인가, 글자색, 쓴 글자색, 바탕 빛깔 네 가지, 그리기, 결, 모서리 둥글기)
T = {}
def theme(cc, dark, g, m, css, mat, r=14, **ink):
    def d(f): T[f.__name__] = dict(cc=cc, dark=dark, ink={'g': g, 'm': m, **ink}, css=css, mat=mat, r=r, f=f); return f
    return d
GREEN, WINE, NAVY = ('#1f5c49', '#164535', '#2a6d58', '#4f927c'), ('#6b2130', '#4f1521', '#83303f', '#b06573'), ('#24436f', '#182f52', '#305588', '#5f84b5')

@theme('KR', 0, '#16241f', '#742106', ('#3e6b62', '#2b4f48', '#4d7e74', '#7fafa4'), lambda a: gloss(soft(a, .7)*(1-cracks(900)*.13)+noise(200, 2.5)+noise(3, 1), 16), 26)
def celadon(s):
    """청자: 비취빛 유약, 실금, 상감 구름과 국화"""
    s.bg('#a9c9b6').field('#bcd6c4'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#a8cab5" opacity=".55"/>' if k else '')
    fl = lambda i: petals(8, 6.4, 2.7, '#f6f7ec')+dot(22.5, 22.5, 3.4, '#2c4038'); cl = lambda i: '<path d="M4 27q3-9 11-7 2-9 11-7 8 2 7 9 8-1 9 6-9 4-19 2-10 3-19-3z" fill="none" stroke="#f6f7ec" stroke-width="2.6"/><path d="M13 27q4 3 9 0t10 0" fill="none" stroke="#2c4038" stroke-width="1.7"/>'
    s.band(lambda i: fl(i) if i % 3 == 0 else cl(i), fl, 21); s.rim('#f6f7ec', 2, 7); s.grid('#5d8574', 2, '#29463b', 6.5)
@theme('KR', 0, '#1d1712', '#0e4a9c', ('#1d5b57', '#123f3d', '#28706b', '#569c96'), lambda a: a+streak(30, .8, 3)+noise(120, 3)+noise(2, 2.5), 8)
def dancheong(s):
    """단청: 절과 궁의 처마에 칠한 오방색"""
    s.bg('#1f6d5e').field('#f3e6c6'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#e6d4a4" opacity=".6"/>' if k else '')
    t = lambda i: f'<rect width="45" height="45" fill="{["#1f6d5e", "#a83224"][i%2]}"/>'+''.join(f'<path d="M{22.5-r} 45a{r} {r} 0 0 1 {2*r} 0z" fill="{c}"/>' for r, c in ((22, '#f3e6c6'), (19.6, '#20508f' if i % 2 else '#c23a28'), (15, '#f3e6c6'), (13, '#e8a42c'), (8.5, '#f3e6c6'), (6.5, '#a83224')))+f'<path d="M0 0L9 0 0 9zM45 0L36 0 45 9z" fill="#e8a42c"/>'
    s.band(t, lambda i: '<rect width="45" height="45" fill="#20508f"/>'+petals(8, 9, 4.6, '#f3e6c6')+petals(8, 7.6, 3.2, '#c23a28')+dot(22.5, 22.5, 5, '#e8a42c')); s.rim('#141b18', 3, 6.5); s.grid('#8d6a43', 2.1, '#7a1f16', 7)
@theme('KR', 0, '#2a2126', '#8c1f55', ('#6a4a72', '#4d3454', '#7f5b88', '#a985b2'), lambda a: cloth(a, 4, .07, 7), 6)
def bojagi(s):
    """조각보: 모시 조각을 이은 보자기"""
    P = ['#f4d9d3', '#dfe8cf', '#f6eccb', '#d5e3ec', '#ecd9ea', '#f7e2c0', '#d3e6dd', '#f3e8e4', '#e3dcf0']; s.bg('#c9a7c0')
    s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{P[(i*4+i//3)%9]}"/>')
    D = ['#b8385c', '#e09a35', '#3f7d6b', '#345f94', '#8e4f91', '#d96a3f', '#6d9c4f', '#c9587f']
    s.band(lambda i: f'<rect width="{45}" height="{45}" fill="{D[(i*5+i//3)%8]}"/>'+(f'<path d="M0 0H45L0 45z" fill="{D[(i*3+2)%8]}"/>' if i % 3 == 1 else f'<rect y="22" width="45" height="23" fill="{D[(i*7+4)%8]}"/>' if i % 3 == 2 else '')+'<path d="M1 0V45" stroke="#fff6" stroke-width="2.4"/>'); s.grid('#a08a95', 1.8, '#6d3b57', 5.5); s.grid('#0000', 0, '#fff8', 1.6, '', '7 6')
@theme('JP', 1, '#f6f5ee', '#ffd977', ('#1e3a68', '#142a4e', '#2b4c80', '#5f82b8'), lambda a: cloth(a, 5, .22, 5)+noise(140, 3), 6)
def sashiko(s):
    """사시코: 쪽물 들인 천에 흰 실로 누빈 무늬"""
    s.bg('#1b2f57').field('#20386a'); st = 'fill="none" stroke="#dfe6f2" stroke-width="2.3" stroke-dasharray="6.5 3.6"'
    def asa(x, y, w, h, i, k):
        if not k: return ''
        o = ''; q = w/6
        for a in range(6):
            for b in range(int(round(h/q))): X, Y = x+(a+.5)*q, y+(b+.5)*q; o += f'M{X-q/2} {Y}L{X} {Y-q/2}L{X+q/2} {Y}L{X} {Y+q/2}z'
        return f'<path d="{o}" fill="none" stroke="#9db4dd" stroke-width="1.4" stroke-dasharray="4 3.4" opacity=".42"/>'
    s.boxes(asa); s.band(lambda i: ''.join(f'<path d="M{22.5-r} 44a{r} {r} 0 0 1 {2*r} 0" {st}/>' for r in (22, 15.5, 9)), lambda i: f'<path d="M22.5 3L42 22.5 22.5 42 3 22.5zM22.5 13L32 22.5 22.5 32 13 22.5z" {st}/>', 20); s.grid('#9fb2d6', 1.8, '#f1f3f8', 4.6, '7 5', '15 6')
@theme('CN', 0, '#15233f', '#a81f1f', ('#2b4c86', '#1c3666', '#3a5e9c', '#7494c8'), lambda a: gloss(soft(a, 1.1)*.55+a*.45+noise(5, 1.2), 12), 30)
def porcelain(s):
    """청화백자: 흰 자기에 코발트로 그린 넝쿨"""
    s.bg('#f4f7f8').field('#f8fafa'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#dbe6f2" opacity=".75"/>' if k else '')
    lotus = lambda i: ''.join(f'<path d="M22.5 34Q{22.5+a} {20-b} {22.5+c} {9+d}Q{22.5+a*.2} 20 22.5 34z" fill="{f}" stroke="#1c3f94" stroke-width="1.3"/>' for a, b, c, d, f in ((-22, 0, -18, 10, '#7d9fd8'), (22, 0, 18, 10, '#7d9fd8'), (-13, 4, -9, 2, '#4a73c2'), (13, 4, 9, 2, '#4a73c2'), (0.1, 6, 0, -3, '#2a55b0')))+'<path d="M2 38Q22.5 30 43 38" fill="none" stroke="#1c3f94" stroke-width="2"/>'
    vine = lambda i: '<path d="M0 38Q12 40 18 28T34 14Q42 14 40 22T31 25M45 38Q34 42 28 33" fill="none" stroke="#1c3f94" stroke-width="2.4" stroke-linecap="round"/><path d="M10 34Q4 24 9 16Q17 24 10 34zM38 36Q44 29 40 26Q34 30 38 36z" fill="#4a73c2"/>'
    s.band(lambda i: lotus(i) if i % 2 == 0 else vine(i), lotus, 21); s.rim('#1c3f94', 3.5, 5).rim('#1c3f94', 1.4, 11); s.grid('#6f8fcb', 1.9, '#1c3f94', 6.5)
@theme('IN', 0, '#2b1610', '#0f4f8a', ('#8a3b1e', '#642812', '#a14c2b', '#cf8765'), lambda a: cloth(a+noise(4, 5)*(a.mean(2, keepdims=True) < 190), 4, .06, 5), 4)
def jaipur(s):
    """자이푸르 목판 날염: 나무 도장으로 찍은 꽃"""
    s.bg('#f6e7c8').field('#fbf1da'); bt = lambda x, y, c: petals(5, 4.6, 2.3, c, x, y)+dot(x, y, 1.9, '#d69a2d')
    s.cells(lambda x, y, c, i, j: ''.join(f'<g opacity=".34">{bt(x+a, y+b, "#c2512f")}</g>' for a, b in ((11, 11), (c-11, c-11))) if ((i//s.bw+j//s.bh) % 2) else '')
    pais = lambda i: '<path d="M22 42C6 42 4 24 14 16 22 9 30 8 33 3 37 14 38 24 35 32 33 39 28 42 22 42z" fill="#a8321c"/><path d="M22 36C13 36 12 26 18 21 23 17 27 16 29 13 31 20 31 26 30 30 28 34 26 36 22 36z" fill="#f6e7c8"/>'+petals(6, 3.8, 1.9, '#1d5487', 22.5, 28)
    fl = lambda i: petals(8, 8.4, 4, '#1d5487')+petals(8, 5.4, 2.4, '#f6e7c8')+dot(22.5, 22.5, 4.2, '#d69a2d')+''.join(dot(x, y, 2, '#a8321c') for x, y in ((5, 5), (40, 5), (5, 40), (40, 40)))
    s.band(lambda i: pais(i) if i % 2 else fl(i), fl, 21); s.rim('#a8321c', 3.5, 5); s.grid('#d38f6c', 1.9, '#a8321c', 6)
@theme('ID', 1, '#fbeecd', '#ffd68a', ('#5c3a1e', '#412611', '#734b29', '#a87d55'), lambda a: cloth(a*(1-cracks(260, 5)*.35), 4, .1, 4)+noise(60, 4), 4)
def batik(s):
    """바틱: 밀랍으로 막아 물들인 카웅 무늬"""
    s.bg('#432510').field('#482a15'); kw = lambda x, y, q, c, o=1: f'<g opacity="{o}">'+''.join(f'<ellipse cx="{x}" cy="{y-q*.27}" rx="{q*.15}" ry="{q*.235}" fill="{c}" transform="rotate({45+90*i} {x} {y})"/>' for i in range(4))+dot(x, y, q*.045, c)+'</g>'
    s.cells(lambda x, y, c, i, j: kw(x+c/2, y+c/2, c, '#c98f4d', .17) if ((i//s.bw+j//s.bh) % 2) else '')
    s.band(lambda i: '<rect width="45" height="45" fill="#2e180a"/>'+kw(22.5, 22.5, 45, '#f0d6a0')+''.join(f'<ellipse cx="22.5" cy="10.5" rx="1.5" ry="5" fill="#8a5423" transform="rotate({45+90*a} 22.5 22.5)"/>' for a in range(4)), None, 22); s.rim('#c98f4d', 2.6, 6); s.grid('#a87843', 1.9, '#f0d6a0', 5)
@theme('TR', 0, '#26140f', '#0a3a6e', WINE, lambda a: cloth(a, 7, .2, 9), 2)
def kilim(s):
    """킬림: 양털로 짠 세모와 갈고리"""
    s.bg('#8d1f24').field('#f1e2c4'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#e7cfa0" opacity=".7"/>' if k else ''); C = ['#1d3f66', '#d6902b', '#2f6b57']
    s.band(lambda i: f'<rect width="45" height="45" fill="#a3252a"/><path d="M0 45L22.5 9 45 45z" fill="{C[i%3]}"/><path d="M9 45L22.5 23 36 45z" fill="#f1e2c4"/><path d="M16 45L22.5 34 29 45z" fill="#a3252a"/><path d="M0 0H45V4L33 4 28 9 17 9 12 4H0z" fill="#f1e2c4"/>', lambda i: '<rect width="45" height="45" fill="#1d3f66"/><path d="M22.5 4L41 22.5 22.5 41 4 22.5z" fill="#f1e2c4"/><path d="M22.5 13L32 22.5 22.5 32 13 22.5z" fill="#a3252a"/>'); s.grid('#b08a5a', 2.2, '#8d1f24', 7)
@theme('MA', 0, '#10262b', '#9c3210', ('#11605f', '#0a4546', '#1c7574', '#4fa3a0'), lambda a: gloss(a+noise(34, 5)+noise(6, 2), 14), 4)
def zellige(s):
    """젤리주: 손으로 쪼갠 유약 타일"""
    s.bg('#e9dfc8'); r = s.r; s.cells(lambda x, y, c, i, j: (lambda v, k: f'<rect x="{x+2}" y="{y+2}" width="{c-4}" height="{c-4}" rx="3" fill="rgb({(238 if k else 250)+v},{(240 if k else 246)+v},{(230 if k else 234)+v})"/><path d="M{x+6} {y+8}h{c*.5}" stroke="#fff" stroke-width="2.5" opacity=".7"/>')(int(r.integers(-9, 4)), (i//s.bw+j//s.bh) % 2)); C = ['#0f6f73', '#1c4f9a', '#c8791c', '#2d7f4a']
    star = lambda c, d: f'<rect width="45" height="45" fill="#f4eddb"/><path d="M22.5 1L28.8 9.300000 38 7 35.7 16.2 44 22.5 35.7 28.800000 38 38 28.8 35.7 22.5 44 16.2 35.7 7 38 9.3 28.8 1 22.5 9.3 16.2 7 7 16.2 9.3z" fill="{c}"/><path d="M22.5 12L25.6 19.4 33 22.5 25.6 25.6 22.5 33 19.4 25.6 12 22.5 19.4 19.4z" fill="{d}"/>'+''.join(f'<path d="M{x} {y}h{a}l{-a} {b}z" fill="{d}"/>' for x, y, a, b in ((0, 0, 7, 7), (45, 0, -7, 7), (0, 45, 7, -7), (45, 45, -7, -7)))
    s.band(lambda i: star(C[i % 4], ['#f0c04a', '#f4eddb'][i % 2])); s.grid('#a8b8ac', 2.4, '#0f5358', 7)
@theme('EG', 0, '#2a1a0c', '#083d47', ('#7a5a24', '#573f16', '#93702f', '#c4a262'), lambda a: a+streak(.9, 60, 5)+streak(60, .9, 5)+streak(3, 90, 4)+streak(90, 3, 4)+noise(150, 5), 5)
def papyrus(s):
    """파피루스: 갈대를 엮은 종이와 연꽃"""
    s.bg('#d9b878').field('#e6cd97'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#d8b46f" opacity=".42"/>' if k else '')
    lot = lambda i: '<path d="M22.5 40Q3 30 5 12 14 14 17 22 17 12 22.5 5 28 12 28 22 31 14 40 12 42 30 22.5 40z" fill="#1f7a78" stroke="#2a1a0c" stroke-width="1.6"/><path d="M22.5 38Q15 26 22.5 9 30 26 22.5 38z" fill="#c8492a"/>'; bud = lambda i: '<path d="M22.500 40V26" stroke="#1f5b46" stroke-width="3"/><path d="M22.5 29Q14 21 22.500 8 31 21 22.5 29z" fill="#244f94" stroke="#2a1a0c" stroke-width="1.5"/><path d="M22.5 26Q19 20 22.5 13 26 20 22.5 26z" fill="#e9b93e"/>'
    eye = lambda i: '<path d="M4 23Q22 8 41 22 24 33 4 23z" fill="#f4e6c0" stroke="#2a1a0c" stroke-width="2.6"/><circle cx="22" cy="21.5" r="6" fill="#2a1a0c"/><path d="M4 14Q22 2 42 13M17 30l-2 10M25 30q4 9 12 8" fill="none" stroke="#2a1a0c" stroke-width="2.6"/>'
    s.band(lambda i: [lot, bud][i % 2](i), eye, 21); s.rim('#8c2f1a', 3, 6); s.grid('#a57c40', 1.9, '#4a2c12', 6)
@theme('GR', 0, '#1b2230', '#14539c', ('#2a5d8f', '#1b426a', '#386fa5', '#74a2cf'), None, 5)
def marble(s):
    """대리석: 신전의 돌과 뇌문"""
    s.bg('#eceae4').field('#f6f5f1'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#dfe1e2" opacity=".7"/>' if k else '')
    s.band(lambda i: '<path d="M0 39H39V7H9V28H27V18H18" fill="none" stroke="#1f5f9e" stroke-width="5"/><path d="M39 39H45" stroke="#1f5f9e" stroke-width="5"/>', lambda i: '<rect x="3.5" y="3.5" width="38" height="38" fill="none" stroke="#1f5f9e" stroke-width="5"/>'+petals(8, 6, 2.7, '#c79a3b')); s.rim('#c79a3b', 2.6, 4); s.grid('#a9aba9', 2, '#55606d', 6)
@theme('IT', 0, '#20140f', '#0a3560', ('#7b3f2b', '#582a1b', '#945039', '#c4876f'), lambda a: tesserae(a, 12.0)+noise(160, 3), 3)
def mosaic(s):
    """모자이크: 로마의 바닥을 덮던 돌조각"""
    s.bg('#efe4cc').field('#f6eedb'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#e8d6b4"/>' if k else '')
    s.band(lambda i: '<rect width="45" height="45" fill="#f1e6cf"/><path d="M0 45V33Q0 10 21 10 38 10 38 24 38 34 28 34 21 34 21 27 14 36 24 45z" fill="#1f3c5c"/><rect width="45" height="7" fill="#9c3d24"/>', lambda i: '<rect width="45" height="45" fill="#9c3d24"/><rect x="11" y="11" width="23" height="23" fill="#f1e6cf"/><rect x="17" y="17" width="11" height="11" fill="#1f3c5c"/>', 20); s.grid('#0000', 0, '#7d2f1c', 12); s.over('#8a6a48', 2.6, '#0000', 0)
@theme('PT', 0, '#14223d', '#8a4200', NAVY, lambda a: gloss(soft(a, .9)+noise(70, 2)+noise(4, 1.4)-cracks(420, 9)*9, 12), 3)
def azulejo(s):
    """아줄레주: 벽을 채우는 푸른 타일"""
    s.bg('#f2f4f2'); s.cells(lambda x, y, c, i, j: f'<rect x="{x}" y="{y}" width="{c}" height="{c}" fill="{"#e0eaf4" if (i//s.bw+j//s.bh) % 2 else "#f7f8f5"}"/>'+''.join(f'<path d="M{x+a*c} {y+b*c}m{-13*p} 0a13 13 0 0 {1 if p*q > 0 else 0} {13*p} {-13*q}" fill="none" stroke="#3e6fc0" stroke-width="2" opacity=".3"/>' for a, b, p, q in ((1, 1, 1, 1),)))
    t = lambda i: '<rect width="45" height="45" fill="#f4f6f3"/><path d="M0 0Q22 4 22.5 22.5 4 22 0 0zM45 0Q23 4 22.5 22.5 41 22 45 0zM0 45Q22 41 22.5 22.5 4 23 0 45zM45 45Q23 41 22.5 22.5 41 23 45 45z" fill="#2458ad"/><path d="M4 4Q18 8 20 20 8 18 4 4zM41 4Q27 8 25 20 37 18 41 4zM4 41Q18 37 20 25 8 27 4 41zM41 41Q27 37 25 25 37 27 41 41z" fill="#8fb1e6"/>'+dot(22.5, 22.5, 5.5, '#eeb22f')+''.join(f'<path d="M{x} {y}l5.500 5.500-5.500 5.500-5.500-5.500z" fill="#eeb22f"/>' for x, y in ((22.5, -5.500), (22.5, 39.500), (0, 17), (45, 17)))+'<rect width="45" height="45" fill="none" stroke="#9fb0c8" stroke-width="1"/>'
    s.band(t); s.grid('#8da6cf', 2, '#17408c', 6.5)
@theme('GB', 1, '#fbfaf2', '#ffd873', ('#1f4a3a', '#13352a', '#2c5f4c', '#5f9480'), None, 3)
def tartan(s):
    """타탄: 스코틀랜드 모직 체크. 상자 줄이 곧 체크의 색실이다"""
    s.bg('#17392f'); w, h = s.c*s.bw, s.c*s.bh
    for d in (0, 1):
        for k in range(-1, s.g//(s.bw if d else s.bh)+1):
            q = w if d else h; p = M+k*q; L = lambda a, b, c, o: s.add(f'<rect {"x" if d else "y"}="{p+q*a}" {"width" if d else "height"}="{q*b}" {"height" if d else "width"}="1000" fill="{c}" opacity="{o}"/>'); L(.2, .6, '#0d1d3a', .5); L(.34, .1, '#3f7a5c', .28); L(.56, .1, '#3f7a5c', .28)
    s.grid('#8fb09c', 1.6, '#c8322b', 9, extra='opacity=".92"'); s.grid('#0000', 0, '#f3cf5b', 2.6)
@theme('NO', 0, '#2a1518', '#0b3a5e', ('#7d2530', '#5b1720', '#953541', '#c2737c'), lambda a: knit(a, 120), 10)
def nordic(s):
    """노르딕 니트: 눈꽃을 뜬 털옷"""
    s.bg('#a8202c').field('#f6f0e4'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#ead9c9"/>' if k else ''); u = 1000/120
    st = ['#.#.#', '.###.', '##.##', '.###.', '#.#.#']; sm = ['.', '#', '.']
    for k in range(4):
        q = [(1+a*8+i, 1+j) for a in range(14) for j, row in enumerate(st) for i, ch in enumerate(row) if ch == '#']+[(7+a*8, j) for a in range(14) for j in (1, 3, 5)]
        s.add(f'<g fill="#f6f0e4" transform="rotate({90*k} 500 500)">'+''.join(f'<rect x="{x*u:.2f}" y="{y*u:.2f}" width="{u+.1:.2f}" height="{u+.1:.2f}"/>' for x, y in q)+'</g>')
    s.over('#b98a80', 2.2, '#a8202c', 7)
@theme('GH', 1, '#fff6dc', '#ffd23f', ('#5a4212', '#3e2c08', '#73561c', '#b08e45'), lambda a: cloth(a, 6, .2, 6), 2)
def kente(s):
    """켄테: 띠를 짜서 이은 가나의 천"""
    s.bg('#171310').field('#211b16'); s.boxes(lambda x, y, w, h, i, k: ''.join(f'<rect x="{x}" y="{y+h*j/12}" width="{w}" height="{h/24}" fill="#c9971f" opacity=".13"/>' for j in range(12)) if k else '')
    A = lambda i: '<rect width="45" height="45" fill="#e2a81c"/>'+''.join(f'<rect y="{y}" width="45" height="5" fill="{c}"/>' for y, c in ((4, '#b3231d'), (13, '#171310'), (22, '#1d7a3c'), (31, '#171310'), (39, '#b3231d'))); B = lambda i: '<rect width="45" height="45" fill="#1d7a3c"/>'+''.join(f'<rect x="{22.5-a}" y="{4+j*6.2}" width="{2*a}" height="6.4" fill="{c}"/>' for j, (a, c) in enumerate(((4, '#e2a81c'), (10, '#b3231d'), (16, '#e2a81c'), (16, '#171310'), (10, '#e2a81c'), (4, '#b3231d'))))
    s.band(lambda i: [A, B][i % 2](i), lambda i: '<rect width="45" height="45" fill="#b3231d"/><path d="M8 8h29v29h-29z" fill="#e2a81c"/><path d="M15 15h15v15h-15z" fill="#171310"/>'); s.grid('#8a6d2c', 1.9, '#e2a81c', 6)
@theme('US', 1, '#fbfaf5', '#ffdfa8', ('#2c4a70', '#1c3453', '#3a5d88', '#7396c2'), lambda a: a*(.86+.2*(((xx+yy*1.0) % 6) < 3)[..., None])+streak(.8, 22, 6)+noise(170, 7)+noise(1.2, 5), 12)
def denim(s):
    """데님: 주황 실로 박은 청바지"""
    s.bg('#25406a').field('#28446f'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#1f3a60" opacity=".55"/>' if k else ''); s.grid('#7f9cc6', 1.8, '#1a2f50', 11); d = s.c*0
    for o in (-3.6, 3.6): s.add(f'<g transform="translate({o} {o})">'); s.grid('#0000', 0, '#e79a3c', 2.4, '', '11 5'); s.add('</g>')
    s.rim('#e79a3c', 2.6, 14).add(f'<rect x="21" y="21" width="958" height="958" fill="none" stroke="#e79a3c" stroke-width="2.600" stroke-dasharray="11 5"/>')
    for x in (31, 969):
        for y in (31, 969): s.add(dot(x+1.5, y+2, 13.5, '#0d1a2e'), dot(x, y, 12.5, '#b0713a'), dot(x-1.5, y-1.5, 9, '#d99c5c'), dot(x, y, 4.500, '#7a4a20'))
@theme('MX', 0, '#2b1030', '#0a5a86', ('#8c1f63', '#681347', '#a63178', '#d678ae'), lambda a: a+noise(26, 4)+noise(3, 2)+streak(2, 30, 2), 2)
def picado(s):
    """파펠 피카도: 축제에 거는 오린 종이"""
    s.bg('#fff3c9').field('#fff8e2'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{["#ffe1ec", "#dcf3ee", "#ffe9c4"][i%3]}" opacity=".75"/>' if k else ''); C = ['#d81f72', '#f07d18', '#0f97a0', '#7a3aa6', '#2f9a4a']
    s.band(lambda i: f'<rect width="45" height="45" fill="#fff3c9"/><path d="M0 0H45V34q-5.600 9-11.200 0-5.600 9-11.300 0-5.600 9-11.300 0-5.600 9-11.200 0z" fill="{C[i%5]}"/>'+petals(6, 6, 2.7, '#fff3c9', 22.5, 18)+dot(22.5, 18, 2.6, C[(i+2) % 5])+''.join(f'<path d="M{x} 7l3.200 3.200-3.200 3.200-3.200-3.200zM{x} 24l3.200 3.200-3.200 3.200-3.200-3.200z" fill="#fff3c9"/>' for x in (6.5, 38.5)), lambda i: f'<rect width="45" height="45" fill="{C[0]}"/>'+petals(8, 8.5, 3.900, '#ffd23f')+petals(8, 5.5, 2.4, '#f07d18')+dot(22.5, 22.5, 3.6, '#fff3c9')); s.grid('#d9a9b8', 2, '#c2185b', 6)
@theme('RU', 1, '#ffeec2', '#ffc0a6', ('#6d1a17', '#4d0f0d', '#85302b', '#b9665f'), lambda a: gloss(a+noise(200, 2)+streak(40, 2, 1.500), 15), 24)
def khokhloma(s):
    """호흘로마: 검은 옻칠에 금빛 풀과 붉은 열매"""
    s.bg('#120c0a').field('#1a1210'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#3a1410" opacity=".6"/>' if k else '')
    leaf = lambda i: '<path d="M0 36Q14 40 22 24T45 12" fill="none" stroke="#e8b33a" stroke-width="3"/><path d="M9 34Q4 20 14 10 20 24 9 34zM30 18Q26 34 40 40 43 26 30 18z" fill="#e8b33a"/><path d="M22 24q-2-10 5-16" stroke="#e8b33a" stroke-width="2" fill="none"/>'+dot(29, 8, 5.6, '#d42a1c')+dot(27.5, 6.500, 1.700, '#ffb7a0')+dot(18, 37, 4.6, '#d42a1c'); fl = lambda i: petals(6, 8.5, 5.200, '#d42a1c')+petals(6, 5, 2, '#e8b33a')+dot(22.5, 22.5, 4.200, '#e8b33a')
    s.band(lambda i: fl(i) if i % 4 == 0 else leaf(i), fl, 21); s.rim('#e8b33a', 3, 6); s.grid('#8d6420', 1.8, '#e8b33a', 5)
@theme('WS', 0, '#25130a', '#0a4236', ('#6e4325', '#4f2d15', '#885633', '#b98a63'), lambda a: a+streak(25, 2, 5)+streak(2, 25, 4)+noise(90, 6)+noise(3, 3), 7)
def tapa(s):
    """타파: 나무껍질을 두드려 만든 남태평양의 천"""
    s.bg('#caa06c').field('#e6cba0'); s.boxes(lambda x, y, w, h, i, k: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#d9b27b" opacity=".6"/>' if k else ''); K = '#3a1c0d'
    a = lambda i: f'<rect width="45" height="45" fill="#d9b27b"/><path d="M0 0L22.5 22.500 0 45zM45 0L22.5 22.500 45 45z" fill="{K}"/><path d="M4 12L14.500 22.500 4 33zM41 12L30.500 22.500 41 33z" fill="#b5652e"/>'; b = lambda i: f'<rect width="45" height="45" fill="{K}"/>'+petals(4, 11, 5, '#e6cba0', off=45)+petals(4, 7, 2.300, '#b5652e', off=45); c = lambda i: '<rect width="45" height="45" fill="#d9b27b"/>'+''.join(f'<path d="M0 {y}L11.250 {y-7} 22.500 {y} 33.750 {y-7} 45 {y}" fill="none" stroke="{K}" stroke-width="3.500"/>' for y in (12, 22, 32, 42))
    s.band(lambda i: [a, b, c][i % 3](i), b); s.grid('#a4763f', 2.1, K, 6.5)

def fin(name, a, g):
    if name == 'marble':
        v = np.zeros((N, N), np.float32); w = noise(260, 1)[..., 0]+noise(90, .45)[..., 0]+noise(30, .16)[..., 0]
        for q, z in ((.0, .016), (1.0, .010), (-1.1, .012), (.5, .006)): v += np.exp(-((w-q)/z)**2)*(.5+.5*np.clip(noise(120, 1)[..., 0], -1, 1))
        a = a-(cv2.GaussianBlur(v, (0, 0), 1.3)*34)[..., None]*np.float32([1, .95, .85])-(cv2.GaussianBlur(v, (0, 0), 12)*16)[..., None]+noise(2, 1.200); return gloss(a, 6)
    if name == 'tartan': t = ((xx+yy) % 8 < 4)[..., None]; return a*(.86+.22*t)+streak(.7, 9, 3)+streak(9, .7, 3)
    return T[name]['mat'](a)
if __name__ == '__main__':
    want = sys.argv[1:] or list(T); J = R/'skins.json'; D = json.loads(J.read_text()) if J.exists() else {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = b.new_page(viewport={'width': N, 'height': N})
        for n in want:
            t = T[n]
            for g in (9, 6, 4):
                s = S(g); t['f'](s); pg.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="{N}" height="{N}" viewBox="0 0 1000 1000" style="display:block">{"".join(s.o)}</svg>'); a = np.array(Image.open(io.BytesIO(pg.screenshot())).convert('RGB')).astype(np.float32); a = fin(n, a, g)
                if s.top: pg.set_content(f'<body style="margin:0;background:#0000"><svg xmlns="http://www.w3.org/2000/svg" width="{N}" height="{N}" viewBox="0 0 1000 1000" style="display:block">{"".join(s.top)}</svg>'); v = np.array(Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA')).astype(np.float32); k = v[..., 3:]/255; a = a*(1-k)+(v[..., :3]+noise(3, 6))*k
                a = bevel(a, 9, 20)
                im = Image.fromarray(np.dstack([np.clip(a, 0, 255), rounded(t['r'])*255]).astype(np.uint8), 'RGBA'); f = O/f'{n}{"" if g == 9 else g}.webp'; im.save(f, quality=74, method=6); f.stat().st_size > 130000 and im.save(f, quality=48, method=6)
                if g == 9: q = io.BytesIO(); im.crop((0, 0, 560, 560)).resize((150, 150), Image.LANCZOS).save(q, 'WEBP', quality=72, method=6)
            D[n] = {'cc': t['cc'], 'dark': t['dark'], 'M': M, 'ink': t['ink'], 'css': t['css'], 'th': 'data:image/webp;base64,'+base64.b64encode(q.getvalue()).decode()}; print(n, (O/f'{n}.webp').stat().st_size//1024, 'KB', len(q.getvalue()), flush=True)
        b.close()
    D = {k: D[k] for k in T if k in D}; J.write_text(json.dumps(D, separators=(',', ':')))
