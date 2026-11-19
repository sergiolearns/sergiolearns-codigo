import sys
from playwright.sync_api import sync_playwright
H='/home/claude/sim/'
js=''.join(open(H+p).read() for p in ['comun/kit2.js','md/engine-tv.js','md/comun-md.js','md/ui-tv.js'])
css=''.join(open(H+p).read() for p in ['comun/kit2.css','comun/kit2-d.css','ag/ag.css','md/tv.css'])
lang=sys.argv[1]; w=int(sys.argv[2]); out=sys.argv[3]; acts=sys.argv[4:] 
html=f'<html lang="{lang}"><head><meta charset=utf-8><meta name=viewport content="width=device-width"><style>{css} body{{background:#FAFAF7;margin:0;padding:16px;font-family:Inter}}</style></head><body><div class="sl-sim" data-sim="tv" data-lang="{lang}" data-links="[]"></div><script>{js}</script></body></html>'
open('/tmp/tv.html','w').write(html)
with sync_playwright() as p:
  b=p.chromium.launch(); pg=b.new_page(viewport={'width':w,'height':900})
  errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
  pg.goto('file:///tmp/tv.html'); pg.wait_for_timeout(800)
  for a in acts: pg.evaluate(a); pg.wait_for_timeout(700)
  pg.screenshot(path=out,full_page=True); print('errores:',errs); b.close()
