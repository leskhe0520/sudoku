#!/usr/bin/env python3
"""인쇄 숫자 인식기를 훈련한다: 20×20 → 144 → 10(0은 숫자 아님). python3 tools/train_digits.py 글꼴폴더 → web/digits.json"""
import base64, glob, json, os, pathlib, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
rng = np.random.default_rng(3); T = sorted(glob.glob(sys.argv[1]+'/*.ttf')); fam = sorted({os.path.basename(f).split('-latin')[0] for f in T}); hold = set(fam[::7]); print(len(T), '글꼴, 시험용', sorted(hold))
def norm(m):
    """글자만 잘라 20×20 가운데 놓는다. web/photo.js의 norm과 같은 일"""
    ys, xs = np.nonzero(m > 110); 
    if len(ys) < 12: return None
    m = m[ys.min():ys.max()+1, xs.min():xs.max()+1]; h, w = m.shape; s = 18/max(h, w); m = cv2.resize(m, (max(1, round(w*s)), max(1, round(h*s))), interpolation=cv2.INTER_AREA); o = np.zeros((20, 20), np.float32); y, x = (20-m.shape[0])//2, (20-m.shape[1])//2; o[y:y+m.shape[0], x:x+m.shape[1]] = m; return o/255
def aug(im):
    a = rng.normal(0, .07); sh = rng.normal(0, .1); sx, sy = rng.uniform(.82, 1.18, 2); A = np.array([[np.cos(a)*sx, -np.sin(a)+sh, 0], [np.sin(a), np.cos(a)*sy, 0]], np.float32); c = 48; A[:, 2] = [c-A[0, 0]*c-A[0, 1]*c, c-A[1, 0]*c-A[1, 1]*c]
    im = cv2.warpAffine(im, A, (96, 96)); h = int(rng.integers(24, 60)); z = cv2.resize(im, (h, h), interpolation=cv2.INTER_AREA).astype(np.float32); z = cv2.GaussianBlur(z, (0, 0), rng.uniform(.2, .9)); z += rng.normal(0, rng.uniform(0, 22), z.shape); z = cv2.resize(z, (56, 56), interpolation=cv2.INTER_LINEAR); t = rng.uniform(80, 165)
    if rng.random() < .8: z = np.clip((z-t)*rng.uniform(2, 9)+128, 0, 255)
    n, lab, st, _ = cv2.connectedComponentsWithStats((z > 110).astype(np.uint8), connectivity=8)
    if n > 1: z = np.where(lab == 1+np.argmax(st[1:, 4]), z, 0)
    return norm(z.astype(np.float32))
def data(fonts, per):
    X, Y = [], []
    for f in fonts:
        F = ImageFont.truetype(f, 66)
        for d in range(1, 10):
            im = Image.new('L', (96, 96)); ImageDraw.Draw(im).text((48, 48), str(d), 255, F, 'mm'); im = np.array(im)
            for _ in range(per):
                v = aug(im)
                if v is not None: X.append(v.ravel()); Y.append(d)
    for _ in range(len(X)//12):   # 숫자가 아닌 것: 줄 조각, 얼룩
        im = np.zeros((96, 96), np.uint8); k = rng.integers(3)
        if k == 0: p = rng.integers(8, 88, 4); cv2.line(im, (int(p[0]), int(p[1])), (int(p[0]+rng.integers(-60, 60)), int(p[1])), 255, int(rng.integers(3, 9)))
        elif k == 1: cv2.ellipse(im, (48, 48), (int(rng.integers(8, 34)), int(rng.integers(8, 34))), float(rng.uniform(0, 180)), 0, 360, 255, -1)
        else: a, b = rng.integers(20, 76, 2); cv2.line(im, (int(a), 10), (int(a), 86), 255, 6); cv2.line(im, (10, int(b)), (86, int(b)), 255, 6)
        v = aug(im)
        if v is not None: X.append(v.ravel()); Y.append(0)
    return np.array(X, np.float32), np.array(Y)
tr = [f for f in T if os.path.basename(f).split('-latin')[0] not in hold]; te = [f for f in T if f not in tr]
Xt, Yt = data(te, 12); H = 144; W = [rng.normal(0, .06, (400, H)).astype(np.float32), np.zeros(H, np.float32), rng.normal(0, .15, (H, 10)).astype(np.float32), np.zeros(10, np.float32)]; m = [0*w for w in W]; v = [0*w for w in W]; t = 0
def fwd(X): h = np.maximum(X@W[0]+W[1], 0); z = h@W[2]+W[3]; z -= z.max(1, keepdims=True); p = np.exp(z); return h, p/p.sum(1, keepdims=True)
for ep in range(36):
    if ep % 3 == 0: X, Y = data(tr, 22)
    o = rng.permutation(len(X)); lr = .002*(.5+.5*np.cos(np.pi*ep/36))+2e-5
    for i in range(0, len(o), 128):
        b = o[i:i+128]; h, p = fwd(X[b]); g = p.copy(); g[np.arange(len(b)), Y[b]] -= 1; g /= len(b); gh = (g@W[2].T)*(h > 0); G = [X[b].T@gh+1e-4*W[0], gh.sum(0), h.T@g+1e-4*W[2], g.sum(0)]; t += 1
        for j in range(4): m[j] = .9*m[j]+.1*G[j]; v[j] = .999*v[j]+.001*G[j]**2; W[j] = W[j]-lr*(m[j]/(1-.9**t))/(np.sqrt(v[j]/(1-.999**t))+1e-8)
    if ep % 5 == 0 or ep == 35: p = fwd(Xt)[1]; print(ep, '처음 보는 글꼴', round(float((p.argmax(1) == Yt).mean()), 4), flush=True)
s = [float(np.abs(w).max()/127) for w in W]; q = [np.round(w/k).astype(np.int8) for w, k in zip(W, s)]; W = [a.astype(np.float32)*k for a, k in zip(q, s)]; print('줄인 뒤', round(float((fwd(Xt)[1].argmax(1) == Yt).mean()), 4))
out = {'h': H, 's': [round(x, 7) for x in s], 'w': [base64.b64encode(a.tobytes()).decode() for a in q]}; f = pathlib.Path(__file__).parent.parent/'web/digits.json'; f.write_text(json.dumps(out)); print(f.stat().st_size//1024, 'KB')
