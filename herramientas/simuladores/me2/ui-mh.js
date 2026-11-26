/* SergioLearns — simulador de ME2: Metropolis paso a paso (26 nov 2026, conversación 5 de ME2, v107).
 * La posteriori del tema 9 (12 tiempos de carga, priori lognormal): la cadena propone, compara alturas y acepta o repite.
 * Usa el kit v2 (window.SLK), el motor de ME1 (window.SLST: rng, num) y la tarjeta de ME1 (window.SLM1). */
(function () {
  'use strict';
  var K = window.SLK, S = window.SLST, M = window.SLM1;
  if (!K || !S || !M) return;
  var esc = K.esc, fill = K.fill, num = S.num, ico = K.ico;
  // ---- el modelo del tema 9: T ~ Exp(theta), n = 12, suma 27; log(theta) ~ N(log 0.5, 0.4^2)
  var N0 = 12, S0 = 27, M0 = Math.log(0.5), SD0 = 0.4;
  function logpost(th) { if (!(th > 0)) return -Infinity; var l = Math.log(th); return N0 * l - th * S0 - l - (l - M0) * (l - M0) / (2 * SD0 * SD0); }
  var KN = (function () { var s = 0, h = 0.0005; for (var x = h / 2; x < 3; x += h) s += Math.exp(logpost(x)) * h; return s; })();
  function post(th) { return th > 0 ? Math.exp(logpost(th)) / KN : 0; }
  var MEAN = (function () { var s = 0, h = 0.0005; for (var x = h / 2; x < 3; x += h) s += x * post(x) * h; return s; })();
  function ess(x) {
    var n = x.length; if (n < 20) return NaN;
    var m = S.mean(x), v = 0, i, k; for (i = 0; i < n; i++) v += (x[i] - m) * (x[i] - m);
    if (v <= 0) return NaN;
    var sum = 0, L = Math.min(100, n - 1);
    for (k = 1; k <= L; k++) { var c = 0; for (i = 0; i + k < n; i++) c += (x[i] - m) * (x[i + k] - m); if (c <= 0) break; sum += c / v; }   // se corta en la primera autocorrelación no positiva
    return n / (1 + 2 * sum);
  }
  var TX = {
    es: { title: 'sergio@learns: ~/laboratorio/simuladores/metropolis-paso-a-paso', step: 'Tamaño del paso', start: 'La cadena empieza en', go: 'Avanzar', one: '1 paso', reset: 'Empezar de cero',
      sel: 'La última iteración', it: 'iteración', cur: 'actual', prop: 'propuesta', r: 'r = alturas', u: 'u', dec: 'decisión', acc: 'aceptar', rej: 'rechazar: se repite', sure: 'seguro (r ≥ 1)',
      rate: 'tasa de aceptación', mean: 'media (sin el 10 % inicial)', essl: 'tamaño efectivo', exact: 'exacta', top: 'posteriori (curva), lo que lleva la cadena (barras) y el paso de ahora', bot: 'traza: las últimas {n} iteraciones', none: 'Pulsa «1 paso» para que la cadena proponga.',
      lv: [['¿Con qué probabilidad?', 'La probabilidad de aceptar una propuesta: min(1, r). Con 2 decimales.'], ['¿Qué se apunta?', 'Con u y r delante, el valor que guarda la cadena.'], ['Tamaño efectivo', 'ESS = N / (1 + 2 · suma de autocorrelaciones), sin decimales.']],
      lq1: 'La posteriori (sin normalizar) vale {a} en el valor actual y {b} en la propuesta. ¿Con qué probabilidad se acepta?', lq2: 'La cadena está en θ = {a} y propone θ* = {b}. El cociente de alturas es r = {r} y sale u = {u}. ¿Qué valor se apunta?',
      lq3: 'Una cadena de N = {n} iteraciones tiene autocorrelaciones que suman {s}. ¿Cuál es su tamaño efectivo (redondea al entero)?' },
    en: { title: 'sergio@learns: ~/lab/simulators/metropolis-step-by-step', step: 'Step size', start: 'The chain starts at', go: 'Advance', one: '1 step', reset: 'Start over',
      sel: 'The latest iteration', it: 'iteration', cur: 'current', prop: 'proposal', r: 'r = heights', u: 'u', dec: 'decision', acc: 'accept', rej: 'reject: repeat', sure: 'for sure (r ≥ 1)',
      rate: 'acceptance rate', mean: 'mean (without the first 10%)', essl: 'effective size', exact: 'exact', top: 'posterior (curve), what the chain has so far (bars) and the current step', bot: 'trace: the last {n} iterations', none: 'Press “1 step” for the chain to propose.',
      lv: [['With what probability?', 'The probability of accepting a proposal: min(1, r). With 2 decimals.'], ['What gets written down?', 'Given u and r, the value the chain stores.'], ['Effective size', 'ESS = N / (1 + 2 · sum of autocorrelations), no decimals.']],
      lq1: 'The (unnormalised) posterior is {a} at the current value and {b} at the proposal. With what probability is it accepted?', lq2: 'The chain is at θ = {a} and proposes θ* = {b}. The ratio of heights is r = {r} and u = {u} comes out. Which value is written down?',
      lq3: 'A chain of N = {n} iterations has autocorrelations adding up to {s}. What is its effective size (round to the nearest integer)?' }
  };
  var LES = [
    { k: 'paso', g: 'target', n: ['Un paso, despacio', 'One step, slowly'], d: ['Proponer cerca, comparar dos alturas y decidir.', 'Propose nearby, compare two heights and decide.'], steps: [
      { p: 0.25, i: 0.45, k: 0, s: ['La curva es la posteriori del tema 9: la tasa de carga θ de una web tras medir 12 cargas, con una priori lognormal. No tiene fórmula cerrada, pero sí sabemos calcular su altura en cualquier punto. El punto violeta es donde está la cadena: θ = 0,45.', 'The curve is the posterior from topic 9: the load rate θ of a website after timing 12 loads, with a lognormal prior. It has no closed form, but we can compute its height at any point. The violet dot is where the chain is: θ = 0.45.'] },
      { p: 0.25, i: 0.45, k: 1, want: 'up', s: ['La cadena propone un valor cercano: θ* = θ + ε, con ε normal de desviación 0,25. Aquí la propuesta cae en un sitio más alto de la curva: r ≥ 1 y se acepta siempre. La cadena se muda.', 'The chain proposes a nearby value: θ* = θ + ε, with ε normal with standard deviation 0.25. Here the proposal lands on a higher part of the curve: r ≥ 1 and it is always accepted. The chain moves.'] },
      { p: 0.25, i: 0.45, k: 2, want: 'rej', ask: { q: ['La propuesta siguiente cae más abajo, con r menor que 1, y la moneda sale mal. ¿Qué apunta la cadena?', 'The next proposal lands lower, with r below 1, and the coin goes the wrong way. What does the chain write down?'], o: [['Nada: esa iteración se salta', 'Nothing: that iteration is skipped'], ['Otra vez el valor actual', 'The current value again', 1], ['La propuesta, pero con menos peso', 'The proposal, but with less weight']] },
        s: ['Ahora la propuesta está más baja: se acepta solo con probabilidad r. Se saca u uniforme y, como u > r, se rechaza. Rechazar no es saltarse la iteración: la cadena apunta otra vez el valor actual. Esas repeticiones son las que hacen que las zonas altas pesen más.', 'Now the proposal is lower: it is accepted only with probability r. A uniform u is drawn and, since u > r, it is rejected. Rejecting is not skipping the iteration: the chain writes the current value down again. Those repeats are what make the high regions weigh more.'] },
      { p: 0.25, i: 0.45, k: 30, s: ['Treinta iteraciones: abajo, la traza con los escalones de cada rechazo; arriba, las barras de por dónde ha pasado la cadena. Todavía no se parecen a la curva: hacen falta muchas más.', 'Thirty iterations: below, the trace with a flat step for each rejection; above, the bars of where the chain has been. They do not look like the curve yet: many more are needed.'] }
    ] },
    { k: 'llegada', g: 'flag', n: ['La llegada', 'The arrival'], d: ['Empezar lejos y el tramo que hay que tirar.', 'Starting far away and the stretch to throw away.'], steps: [
      { p: 0.25, i: 2, k: 0, s: ['Ahora la cadena empieza en θ = 2, donde la posteriori es prácticamente cero: nadie cree que la web cargue en medio segundo.', 'Now the chain starts at θ = 2, where the posterior is practically zero: nobody believes the site loads in half a second.'] },
      { p: 0.25, i: 2, k: 60, ask: { q: ['Desde θ = 2, ¿qué propuestas se aceptan casi siempre?', 'From θ = 2, which proposals are nearly always accepted?'], o: [['Las que van hacia valores más pequeños', 'Those towards smaller values', 1], ['Las que van hacia valores más grandes', 'Those towards larger values'], ['Las dos por igual', 'Both equally']] },
        s: ['Bajar hacia la curva sube la altura (r ≥ 1) y se acepta; alejarse la hunde y se rechaza. En unas decenas de iteraciones la cadena llega. Ese tramo de la traza depende de dónde empezaste: es el calentamiento y se tira.', 'Moving down towards the curve raises the height (r ≥ 1) and is accepted; moving away sinks it and is rejected. Within a few dozen iterations the chain arrives. That stretch of the trace depends on where you started: it is the warm-up and gets thrown away.'] },
      { p: 0.25, i: 2, k: 1500, s: ['Con 1500 iteraciones las barras ya calcan la curva, asimetría incluida, y la media se acerca a la exacta (0,467). La traza es la «oruga» que se busca: sube y baja deprisa, sin tendencia.', 'With 1500 iterations the bars trace the curve, skew included, and the mean gets close to the exact one (0.467). The trace is the “caterpillar” you are after: quick ups and downs, no trend.'] }
    ] },
    { k: 'corto', g: 'grid', n: ['Paso demasiado corto', 'Step too short'], d: ['Acepta casi todo y no llega a ningún sitio.', 'It accepts nearly everything and gets nowhere.'], steps: [
      { p: 0.01, i: 0.45, k: 1500, ask: { q: ['Con paso 0,01 la tasa de aceptación pasa del 95 %. ¿Es una buena cadena?', 'With step 0.01 the acceptance rate is above 95%. Is it a good chain?'], o: [['Sí: cuanto más acepte, mejor', 'Yes: the more it accepts, the better'], ['No: acepta porque casi no se mueve', 'No: it accepts because it hardly moves', 1], ['Depende solo de la semilla', 'It only depends on the seed']] },
        s: ['Con pasos de 0,01 la altura casi no cambia de un valor al siguiente, así que se acepta casi todo. Pero la traza es una curva lenta y las barras se amontonan en un trozo: el tamaño efectivo es ridículo. La tasa de aceptación mide el paso, no la calidad.', 'With steps of 0.01 the height hardly changes from one value to the next, so nearly everything is accepted. But the trace is a slow curve and the bars pile up in one stretch: the effective size is tiny. The acceptance rate measures the step, not the quality.'] }
    ] },
    { k: 'largo', g: 'dice', n: ['Paso demasiado largo', 'Step too long'], d: ['Propone lejos, rechaza y se queda quieta.', 'It proposes far away, rejects and stays put.'], steps: [
      { p: 3, i: 0.45, k: 1500, s: ['Con pasos de 3 casi todas las propuestas caen fuera de la curva (o en valores negativos, donde la posteriori es 0) y se rechazan. La traza son mesetas: cientos de iteraciones en el mismo valor. Acepta menos del 5 % y el tamaño efectivo vuelve a ser bajo.', 'With steps of 3 nearly every proposal lands outside the curve (or on negative values, where the posterior is 0) and is rejected. The trace is plateaus: hundreds of iterations on the same value. It accepts under 5% and the effective size is low again.'] },
      { p: 0.25, i: 0.45, k: 1500, s: ['El paso intermedio, 0,25: acepta alrededor del 45 % y el tamaño efectivo es varias veces mayor que en los otros dos. Para un parámetro se busca aceptar entre el 30 % y el 50 %. Ahora toca los controles y prueba tú.', 'The step in between, 0.25: it accepts around 45% and the effective size is several times larger than in the other two. For one parameter you aim to accept between 30% and 50%. Now touch the controls and try it yourself.'] }
    ] }
  ];

  function mount(el) {
    var lang = el.getAttribute('data-lang') === 'en' ? 'en' : 'es', t = TX[lang], li = lang === 'en' ? 1 : 0, en = lang === 'en';
    var UI = K.mount(el, { sim: 'mh', title: t.title, d: true }), q = UI.q;
    var ST = { p: 0.25, i: 0.45, th: [0.45], last: null, acc: 0, seed: 7 }, R = S.rng(7), anim = 0;
    var main = '<div class="m1-grid"><div class="m1-left"><div class="m1-plotw"><svg class="m1-plot mh-plot" viewBox="0 0 640 400" role="img"></svg><div class="m1-stats mh-stats"></div></div></div>'
      + '<div class="m1-side"><div class="m1-grp"><p class="m1-h">' + esc(t.step) + '</p><div class="m1-seg mh-step" role="group"><button type="button" data-p="0.01">' + num(0.01, 2, en) + '</button><button type="button" data-p="0.25">' + num(0.25, 2, en) + '</button><button type="button" data-p="3">3</button></div>'
      + '<label class="m1-p"><span class="m1-p__l"><code>' + (en ? 'step' : 'paso') + '</code></span><input type="range" min="0.01" max="3" step="0.01" data-t="p" aria-label="' + esc(t.step) + '"><input type="number" class="m1-num" min="0.01" max="3" step="0.01" data-t="pn" aria-label="' + esc(t.step) + '"></label></div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.start) + '</p><div class="m1-seg mh-ini" role="group"><button type="button" data-i="0.45">θ = ' + num(0.45, 2, en) + '</button><button type="button" data-i="2">θ = 2</button></div></div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.go) + '</p><div class="m1-btns"><button type="button" class="slk-btn slk-btn--p" data-a="1">' + ico('play', 14) + '<span>' + esc(t.one) + '</span></button><button type="button" class="slk-btn" data-a="10">+10</button><button type="button" class="slk-btn" data-a="500">+500</button><button type="button" class="slk-btn slk-btn--g" data-a="0">' + ico('reset', 14) + '<span>' + esc(t.reset) + '</span></button></div></div>'
      + '<div class="m1-res-c"><p class="m1-h">' + esc(t.sel) + '</p><dl class="m1-kv mh-kv"></dl></div></div></div>';
    function reseed(s) { ST.seed = s; R = S.rng(s); ST.th = [ST.i]; ST.last = null; ST.acc = 0; }
    function one() {
      var cur = ST.th[ST.th.length - 1], prop = cur + ST.p * R.norm(), lr = logpost(prop) - logpost(cur), u = R(), ok = Math.log(u) < lr;
      ST.th.push(ok ? prop : cur); if (ok) ST.acc++;
      ST.last = { n: ST.th.length - 1, cur: cur, prop: prop, r: Math.exp(Math.min(lr, 50)), u: u, ok: ok };
    }
    function run(k, a) {
      cancelAnimationFrame(anim);
      if (!a || K.reduced() || k < 3) { for (var i = 0; i < k; i++) one(); render(); return; }
      var done = 0, t0 = performance.now(), dur = k > 100 ? 1100 : 700;
      (function f(now) { var p = Math.min(1, (now - t0) / dur), c = Math.round(k * p); while (done < c) { one(); done++; } render(); if (p < 1) anim = requestAnimationFrame(f); })(t0);
    }
    var C = M.card(UI, { lessons: LES, main: main,
      onStep: function (les, k, ox) {
        var s = les.steps[k]; ST.p = s.p; ST.i = s.i; cancelAnimationFrame(anim);
        var base = les.k.length * 131 + s.k * 17 + Math.round(s.p * 100), tries = 0;
        do { reseed(base + tries * 7); for (var j = 0; j < Math.min(s.k, 2); j++) one(); tries++; }
        while (s.want && tries < 400 && !(s.want === 'up' ? (ST.last && ST.last.ok && ST.last.r >= 1 && ST.th.length === 2) : (ST.last && !ST.last.ok && ST.last.r > 0.15 && ST.last.r < 0.75 && ST.th[1] !== ST.th[0])));
        if (s.k > 2) run(s.k - 2, ox.anim); else render();
      },
      xp: function () {
        var L = ST.last; if (!L) return null;
        var parts = [];
        parts.push({ c: (en ? 'proposal <- current + rnorm(1, 0, ' : 'propuesta <- actual + rnorm(1, 0, ') + S.rnum(ST.p) + ')', d: esc((en ? 'From ' : 'Desde ') + num(L.cur, 3, en) + (en ? ' the chain proposes ' : ' la cadena propone ') + num(L.prop, 3, en) + (en ? ': the current value plus a normal with standard deviation ' + num(ST.p, 2, en) + '. Going right is as likely as going left: the proposal is symmetric.' : ': el valor actual más una normal de desviación ' + num(ST.p, 2, en) + '. Ir a la derecha es igual de probable que ir a la izquierda: la propuesta es simétrica.')) });
        parts.push({ c: en ? 'logr <- logpost(proposal) - logpost(current)' : 'logr <- logpost(propuesta) - logpost(actual)', d: esc((en ? 'Ratio of heights r = ' : 'Cociente de alturas r = ') + num(L.r, 3, en) + (L.prop <= 0 ? (en ? ': the proposal is not positive, the posterior there is 0.' : ': la propuesta no es positiva, ahí la posteriori vale 0.') : (en ? '. The constant we could not compute is on top and at the bottom, so it cancels.' : '. La constante que no sabíamos calcular está arriba y abajo, así que se cancela.'))) });
        parts.push({ c: 'log(runif(1)) < logr', d: esc(L.r >= 1 ? (en ? 'r ≥ 1: the proposal is higher and is accepted for sure, whatever u is.' : 'r ≥ 1: la propuesta está más alta y se acepta seguro, salga la u que salga.') : ('u = ' + num(L.u, 3, en) + (L.ok ? (en ? ' is below r: accepted. Going down now and then is what makes it a sampler and not an optimiser.' : ' es menor que r: se acepta. Bajar de vez en cuando es lo que hace que sea un muestreador y no un optimizador.') : (en ? ' is above r: rejected, and the current value is written down again.' : ' es mayor que r: se rechaza y se apunta otra vez el valor actual.')))) });
        return { code: q('.pm3-cl').textContent.replace(/ → .*$/, ''), lead: esc(en ? 'Iteration ' + L.n + ': one proposal, two heights and one decision. That is all Metropolis does, thousands of times.' : 'Iteración ' + L.n + ': una propuesta, dos alturas y una decisión. Metropolis no hace nada más, miles de veces.'), parts: parts,
          tip: esc(en ? 'Work with logarithms (log(runif(1)) < logr), remember that rejecting means repeating the value, and before using the chain look at the trace, drop the warm-up and report the effective size.' : 'Trabaja con logaritmos (log(runif(1)) < logr), recuerda que rechazar es repetir el valor y, antes de usar la cadena, mira la traza, quita el calentamiento y da el tamaño efectivo.') };
      },
      state: function () { return { p: ST.p, i: ST.i }; },
      restore: function (x) { if (x && x.p > 0) { ST.p = Math.max(0.01, Math.min(3, +x.p)); ST.i = x.i === 2 ? 2 : 0.45; reseed(11); run(300, false); } }
    });
    var svg = q('.mh-plot');
    function draw() {
      var th = ST.th, n = th.length, L = ST.last, out = '';
      var hi = 1.15, i; for (i = Math.max(0, n - 400); i < n; i++) if (th[i] + 0.15 > hi) hi = th[i] + 0.15;
      if (L && L.prop > 0 && L.prop + 0.15 > hi) hi = Math.min(L.prop + 0.15, 4);
      hi = Math.min(hi, 4);
      var x0 = 46, x1 = 626, yb = 196, yt = 34, X = M.scale(0, hi, x0, x1), Y = M.scale(0, 4.2, yb, yt);
      out += '<text x="' + x0 + '" y="16" class="mh-cap">' + esc(t.top) + '</text>';
      // barras: por dónde ha pasado la cadena (densidad), cajas de 0,05
      if (n > 12) {
        var bw = 0.05, nb = Math.ceil(hi / bw), cnt = [], tot = 0; for (i = 0; i < nb; i++) cnt.push(0);
        for (i = 0; i < n; i++) { var b = Math.floor(th[i] / bw); if (b >= 0 && b < nb) { cnt[b]++; } tot++; }
        for (i = 0; i < nb; i++) if (cnt[i]) { var d = Math.min(cnt[i] / tot / bw, 4.2); out += '<rect class="m1-hist mh-bar" x="' + (X(i * bw) + 0.6).toFixed(1) + '" y="' + Y(d).toFixed(1) + '" width="' + Math.max(1, X(bw) - X(0) - 1.2).toFixed(1) + '" height="' + (yb - Y(d)).toFixed(1) + '"/>'; }
      }
      var pts = []; for (var x = 0.02; x <= hi; x += hi / 240) pts.push(X(x).toFixed(1) + ',' + Y(post(x)).toFixed(1));
      out += '<polyline class="m1-fit" points="' + pts.join(' ') + '"/>';
      out += '<line class="m1-ax" x1="' + x0 + '" x2="' + x1 + '" y1="' + yb + '" y2="' + yb + '"/>' + M.axisX(X, yb, 0, hi, 7, function (v) { return num(v, 2, en); }, en);
      if (L) {
        var px = L.prop > 0 && L.prop < hi ? X(L.prop) : (L.prop <= 0 ? x0 - 14 : x1 + 6), py = Y(post(L.prop)), cx = X(Math.min(L.cur, hi)), cy = Y(post(L.cur));
        out += '<path class="mh-jump' + (L.ok ? ' is-ok' : ' is-no') + '" d="M' + cx.toFixed(1) + ',' + (cy - 9).toFixed(1) + ' Q' + ((cx + px) / 2).toFixed(1) + ',' + (Math.min(cy, py) - 44).toFixed(1) + ' ' + px.toFixed(1) + ',' + (py - 9).toFixed(1) + '"/>';
        out += '<line class="m1-mk" x1="' + px.toFixed(1) + '" x2="' + px.toFixed(1) + '" y1="' + py.toFixed(1) + '" y2="' + yb + '"/><circle class="mh-prop' + (L.ok ? ' is-ok' : ' is-no') + '" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="6"/>';
        out += '<line class="m1-mk is-h" x1="' + cx.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y1="' + cy.toFixed(1) + '" y2="' + yb + '"/><circle class="m1-dot is-h" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="6"/>';
      } else {
        var c0 = X(Math.min(th[n - 1], hi)), c1 = Y(post(th[n - 1]));
        out += '<line class="m1-mk is-h" x1="' + c0.toFixed(1) + '" x2="' + c0.toFixed(1) + '" y1="' + c1.toFixed(1) + '" y2="' + yb + '"/><circle class="m1-dot is-h" cx="' + c0.toFixed(1) + '" cy="' + c1.toFixed(1) + '" r="6"/>';
      }
      // traza
      var W = Math.min(n, 400), a0 = n - W, ty0 = 372, ty1 = 248, lo2 = 0, hi2 = hi;
      var TXs = M.scale(0, Math.max(W - 1, 30), x0, x1), TY = M.scale(lo2, hi2, ty0, ty1), tp = [];
      out += '<text x="' + x0 + '" y="236" class="mh-cap">' + esc(fill(t.bot, { n: W })) + '</text>';
      out += '<line class="m1-ax" x1="' + x0 + '" x2="' + x1 + '" y1="' + ty0 + '" y2="' + ty0 + '"/><line class="m1-mu-l" x1="' + x0 + '" x2="' + x1 + '" y1="' + TY(MEAN).toFixed(1) + '" y2="' + TY(MEAN).toFixed(1) + '"/>';
      out += '<text class="m1-tl" x="' + (x0 - 6) + '" y="' + (TY(MEAN) + 4).toFixed(1) + '" text-anchor="end">' + num(MEAN, 2, en) + '</text><text class="m1-tl" x="' + (x0 - 6) + '" y="' + (ty1 + 4) + '" text-anchor="end">' + num(hi2, 1, en) + '</text>';
      for (i = 0; i < W; i++) { var yy = TY(Math.min(th[a0 + i], hi2)).toFixed(1); if (i) tp.push(TXs(i).toFixed(1) + ',' + tp[tp.length - 1].split(',')[1]); tp.push(TXs(i).toFixed(1) + ',' + yy); }
      out += '<polyline class="mh-trace" points="' + tp.join(' ') + '"/>';
      if (W > 1) out += '<circle class="m1-dot is-h" cx="' + TXs(W - 1).toFixed(1) + '" cy="' + TY(Math.min(th[n - 1], hi2)).toFixed(1) + '" r="4"/>';
      out += '<text class="m1-tl" x="' + x0 + '" y="' + (ty0 + 17) + '">' + a0 + '</text><text class="m1-tl" x="' + x1 + '" y="' + (ty0 + 17) + '" text-anchor="end">' + (n - 1) + '</text>';
      svg.innerHTML = out;
    }
    function render() {
      [].forEach.call(q('.mh-step').children, function (b) { var on = Math.abs(+b.getAttribute('data-p') - ST.p) < 1e-9; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      [].forEach.call(q('.mh-ini').children, function (b) { var on = +b.getAttribute('data-i') === ST.i; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      var rg = q('[data-t="p"]'), pn = q('[data-t="pn"]'); if (document.activeElement !== rg) rg.value = ST.p; if (document.activeElement !== pn) pn.value = ST.p;
      draw();
      var n = ST.th.length - 1, keep = ST.th.slice(Math.floor(ST.th.length * 0.1)), e = ess(keep);
      q('.mh-stats').innerHTML = '<span><i>' + esc(t.it) + '</i><b>' + n + '</b></span><span><i>' + esc(t.rate) + '</i><b>' + (n ? Math.round(100 * ST.acc / n) + ' %' : '—') + '</b></span><span><i>' + esc(t.mean) + '</i><b>' + (n > 20 ? esc(num(S.mean(keep), 3, en)) : '—') + '</b><small>(' + esc(t.exact) + ' ' + esc(num(MEAN, 3, en)) + ')</small></span><span><i>' + esc(t.essl) + '</i><b>' + (isNaN(e) || n < 100 ? '—' : Math.round(e)) + '</b></span>';
      var L = ST.last;
      if (!L) { q('.mh-kv').innerHTML = '<dt>' + esc(t.cur) + '</dt><dd><b>' + esc(num(ST.th[0], 3, en)) + '</b></dd><dt></dt><dd>' + esc(t.none) + '</dd>'; C.setStrip(en ? 'proposal <- current + rnorm(1, 0, ' + S.rnum(ST.p) + ')' : 'propuesta <- actual + rnorm(1, 0, ' + S.rnum(ST.p) + ')', null); return; }
      q('.mh-kv').innerHTML = '<dt>' + esc(t.it) + '</dt><dd><b>' + L.n + '</b></dd><dt>' + esc(t.cur) + '</dt><dd><b>' + esc(num(L.cur, 3, en)) + '</b></dd><dt>' + esc(t.prop) + '</dt><dd><b>' + esc(num(L.prop, 3, en)) + '</b></dd>'
        + '<dt>' + esc(t.r) + '</dt><dd><b>' + esc(L.r > 99 ? '> 99' : num(L.r, 3, en)) + '</b></dd><dt>' + esc(t.u) + '</dt><dd><b>' + (L.r >= 1 ? '—' : esc(num(L.u, 3, en))) + '</b></dd>'
        + '<dt>' + esc(t.dec) + '</dt><dd><b class="' + (L.ok ? 'mh-ok' : 'mh-no') + '">' + esc(L.ok ? t.acc + (L.r >= 1 ? ' · ' + t.sure : '') : t.rej) + '</b></dd>';
      C.setStrip(en ? 'log(runif(1)) < logpost(proposal) - logpost(current)' : 'log(runif(1)) < logpost(propuesta) - logpost(actual)', (L.ok ? 'TRUE' : 'FALSE') + ' · θ = ' + num(ST.th[ST.th.length - 1], 3, en));
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p],[data-i],[data-a]'); if (!b || !el.contains(b) || !b.closest('.m1-side')) return;
      if (b.hasAttribute('data-p')) { ST.p = +b.getAttribute('data-p'); reseed(ST.seed + 1); run(500, true); }
      else if (b.hasAttribute('data-i')) { ST.i = +b.getAttribute('data-i'); reseed(ST.seed + 1); run(60, true); }
      else { var a = +b.getAttribute('data-a'); if (!a) { reseed(ST.seed + 1); render(); } else run(a, a >= 10); }
    });
    var NT = null;
    el.addEventListener('input', function (e) {
      var x = e.target, k = x.getAttribute && x.getAttribute('data-t'); if (!el.contains(x) || (k !== 'p' && k !== 'pn')) return;
      ST.p = Math.max(0.01, Math.min(3, +x.value || 0.01)); clearTimeout(NT); NT = setTimeout(function () { reseed(ST.seed + 1); run(500, false); }, 160);
    });
    // ---- «Ponte a prueba»
    function pk(a) { return a[Math.floor(Math.random() * a.length)]; }
    var LV = [
      { gen: function () { var a = pk([0.8, 1.2, 1.5, 2, 2.4, 3.2]), b = pk([0.3, 0.6, 0.9, 1.2, 1.8, 2.5, 3.6]), v = Math.min(1, b / a);
        return { q: fill(t.lq1, { a: num(a, 1, en), b: num(b, 1, en) }), code: 'min(1, ' + S.rnum(b) + ' / ' + S.rnum(a) + ')', ans: num(v, 2, en), norm: M.numNorm(v, 0.011), hint: 'r = ' + num(b, 1, en) + ' / ' + num(a, 1, en) + ' = ' + num(b / a, 3, en), mode: 'decimal' }; } },
      { gen: function () { var a = pk([0.38, 0.42, 0.47, 0.51, 0.55]), b = +(a + pk([-0.21, -0.13, 0.12, 0.18, 0.26])).toFixed(2), r = pk([0.22, 0.35, 0.48, 0.61, 0.74, 0.9]), u = pk([0.08, 0.19, 0.31, 0.44, 0.57, 0.68, 0.83, 0.95]), v = u < r ? b : a;
        return { q: fill(t.lq2, { a: num(a, 2, en), b: num(b, 2, en), r: num(r, 2, en), u: num(u, 2, en) }), code: 'if (' + S.rnum(u) + ' < ' + S.rnum(r) + ') ' + S.rnum(b) + ' else ' + S.rnum(a), ans: num(v, 2, en), norm: M.numNorm(v, 0.0051), hint: en ? 'Accepted only if u < r; otherwise the current value is repeated.' : 'Se acepta solo si u < r; si no, se repite el valor actual.', mode: 'decimal' }; } },
      { gen: function () { var n = pk([2000, 5000, 9000, 10000, 20000]), s = pk([0.5, 1.5, 2, 4.5, 9.5, 12]), v = Math.round(n / (1 + 2 * s));
        return { q: fill(t.lq3, { n: n, s: num(s, 1, en) }), code: 'round(' + n + ' / (1 + 2 * ' + S.rnum(s) + '))', ans: String(v), norm: function (x) { return String(parseInt(String(x).replace(/\D/g, ''), 10)); }, hint: 'ESS = N / (1 + 2 · Σρ)', mode: 'numeric' }; } }
    ];
    LV.forEach(function (l, i) { l.n = [TX.es.lv[i][0], TX.en.lv[i][0]]; l.d = [TX.es.lv[i][1], TX.en.lv[i][1]]; });
    K.levels(UI, { key: 'sl_sim_mh_niveles', need: 3, levels: LV, hl: function (s) { return esc(s); } });
    C.start();
  }
  window.SLMH = { mount: mount, LES: LES, logpost: logpost, post: post, ess: ess, MEAN: MEAN };
  K.boot('.sl-sim[data-sim="mh"]', mount);
})();
