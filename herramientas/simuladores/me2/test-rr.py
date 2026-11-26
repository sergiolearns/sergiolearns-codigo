"""Pruebas del motor de «Regresión y residuos» contra R (lm, hatvalues, rstandard, cooks.distance y el texto de summary).
Uso: python3 test-rr.py   (necesita node y Rscript)"""
import json, subprocess, random
random.seed(105)
cases = [[[40,620],[50,700],[60,760],[60,800],[70,850],[80,930],[90,1010],[110,1210]]]
for _ in range(40):
    n = random.randint(3, 25); a = random.uniform(-50, 50); b = random.uniform(-5, 5); s = random.choice([0.3, 2, 10, 40])
    xs = [round(random.uniform(0, 100), random.choice([0, 1])) for _ in range(n)]
    if len(set(xs)) < 2: xs[0] += 7
    cases.append([[x, round(a + b * x + random.gauss(0, s), random.choice([0, 1, 2]))] for x in xs])
js = r"""const E=require('./engine-rr.js');const C=JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log(JSON.stringify(C.map(P=>{const F=E.fit(P);return {b0:F.b0,b1:F.b1,se0:F.se0,se1:F.se1,t1:F.t1,p0:F.p0,p1:F.p1,s:F.s,r2:F.r2,r2a:F.r2a,F:F.F,pF:F.pF,h:F.h,rs:F.rstd,ck:F.cook,txt:E.summary(F).map(l=>l.s).join('\n')}})))"""
out = json.loads(subprocess.run(['node', '-e', js], input=json.dumps(cases), capture_output=True, text=True, check=True).stdout)
R = r"""library(jsonlite); C <- fromJSON(file('stdin'), simplifyVector = FALSE); o <- lapply(C, function(P) {
x <- sapply(P, function(p) p[[1]]); y <- sapply(P, function(p) p[[2]]); m <- lm(y ~ x); s <- summary(m); k <- coef(s)
list(b0=k[1,1], b1=k[2,1], se0=k[1,2], se1=k[2,2], t1=k[2,3], p0=k[1,4], p1=k[2,4], s=s$sigma, r2=s$r.squared, r2a=s$adj.r.squared, F=unname(s$fstatistic[1]),
pF=unname(pf(s$fstatistic[1],1,s$df[2],lower.tail=FALSE)), h=unname(hatvalues(m)), rs=unname(rstandard(m)), ck=unname(cooks.distance(m)), txt=paste(capture.output(print(s)), collapse='\n')) })
cat(toJSON(o, auto_unbox = TRUE, digits = NA))"""
ref = json.loads(subprocess.run(['Rscript', '-e', R], input=json.dumps(cases), capture_output=True, text=True, check=True).stdout)
bad = tot = 0; txt_ok = 0
def close(a, b): return abs(a - b) <= 1e-9 + 1e-7 * abs(b)
for i, (o, r) in enumerate(zip(out, ref)):
    for k in ['b0','b1','se0','se1','t1','p0','p1','s','r2','r2a','F','pF']:
        tot += 1
        if not close(o[k], r[k]): bad += 1; print('MAL', i, k, o[k], r[k])
    for k in ['h','rs','ck']:
        for a, b in zip(o[k], r[k]):
            tot += 1
            if not close(a, b): bad += 1; print('MAL', i, k, a, b)
    norm = lambda s: '\n'.join(l.rstrip() for l in s.strip().split('\n'))
    if norm(o['txt']) == norm(r['txt']): txt_ok += 1
    elif i < 3 or '-v' in __import__('sys').argv: print('--- texto distinto', i); print(o['txt']); print(r['txt'])
print('numericas:', tot, 'fallos:', bad, '| summary identico a R en', txt_ok, 'de', len(cases))
