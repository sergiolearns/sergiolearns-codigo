/* SergioLearns — motor del simulador «VAN y TIR paso a paso» de EP (v145, 29 nov 2026, conversación 5 de EP).
 * Sin DOM. Flujos f = [F0, F1, …, Fn] (F0 suele ser el desembolso, negativo).
 *   van(f, i)          valor actual neto a la tasa i
 *   tir(f)             tasa interna de rentabilidad (bisección; null si el VAN no cambia de signo entre −99 % y 1000 %)
 *   interp(f, i1, i2)  TIR aproximada por interpolación lineal entre dos tasas
 *   plazo(f)           plazo de recuperación simple (años, con reparto lineal del último año); null si no se recupera
 *   plazoDesc(f, i)    plazo de recuperación descontado
 *   precio(o, i)       precio mínimo para VAN = 0 a la tasa i, con o = {A, N:[…], G:[…], VR}
 *   flujosPrecio(o, p) los flujos con un precio p (el último con el valor residual)
 * Comprobado contra el Python del tema 7b (test-vt.js). */
(function (G) {
  'use strict';
  function van(f, i) { var s = 0; for (var t = 0; t < f.length; t++) s += f[t] / Math.pow(1 + i, t); return s; }
  function tir(f) {
    var lo = -0.99, hi = 10, flo = van(f, lo), fhi = van(f, hi);
    if (!(flo * fhi < 0)) {   // busca un tramo con cambio de signo empezando en 0
      var a = 0, fa = van(f, 0), found = false;
      for (var k = 1; k <= 200; k++) { var b = k * 0.05, fb = van(f, b); if (fa * fb <= 0) { lo = a; hi = b; flo = fa; found = true; break; } a = b; fa = fb; }
      if (!found) return null;
    }
    for (var n = 0; n < 200; n++) { var m = (lo + hi) / 2, fm = van(f, m); if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } }
    return (lo + hi) / 2;
  }
  function interp(f, i1, i2) { var v1 = van(f, i1), v2 = van(f, i2); if (!(v1 * v2 < 0)) return null; return i1 + (i2 - i1) * v1 / (v1 - v2); }
  function plazoDe(g) { var c = g[0]; for (var t = 1; t < g.length; t++) { if (c + g[t] >= 0 && g[t] > 0) return t - 1 + (-c) / g[t]; c += g[t]; } return c >= 0 ? 0 : null; }
  function plazo(f) { return f[0] >= 0 ? 0 : plazoDe(f); }
  function plazoDesc(f, i) { var g = f.map(function (q, t) { return q / Math.pow(1 + i, t); }); return plazo(g); }
  function acum(f, i) { var c = 0; return f.map(function (q, t) { c += i == null ? q : q / Math.pow(1 + i, t); return c; }); }
  function flujosPrecio(o, p) { var f = [-o.A]; for (var t = 0; t < o.N.length; t++) f.push(o.N[t] * p - o.G[t]); f[f.length - 1] += o.VR || 0; return f; }
  function precio(o, i) {
    var cp = 0, sp = -o.A, n = o.N.length;
    for (var t = 0; t < n; t++) { cp += o.N[t] / Math.pow(1 + i, t + 1); sp -= o.G[t] / Math.pow(1 + i, t + 1); }
    sp += (o.VR || 0) / Math.pow(1 + i, n);
    return cp > 0 ? { p: -sp / cp, cp: cp, sp: sp } : null;
  }
  G.SLVTE = { van: van, tir: tir, interp: interp, plazo: plazo, plazoDesc: plazoDesc, acum: acum, flujosPrecio: flujosPrecio, precio: precio };
  if (typeof module !== 'undefined') module.exports = G.SLVTE;
})(typeof window !== 'undefined' ? window : this);
