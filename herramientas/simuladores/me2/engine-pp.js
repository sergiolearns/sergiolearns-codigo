/* SergioLearns — motor del simulador «De la priori a la posteriori» de ME2 (26 nov 2026, conversación 2 de ME2, v104).
 * Tres modelos conjugados: beta-binomial (bb), gamma-Poisson (gp) y normal-normal con sigma conocida (nn).
 * De la priori y los datos saca la posteriori, sus estimadores, el intervalo de credibilidad y la predictiva.
 * Usa las funciones especiales del motor de ME1 (SLST: lgamma, betaI, gammaP, pnorm, qnorm). Sin DOM: se prueba con node (test-pp.js). */
(function (G) {
  'use strict';
  var S = (typeof module !== 'undefined' && module.exports) ? require('../me1/engine.js') : G.SLST;
  var lg = S.lgamma;
  function lbeta(a, b) { return lg(a) + lg(b) - lg(a + b); }
  function inv(cdf, p, lo, hi) { for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (cdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  var D = {
    beta: {
      pdf: function (x, a, b) { if (x <= 0 || x >= 1) return 0; return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - lbeta(a, b)); },
      cdf: function (x, a, b) { return x <= 0 ? 0 : x >= 1 ? 1 : S.betaI(a, b, x); },
      q: function (p, a, b) { return inv(function (x) { return D.beta.cdf(x, a, b); }, p, 0, 1); },
      mean: function (a, b) { return a / (a + b); }, mode: function (a, b) { return a > 1 && b > 1 ? (a - 1) / (a + b - 2) : NaN; },
      sd: function (a, b) { return Math.sqrt(a * b / ((a + b) * (a + b) * (a + b + 1))); }
    },
    gamma: {
      pdf: function (x, a, b) { if (x <= 0) return 0; return Math.exp(a * Math.log(b) + (a - 1) * Math.log(x) - b * x - lg(a)); },
      cdf: function (x, a, b) { return x <= 0 ? 0 : S.gammaP(a, b * x); },
      q: function (p, a, b) { var hi = (a + 10 * Math.sqrt(a) + 10) / b; return inv(function (x) { return D.gamma.cdf(x, a, b); }, p, 0, hi); },
      mean: function (a, b) { return a / b; }, mode: function (a, b) { return a > 1 ? (a - 1) / b : NaN; }, sd: function (a, b) { return Math.sqrt(a) / b; }
    },
    norm: {
      pdf: function (x, m, s) { var z = (x - m) / s; return Math.exp(-z * z / 2) / (s * Math.sqrt(2 * Math.PI)); },
      cdf: function (x, m, s) { return S.pnorm((x - m) / s); },
      q: function (p, m, s) { return m + s * S.qnorm(p); }
    }
  };
  // ---- la priori a partir de lo que se cree: media y fuerza (tamaño equivalente) o media y moda
  function prior(model, P) {
    var a, b;
    if (model === 'bb') {
      if (P.how === 'mm') { var s = (1 - 2 * P.M) / (P.m - P.M); a = P.m * s; b = s - a; } else { a = P.m * P.s; b = P.s - a; }
      return { a: a, b: b, ok: a > 0 && b > 0 && isFinite(a) && isFinite(b) };
    }
    if (model === 'gp') {
      if (P.how === 'mm') { b = 1 / (P.m - P.M); a = P.m * b; } else { b = P.s; a = P.m * b; }
      return { a: a, b: b, ok: a > 0 && b > 0 && isFinite(a) && isFinite(b) };
    }
    var n0 = P.how === 'mm' ? (P.sigma * P.sigma) / (P.s0 * P.s0) : P.s;   // nn: media y fuerza (n0) o media y desviación
    return { a: P.m, b: P.sigma / Math.sqrt(n0), n0: n0, ok: n0 > 0 && isFinite(n0) };
  }
  // ---- la posteriori y todo lo que se lee de ella
  function post(model, pr, dt, conf) {
    var al = 1 - (conf || 0.95), r = { model: model };
    if (model === 'bb') {
      r.a = pr.a + dt.x; r.b = pr.b + dt.n - dt.x; r.mean = D.beta.mean(r.a, r.b); r.mode = D.beta.mode(r.a, r.b); r.med = D.beta.q(0.5, r.a, r.b); r.sd = D.beta.sd(r.a, r.b);
      r.lo = D.beta.q(al / 2, r.a, r.b); r.hi = D.beta.q(1 - al / 2, r.a, r.b); r.mle = dt.n ? dt.x / dt.n : NaN; r.w = dt.n / (dt.n + pr.a + pr.b);
    } else if (model === 'gp') {
      r.a = pr.a + dt.s; r.b = pr.b + dt.n; r.mean = r.a / r.b; r.mode = D.gamma.mode(r.a, r.b); r.med = D.gamma.q(0.5, r.a, r.b); r.sd = D.gamma.sd(r.a, r.b);
      r.lo = D.gamma.q(al / 2, r.a, r.b); r.hi = D.gamma.q(1 - al / 2, r.a, r.b); r.mle = dt.n ? dt.s / dt.n : NaN; r.w = dt.n / (dt.n + pr.b);
    } else {
      var n1 = pr.n0 + dt.n; r.n1 = n1; r.a = (pr.n0 * pr.a + dt.n * dt.xb) / n1; r.b = dt.sigma / Math.sqrt(n1); r.mean = r.mode = r.med = r.a; r.sd = r.b;
      r.lo = D.norm.q(al / 2, r.a, r.b); r.hi = D.norm.q(1 - al / 2, r.a, r.b); r.mle = dt.n ? dt.xb : NaN; r.w = dt.n / n1;
    }
    return r;
  }
  // ---- predictivas: éxitos en m ensayos nuevos (beta-binomial), el próximo conteo (binomial negativa) y la próxima observación (normal)
  function predBB(k, m, a, b) { if (k < 0 || k > m) return 0; return Math.exp(lg(m + 1) - lg(k + 1) - lg(m - k + 1) + lbeta(a + k, b + m - k) - lbeta(a, b)); }
  function predGP(k, a, b) { if (k < 0) return 0; var p = b / (b + 1); return Math.exp(lg(a + k) - lg(a) - lg(k + 1) + a * Math.log(p) + k * Math.log(1 - p)); }
  function predNN(po, sigma) { return { m: po.a, s: Math.sqrt(po.b * po.b + sigma * sigma) }; }
  var API = { D: D, prior: prior, post: post, predBB: predBB, predGP: predGP, predNN: predNN, lbeta: lbeta };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.SLPPE = API;
})(typeof window !== 'undefined' ? window : this);
