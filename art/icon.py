#!/usr/bin/env python3
"""앱 아이콘: 솔빛 바탕 위 한지 한 장. python3 art/icon.py"""
import json, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).parent; a = json.loads((R/'art.json').read_text()); g = [(0, 0, 9, 0), (1, 1, 5, 1), (2, 0, 2, 0), (0, 2, 7, 0), (2, 2, 3, 1)]; K = 316
body = ''.join(f'<path transform="translate({26+K*(c+.5)} {26+K*(r+.5)}) scale({2.15 if m else 1.8})" d="{a["pen" if m else "print"][d-1]}" fill="{"#1443a6" if m else "#1c1815"}" stroke="{"#1443a6" if m else "none"}" stroke-width="3"/>' for r, c, d, m in g)
grid = ''.join(f'<path d="M{26+K*i} 22V978M22 {26+K*i}H978" stroke="#2a2420" stroke-width="{16 if i in (0,3) else 9}"/>' for i in range(4))
html = f'<body style="margin:0;background:#1f5c49;width:512px;height:512px;overflow:hidden"><div style="position:absolute;inset:54px;filter:drop-shadow(0 10px 12px #0008);overflow:hidden"><div style="position:absolute;inset:0;background:url({a["paper"]}) 30% 30%/760%;border-radius:10px"></div><svg viewBox="0 0 1000 1000" style="position:absolute;inset:0"><rect width="1000" height="1000" fill="#f8f1dd"/>{grid}<rect x="{30+K}" y="{30+K}" width="{K-8}" height="{K-8}" fill="#ffd34d"/>{body}</svg></div>'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for n in (512, 192): q = b.new_page(viewport={'width': 512, 'height': 512}, device_scale_factor=n/512); q.set_content(html); q.wait_for_timeout(300); q.screenshot(path=R.parent/f'docs/icon-{n}.png')
