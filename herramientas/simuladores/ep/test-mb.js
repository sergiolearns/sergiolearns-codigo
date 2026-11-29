// Pruebas del motor de «Monta el balance»: los inventarios del tema 3 dan las cifras de los artículos (t3data.py) y
// 5000 inventarios al azar cuadran, con el banco positivo y sin importes raros. Uso: node test-mb.js
const E = require('./engine-mb.js'); let f = 0, n = 0;
const eq = (a, b, m) => { n++; if (Math.abs(a - b) > 1e-6) { f++; console.log('FALLO', m, a, b); } };
const W = { pantallazo: [17300, 18035, 21280, 3000, 11055, 6980, 1.6314, 2.5141, 0.3978, 0.7866], apertura: [30800, 2200, 12000, 12000, 9000, -6800, 0.2444, 1.5714, 0.6364, 0.4286],
  ruedas: [40800, 26200, 41000, 14000, 12000, 14200, 2.1833, 2.5769, 0.3881, 0.4615], tablero: [18400, 3800, 7200, 4500, 10500, -6700, 0.3619, 1.48, 0.6757, 0.7],
  academia: [12000, 8700, 13700, 4000, 3000, 5700, 2.9, 2.9571, 0.3382, 0.4286] };
for (const k in W) {
  const iv = E.inv(k), s = E.sums(iv.items, E.full(iv.items)), r = E.ratios(s), w = W[k];
  eq(s.activo, s.fin, k + ' cuadra');
  ['anc', 'ac', 'pn', 'pnc', 'pc'].forEach((z, i) => eq(s[z], w[i], k + ' ' + z));
  eq(r.fm, w[5], k + ' fm'); ['liq', 'sol', 'end', 'cal'].forEach((z, i) => eq(Math.round(r[z] * 1e4) / 1e4, w[6 + i], k + ' ' + z));
  iv.items.forEach(x => { if (!E.WHY[x.w]) { f++; console.log('sin porqué', k, x.id); } });
  const ids = iv.items.map(x => x.id); if (new Set(ids).size !== ids.length) { f++; console.log('ids repetidos', k); }
}
for (let seed = 1; seed <= 5000; seed++) {
  const iv = E.random(seed), s = E.sums(iv.items, E.full(iv.items));
  eq(s.activo, s.fin, 'azar ' + seed); n++;
  const b = iv.items.find(x => x.id === 'rban'); if (!(b.v >= 500) || b.v % 100) { f++; console.log('banco raro', seed, b.v); }
  if (iv.items.length < 9 || iv.items.length > 17) { f++; console.log('tamaño', seed, iv.items.length); }
  if (s.pc <= 0) { f++; console.log('sin PC', seed); }
}
console.log(E.num(35335, 0, false), E.num(35335, 0, true), E.num(-6800, 0, false), E.num(1.6314, 2, false), E.num(400, 0, false));
console.log(n, 'comprobaciones,', f, 'fallos');
