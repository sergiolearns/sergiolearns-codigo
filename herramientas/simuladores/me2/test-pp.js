// node test-pp.js casos.json  -> compara el motor con los valores de R (test-pp.py los genera con webR o Rscript)
var E = require('./engine-pp.js'), C = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8')), bad = 0, n = 0;
function eq(a, b, what) { n++; if (!(Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)))) { bad++; if (bad < 12) console.log('FALLO', what, a, b); } }
C.bb.forEach(function (c) { var po = E.post('bb', { a: c.a, b: c.b }, { n: c.n, x: c.x }, 0.95);
  eq(po.lo, c.lo, 'qbeta lo'); eq(po.hi, c.hi, 'qbeta hi'); eq(po.med, c.med, 'qbeta med'); eq(E.D.beta.pdf(c.t, po.a, po.b), c.d, 'dbeta'); eq(E.D.beta.cdf(c.t, po.a, po.b), c.p, 'pbeta');
  c.pred.forEach(function (v, k) { eq(E.predBB(k, 10, po.a, po.b), v, 'predBB'); }); });
C.gp.forEach(function (c) { var po = E.post('gp', { a: c.a, b: c.b }, { n: c.n, s: c.s }, 0.95);
  eq(po.lo, c.lo, 'qgamma lo'); eq(po.hi, c.hi, 'qgamma hi'); eq(po.med, c.med, 'qgamma med'); eq(E.D.gamma.pdf(c.t, po.a, po.b), c.d, 'dgamma'); eq(E.D.gamma.cdf(c.t, po.a, po.b), c.p, 'pgamma');
  c.pred.forEach(function (v, k) { eq(E.predGP(k, po.a, po.b), v, 'predGP'); }); });
C.nn.forEach(function (c) { var pr = E.prior('nn', { how: 'mf', m: c.m0, s: c.n0, sigma: c.sigma }), po = E.post('nn', pr, { n: c.n, xb: c.xb, sigma: c.sigma }, 0.95);
  eq(po.a, c.m1, 'nn media'); eq(po.b, c.s1, 'nn sd'); eq(po.lo, c.lo, 'qnorm lo'); eq(po.hi, c.hi, 'qnorm hi'); });
console.log(n + ' comparaciones, ' + bad + ' fallos'); process.exit(bad ? 1 : 0);
