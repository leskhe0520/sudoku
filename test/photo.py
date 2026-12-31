#!/usr/bin/env python3
"""사진 읽기: 글꼴, 기울기, 원근, 그림자, 흐림, 잡음을 섞은 가짜 사진을 읽혀 본다. python3 test/photo.py 글꼴폴더"""
import glob, json, pathlib, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; rng = np.random.default_rng(8); F = sorted(glob.glob(sys.argv[1]+'/*.ttf')); BK = [p for a in json.loads((R/'course/bank.json').read_text())[''].values() for p in a]; O = pathlib.Path('/tmp/photo'); O.mkdir(exist_ok=True); tot = err = miss = lost = quiet = 0; N = 40
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = b.new_page(locale='ko-KR'); g.add_init_script('window.__test=x=>window.X=x'); g.goto((R/'docs/index.html').as_uri())
    for k in range(N):
        pz = BK[rng.integers(len(BK))]; f = F[rng.integers(len(F))]; W = 1100; im = Image.new('L', (W, 1400), 246); d = ImageDraw.Draw(im); x0, y0, c = 130, 300, 93; ft = ImageFont.truetype(f, int(rng.integers(52, 68))); tf = ImageFont.truetype(f, 30)
        for i in range(10): t = 7 if i % 3 == 0 else 2; d.line([x0+i*c, y0, x0+i*c, y0+9*c], 25, t); d.line([x0, y0+i*c, x0+9*c, y0+i*c], 25, t)
        for i, ch in enumerate(pz):
            if ch != '0': d.text((x0+(i % 9+.5)*c, y0+(i//9+.5)*c), ch, 25, ft, 'mm')
        for j in range(5): d.text((130, 60+j*42), 'Sudoku 123456789 daily puzzle number 48', 60, tf)
        for j in range(4): d.text((130, 1200+j*42), 'Fill the grid so that every row holds 1 to 9', 60, tf)
        a = np.array(im); s = rng.uniform(-70, 70, (4, 2)); src = np.float32([[0, 0], [W, 0], [0, 1400], [W, 1400]]); dst = np.float32(src*.9+[90, 100]+s); a = cv2.warpPerspective(a, cv2.getPerspectiveTransform(src, dst), (1280, 1600), borderValue=int(rng.integers(40, 200))).astype(np.float32)
        yy, xx = np.mgrid[0:1600, 0:1280]; a *= (.55+.45*np.clip((xx*rng.uniform(-1, 1)/1280+yy*rng.uniform(-1, 1)/1600)+.6, 0, 1)); a = cv2.GaussianBlur(a, (0, 0), rng.uniform(.6, 2)); a += rng.normal(0, rng.uniform(2, 9), a.shape); q = O/f'{k}.jpg'; cv2.imwrite(str(q), np.clip(a, 0, 255).astype(np.uint8), [1, 70])
        g.evaluate("document.getElementById('down').showModal()"); g.set_input_files('#cam', str(q)); g.wait_for_function("X.G.mode=='edit'||/찾지/.test(document.getElementById('dmsg').textContent)", timeout=20000)
        if g.evaluate("X.G.mode!='edit'"): lost += 1; print('판을 못 찾음', k); g.evaluate("document.getElementById('down').close()"); continue
        v, un = g.evaluate('[X.G.v,X.G.unsure]'); w = [i for i in range(81) if v[i] != int(pz[i])]; tot += sum(x != '0' for x in pz); err += len(w); quiet += len([i for i in w if i not in un])
        if w: print(k, pathlib.Path(f).stem[:26], [(pz[i], v[i], i in un) for i in w][:6])
        if k == 0: g.set_viewport_size({'width': 390, 'height': 900}); g.screenshot(path='/tmp/photo.png')
        g.evaluate("document.getElementById('ecancel').click()")
    b.close()
print(f'사진 {N}장, 판을 못 찾음 {lost}, 숫자 {tot}개 가운데 틀림 {err}개({100*err/max(1,tot):.2f}%), 그중 노란 표시도 없음 {quiet}개'); sys.exit(lost > 1 or err/max(1, tot) > .02)
