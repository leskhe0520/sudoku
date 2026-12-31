#!/usr/bin/env python3
"""세 사람이 함께 풀기: 같은 문제 열기, 겨루기 진도, 나눠 풀기, 새로 고침, 나가기. node test/fake_broker.js를 먼저 켠다(npm의 aedes ws)"""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; bad = []
class Q(http.server.SimpleHTTPRequestHandler): log_message = lambda *a: None
S = http.server.ThreadingHTTPServer(('127.0.0.1', 8123), functools.partial(Q, directory=R/'docs')); threading.Thread(target=S.serve_forever, daemon=True).start(); U = 'http://127.0.0.1:8123/'
def ok(n, v): print('  ' if v else '✗ ', n); None if v else bad.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); P = []
    for n, loc in (('가', 'ko-KR'), ('B', 'en-US'), ('C', 'ja-JP')):
        c = b.new_context(viewport={'width': 390, 'height': 844}, locale=loc); g = c.new_page(); g.on('pageerror', lambda e: bad.append(str(e))); g.add_init_script("window.__test=x=>window.X=x;window.__brokers=['ws://127.0.0.1:9001'];window.__relays=[];window.__ice=[]"); P.append(g)
    A, B, C = P; A.goto(U); A.click('#net'); A.fill('#nick', '은석'); url = A.input_value('#addr'); A.screenshot(path='/tmp/room-inv.png'); A.click('#nin'); print(url); B.goto(url); C.goto(url)
    for g in P: g.wait_for_function('X.RM&&X.RM.net.peers().size==2', timeout=20000)
    ok('셋이 모임', '3' in A.inner_text('#tstat')); g = lambda x: x.evaluate('X.G.p+(X.G.cg||"")+X.G.k')
    A.evaluate("document.getElementById('new').click()"); A.click("#kinds [data-k='killer']"); A.click("#levels [data-l='4']"); 
    for x in (B, C): x.wait_for_function('X.G.net', timeout=8000)
    ok('모두 같은 킬러 문제', g(A) == g(B) == g(C) and A.evaluate('X.G.k') == 'killer')
    B.evaluate("document.getElementById('new').click()"); B.click("#kinds [data-k='']"); B.click("#levels [data-l='1']"); A.wait_for_function("X.G.k==''"); ok('누구나 새 문제', g(A) == g(B))
    fill = """n=>{const e=X.G.v.map((x,i)=>x==X.SOL[i]?-1:i).filter(i=>i>=0).slice(0,n);for(const c of e){const q=board.getBoundingClientRect(),[x,y]=X.cellXY(c);dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));board.dispatchEvent(new PointerEvent('pointerdown',{clientX:q.left+q.width*x,clientY:q.top+q.height*y}));document.querySelector(`#pad [data-d='${X.SOL[c]}']`).click()}}"""
    B.evaluate(fill, 20); A.wait_for_function("/[1-9]\\d?%/.test(document.getElementById('seats').innerText)", timeout=8000); A.screenshot(path='/tmp/room-race.png'); ok('폰에서 숫자판이 보임', A.evaluate("document.getElementById('pad').getBoundingClientRect().bottom<=innerHeight")); ok('겨루기 진도', True); ok('겨루기는 판이 따로', A.evaluate('X.G.log.length') == 0); B.evaluate(fill, 99)
    A.wait_for_function("/완성/.test(document.getElementById('say').textContent)", timeout=8000); ok('먼저 끝낸 사람 알림: '+A.inner_text('#say'), True)
    A.click("#menu"); A.click("#mnet"); A.click("#modes [data-m='coop']"); A.evaluate("document.getElementById('new').click()"); A.click("#kinds [data-k='mini']"); A.click("#levels [data-l='2']"); B.wait_for_function('X.G.co&&X.G.k=="mini"', timeout=8000); C.wait_for_function('X.G.co')
    A.evaluate(fill, 4); B.wait_for_function('X.G.log.length>=4', timeout=8000); B.evaluate(fill, 4); A.wait_for_function('X.G.log.length>=8'); A.screenshot(path='/tmp/room-coop.png'); same = lambda x, y: x.evaluate('X.G.v.join("")') == y.evaluate('X.G.v.join("")'); ok('나눠 풀기: 판이 같음', same(A, B))
    B.reload(); B.wait_for_function('X.RM&&X.RM.net.peers().size==2&&X.G.co', timeout=20000); B.wait_for_timeout(500); ok('새로 고쳐도 이어짐', same(A, B)); C.evaluate(fill, 99)
    for x in P: x.wait_for_function('X.G.done>1', timeout=9000)
    ok('셋 다 완성', True); ok('바로 이어진 기기 '+str(A.evaluate('X.RM.net.info()')), True); C.click('#endReview'); C.evaluate("document.getElementById('tout').click()"); A.wait_for_function('X.RM.net.peers().size==1', timeout=20000); ok('나가기', True); b.close()
print('문제', bad); sys.exit(bool(bad))
