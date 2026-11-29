/* SergioLearns — motor del simulador «Del TIN a la TAE» de EP (29 nov 2026, conversación 4 de EP, v144).
 * Préstamo francés (cuota constante) con su cuadro de amortización, la TAE con comisión de apertura (en % o en €) y gasto fijo
 * mensual, y la comprobación de una TAE anunciada. Sin DOM: también es un módulo de Node (test-tt.js lo compara con Python).
 * La TAE sale SIEMPRE de la equivalencia (1 + TAE) = (1 + im)^12, con im el tipo mensual que iguala lo que se recibe
 * (importe − comisión de apertura) con el valor actual de lo que se paga cada mes (cuota + gasto fijo). */
(function (G) {
  'use strict';
  function cuota(P, i, n) { return i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n)); }
  function va(C, i, n) { return i === 0 ? C * n : C * (1 - Math.pow(1 + i, -n)) / i; }
  function cuadro(P, i, n) {   // filas [mes, cuota, intereses, amortización, pendiente]; la fila 0 es el importe
    var C = cuota(P, i, n), pend = P, R = [[0, null, null, null, P]];
    for (var k = 1; k <= n; k++) { var it = pend * i, am = C - it; pend -= am; if (Math.abs(pend) < 1e-7) pend = 0; R.push([k, C, it, am, pend]); }
    return R;
  }
  // tipo mensual que hace va(pago, im, n) = recibido (bisección). Si se recibe más de lo que se paga, el tipo es negativo: no se admite.
  function imReal(recibido, pago, n) {
    if (!(recibido > 0) || !(pago > 0) || n < 1) return NaN;
    if (pago * n < recibido - 1e-9) return NaN;
    if (Math.abs(pago * n - recibido) < 1e-9) return 0;
    var lo = 0, hi = 1;
    while (va(pago, hi, n) > recibido && hi < 64) hi *= 2;
    for (var k = 0; k < 200; k++) { var m = (lo + hi) / 2; if (va(pago, m, n) > recibido) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function tae(im) { return Math.pow(1 + im, 12) - 1; }
  function imDeTae(T) { return Math.pow(1 + T, 1 / 12) - 1; }
  // estado: { P, n, tin (en tanto por uno), apM ('pct'|'eur'), ap (en % o €), gasto (€/mes), taeA (anunciada, tanto por uno) }
  function calc(s) {
    var P = +s.P, n = Math.round(+s.n), tin = +s.tin, im = tin / 12;
    var ap = s.apM === 'eur' ? +s.ap : P * (+s.ap) / 100, g = +s.gasto || 0;
    var C = cuota(P, im, n), rec = P - ap, pago = C + g;
    var tae0 = tae(im), imr = imReal(rec, pago, n), T = isNaN(imr) ? NaN : tae(imr);
    var o = { P: P, n: n, tin: tin, im: im, ap: ap, gasto: g, C: C, rec: rec, pago: pago, total: pago * n + ap, intereses: C * n - P,
      tae0: tae0, imr: imr, tae: T, efInt: tae0 - tin, efCom: T - tae0, cuadro: cuadro(P, im, n), ok: !isNaN(T) && rec > 0 };
    if (s.taeA != null && isFinite(+s.taeA)) {   // comprobar un anuncio
      var imA = imDeTae(+s.taeA), vaA = va(pago, imA, n);
      o.anuncio = { taeA: +s.taeA, imA: imA, va: vaA, dif: vaA - rec,
        // correcta si la TAE real, redondeada a dos decimales en %, coincide con la anunciada (o se separa como mucho una centésima)
        ok: !isNaN(T) && Math.abs(Math.round(T * 10000) - Math.round(+s.taeA * 10000)) <= 1,
        sentido: Math.abs(vaA - rec) < 0.005 * rec ? 0 : (vaA > rec ? -1 : 1) };   // −1: la anunciada es baja; 1: es alta
    }
    return o;
  }
  var API = { cuota: cuota, va: va, cuadro: cuadro, imReal: imReal, tae: tae, imDeTae: imDeTae, calc: calc };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.SLTTE = API;
})(typeof window !== 'undefined' ? window : this);
