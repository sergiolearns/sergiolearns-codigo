"""Genera casos-tt.json con Python (otra forma de calcular: scipy brentq si está, si no Newton) para test-tt.js."""
import json, random
try:
    from scipy.optimize import brentq
except Exception:
    brentq = None
def cuota(P, i, n): return P / n if i == 0 else P * i / (1 - (1 + i) ** -n)
def va(C, i, n): return C * n if i == 0 else C * (1 - (1 + i) ** -n) / i
def im_real(rec, pago, n):
    if abs(pago * n - rec) < 1e-9: return 0.0
    f = lambda i: va(pago, i, n) - rec
    if brentq: return brentq(f, 1e-12, 5, xtol=1e-15, maxiter=500)
    i = 0.01
    for _ in range(100):
        h = 1e-7; d = (f(i + h) - f(i - h)) / (2 * h); i -= f(i) / d
    return i
random.seed(144); C = []
fijos = [(1200, 24, 0.072, 'pct', 0, 0), (1200, 24, 0.072, 'pct', 2, 0), (1200, 12, 0, 'eur', 42, 0), (8000, 48, 0.0695, 'pct', 1.5, 0),
         (2400, 12, 0, 'pct', 2.5, 3), (6000, 36, 0.054, 'pct', 0, 0), (18000, 36, 0.048, 'pct', 0, 0), (1800, 18, 0, 'pct', 4, 2)]
for _ in range(400):
    fijos.append((random.choice([500, 1200, 3000, 6000, 15000, 30000]), random.choice([3, 6, 12, 18, 24, 36, 48, 60, 84, 120]),
                  round(random.uniform(0, 0.15), 4), random.choice(['pct', 'eur']), round(random.uniform(0, 4), 2), random.choice([0, 0, 1.5, 3, 9])))
for P, n, tin, apM, ap, g in fijos:
    im = tin / 12; Cq = cuota(P, im, n); a = P * ap / 100 if apM == 'pct' else ap; rec = P - a; pago = Cq + g
    if pago * n < rec: continue
    r = im_real(rec, pago, n); T = (1 + r) ** 12 - 1
    pend = P
    for k in range(n // 2): pend -= Cq - pend * im
    C.append(dict(P=P, n=n, tin=tin, apM=apM, ap=ap, gasto=g, C=Cq, tae=T, tae0=(1 + im) ** 12 - 1, mitad=pend, total=pago * n + a))
json.dump(C, open('casos-tt.json', 'w')); print(len(C), 'casos', 'scipy' if brentq else 'newton')
