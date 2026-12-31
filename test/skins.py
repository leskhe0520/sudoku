#!/usr/bin/env python3
"""판마다: 줄과 숫자가 맞는지, 글자가 잘 보이는지(대비). python3 test/skins.py [그림 폴더]"""
import io, pathlib, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; O = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/skins'); O.mkdir(exist_ok=True); bad = []
lin = lambda v: np.where(v <= .04045, v/12.92, ((v+.055)/1.055)**2.4); lum = lambda a: (lin(np.asarray(a, float)/255)*[.2126, .7152, .0722]).sum(-1)
hexc = lambda h: [int(h[i:i+2], 16) for i in (1, 3, 5)]; cr = lambda a, b: (max(a, b)+.05)/(min(a, b)+.05)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ko-KR'); g.on('pageerror', lambda e: bad.append(str(e))); g.add_init_script('window.__test=x=>window.X=x'); g.goto((R/'docs/index.html').as_uri()); g.wait_for_timeout(300)
    g.evaluate("X.show('play')"); K = g.evaluate('X.SKINS')
    for k in K:
        g.evaluate('k=>X.setSkin(k)', k); g.wait_for_timeout(120); ink = g.evaluate('k=>X.INK[k]', k); g.keyboard.press('Escape'); q = g.locator('#board').bounding_box()
        shot = lambda: np.array(Image.open(io.BytesIO(g.screenshot(clip=q))).convert('RGB'))
        g.evaluate("document.getElementById('mk').style.visibility='hidden'")
        def cell(im, c): x, y = g.evaluate('c=>X.cellXY(c)', c); h = im.shape[0]; r = int(h*.034); a = lum(im[int(y*h)-r:int(y*h)+r, int(x*h)-r:int(x*h)+r].reshape(-1, 3)); return np.percentile(a, 8 if not dark else 92)
        dark = lum(hexc(ink['g'])) > .4; im = shot(); base = min(cr(lum(hexc(ink['g'])), cell(im, c)) for c in range(81)); mine = min(cr(lum(hexc(ink['m'])), cell(im, c)) for c in range(81)); note = min(cr(lum(hexc(ink['n'])), cell(im, c)) for c in range(81))
        # 고른 칸, 같은 줄, 같은 숫자
        c0 = g.evaluate("X.G.v.findIndex(x=>x)"); x, y = g.evaluate('c=>X.cellXY(c)', c0); g.mouse.click(q['x']+q['width']*x, q['y']+q['height']*y); g.wait_for_timeout(180); im = shot(); sel = min(cr(lum(hexc(ink['g'])), cell(im, c)) for c in range(81)); selm = min(cr(lum(hexc(ink['m'])), cell(im, c)) for c in range(81)); seen = cr(cell(im, c0), cell(im, g.evaluate("X.G.v.findIndex((x,i)=>!x&&i>40)")))
        g.evaluate("document.getElementById('mk').style.visibility=''"); g.screenshot(path=O/f'{k}.png'); bg = cr(1, lum(hexc(g.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()"))))
        print(f'{k:10} 글자 {base:4.1f} 쓴 글자 {mine:4.1f} 메모 {note:4.1f} | 표시 위 {sel:4.1f} {selm:4.1f} | 고른 칸 구별 {seen:3.1f} | 바탕 {bg:4.1f}')
        if base < 4.5 or mine < 3.5 or note < 3 or sel < 3.5 or selm < 3 or bg < 4.5: bad.append(k)
    b.close()
print('문제', bad); sys.exit(bool(bad))
