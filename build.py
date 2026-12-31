#!/usr/bin/env python3
"""web/ + art/ + course/ + lang/ -> docs/index.html (모두 한 파일에 담는다). 번역이 원본과 어긋나면 멈춘다"""
import html, json, pathlib, sys
R = pathlib.Path(__file__).parent; rd = lambda p: (R/p).read_text(); sys.path.insert(0, str(R/'lang')); import check
D, bad = check.load(); assert not bad, '\n'.join(bad)
app = rd('web/app.js')
for k in ('LOGIC', 'LANG', 'LEARN', 'PHOTO', 'SHELL', 'ROOM', 'PWA', 'NET'): app = app.replace(f'/*{k}*/', rd(f'web/{k.lower()}.js'))
secp = rd('vendor/secp256k1.js'); secp = secp[:secp.index('\nexport ')]
app = app.replace('/*SECP*/', 'const SECP=(()=>{'+secp+'\nreturn {schnorr}})();').replace('/*QR*/', rd('vendor/qrcode.js').split('// UTF-8 text')[0])
assert '</script' not in app
tag = lambda i, t: f'<script id="{i}" type="application/json">{t}</script>'
data = [tag('lang', json.dumps(D, ensure_ascii=False, separators=(',', ':'))), tag('digits', rd('web/digits.json')), tag('art', rd('art/art.json')), tag('skin-data', rd('art/skins.json')), tag('animals', rd('art/animals.json')), tag('bank', rd('course/bank.json')), tag('course-data', rd('course/course.json'))]
page = rd('web/page.html').replace('<!--DATA-->', '\n'.join(data)).replace('/*APP*/', app)
O = R/'docs'; O.mkdir(exist_ok=True); (O/'sw.js').write_text(rd('web/sw.js'))
for l, d in D.items(): (O/f'manifest-{l}.json').write_text(json.dumps({'name': d['app'], 'short_name': d['app'], 'description': d['desc'], 'lang': {'zs': 'zh-Hans', 'zt': 'zh-Hant'}.get(l, l), 'id': './', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#1f5c49', 'theme_color': '#1f5c49', 'icons': [{'src': f'icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png', 'purpose': 'any maskable'} for n in (192, 512)]}, ensure_ascii=False))
MIT = '''Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.'''
LIC = [('noble-secp256k1', 'Copyright (c) 2019 Paul Miller (paulmillr.com)\n\n'+MIT), ('QR Code Generator for JavaScript', 'Copyright (c) 2009 Kazuhiko Arase\n\n'+MIT+'\n\nThe word "QR Code" is a registered trademark of DENSO WAVE INCORPORATED.')]+[(n, rd(f'legal/{f}')) for n, f in (('Hahmlet', 'OFL-hahmlet.txt'), ('IBM Plex Sans KR', 'OFL-ibm-plex-sans-kr.txt'), ('Nanum Pen Script', 'OFL-nanum-pen.txt'))]
(O/'licenses.html').write_text('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Open source notices</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="legal.css"></head><body><main><h1>Open source notices</h1>'+''.join(f'<h2>{n}</h2><pre>{html.escape(t.strip())}</pre>' for n, t in LIC)+'</main></body></html>')
for f in ('privacy.html', 'legal.css'): (O/f).write_text(rd('legal/'+f))
(O/'index.html').write_text(page); (O/'.nojekyll').touch(); print(len(page.encode())//1024, 'KB', len(D), '개 언어')
