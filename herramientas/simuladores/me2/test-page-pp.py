"""Página local con Playwright para ver el simulador sin WordPress: python3 test-page-pp.py es 1200 salida.png ["js a evaluar" …]"""
import sys, os
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)) + '/../'
rd = lambda p: open(H + p, encoding='utf-8').read()
js = '\n'.join(rd(p) for p in ['comun/kit2.js', 'me1/engine.js', 'me1/comun.js', 'me2/engine-pp.js', 'me2/ui-pp.js'])
css = ''.join(rd(p) for p in ['comun/kit2.css', 'comun/kit2-d.css', 'me1/me1.css', 'me2/pp.css'])
lang = sys.argv[1]; w = int(sys.argv[2]); out = sys.argv[3]; acts = sys.argv[4:]
html = f'<html lang="{lang}"><head><meta charset=utf-8><meta name=viewport content="width=device-width"><style>{css} body{{background:#FAFAF7;margin:0;padding:16px;font-family:Inter,sans-serif}}</style></head><body><div class="sl-sim" data-sim="pp" data-lang="{lang}" data-links="[]"></div><script>{js}</script></body></html>'
open('/tmp/pp.html', 'w', encoding='utf-8').write(html)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': w, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto('file:///tmp/pp.html'); pg.wait_for_timeout(900)
    for a in acts:
        r = pg.evaluate(a); pg.wait_for_timeout(700)
        if r is not None: print('->', r)
    pg.screenshot(path=out, full_page=True); print('errores:', errs); b.close()
