/* SergioLearns — motor del simulador «Regresión y residuos» de ME2 (v105, 26 nov 2026).
 * Regresión lineal simple por mínimos cuadrados con todo lo que enseña summary(lm()) y el diagnóstico:
 * residuos, R², errores típicos, t, F, apalancamiento (hatvalues), residuos estandarizados (rstandard)
 * y distancia de Cook (cooks.distance). Necesita el motor de ME1 (SLST) para las colas de la t y de la F. */
(function (G) {
  'use strict';
  var S = G.SLST || (typeof require !== 'undefined' ? require('../me1/engine.js') : null);
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function fit(P) {   // P: [[x, y], …]
    var n = P.length, o = { n: n, ok: false, inf: false };
    if (n < 2) return o;
    var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; });
    var xb = sum(xs) / n, yb = sum(ys) / n, Sxx = 0, Sxy = 0, Syy = 0;
    for (var i = 0; i < n; i++) { Sxx += (xs[i] - xb) * (xs[i] - xb); Sxy += (xs[i] - xb) * (ys[i] - yb); Syy += (ys[i] - yb) * (ys[i] - yb); }
    o.xb = xb; o.yb = yb; o.Sxx = Sxx; o.Sxy = Sxy; o.Syy = Syy;
    if (!(Sxx > 1e-12)) return o;   // todas las x iguales: no hay recta
    var b1 = Sxy / Sxx, b0 = yb - b1 * xb;
    o.ok = true; o.b0 = b0; o.b1 = b1;
    o.fit = xs.map(function (x) { return b0 + b1 * x; });
    o.res = ys.map(function (y, i) { return y - o.fit[i]; });
    o.rss = sum(o.res.map(function (e) { return e * e; })); o.tss = Syy;
    o.r2 = Syy > 1e-12 ? 1 - o.rss / Syy : NaN;
    o.r = Syy > 1e-12 ? Sxy / Math.sqrt(Sxx * Syy) : NaN;
    o.h = xs.map(function (x) { return 1 / n + (x - xb) * (x - xb) / Sxx; });
    o.df = n - 2;
    if (n < 3) return o;
    var s2 = o.rss / o.df, s = Math.sqrt(s2);
    o.inf = s > 1e-10; o.s = s;
    o.r2a = 1 - (1 - o.r2) * (n - 1) / o.df;
    o.se1 = s / Math.sqrt(Sxx); o.se0 = s * Math.sqrt(1 / n + xb * xb / Sxx);
    o.t0 = b0 / o.se0; o.t1 = b1 / o.se1;
    var pt = function (t) { return isFinite(t) ? Math.min(1, 2 * S.DIST.t.up(Math.abs(t), { df: o.df })) : 0; };
    o.p0 = pt(o.t0); o.p1 = pt(o.t1);
    o.F = o.t1 * o.t1; o.pF = isFinite(o.F) ? S.DIST.f.up(o.F, { df1: 1, df2: o.df }) : 0;
    o.rstd = o.res.map(function (e, i) { var d = s * Math.sqrt(1 - o.h[i]); return d > 1e-12 ? e / d : NaN; });
    o.cook = o.rstd.map(function (r, i) { return r * r * o.h[i] / (2 * (1 - o.h[i])); });
    return o;
  }
  function without(P, i) { return fit(P.filter(function (p, j) { return j !== i; })); }
  function zap(a, dg) {   // zapsmall(a, dg)
    var mx = 0; a.forEach(function (v) { mx = Math.max(mx, Math.abs(v)); }); if (!(mx > 0)) return a.slice();
    var d = Math.max(0, dg - Math.ceil(Math.log10(mx))), k = Math.pow(10, Math.min(d, 15));
    return a.map(function (v) { return Math.round(v * k) / k; });
  }
  function quantile(a, p) {   // tipo 7, el de R
    var s = a.slice().sort(function (x, y) { return x - y; }), h = (s.length - 1) * p, lo = Math.floor(h), hi = Math.ceil(h);
    return s[lo] + (h - lo) * (s[hi] - s[lo]);
  }
  /* ---------------- números como los escribe R */
  function dec4(v, dg) {   // decimales que necesita v para enseñar dg cifras significativas (sin ceros de cola)
    if (!isFinite(v) || v === 0) return 0;
    var e = Math.floor(Math.log10(Math.abs(v))), d = Math.max(0, dg - 1 - e), s = Math.abs(v).toFixed(Math.min(20, d));
    if (s.indexOf('.') < 0) return 0;
    return s.replace(/0+$/, '').split('.')[1].length;
  }
  function fx(v, d) {   // toFixed con el redondeo de C (los empates exactos, al par)
    var k = Math.pow(10, d), w = Math.abs(v) * k, f = Math.floor(w);
    if (w - f === 0.5 && d < 12) { var r = (f % 2 === 0 ? f : f + 1) / k; return (v < 0 && r !== 0 ? '-' : '') + r.toFixed(d); }
    return v.toFixed(d);
  }
  function fmtCol(vs, dg) {   // format(vs, digits = dg): todos con los mismos decimales
    var d = 0; vs.forEach(function (v) { d = Math.max(d, dec4(v, dg)); }); d = Math.min(d, 15);
    return vs.map(function (v) { return isFinite(v) ? fx(v, d) : 'NaN'; });
  }
  function sig(v, dg) { if (!isFinite(v)) return 'NaN'; if (v === 0) return '0'; var a = Math.abs(v); if (a < 1e-4 || a >= 1e15) return v.toExponential(Math.max(0, dg - 1)).replace(/\.?0+e/, 'e').replace(/e([+-])(\d)$/, 'e$10$2'); return String(+v.toPrecision(dg)); }
  function pval(p, dg) {   // format.pval
    if (!isFinite(p)) return 'NA';
    if (p < 2.2e-16) return '<2e-16';
    if (p < 1e-4) return p.toExponential(Math.max(0, dg - 1)).replace(/\.?0+e/, 'e').replace(/e([+-])(\d)$/, 'e$10$2');
    return String(+p.toPrecision(dg));
  }
  function gfmt(v, dg) {   // formatC(v, digits = dg): el %g de C, con el ancho mínimo dg + 1 que le pone R
    if (!isFinite(v)) return 'NaN';
    var e = v === 0 ? 0 : Math.floor(Math.log10(Math.abs(+v.toPrecision(dg)))), s;
    if (e < -4 || e >= dg) s = v.toExponential(dg - 1).replace(/\.?0+e/, 'e').replace(/e([+-])(\d)$/, 'e$10$2'); else s = String(+v.toPrecision(dg));
    return pad(s, dg + 1);
  }
  function stars(p) { return p < 0.001 ? '***' : p < 0.01 ? '**' : p < 0.05 ? '*' : p < 0.1 ? '.' : ' '; }
  function pad(s, w) { s = String(s); while (s.length < w) s = ' ' + s; return s; }
  function padr(s, w) { s = String(s); while (s.length < w) s += ' '; return s; }
  /* summary(lm(y ~ x)) como texto: devuelve líneas {k, s}; k sirve para resaltar (call, res, b0, b1, rse, r2, f) */
  function summary(F, o) {
    o = o || {}; var xn = o.x || 'x', yn = o.y || 'y', L = [];
    L.push({ k: 'call', s: 'Call:' }); L.push({ k: 'call', s: 'lm(formula = ' + yn + ' ~ ' + xn + ')' }); L.push({ k: '', s: '' });
    if (!F.ok) { L.push({ k: '', s: o.en ? '(at least two points with different x are needed)' : '(hacen falta al menos dos puntos con x distintas)' }); return L; }
    if (F.n > 5) {
      var qs = [0, 0.25, 0.5, 0.75, 1].map(function (p) { return quantile(F.res, p); }), qf = fmtCol(zap(qs, 5), 4), w = 0;
      var hd = ['Min', '1Q', 'Median', '3Q', 'Max']; qf.forEach(function (s, i) { w = Math.max(w, s.length, hd[i].length); });
      L.push({ k: 'res', s: 'Residuals:' }); L.push({ k: 'res', s: hd.map(function (s) { return pad(s, w); }).join(' ') }); L.push({ k: 'res', s: qf.map(function (s) { return pad(s, w); }).join(' ') });
    } else {
      var rf = fmtCol(F.res.map(function (v) { return Math.abs(v) < 1e-12 ? 0 : v; }), 4), w2 = 1; rf.forEach(function (s) { w2 = Math.max(w2, s.length); });
      L.push({ k: 'res', s: 'Residuals:' }); L.push({ k: 'res', s: rf.map(function (s, i) { return pad(i + 1, w2); }).join(' ') }); L.push({ k: 'res', s: rf.map(function (s) { return pad(s, w2); }).join(' ') });
    }
    L.push({ k: '', s: '' }); L.push({ k: 'coef', s: 'Coefficients:' });
    var nm = ['(Intercept)', xn], nw = Math.max(nm[0].length, nm[1].length);
    if (!F.inf) {
      var e0 = fmtCol([F.b0, F.b1], 4), we = Math.max(8, e0[0].length, e0[1].length);
      L.push({ k: 'coef', s: padr('', nw) + ' ' + pad('Estimate', we) });
      L.push({ k: 'b0', s: padr(nm[0], nw) + ' ' + pad(e0[0], we) }); L.push({ k: 'b1', s: padr(nm[1], nw) + ' ' + pad(e0[1], we) });
      L.push({ k: '', s: '' }); L.push({ k: 'rse', s: F.n < 3 ? (o.en ? '(two points: the line passes through both; no residual degrees of freedom)' : '(dos puntos: la recta pasa por los dos; no quedan grados de libertad)') : (o.en ? '(perfect fit: every residual is 0)' : '(ajuste perfecto: todos los residuos valen 0)') });
      return L;
    }
    var es = fmtCol([F.b0, F.b1, F.se0, F.se1], 4), ts = fmtCol([F.t0, F.t1].map(function (t) { return +t.toFixed(3); }), 4), ps = [pval(F.p0, 3), pval(F.p1, 3)];
    if (/e/.test(ps[0] === '<2e-16' ? ps[1] : ps[0]) && ps[0] !== ps[1]) ps = ps.map(function (x) { return x === '<2e-16' ? '< 2e-16' : x; });
    var c1 = Math.max(8, es[0].length, es[1].length), c2 = Math.max(10, es[2].length, es[3].length), c3 = Math.max(7, ts[0].length, ts[1].length), c4 = Math.max(8, ps[0].length, ps[1].length);
    L.push({ k: 'coef', s: padr('', nw) + ' ' + pad('Estimate', c1) + ' ' + pad('Std. Error', c2) + ' ' + pad('t value', c3) + ' ' + pad('Pr(>|t|)', c4) + '    ' });
    [0, 1].forEach(function (i) { L.push({ k: 'b' + i, s: padr(nm[i], nw) + ' ' + pad(es[i], c1) + ' ' + pad(es[i + 2], c2) + ' ' + pad(ts[i], c3) + ' ' + pad(ps[i], c4) + ' ' + stars(i ? F.p1 : F.p0) }); });
    L.push({ k: 'coef', s: '---' }); L.push({ k: 'coef', s: 'Signif. codes:  0 ‘***’ 0.001 ‘**’ 0.01 ‘*’ 0.05 ‘.’ 0.1 ‘ ’ 1' }); L.push({ k: '', s: '' });
    L.push({ k: 'rse', s: 'Residual standard error: ' + sig(F.s, 4) + ' on ' + F.df + ' degrees of freedom' });
    L.push({ k: 'r2', s: 'Multiple R-squared:  ' + gfmt(F.r2, 4) + ',\tAdjusted R-squared:  ' + gfmt(F.r2a, 4) + ' ' });
    L.push({ k: 'f', s: 'F-statistic: ' + gfmt(F.F, 4) + ' on 1 and ' + F.df + ' DF,  p-value: ' + (F.pF < 2.2e-16 ? '< 2.2e-16' : pval(F.pF, 4)) });
    return L;
  }
  function rcode(P, o) {   // los datos y las órdenes, para pegarlos en R
    o = o || {}; var xn = o.x || 'x', yn = o.y || 'y', f = function (v) { return String(+v.toFixed(o.k == null ? 2 : o.k)); };
    return xn + ' <- c(' + P.map(function (p) { return f(p[0]); }).join(', ') + ')\n' + yn + ' <- c(' + P.map(function (p) { return f(p[1]); }).join(', ') + ')\nm <- lm(' + yn + ' ~ ' + xn + ')\nsummary(m)\nplot(m, which = c(1, 2, 5))   # ' + (o.en ? 'diagnostics' : 'diagnóstico') + '\ncooks.distance(m)';
  }
  var API = { fit: fit, without: without, quantile: quantile, summary: summary, rcode: rcode, sig: sig, pval: pval, fmtCol: fmtCol };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.SLRR = API;
})(typeof window !== 'undefined' ? window : this);
