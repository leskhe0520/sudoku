#!/usr/bin/env python3
"""언어마다: 기기 언어 알아채기, 빠진 문장, 화면 넘침. python3 test/lang.py [그림 폴더]"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; O = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/lang'); O.mkdir(exist_ok=True); bad = []
LOC = {'ko': 'ko-KR', 'en': 'en-GB', 'ja': 'ja-JP', 'zs': 'zh-CN', 'zt': 'zh-TW', 'es': 'es-MX', 'pt': 'pt-BR', 'fr': 'fr-CA', 'de': 'de-AT', 'it': 'it-IT', 'ru': 'ru-RU', 'tr': 'tr-TR', 'vi': 'vi-VN', 'id': 'id-ID', 'th': 'th-TH'}
CUT = """()=>{const o=[],v=innerWidth;if(document.documentElement.scrollWidth>v)o.push('가로 넘침');for(const e of document.querySelectorAll('button,h1,h2,h3,p,b,label,td,th')){const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;if(e.closest('dialog')&&!e.closest('dialog[open]'))continue;if(r.right>v+1||r.left<-1||(e.tagName=='BUTTON'&&e.scrollWidth>e.clientWidth+1))o.push((e.id||e.className||e.tagName)+':'+e.textContent.slice(0,24))}
 for(const e of document.querySelectorAll('button b,button span,h1,h2,h3,button:not(:has(*))')){if(!e.offsetWidth||e.closest('dialog:not([open])')||/[\\u0e00-\\u9fff\\uac00-\\ud7af]/.test(e.textContent))continue;for(const n of e.childNodes)if(n.nodeType==3)for(const m of n.data.matchAll(/\\p{L}{4,}/gu)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);if(r.getClientRects().length>1&&r.getBoundingClientRect().height>r.getClientRects()[0].height*1.5){o.push('낱말 잘림 '+m[0])}}}
 const t=document.body.innerText;const m=t.match(/\\{\\w+[^}]*\\}|undefined|NaN/);if(m)o.push('글 '+m[0]);if(document.documentElement.lang!='ko'&&/[가-힣]/.test(t.replace('한국어','')))o.push('한글 '+t.replace('한국어','').match(/.{0,8}[가-힣]+.{0,8}/)[0]);return o}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for l, loc in LOC.items():
        for w, h in ((360, 740), (320, 600), (844, 390), (1280, 800)):
            c = b.new_context(viewport={'width': w, 'height': h}, locale=loc, has_touch=w < 900); g = c.new_page(); g.on('pageerror', lambda e: bad.append((l, str(e)))); g.add_init_script('window.__test=x=>window.X=x'); g.goto((R/'docs/index.html').as_uri()); g.wait_for_timeout(250)
            chk = lambda n: [bad.append((l, w, n, x)) for x in g.evaluate(CUT)]
            if g.evaluate('X.L') != l: bad.append((l, '알아채기', g.evaluate('X.L')))
            chk('첫 화면'); g.screenshot(path=O/f'{l}-{w}-home.png') if w in (320, 360) else 0; g.evaluate("X.show('prefs')"); chk('설정'); g.screenshot(path=O/f'{l}-prefs.png') if w == 360 else 0; g.evaluate("X.show('stats')"); chk('기록'); g.evaluate("X.show('play')"); chk('놀이')
            for i in ('hint', 'hint'): g.evaluate("i=>document.getElementById(i).click()", i)
            chk('힌트'); g.screenshot(path=O/f'{l}-{w}.png') if w in (360, 1280) else 0
            g.evaluate("document.getElementById('new').click()"); chk('새 문제'); g.evaluate("document.querySelector('#kinds [data-k=killer]').click()"); chk('킬러 고르기'); g.evaluate("document.querySelector('#kinds [data-k=pic]').click()"); chk('그림 고르기'); g.evaluate("document.querySelector('#kinds [data-k=killer]').click()"); g.screenshot(path=O/f'{l}-new.png') if w == 360 else 0; g.evaluate("document.querySelector('#levels button').click()"); g.evaluate("document.getElementById('hint').click();document.getElementById('hint').click()"); chk('킬러 힌트')
            g.evaluate("document.getElementById('menu').click()"); chk('메뉴'); g.evaluate("document.getElementById('dmenu').close();document.getElementById('skinb').click()"); g.wait_for_timeout(60); chk('판 고르기'); g.screenshot(path=O/f'{l}-skins.png') if w == 360 else 0; g.evaluate("document.getElementById('dskin').close()")
            g.evaluate("()=>{for(let i=0;i<300&&!X.G.done;i++)for(const k of['hint','hint','hdo'])document.getElementById(k).click()}"); g.wait_for_timeout(1050); chk('완성'); g.screenshot(path=O/f'{l}-end.png') if w == 360 else 0
            g.evaluate("document.getElementById('open').click()"); chk('기록2'); g.evaluate("X.show('home');document.getElementById('net').click()"); chk('함께'); g.evaluate("document.getElementById('dnet').close();document.getElementById('learn').click()"); chk('강의')
            for i in ('rule', 'chain', 'xyw'): g.evaluate("i=>document.querySelector(`[data-l='${i}']`).click()", i); chk('강의 '+i); g.screenshot(path=O/f'{l}-lesson.png') if w == 360 and i == 'chain' else 0; g.evaluate("document.querySelector('[data-a=next]').click()"); chk('강의2 '+i); g.evaluate("document.getElementById('bk').click()")
            # 모든 기술의 문장
            r = g.evaluate("""()=>{const o=[];for(const k of [...document.querySelectorAll('[data-b]')].map(e=>e.dataset.b)){document.querySelector(`[data-b='${k}']`).click();for(let i=0;i<4;i++){for(const s of[X.say(X.T.step.n),X.say(X.T.step.t)])if(/[{}]|undefined|NaN/.test(s)||X.L!='ko'&&/[가-힣]/.test(s))o.push(s);document.querySelector('[data-a=next]').click()}document.getElementById('bk').click()}return o}""") if w == 360 else []
            [bad.append((l, '문장', x)) for x in r[:3]]; c.close()
        print(l, len(bad), flush=True)
    b.close()
seen = set(); [print(x) for x in bad if not (str(x) in seen or seen.add(str(x)))]; sys.exit(bool(bad))
