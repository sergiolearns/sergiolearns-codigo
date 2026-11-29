"""Página local con Playwright para ver «Monta el balance» sin WordPress: python3 test-page.py es 1200 claro salida.png ["js" …]"""
import sys, os
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)) + '/../'
rd = lambda p: open(H + p, encoding='utf-8').read()
js = '\n'.join(rd(p) for p in ['comun/kit2.js', 'ep/card-ep.js', 'ep/engine-mb.js', 'ep/ui-mb.js'])
css = ''.join(rd(p) for p in ['comun/kit2.css', 'comun/kit2-d.css', 'me1/me1.css', 'ep/mb.css'])
lang, w, tema, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]; acts = sys.argv[5:]
html = f'''<html lang="{lang}"><head><meta charset=utf-8><meta name=viewport content="width=device-width"><style>{css} body{{background:#FAFAF7;margin:0;padding:16px;font-family:Inter,sans-serif}}</style>
<script>localStorage.clear();localStorage.setItem('sl_entorno_tema','{tema}')</script></head><body><div class="sl-sim" data-sim="mb" data-lang="{lang}" data-links='[{{"u":"#","t":"Diagnóstico","d":"La teoría","i":"book"}}]'></div><script>{js}</script></body></html>'''
open('/tmp/mb.html', 'w', encoding='utf-8').write(html)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = b.new_page(viewport={'width': w, 'height': 900}, has_touch=w < 700)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto('file:///tmp/mb.html'); pg.wait_for_timeout(900)
    for a in acts:
        if a.startswith('drag:'):
            s, d = a[5:].split('>'); c = pg.locator(s).first.bounding_box(); z = pg.locator(d).first.bounding_box()
            pg.mouse.move(c['x'] + 10, c['y'] + 10); pg.mouse.down(); pg.mouse.move(c['x'] + 40, c['y'] + 30, steps=4); pg.mouse.move(z['x'] + 30, z['y'] + 20, steps=8); pg.mouse.up(); pg.wait_for_timeout(500); continue
        r = pg.evaluate(a); pg.wait_for_timeout(700)
        if r is not None: print('->', r)
    pg.screenshot(path=out, full_page=True); print('errores:', errs); b.close()
