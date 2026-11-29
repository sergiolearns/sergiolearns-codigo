// node test-tt.js casos-tt.json : compara el motor con los casos de Python (casos-tt.py)
const E = require('./engine-tt.js'), C = require('./' + (process.argv[2] || 'casos-tt.json'));
let n = 0, bad = 0; const near = (a, b, t) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
for (const c of C) {
  const o = E.calc(c), mitad = o.cuadro[Math.floor(c.n / 2)][4];
  for (const [k, a, b, t] of [['C', o.C, c.C, 1e-9], ['tae', o.tae, c.tae, 1e-7], ['tae0', o.tae0, c.tae0, 1e-12], ['mitad', mitad, c.mitad, 1e-8], ['total', o.total, c.total, 1e-9]]) {
    n++; if (!near(a, b, t)) { bad++; if (bad < 6) console.log('MAL', k, a, b, JSON.stringify(c)); }
  }
}
// el cuadro termina en 0 y la suma de amortizaciones es el importe
for (const c of C.slice(0, 50)) { const o = E.calc(c), R = o.cuadro; n += 2; if (Math.abs(R[R.length - 1][4]) > 1e-6) bad++; const s = R.slice(1).reduce((a, r) => a + r[3], 0); if (Math.abs(s - c.P) > 1e-6) bad++; }
console.log(n, 'comparaciones,', bad, 'fallos');
