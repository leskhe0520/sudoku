#!/usr/bin/env python3
"""여러 화면 크기와 방향에서 넘침과 배치를 확인한다. python3 test/sizes.py [그림 폴더]"""
import pathlib, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; O = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/sizes'); O.mkdir(exist_ok=True); bad = []
SZ = {'phone-s': (360, 640), 'phone': (390, 844), 'phone-s-land': (640, 360), 'phone-land': (844, 390), 'phone-xl-land': (932, 430), 'fold': (884, 1104), 'tab': (820, 1180), 'tab-land': (1180, 820), 'mini-land': (1024, 768), 'square': (700, 650), 'laptop': (1366, 680), 'desk': (1280, 860), 'wide': (1920, 1000), 'thin': (320, 600)}
JS = """()=>{const v=innerWidth,h=innerHeight,q=s=>document.querySelector(s).getBoundingClientRect(),b=q('#board'),o=[];for(const e of document.querySelectorAll('button,b,p,h1,h2,h3,label,time')){const r=e.getBoundingClientRect();if(r.width&&(r.right>v+1||r.left<-1))o.push(e.id||e.textContent.slice(0,12))}
 return{over:document.documentElement.scrollWidth-v,tall:document.documentElement.scrollHeight-h,out:o,board:Math.round(b.width),sq:Math.abs(b.width-b.height)<2,boardIn:b.bottom<=h+1&&b.top>=-1,pad:q('#pad').bottom<=h+1,key:Math.round(q('#pad button').width)}}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for n, (w, h) in SZ.items():
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 1200, locale='ko-KR'); g = c.new_page(); g.on('pageerror', lambda e: bad.append(str(e))); g.add_init_script('window.__test=x=>window.X=x'); g.goto((R/'docs/index.html').as_uri()); g.wait_for_timeout(300)
        for v in ('home', 'learn', 'stats', 'prefs'): g.evaluate('v=>X.show(v)', v); r = g.evaluate(JS); bad.append((n, v, r['over'], r['out'])) if r['over'] > 0 or r['out'] else 0; g.wait_for_timeout(230); g.screenshot(path=O/f'{n}-{v}.png')
        g.evaluate("X.show('play')"); g.wait_for_timeout(250)
        g.evaluate("()=>{const c=X.G.v.findIndex(x=>!x),r=board.getBoundingClientRect();board.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+r.width*X.cellXY(c)[0],clientY:r.top+r.height*X.cellXY(c)[1]}));document.querySelector(`#pad [data-d='${X.SOL[c]}']`).click()}"); g.wait_for_timeout(800)
        r = g.evaluate(JS); print(n, w, h, r); g.screenshot(path=O/f'{n}.png')
        if r['over'] > 0 or r['out'] or r['tall'] > 0 or not r['boardIn'] or not r['sq'] or not r['pad']: bad.append((n, r))
        g.click('#fill') if g.locator('#fill').is_visible() else 0; g.click('#hint'); g.click('#hint'); g.wait_for_timeout(300); g.screenshot(path=O/f'{n}-hint.png')
        ov = g.evaluate("(()=>{const m=document.getElementById('mid');return m.scrollHeight-m.clientHeight})()"); print('   힌트가 넘친 높이', ov) if ov > 1 else 0; g.evaluate("X.show('learn')"); g.click('[data-l=xyw]'); g.click('[data-a=next]'); g.wait_for_timeout(200); g.screenshot(path=O/f'{n}-learn.png'); o = g.evaluate('document.documentElement.scrollWidth-innerWidth')
        if o > 0: bad.append((n, 'learn', o))
        c.close()
    b.close()
print('문제', bad); sys.exit(bool(bad))
