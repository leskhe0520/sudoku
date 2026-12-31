#!/usr/bin/env python3
"""실제 브라우저로 처음부터 끝까지: 풀기, 메모, 취소, 힌트, 복기, 강의와 문제 전부, 문제 옮기기, 오늘의 문제, 이어 풀기. python3 test/ui.py"""
import pathlib, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; U = (R/'docs/index.html').as_uri(); bad = []
def ok(n, v):
    print('  ' if v else '✗ ', n)
    if not v: bad.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, locale='ko-KR'); g = c.new_page(); g.on('pageerror', lambda e: bad.append('오류 '+str(e))); g.add_init_script('window.__test=x=>window.X=x'); g.goto(U); g.wait_for_timeout(300)
    ev = g.evaluate; J = lambda i, x=None: (x or g).evaluate('i=>document.getElementById(i).click()', i); show = lambda v, x=None: (x or g).evaluate('v=>X.show(v)', v); shut = lambda x=None: (x or g).evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())"); paste = lambda: (shut(), show('home'), g.click("#tiles [data-k='own']"))
    ok('첫 화면은 홈', g.is_visible('#hello') and not g.is_visible('#main')); g.click('[data-h="1"]'); ok('고르면 바로 놀이', g.is_visible('#board') and not g.is_visible('#bar')); ok('뒤로 가면 홈', (g.go_back(), g.wait_for_timeout(200), g.is_visible('#home') and g.is_visible('#hero1'))[-1]); g.click('#menu') if g.is_visible('#menu') else 0
    g.click('#cont'); g.click('#menu'); g.go_back(); g.wait_for_timeout(200); ok('뒤로 가면 창부터 닫힘', g.is_visible('#board') and not g.is_visible('#dmenu')); g.click('#bk'); ok('홈의 작은 판', ev("document.querySelectorAll('#mini path').length") > 20); g.click('#mini')
    say = lambda: g.inner_text('#say')
    def tap(i): q = g.locator('#board').bounding_box(); g.mouse.click(q['x']+q['width']*(.026+.10533*(i % 9+.5)), q['y']+q['height']*(.026+.10533*(i//9+.5)))
    key = lambda d: g.click(f"#pad [data-d='{d}']")
    e = ev('X.G.v.map((x,i)=>x?-1:i).filter(i=>i>=0)'); sol = ev('[...X.SOL]')
    tap(e[0]); w = sol[e[0]] % 9+1; key(w); ok('틀림 세기', ev('X.G.miss') == 1 and '1' in g.inner_text('#miss'))
    g.click('#hint'); ok('틀린 칸 먼저', '고쳐야' in say()); g.click('#undo'); ok('취소', ev(f'X.G.v[{e[0]}]') == 0); g.click('#redo'); ok('다시', ev(f'X.G.v[{e[0]}]') == w); tap(e[0]); ev('0'); g.keyboard.press('Backspace') if ev(f'X.G.v[{e[0]}]') else 0
    if ev(f'X.G.v[{e[0]}]'): tap(e[0]); g.click('#wipe')
    ok('지우기', ev(f'X.G.v[{e[0]}]') == 0)
    g.keyboard.press('Escape'); tap(e[1]); g.click('#note'); key(3); key(7); ok('메모', ev(f'X.G.n[{e[1]}]') == 68); g.click('#note'); J('mfill'); ok('메모 채우기', ev('X.G.v.every((x,i)=>x||X.G.n[i]&1<<X.SOL[i]-1)'))
    g.click('#hint'); g.click('#hmore'); g.click('#hdo'); ok('힌트 적용', ev('X.G.log.at(-1)[4]') == 1 or ev('X.G.full'))
    g.click('#pause'); ok('멈춤', g.is_visible('#cover')); g.click('#resume')
    g.reload(); g.wait_for_timeout(200); ok('새로 고쳐도 이어짐', ev('X.G.log.length') >= 1)
    for i in ev('X.G.v.map((x,i)=>x==X.SOL[i]?-1:i).filter(i=>i>=0)'): g.keyboard.press('Escape'); tap(i); key(sol[i])
    g.wait_for_timeout(1000); ok('완성', g.is_visible('#end')); print('   ', g.inner_text('#end').replace(chr(10), ' ')); g.screenshot(path='/tmp/ui-end.png'); g.click('#endReview'); g.click('#nav [data-n=prev]'); print('   ', say()); ok('복기', '초' in say()); g.screenshot(path='/tmp/ui-review.png'); g.click('#tpc'); g.click('#nav [data-n=next]'); ok('모범 풀이', len(say()) > 15)
    # 여러 칸, 새로 고친 뒤 취소, 추천 단계, 그림, 기록 옮기기
    J('new'); g.click("#kinds [data-k='']"); g.click("#levels [data-l='3']"); q = g.locator('#board').bounding_box(); X = lambda i: (q['x']+q['width']*(.026+.10533*(i % 9+.5)), q['y']+q['height']*(.026+.10533*(i//9+.5)))
    g.mouse.move(*X(0)); g.mouse.down(); [g.mouse.move(*X(i), steps=6) for i in (2, 4, 6)]; g.mouse.up(); ok('문질러 여러 칸', ev('X.multi.size') >= 4 and '칸을 골랐' in say()); key(5); ok('한꺼번에 메모', ev('[0,1,2,3,4,5,6].every(c=>X.G.v[c]||X.G.n[c]&16)')); g.screenshot(path='/tmp/ui-multi.png'); g.reload(); g.wait_for_timeout(300); g.click('#undo'); ok('새로 고친 뒤에도 취소', ev('X.G.n.every(x=>!x)'))
    for i in ev('X.G.v.map((x,i)=>x==X.SOL[i]?-1:i).filter(i=>i>=0)'): g.keyboard.press('Escape'); tap(i); key(ev(f'X.SOL[{i}]'))
    g.wait_for_timeout(1100); ok('잘 풀면 다음은 한 단계 위', '4단계' in g.inner_text('#endNext')); ok('카드가 판을 가리지 않음', ev("document.getElementById('end').getBoundingClientRect().top>=document.getElementById('board').getBoundingClientRect().bottom-2")); g.screenshot(path='/tmp/ui-end2.png')
    with g.expect_download() as dl: g.click('#endShare')
    dl.value.save_as('/tmp/share.png')
    JN = __import__('json'); lib = ev("JSON.parse(localStorage['sudoku.lib']).length"); rec = list(JN.loads(ev("localStorage['sudoku.rec']"))); J('set')
    with g.expect_download() as dl: g.click('#bksave')
    dl.value.save_as('/tmp/bk.json'); c3 = b.new_context(locale='ko-KR', viewport={'width': 390, 'height': 844}); z = c3.new_page(); z.on('pageerror', lambda e: bad.append('오류 '+str(e))); z.add_init_script('window.__test=x=>window.X=x'); z.goto(U); z.click('#set'); z.set_input_files('#bkload', '/tmp/bk.json'); z.wait_for_function("/합쳤/.test(document.getElementById('lmsg2').textContent)"); zl = "JSON.parse(localStorage['sudoku.lib']).length"
    ok('다른 기기로 기록 옮기기', JN.loads(z.evaluate("localStorage['sudoku.rec']")).keys() == set(rec) and z.evaluate(zl) == lib); z.set_input_files('#bkload', '/tmp/bk.json'); z.wait_for_timeout(200); ok('두 번 불러와도 늘지 않음', z.evaluate(zl) == lib)
    z.evaluate("X.mergeBk({app:'sudoku',data:{rec:{'<img>':{n:1,best:1,sum:1,pure:1}},lib:[{id:'<b>',p:'1',v:[]}],days:{a:1},weak:{zz:[1,1,1]}}})"); ok('엉뚱한 기록 거르기', not z.evaluate("X.mergeBk({app:'x'})") and '<' not in z.evaluate("localStorage['sudoku.rec']+localStorage['sudoku.lib']")); z.click('#open'); z.locator('#liblist [data-o]').first.click(); ok('옮긴 판 열기', z.evaluate('X.G.done>1')); c3.close(); show('play')
    g.click('#endNext'); ok('다음 문제 바로 열기', ev('X.G.lv') == 4 and not ev('X.G.done'))
    J('new'); g.click("#kinds [data-k='killer']"); g.locator('#levels button').first.click(); tap(40); ok('킬러 조합: '+say(), '합은' in say())
    # 힌트만으로 모든 단계를 끝까지
    for kd, lv in [('', i) for i in range(1, 11)]+[('mini', 1), ('mini', 4), ('mini', 8), ('pic', 1), ('pic', 3), ('x', 2), ('x', 5), ('x', 9), ('killer', 3), ('killer', 4), ('killer', 6)]:
        J('new'); g.click(f"#kinds [data-k='{kd}']"); g.click(f"#levels [data-l='{lv}']"); n = 0
        while not ev('X.G.done') and n < 400: ev("()=>{for(const i of['hint','hint','hdo'])document.getElementById(i).click()}"); n += 1
        ok(f'{kd or "기본"} {lv}단계 힌트로 완주 {n}걸음, 틀림 {ev("X.G.miss")}', ev('X.G.done') > 1 and ev('X.G.miss') == 0); g.wait_for_timeout(950); g.click('#endReview')
        L = ev("()=>{const o=[];for(const t of['tme','tpc']){document.getElementById(t).click();for(let i=0;i<X.V.S.length;i++){document.querySelector('#nav [data-n=first]').disabled;o.push(X.V.S[i].t())}document.querySelector('#nav [data-n=last]').click()}return o.filter(t=>!t||/undefined|NaN|null|\\{/.test(t)).length}"); ok('   복기 글', L == 0)
    g.wait_for_timeout(1200); w = ev("localStorage['sudoku.weak']"); ok('약점 통계 '+w[:60], len(w) > 20); J('open'); ok('약점 목록', g.locator('#weak button').count() > 0); show('play')
    g.wait_for_function("Object.keys(JSON.parse(localStorage['sudoku.stock']||'{}')).length>5", timeout=60000); ok('새 문제 미리 만들기 '+ev("Object.entries(JSON.parse(localStorage['sudoku.stock'])).map(([k,v])=>k+':'+v.length).join(' ')"), True)
    # 강의 전부와 문제 전부
    J('learn'); ids = ev("[...document.querySelectorAll('[data-l]')].filter(b=>b.closest('#parts')).map(b=>b.dataset.l)"); n = 0
    for i in ids:
        g.click(f"#parts [data-l='{i}']")
        while not ev('!!X.T.end'):
            if ev('X.T.wait'):
                x = ev("()=>{const s=X.T.step;return (s.put[0]||s.del[0])}"); tap(x[0]); key(x[1]); n += 1
                if not ev('X.T.ok'): bad.append(f'강의 {i} {ev("X.T.msg")}'); g.click('[data-a=answer]')
            if '다음' in g.inner_text('#lbtn') or '마치기' in g.inner_text('#lbtn') or '건너' in g.inner_text('#lbtn'): g.click('[data-a=next]')
        g.click('[data-a=home]')
    ok(f'강의 {len(ids)}개, 연습 {n}개', len(ids) == 23)
    for k in ev("[...document.querySelectorAll('[data-b]')].map(b=>b.dataset.b)"):
        g.click(f"[data-b='{k}']"); r = ev("()=>{let n=0,b=0;while(!X.T.end){if(X.T.wait){const s=X.T.step,[c,d]=s.put[0]||s.del[0],q=board.getBoundingClientRect();board.dispatchEvent(new PointerEvent('pointerdown',{clientX:q.left+q.width*(.026+.10533*(c%9+.5)),clientY:q.top+q.height*(.026+.10533*((c/9|0)+.5))}));document.querySelector(`#pad [data-d='${d}']`).click();n++;if(!X.T.ok){b++}}document.querySelector('[data-a=next]').click()}return[n,b]}"); ok(f'문제집 {k} {r}', r[1] == 0); g.click('[data-a=home]')
    g.click("[data-b='xw']"); q = ev("()=>{const i=X.T.st.v.findIndex(x=>!x);return[i,X.SOL[i]]}"); tap(q[0]); key(q[1]); ok('정답 후보를 지우면 막음', '지우면 안' in g.inner_text('#lmsg')); g.click('#bk'); ok('틀린 문제 모음', g.is_visible('#wrongGo'))
    # 옮겨 적기
    P = '530070000600195000098000060800060003400803001700020006060000280000419005000080079'
    paste(); g.fill('#paste', P[:-1]+'8'); g.click('#pasteGo'); ok('잘못된 문제 알림', len(g.inner_text('#dmsg')) > 5); g.fill('#paste', P[:60]); g.click('#pasteGo'); ok('글자 수 알림', '60개' in g.inner_text('#dmsg')); g.fill('#paste', P); g.click('#pasteGo'); ok('붙여 넣기', ev('X.G.p') == P and ev('X.G.src') == 'own')
    paste(); g.click('#hand')
    for i, d in enumerate(P):
        if d != '0': tap(i); key(d)
    g.screenshot(path='/tmp/ui-edit.png'); g.click('#ego'); ok('직접 적기', ev('X.G.mode') == 'play' and ev('X.G.p') == P); print('   ', say())
    # 오늘의 문제, 문제함, 보내기
    J('new'); g.screenshot(path='/tmp/ui-new.png'); shut(); show('home'); g.click('#day button'); d1 = ev('X.G.p'); tap(ev('X.G.v.findIndex(x=>!x)')); key(1); J('open'); g.wait_for_timeout(200); g.screenshot(path='/tmp/ui-lib.png'); ok('문제함', g.locator('#liblist [data-o]').count() >= 10); show('play')
    c2 = b.new_context(locale='ko-KR'); h = c2.new_page(); h.add_init_script('window.__test=x=>window.X=x'); h.goto(U); h.click('#day button'); ok('오늘의 문제는 모두 같음', h.evaluate('X.G.p') == d1); h.goto(U+f'#p95-{P}'); h.reload(); h.wait_for_timeout(200); ok('받은 문제 열기', h.evaluate('X.G.p') == P and '1분 35초' in h.inner_text('#say'))
    J('new'); g.click("#kinds [data-k='killer']"); g.locator('#levels button').first.click(); cg = ev('X.G.cg'); h.goto(U+'#k-'+__import__('urllib.parse', fromlist=['x']).quote(cg)); h.reload(); h.wait_for_timeout(300); ok('킬러 문제 보내기', h.evaluate('X.G.cg') == cg)
    h.set_viewport_size({'width': 1280, 'height': 860}); show('home', h); h.click('#set'); h.click('#skinp'); ok('판 스물두 가지', h.locator('#skins button').count() == 22); h.click('[data-s=sashiko]'); h.wait_for_function("document.getElementById('skinp').textContent.includes('사시코')"); h.click('#dskin [data-close]'); h.reload(); h.wait_for_timeout(300); ok('고른 판 기억', '사시코' in h.inner_text('#skinp')); show('play', h); h.keyboard.press('ArrowRight'); J('mfill', h); h.wait_for_timeout(300); h.screenshot(path='/tmp/ui-slate.png')
    J('learn'); g.screenshot(path='/tmp/ui-course.png'); J('set'); J('reset'); ok('한 번 누르면 묻기만', ev("!!localStorage['sudoku.rec']")); J('reset'); g.wait_for_timeout(200); ok('기록 모두 지우기', not ev("localStorage['sudoku.rec']||localStorage['sudoku.lib']") and g.is_visible('#hello'))
    a = b.new_context(locale='ko-KR', viewport={'width': 390, 'height': 844}).new_page(); a.on('pageerror', lambda e: bad.append('앱 오류 '+str(e))); a.add_init_script("window.__test=x=>window.X=x;window.C=[];window.AndroidApp={share:t=>C.push(['share',t]),file:(...x)=>C.push(['file',...x]),color:c=>C.push(['color',c])}"); a.goto(U); a.wait_for_timeout(200)
    ok('앱: 홈에서 뒤로', a.evaluate('appBack()') is False); show('play', a); J('menu', a); ok('앱: 창 닫고 홈으로', a.evaluate("[appBack(),X.show&&document.body.dataset.view,appBack(),document.body.dataset.view]") == [True, 'play', True, 'home'])
    J('share', a); J('bksave', a); a.wait_for_timeout(300); r = a.evaluate('C'); ok('앱: 보내기와 저장', any(x[0] == 'share' and 'https://leskhe0520.github.io/sudoku/#p' in x[1] for x in r) and any(x[0] == 'file' and x[1].endswith('.json') and len(x[3]) > 20 for x in r) and any(x[0] == 'color' for x in r)); b.close()
print('문제', bad); sys.exit(bool(bad))
