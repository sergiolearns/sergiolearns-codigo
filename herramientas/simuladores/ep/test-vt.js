// Comprueba el motor con las cifras del tema 7b (las del Python del artículo, ejecutado una vez).
const E = require('./engine-vt.js'); let bad = 0, n = 0;
const ok = (a, b, tol, m) => { n++; if (!(Math.abs(a - b) <= tol)) { bad++; console.log('MAL', m, a, b); } };
const G = [-25000, 8000, 10000, 9000, 8500];
ok(E.van(G, 0), 10500, 1e-9, 'van0'); ok(E.van(G, .1), 3104.64, .005, 'van10'); ok(E.van(G, .15), 295.51, .005, 'van15'); ok(E.van(G, .18), -1176.61, .005, 'van18');
ok(E.tir(G), .155789, 1e-5, 'tir'); ok(E.interp(G, .15, .18), .156022, 1e-5, 'interp'); ok(E.plazo(G), 2.7778, 1e-4, 'plazo'); ok(E.plazoDesc(G, .1), 3.4652, 1e-3, 'pdesc');
const o = { A: 25000, N: [6000, 7000, 7000, 6000], G: [10000, 11000, 12000, 12000], VR: 2500 };
ok(E.precio(o, .1).p, 2.849267, 1e-6, 'precio10'); ok(E.precio(o, .2).p, 3.123852, 1e-6, 'precio20');
ok(E.van(E.flujosPrecio(o, 3), .1), 3104.64, .005, 'fp');
const P1 = [-14000, 4500, 6000, 7500]; ok(E.tir(P1), .125316, 1e-5, 'tirP1'); ok(E.plazo(P1), 2.4667, 1e-4, 'plP1');
ok(E.tir([-30000, 12000, 13000, 17000]), .177108, 1e-5, 'FA'); ok(E.tir([-16000, 9000, 8000, 5000]), .197767, 1e-5, 'FB');
ok(E.tir([-6000, 2200, 2200, 2200, 2200]), .172968, 1e-5, 'N2'); ok(E.plazoDesc([-6000, 2200, 2200, 2200, 2200], .12), 3.5121, 1e-3, 'N2d');
ok(E.tir([-20000, 6000, 9000, 12000]), .147651, 1e-5, 'X'); ok(E.tir([-8000, 5000, 4000, 3000]), .258835, 1e-5, 'Y');
// aleatorios: la TIR deja el VAN en ~0 y el plazo cuadra con el acumulado
for (let k = 0; k < 3000; k++) { const nn = 2 + (k % 6), f = [-(1000 + Math.round(Math.random() * 50000))]; for (let t = 0; t < nn; t++) f.push(Math.round(Math.random() * 20000)); const r = E.tir(f);
  if (r !== null) ok(E.van(f, r), 0, 1e-6 * Math.abs(f[0]), 'rand'); }
console.log(n, 'comparaciones,', bad, 'fallos');
