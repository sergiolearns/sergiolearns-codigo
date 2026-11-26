// Pruebas rápidas del motor sin R: node test-rr.js (los valores de referencia son los de R 4.3.3 para los ocho pisos del tema 6)
const E = require('./engine-rr.js'); let ok = 0, bad = 0;
const eq = (a, b, n, tol = 1e-4) => { if (Math.abs(a - b) <= tol) ok++; else { bad++; console.log('MAL', n, a, b); } };
const P = [[40,620],[50,700],[60,760],[60,800],[70,850],[80,930],[90,1010],[110,1210]], F = E.fit(P);
eq(F.b0, 282.5, 'b0'); eq(F.b1, 8.25, 'b1'); eq(F.rss, 1775, 'rss'); eq(F.r2, 0.99281, 'r2', 1e-5); eq(F.s, 17.19981, 's'); eq(F.se1, 0.28666, 'se1'); eq(F.t1, 28.7796, 't1', 1e-3);
eq(F.h[7], 0.56944, 'h8'); eq(F.cook[7], 2.0767, 'cook8', 1e-3); eq(F.res.reduce((a, b) => a + b, 0), 0, 'suma de residuos', 1e-9);
const T = E.summary(F, { x: 'metros', y: 'euros' }).map(l => l.s).join('\n');
['(Intercept) 282.5000    20.9676   13.47 1.04e-05 ***', 'metros        8.2500     0.2867   28.78 1.17e-07 ***', 'Residual standard error: 17.2 on 6 degrees of freedom', 'F-statistic: 828.3 on 1 and 6 DF,  p-value: 1.166e-07'].forEach(l => { if (T.includes(l)) ok++; else { bad++; console.log('FALTA', l); } });
eq(E.fit([[1, 2]]).ok ? 1 : 0, 0, 'un punto'); eq(E.fit([[1, 2], [1, 5]]).ok ? 1 : 0, 0, 'x iguales'); eq(E.fit([[1, 2], [3, 5]]).b1, 1.5, 'dos puntos');
const W = E.without(P.concat([[130, 800]]), 8); eq(W.b1, 8.25, 'sin el punto');
console.log(ok + ' comprobaciones, ' + bad + ' fallos'); process.exit(bad ? 1 : 0);
