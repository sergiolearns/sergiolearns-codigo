/* SergioLearns — simulador de ME2: De la priori a la posteriori (26 nov 2026, conversación 2 de ME2, v104).
 * Tres modelos conjugados (beta-binomial, gamma-Poisson, normal-normal): se mueve la priori (media y fuerza, o media y moda)
 * y los datos, y se ve la posteriori, sus estimadores, el intervalo de credibilidad y la predictiva, con la orden de R de cada cosa.
 * Usa el kit v2 (window.SLK), el motor de ME1 (window.SLST: num, rnum), su tarjeta (window.SLM1) y el motor propio (window.SLPPE). */
(function () {
  'use strict';
  var K = window.SLK, S = window.SLST, M = window.SLM1, E = window.SLPPE;
  if (!K || !S || !M || !E) return;
  var esc = K.esc, fill = K.fill, num = S.num, ico = K.ico, D = E.D;
  function rr(x) { return S.rnum(S.rnd(x, 4)); }
  var DEF = { bb: { m: 0.25, s: 12, M: 0.2, n: 20, x: 8, mp: 10 }, gp: { m: 3, s: 2, M: 2.5, n: 12, sm: 48 }, nn: { m: 50, s: 4, s0: 5, sigma: 10, n: 16, xb: 56 } };
  var TX = {
    es: { title: 'sergio@learns: ~/laboratorio/simuladores/de-la-priori-a-la-posteriori', model: 'Modelo', mo: { bb: 'Beta-binomial', gp: 'Gamma-Poisson', nn: 'Normal-normal' }, prior: 'Lo que crees antes (priori)', data: 'Los datos', conf: 'Credibilidad',
      how: { mf: 'media y fuerza', mm: 'media y moda', ms: 'media y desviación' }, m: 'media', s: 'fuerza', M: 'moda', s0: 'desviación', n: 'n', x: 'éxitos', sm: 'suma', xb: 'media muestral', sigma: 'σ conocida', mp: 'ensayos nuevos',
      top: 'θ: lo que se sabe antes y después de los datos', botbb: 'predictiva: éxitos en {m} ensayos nuevos (puntos: θ fija)', botgp: 'predictiva: el próximo conteo (puntos: λ fija)', botnn: 'predictiva: la próxima observación (discontinua: μ fija)',
      res: 'Lo que sale', pri: 'priori', pos: 'posteriori', mean: 'media', mode: 'moda', med: 'mediana', ci: 'intervalo', mle: 'EMV', w: 'peso de los datos', pm: 'predictiva: lo más probable', psd: 'predictiva: desviación', nomode: 'no tiene (está en un extremo)', nodata: 'sin datos',
      bad: 'No hay ninguna distribución de esta familia con esa media y esa moda. La moda tiene que quedar al mismo lado que la media y más lejos del centro: prueba a acercarlas.', lik: 'verosimilitud',
      lv: [['Beta-binomial', 'La media a posteriori de θ, con 3 decimales.'], ['Gamma-Poisson', 'La media a posteriori de λ, con 3 decimales.'], ['Normal-normal', 'La media a posteriori de μ, con 2 decimales.']],
      lq1: 'Priori beta({a}; {b}). Se observan {x} éxitos en {n} ensayos. ¿Cuál es la media a posteriori de θ?', lq2: 'Priori gamma({a}; {b}), con tasa. En {n} periodos se cuentan {s} sucesos. ¿Cuál es la media a posteriori de λ?',
      lq3: 'Priori normal de media {m} que vale como {n0} observaciones; σ conocida. Con {n} datos, la media muestral es {xb}. ¿Cuál es la media a posteriori de μ?' },
    en: { title: 'sergio@learns: ~/lab/simulators/prior-to-posterior', model: 'Model', mo: { bb: 'Beta-binomial', gp: 'Gamma-Poisson', nn: 'Normal-normal' }, prior: 'What you believe beforehand (prior)', data: 'The data', conf: 'Credibility',
      how: { mf: 'mean and strength', mm: 'mean and mode', ms: 'mean and sd' }, m: 'mean', s: 'strength', M: 'mode', s0: 'sd', n: 'n', x: 'successes', sm: 'sum', xb: 'sample mean', sigma: 'known σ', mp: 'new trials',
      top: 'θ: what is known before and after the data', botbb: 'predictive: successes in {m} new trials (dots: θ fixed)', botgp: 'predictive: the next count (dots: λ fixed)', botnn: 'predictive: the next observation (dashed: μ fixed)',
      res: 'What comes out', pri: 'prior', pos: 'posterior', mean: 'mean', mode: 'mode', med: 'median', ci: 'interval', mle: 'MLE', w: 'weight of the data', pm: 'predictive: most likely', psd: 'predictive: sd', nomode: 'none (it sits at an end)', nodata: 'no data',
      bad: 'No distribution in this family has that mean and that mode. The mode must lie on the same side as the mean and further from the centre: try bringing them closer.', lik: 'likelihood',
      lv: [['Beta-binomial', 'The posterior mean of θ, with 3 decimals.'], ['Gamma-Poisson', 'The posterior mean of λ, with 3 decimals.'], ['Normal-normal', 'The posterior mean of μ, with 2 decimals.']],
      lq1: 'Prior beta({a}, {b}). You observe {x} successes in {n} trials. What is the posterior mean of θ?', lq2: 'Prior gamma({a}, {b}), with rate. In {n} periods {s} events are counted. What is the posterior mean of λ?',
      lq3: 'Normal prior with mean {m} worth {n0} observations; σ known. With {n} data points, the sample mean is {xb}. What is the posterior mean of μ?' }
  };
  var LES = [
    { k: 'actualizar', g: 'target', n: ['La priori se actualiza', 'The prior gets updated'], d: ['Una beta, unos penaltis y lo que queda en medio.', 'A beta, some penalties and what lands in between.'], steps: [
      { mo: 'bb', st: { how: 'mf', m: 0.25, s: 12, n: 0, x: 0 }, s: ['Antes de ver nada, crees que una portera para más o menos 1 de cada 4 penaltis, y esa creencia vale como 12 penaltis ya vistos: es una beta(3; 9). Todavía no hay datos, así que la posteriori es la misma priori.', 'Before seeing anything, you believe a goalkeeper saves about 1 penalty in 4, and that belief is worth 12 penalties already seen: it is a beta(3, 9). There are no data yet, so the posterior is the prior itself.'] },
      { mo: 'bb', st: { how: 'mf', m: 0.25, s: 12, n: 20, x: 8 }, ask: { q: ['Le tiran 20 penaltis y para 8 (un 40 %). ¿Dónde cae la media a posteriori?', 'She faces 20 penalties and saves 8 (40%). Where does the posterior mean land?'], o: [['En 0,25: la priori manda', 'At 0.25: the prior rules'], ['Entre 0,25 y 0,40, más cerca de 0,40', 'Between 0.25 and 0.40, closer to 0.40', 1], ['En 0,40: los datos mandan', 'At 0.40: the data rule']] },
        s: ['Llegan los datos: 8 paradas de 20. La posteriori es beta(3 + 8; 9 + 12) = beta(11; 21), y su media, 0,344, queda entre la de la priori (0,25) y la proporción de los datos (0,40), más cerca de los datos porque 20 penaltis pesan más que 12.', 'The data arrive: 8 saves out of 20. The posterior is beta(3 + 8, 9 + 12) = beta(11, 21), and its mean, 0.344, lies between the prior mean (0.25) and the data proportion (0.40), closer to the data because 20 penalties weigh more than 12.'] },
      { mo: 'bb', st: { how: 'mf', m: 0.25, s: 12, n: 100, x: 40 }, s: ['Con 100 penaltis y la misma proporción, la posteriori se estrecha y casi se pega a la verosimilitud: los datos pesan ya el 89 %. Con muchos datos, dos personas con prioris distintas acaban de acuerdo.', 'With 100 penalties and the same proportion, the posterior narrows and almost sits on the likelihood: the data now weigh 89%. With plenty of data, two people with different priors end up agreeing.'] }
    ] },
    { k: 'fuerza', g: 'grid', n: ['Cuánto pesa lo que creías', 'How much your belief weighs'], d: ['La misma media con fuerza 2 y con fuerza 60.', 'The same mean with strength 2 and with strength 60.'], steps: [
      { mo: 'bb', st: { how: 'mf', m: 0.25, s: 2, n: 20, x: 8 }, s: ['La misma media a priori, 0,25, pero con fuerza 2: una beta(0,5; 1,5), casi sin opinión. La posteriori sigue a los datos (media 0,386) y la priori apenas se nota.', 'The same prior mean, 0.25, but with strength 2: a beta(0.5, 1.5), barely an opinion. The posterior follows the data (mean 0.386) and the prior hardly shows.'] },
      { mo: 'bb', st: { how: 'mf', m: 0.25, s: 60, n: 20, x: 8 }, ask: { q: ['Ahora la priori vale como 60 penaltis. ¿Qué hará la posteriori con los mismos 8 de 20?', 'Now the prior is worth 60 penalties. What will the posterior do with the same 8 out of 20?'], o: [['Quedarse cerca de 0,25', 'Stay close to 0.25', 1], ['Irse a 0,40 igualmente', 'Go to 0.40 anyway'], ['Hacerse más ancha', 'Become wider']] },
        s: ['Con fuerza 60 la priori es una beta(15; 45), muy estrecha, y 20 penaltis no la mueven mucho: media a posteriori 0,288. La «fuerza» a + b se lee como el número de observaciones que vale tu opinión.', 'With strength 60 the prior is a beta(15, 45), very narrow, and 20 penalties do not move it much: posterior mean 0.288. The “strength” a + b reads as the number of observations your opinion is worth.'] },
      { mo: 'bb', st: { how: 'mm', m: 0.6, M: 0.625, n: 25, x: 17 }, s: ['Otra forma de dar la priori, la de los exámenes: media 0,6 y moda 0,625. De esas dos condiciones sale un sistema con una sola beta, la beta(6; 4). Cambia a «media y moda» y prueba otras parejas.', 'Another way to give the prior, the exam way: mean 0.6 and mode 0.625. Those two conditions give a system with a single beta, beta(6, 4). Switch to “mean and mode” and try other pairs.'] }
    ] },
    { k: 'conteo', g: 'dice', n: ['Conteos: gamma y Poisson', 'Counts: gamma and Poisson'], d: ['Avistamientos por salida y la predictiva.', 'Sightings per trip and the predictive.'], steps: [
      { mo: 'gp', st: { how: 'mf', m: 3, s: 2, n: 12, sm: 48 }, s: ['Ahora se cuentan cetáceos por salida en barco. Priori gamma(6; 2): media 3 y una fuerza que vale como 2 salidas. En 12 salidas se ven 48: la posteriori es gamma(6 + 48; 2 + 12) = gamma(54; 14), con media 3,857. Mismo mecanismo: se suman los sucesos a la forma y las salidas a la tasa.', 'Now cetaceans per boat trip are counted. Prior gamma(6, 2): mean 3 and a strength worth 2 trips. In 12 trips 48 are seen: the posterior is gamma(6 + 48, 2 + 12) = gamma(54, 14), with mean 3.857. Same mechanism: events add to the shape and trips to the rate.'] },
      { mo: 'gp', st: { how: 'mf', m: 3, s: 2, n: 12, sm: 48 }, ask: { q: ['Abajo está la predictiva del próximo conteo (barras) y una Poisson con λ fija en 3,857 (puntos). ¿Cuál es más ancha?', 'Below is the predictive of the next count (bars) and a Poisson with λ fixed at 3.857 (dots). Which is wider?'], o: [['La Poisson', 'The Poisson'], ['La predictiva', 'The predictive', 1], ['Son iguales', 'They are the same']] },
        s: ['La predictiva es una binomial negativa y es algo más ancha que la Poisson: además del azar de cada salida, arrastra lo que no se sabe de λ. Con pocos datos la diferencia es grande; con muchos, casi desaparece.', 'The predictive is a negative binomial and is slightly wider than the Poisson: besides the chance in each trip, it carries what is not known about λ. With few data the difference is large; with many, it nearly vanishes.'] },
      { mo: 'gp', st: { how: 'mf', m: 3, s: 2, n: 2, sm: 8 }, s: ['Con solo 2 salidas y 8 avistamientos, la posteriori es ancha y la predictiva se separa claramente de la Poisson: mira las colas.', 'With only 2 trips and 8 sightings, the posterior is wide and the predictive clearly departs from the Poisson: look at the tails.'] }
    ] },
    { k: 'normal', g: 'flag', n: ['Medias: normal y normal', 'Means: normal and normal'], d: ['Una media ponderada por precisiones.', 'A precision-weighted average.'], steps: [
      { mo: 'nn', st: { how: 'mf', m: 50, s: 4, sigma: 10, n: 16, xb: 56 }, s: ['Datos normales con σ = 10 conocida. Priori para μ: normal de media 50 que vale como 4 observaciones (desviación 10/√4 = 5). Con 16 datos de media 56, la posteriori es normal de media (4·50 + 16·56)/20 = 54,8 y desviación 10/√20 = 2,236.', 'Normal data with known σ = 10. Prior for μ: normal with mean 50 worth 4 observations (sd 10/√4 = 5). With 16 data points averaging 56, the posterior is normal with mean (4·50 + 16·56)/20 = 54.8 and sd 10/√20 = 2.236.'] },
      { mo: 'nn', st: { how: 'mf', m: 50, s: 4, sigma: 10, n: 16, xb: 56 }, ask: { q: ['La predictiva de la próxima observación, ¿qué desviación tiene?', 'The predictive of the next observation: what is its sd?'], o: [['2,236, la de la posteriori', '2.236, the posterior one'], ['10, la de los datos', '10, that of the data'], ['Algo más de 10: se suman las dos varianzas', 'A little over 10: the two variances add up', 1]] },
        s: ['Una observación nueva tiene dos fuentes de incertidumbre: no saber μ (varianza 5) y el ruido de la propia observación (varianza 100). Se suman: desviación √105 = 10,247. Por eso la predictiva es mucho más ancha que la posteriori de μ.', 'A new observation has two sources of uncertainty: not knowing μ (variance 5) and the noise of the observation itself (variance 100). They add up: sd √105 = 10.247. That is why the predictive is much wider than the posterior of μ.'] },
      { mo: 'bb', st: { how: 'mf', m: 0.25, s: 12, n: 20, x: 8 }, s: ['Los tres modelos hacen lo mismo: priori por verosimilitud, y una posteriori de la misma familia que la priori. Ahora toca los controles: cambia de modelo, mueve la fuerza y mira la orden de R de abajo.', 'All three models do the same thing: prior times likelihood, and a posterior from the same family as the prior. Now touch the controls: switch model, move the strength and look at the R command below.'] }
    ] }
  ];
  function mount(el) {
    var lang = el.getAttribute('data-lang') === 'en' ? 'en' : 'es', t = TX[lang], en = lang === 'en', sepv = en ? ', ' : '; ';
    var UI = K.mount(el, { sim: 'pp', title: t.title, d: true }), q = UI.q;
    var ST = { model: 'bb', how: 'mf', conf: 0.95, bb: JSON.parse(JSON.stringify(DEF.bb)), gp: JSON.parse(JSON.stringify(DEF.gp)), nn: JSON.parse(JSON.stringify(DEF.nn)) };
    var main = '<div class="m1-grid"><div class="m1-left"><div class="m1-plotw"><svg class="m1-plot pp-plot" viewBox="0 0 640 400" role="img"></svg><div class="m1-stats pp-stats"></div></div></div>'
      + '<div class="m1-side"><div class="m1-grp"><p class="m1-h">' + esc(t.model) + '</p><div class="m1-seg pp-model" role="group"><button type="button" data-mo="bb">' + esc(t.mo.bb) + '</button><button type="button" data-mo="gp">' + esc(t.mo.gp) + '</button><button type="button" data-mo="nn">' + esc(t.mo.nn) + '</button></div></div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.prior) + '</p><div class="m1-seg pp-how" role="group"></div><div class="pp-pri"></div><p class="pp-bad" hidden></p></div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.data) + '</p><div class="pp-dat"></div></div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.conf) + '</p><div class="m1-seg pp-conf" role="group"><button type="button" data-cf="0.9">90 %</button><button type="button" data-cf="0.95">95 %</button><button type="button" data-cf="0.99">99 %</button></div></div>'
      + '<div class="m1-res-c"><p class="m1-h">' + esc(t.res) + '</p><dl class="m1-kv pp-kv"></dl></div></div></div>';
    // controles de cada modelo: [clave, etiqueta, min, max, paso]
    function ctl() {
      var m = ST.model, P = ST[m], pri, dat;
      if (m === 'bb') { pri = ST.how === 'mm' ? [['m', t.m, 0.02, 0.98, 0.005], ['M', t.M, 0.01, 0.99, 0.005]] : [['m', t.m, 0.02, 0.98, 0.01], ['s', t.s, 0.5, 100, 0.5]]; dat = [['n', t.n, 0, 100, 1], ['x', t.x, 0, Math.max(P.n, 0), 1], ['mp', t.mp, 1, 20, 1]]; }
      else if (m === 'gp') { pri = ST.how === 'mm' ? [['m', t.m, 0.2, 15, 0.1], ['M', t.M, 0.1, 14.9, 0.1]] : [['m', t.m, 0.2, 15, 0.1], ['s', t.s, 0.1, 20, 0.1]]; dat = [['n', t.n, 0, 60, 1], ['sm', t.sm, 0, 600, 1]]; }
      else { pri = ST.how === 'mm' ? [['m', t.m, 0, 100, 0.5], ['s0', t.s0, 0.5, 30, 0.1]] : [['m', t.m, 0, 100, 0.5], ['s', t.s, 0.1, 50, 0.1]]; dat = [['sigma', t.sigma, 1, 30, 0.5], ['n', t.n, 0, 100, 1], ['xb', t.xb, 0, 100, 0.5]]; }
      function row(c) { return '<label class="m1-p"><span class="m1-p__l"><code>' + esc(c[1]) + '</code></span><input type="range" min="' + c[2] + '" max="' + c[3] + '" step="' + c[4] + '" data-k="' + c[0] + '" aria-label="' + esc(c[1]) + '"><input type="number" class="m1-num" min="' + c[2] + '" max="' + c[3] + '" step="' + c[4] + '" data-k="' + c[0] + '" aria-label="' + esc(c[1]) + '"></label>'; }
      q('.pp-pri').innerHTML = pri.map(row).join(''); q('.pp-dat').innerHTML = dat.map(row).join('');
      q('.pp-how').innerHTML = '<button type="button" data-how="mf">' + esc(t.how.mf) + '</button><button type="button" data-how="mm">' + esc(m === 'nn' ? t.how.ms : t.how.mm) + '</button>';
      ctlKey = m + ST.how + (m === 'bb' ? P.n : '');
    }
    var ctlKey = '';
    function calc() {
      var m = ST.model, P = ST[m], pr = E.prior(m, { how: ST.how, m: P.m, s: P.s, M: P.M, s0: P.s0, sigma: P.sigma });
      if (m !== 'nn' && ST.how === 'mm' && pr.ok && (pr.a <= 1 || (m === 'bb' && pr.b <= 1))) pr.ok = false;   // con moda interior
      if (!pr.ok) return { pr: pr, ok: false };
      var dt = m === 'bb' ? { n: P.n, x: Math.min(P.x, P.n) } : m === 'gp' ? { n: P.n, s: P.n ? P.sm : 0 } : { n: P.n, xb: P.xb, sigma: P.sigma };
      return { pr: pr, dt: dt, po: E.post(m, pr, dt, ST.conf), ok: true };
    }
    function name(m, a, b) { return (m === 'bb' ? 'beta' : m === 'gp' ? 'gamma' : 'normal') + '(' + num(S.rnd(a, 3), a === Math.round(a) ? 0 : (S.rnd(a, 1) === S.rnd(a, 3) ? 1 : 3), en).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '') + sepv + num(S.rnd(b, 3), 3, en).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '') + ')'; }
    function rcode(c) {
      var m = ST.model, po = c.po, al = (1 - ST.conf) / 2, pq = 'c(' + S.rnum(S.rnd(al, 3)) + ', ' + S.rnum(S.rnd(1 - al, 3)) + ')';
      return (m === 'bb' ? 'qbeta(' : m === 'gp' ? 'qgamma(' : 'qnorm(') + pq + ', ' + rr(po.a) + ', ' + rr(po.b) + ')';
    }
    var C = M.card(UI, { lessons: LES, main: main,
      onStep: function (les, k) { var s = les.steps[k]; ST.model = s.mo; ST.conf = 0.95; ST[s.mo] = JSON.parse(JSON.stringify(DEF[s.mo])); ST.how = s.st.how || 'mf'; for (var key in s.st) if (key !== 'how') ST[s.mo][key] = s.st[key]; render(true); },
      xp: function () {
        var c = calc(); if (!c.ok) return { code: '', lead: esc(t.bad), parts: [], tip: '' };
        var m = ST.model, P = ST[m], po = c.po, pr = c.pr, parts = [], th = m === 'bb' ? 'θ' : m === 'gp' ? 'λ' : 'μ';
        if (m === 'bb') {
          parts.push({ c: ST.how === 'mm' ? 's <- (1 - 2 * ' + rr(P.M) + ') / (' + rr(P.m) + ' - ' + rr(P.M) + '); a <- ' + rr(P.m) + ' * s; b <- s - a' : 'a <- ' + rr(P.m) + ' * ' + rr(P.s) + '; b <- ' + rr(P.s) + ' - a', d: esc(en ? 'The prior: ' + name(m, pr.a, pr.b) + '. Its mean is a/(a + b) and a + b works as the number of observations your belief is worth.' : 'La priori: ' + name(m, pr.a, pr.b) + '. Su media es a/(a + b) y a + b hace de número de observaciones que vale lo que crees.') });
          parts.push({ c: 'a1 <- a + ' + c.dt.x + '; b1 <- b + ' + c.dt.n + ' - ' + c.dt.x, d: esc(en ? 'Prior times likelihood: successes add to a and failures to b. Posterior ' + name(m, po.a, po.b) + '.' : 'Priori por verosimilitud: los éxitos se suman a a y los fracasos a b. Posteriori ' + name(m, po.a, po.b) + '.') });
          parts.push({ c: 'a1 / (a1 + b1); qbeta(0.5, a1, b1)', d: esc((en ? 'Mean ' : 'Media ') + num(po.mean, 3, en) + (en ? ' (the Bayes estimate under quadratic loss) and median ' : ' (la estimación bayesiana con pérdida cuadrática) y mediana ') + num(po.med, 3, en) + (en ? '. The mean is a weighted average of the prior mean and the sample proportion; the data weigh ' : '. La media es una media ponderada de la media a priori y la proporción muestral; los datos pesan el ') + Math.round(po.w * 100) + ' %.') });
          parts.push({ c: rcode(c), d: esc((en ? 'Equal-tailed credible interval: (' : 'Intervalo de credibilidad de colas iguales: (') + num(po.lo, 3, en) + sepv + num(po.hi, 3, en) + (en ? '). Given data and prior, ' + th + ' is in there with probability ' : '). Con los datos y la priori, ' + th + ' está ahí con probabilidad ') + num(ST.conf, 2, en) + '.') });
          parts.push({ c: 'k <- 0:' + P.mp + '; choose(' + P.mp + ', k) * beta(a1 + k, b1 + ' + P.mp + ' - k) / beta(a1, b1)', d: esc(en ? 'Predictive of the successes in ' + P.mp + ' new trials: a beta-binomial. It is wider than a binomial with θ fixed, because θ is not known.' : 'Predictiva de los éxitos en ' + P.mp + ' ensayos nuevos: una beta-binomial. Es más ancha que una binomial con θ fija, porque θ no se conoce.') });
        } else if (m === 'gp') {
          parts.push({ c: ST.how === 'mm' ? 'b <- 1 / (' + rr(P.m) + ' - ' + rr(P.M) + '); a <- ' + rr(P.m) + ' * b' : 'b <- ' + rr(P.s) + '; a <- ' + rr(P.m) + ' * b', d: esc(en ? 'The prior: ' + name(m, pr.a, pr.b) + ' (shape and rate). Its mean is a/b and the rate b works as the number of periods your belief is worth.' : 'La priori: ' + name(m, pr.a, pr.b) + ' (forma y tasa). Su media es a/b y la tasa b hace de número de periodos que vale lo que crees.') });
          parts.push({ c: 'a1 <- a + ' + c.dt.s + '; b1 <- b + ' + c.dt.n, d: esc(en ? 'The total count adds to the shape and the number of periods to the rate. Posterior ' + name(m, po.a, po.b) + '.' : 'El total de sucesos se suma a la forma y el número de periodos a la tasa. Posteriori ' + name(m, po.a, po.b) + '.') });
          parts.push({ c: 'a1 / b1; qgamma(0.5, a1, b1)', d: esc((en ? 'Mean ' : 'Media ') + num(po.mean, 3, en) + (en ? ' and median ' : ' y mediana ') + num(po.med, 3, en) + (en ? '. The data weigh ' : '. Los datos pesan el ') + Math.round(po.w * 100) + ' %.') });
          parts.push({ c: rcode(c), d: esc((en ? 'Equal-tailed credible interval: (' : 'Intervalo de credibilidad de colas iguales: (') + num(po.lo, 3, en) + sepv + num(po.hi, 3, en) + (en ? '). Mind the order: shape first, rate second.' : '). Ojo con el orden: primero la forma, después la tasa.')) });
          parts.push({ c: 'dnbinom(k, size = a1, prob = b1 / (b1 + 1))', d: esc(en ? 'Predictive of the next count: a negative binomial with size a1 and probability b1/(b1 + 1).' : 'Predictiva del próximo conteo: una binomial negativa de tamaño a1 y probabilidad b1/(b1 + 1).') });
        } else {
          var pn = E.predNN(po, P.sigma);
          parts.push({ c: ST.how === 'mm' ? 'n0 <- ' + rr(P.sigma) + '^2 / ' + rr(P.s0) + '^2' : 'n0 <- ' + rr(P.s) + '; s0 <- ' + rr(P.sigma) + ' / sqrt(n0)', d: esc(en ? 'The prior for μ: normal with mean ' + num(P.m, 1, en) + ' and sd ' + num(pr.b, 3, en) + ', worth n0 = ' + num(pr.n0, 2, en) + ' observations.' : 'La priori de μ: normal de media ' + num(P.m, 1, en) + ' y desviación ' + num(pr.b, 3, en) + ', que vale como n0 = ' + num(pr.n0, 2, en) + ' observaciones.') });
          parts.push({ c: 'm1 <- (n0 * ' + rr(P.m) + ' + ' + P.n + ' * ' + rr(P.xb) + ') / (n0 + ' + P.n + '); s1 <- ' + rr(P.sigma) + ' / sqrt(n0 + ' + P.n + ')', d: esc(en ? 'Posterior mean: the average of the prior mean and the sample mean weighted by n0 and n (' + num(po.a, 3, en) + '). Posterior sd: σ over the root of n0 + n (' + num(po.b, 3, en) + ').' : 'Media a posteriori: la media de la media a priori y la muestral ponderada por n0 y n (' + num(po.a, 3, en) + '). Desviación: σ entre la raíz de n0 + n (' + num(po.b, 3, en) + ').') });
          parts.push({ c: rcode(c), d: esc((en ? 'Credible interval: (' : 'Intervalo de credibilidad: (') + num(po.lo, 3, en) + sepv + num(po.hi, 3, en) + (en ? '). With a flat prior (strength near 0) it coincides with the classical confidence interval.' : '). Con una priori plana (fuerza cerca de 0) coincide con el intervalo de confianza clásico.')) });
          parts.push({ c: 'dnorm(y, m1, sqrt(s1^2 + ' + rr(P.sigma) + '^2))', d: esc(en ? 'Predictive of the next observation: normal with the same mean and sd ' + num(pn.s, 3, en) + ' (the two variances add up).' : 'Predictiva de la próxima observación: normal con la misma media y desviación ' + num(pn.s, 3, en) + ' (se suman las dos varianzas).') });
        }
        return { code: q('.pm3-cl').textContent.replace(/ → .*$/, ''), lead: esc(en ? 'Prior times likelihood, and the posterior stays in the same family: only two numbers are updated.' : 'Priori por verosimilitud, y la posteriori sigue en la misma familia: solo se actualizan dos números.'), parts: parts,
          tip: esc(en ? 'In the exam: write the kernel, recognise the family, give the two updated parameters and only then compute with R. The check box wants three decimals.' : 'En el examen: escribe el núcleo, reconoce la familia, da los dos parámetros actualizados y solo entonces calcula con R. El recuadro de control quiere tres decimales.') };
      },
      state: function () { return { mo: ST.model, how: ST.how, cf: ST.conf, P: ST[ST.model] }; },
      restore: function (x) { if (x && DEF[x.mo]) { ST.model = x.mo; ST.how = x.how === 'mm' ? 'mm' : 'mf'; ST.conf = [0.9, 0.95, 0.99].indexOf(+x.cf) >= 0 ? +x.cf : 0.95; for (var k in DEF[x.mo]) if (x.P && isFinite(+x.P[k])) ST[x.mo][k] = +x.P[k]; render(true); } }
    });
    var svg = q('.pp-plot');
    function path(f, lo, hi, X, Y, ymax) { var pts = [], N = 260; for (var i = 0; i <= N; i++) { var x = lo + (hi - lo) * i / N, y = f(x); if (!isFinite(y) || y > ymax) y = ymax; pts.push(X(x).toFixed(1) + ',' + Y(y).toFixed(1)); } return pts; }
    function draw(c) {
      var m = ST.model, P = ST[m], out = '', x0 = 46, x1 = 626, yb = 196, yt = 40;
      out += '<text x="' + x0 + '" y="16">' + esc(t.top.replace('θ', m === 'bb' ? 'θ' : m === 'gp' ? 'λ' : 'μ')) + '</text>';
      if (!c.ok) { svg.innerHTML = out + '<line class="m1-ax" x1="' + x0 + '" x2="' + x1 + '" y1="' + yb + '" y2="' + yb + '"/>'; return; }
      var pr = c.pr, po = c.po, dt = c.dt, lo, hi, fpr, fpo, flik = null, dec = 2;
      if (m === 'bb') { lo = 0; hi = 1; fpr = function (x) { return D.beta.pdf(x, pr.a, pr.b); }; fpo = function (x) { return D.beta.pdf(x, po.a, po.b); }; if (dt.n) flik = function (x) { return D.beta.pdf(x, dt.x + 1, dt.n - dt.x + 1); }; }
      else if (m === 'gp') { lo = 0; hi = Math.max(D.gamma.q(0.999, pr.a, pr.b), D.gamma.q(0.999, po.a, po.b), dt.n ? D.gamma.q(0.999, dt.s + 1, dt.n) : 0); hi = Math.min(Math.max(hi, 1), 60); fpr = function (x) { return D.gamma.pdf(x, pr.a, pr.b); }; fpo = function (x) { return D.gamma.pdf(x, po.a, po.b); }; if (dt.n) flik = function (x) { return D.gamma.pdf(x, dt.s + 1, dt.n); }; dec = hi > 20 ? 0 : 1; }
      else { var se = dt.n ? dt.sigma / Math.sqrt(dt.n) : 0; lo = Math.min(pr.a - 3.3 * pr.b, po.a - 3.3 * po.b, dt.n ? dt.xb - 3.3 * se : Infinity); hi = Math.max(pr.a + 3.3 * pr.b, po.a + 3.3 * po.b, dt.n ? dt.xb + 3.3 * se : -Infinity); if (hi - lo > 160) { lo = po.a - 80; hi = po.a + 80; }
        fpr = function (x) { return D.norm.pdf(x, pr.a, pr.b); }; fpo = function (x) { return D.norm.pdf(x, po.a, po.b); }; if (dt.n) flik = function (x) { return D.norm.pdf(x, dt.xb, se); }; dec = hi - lo > 30 ? 0 : 1; }
      var ymax = 0, i, N = 200; for (i = 1; i < N; i++) { var xx = lo + (hi - lo) * i / N, v = Math.max(fpo(xx), flik ? flik(xx) : 0, Math.min(fpr(xx), 3 * fpo(xx) + 1e-9)); if (isFinite(v) && v > ymax) ymax = v; }
      ymax *= 1.08; var X = M.scale(lo, hi, x0, x1), Y = M.scale(0, ymax, yb, yt);
      // intervalo de credibilidad: área bajo la posteriori
      var a0 = Math.max(po.lo, lo), a1 = Math.min(po.hi, hi), ar = path(fpo, a0, a1, X, Y, ymax);
      out += '<polygon class="pp-area" points="' + X(a0).toFixed(1) + ',' + yb + ' ' + ar.join(' ') + ' ' + X(a1).toFixed(1) + ',' + yb + '"/>';
      out += '<polyline class="pp-prior" points="' + path(fpr, lo, hi, X, Y, ymax).join(' ') + '"/>';
      if (flik) out += '<polyline class="pp-lik" points="' + path(flik, lo, hi, X, Y, ymax).join(' ') + '"/>';
      out += '<polyline class="pp-post" points="' + path(fpo, lo, hi, X, Y, ymax).join(' ') + '"/>';
      out += '<line class="m1-ax" x1="' + x0 + '" x2="' + x1 + '" y1="' + yb + '" y2="' + yb + '"/>' + M.axisX(X, yb, lo, hi, 7, function (v) { return num(v, dec, en); }, en);
      var mx = X(Math.max(lo, Math.min(hi, po.mean)));
      out += '<line class="m1-mk is-h" x1="' + mx.toFixed(1) + '" x2="' + mx.toFixed(1) + '" y1="' + Y(Math.min(fpo(po.mean), ymax)).toFixed(1) + '" y2="' + yb + '"/>';
      if (dt.n && isFinite(po.mle) && po.mle >= lo && po.mle <= hi) out += '<line class="m1-mk" x1="' + X(po.mle).toFixed(1) + '" x2="' + X(po.mle).toFixed(1) + '" y1="' + (yb - 14) + '" y2="' + yb + '"/>';
      // leyenda
      var lx = x1 - 580;
      out += '<line class="pp-prior" x1="' + lx + '" x2="' + (lx + 22) + '" y1="30" y2="30"/><text class="m1-tl" x="' + (lx + 27) + '" y="34">' + esc(t.pri) + '</text>'
        + '<line class="pp-lik" x1="' + (lx + 190) + '" x2="' + (lx + 212) + '" y1="30" y2="30"/><text class="m1-tl" x="' + (lx + 217) + '" y="34">' + esc(t.lik) + '</text>'
        + '<line class="pp-post" x1="' + (lx + 400) + '" x2="' + (lx + 422) + '" y1="30" y2="30"/><text class="m1-tl" x="' + (lx + 427) + '" y="34">' + esc(t.pos) + '</text>';
      // ---- predictiva
      var py0 = 372, py1 = 256, k;
      if (m === 'nn') {
        var pn = E.predNN(po, P.sigma), l2 = pn.m - 3.4 * pn.s, h2 = pn.m + 3.4 * pn.s, X2 = M.scale(l2, h2, x0, x1), fm = D.norm.pdf(pn.m, pn.m, P.sigma), Y2 = M.scale(0, fm * 1.1, py0, py1);
        out += '<text x="' + x0 + '" y="238">' + esc(t.botnn) + '</text>';
        out += '<polyline class="pp-plugl" points="' + path(function (x) { return D.norm.pdf(x, pn.m, P.sigma); }, l2, h2, X2, Y2, fm * 1.1).join(' ') + '"/><polyline class="pp-post" points="' + path(function (x) { return D.norm.pdf(x, pn.m, pn.s); }, l2, h2, X2, Y2, fm * 1.1).join(' ') + '"/>';
        out += '<line class="m1-ax" x1="' + x0 + '" x2="' + x1 + '" y1="' + py0 + '" y2="' + py0 + '"/>' + M.axisX(X2, py0, l2, h2, 7, function (v) { return num(v, h2 - l2 > 30 ? 0 : 1, en); }, en);
      } else {
        var kmax, pf, plug;
        if (m === 'bb') { kmax = P.mp; pf = function (k) { return E.predBB(k, P.mp, po.a, po.b); }; plug = function (k) { return Math.exp(S.lgamma(P.mp + 1) - S.lgamma(k + 1) - S.lgamma(P.mp - k + 1) + k * Math.log(po.mean) + (P.mp - k) * Math.log(1 - po.mean)); }; }
        else { kmax = Math.min(60, Math.max(6, Math.ceil(po.mean + 4.5 * Math.sqrt(po.mean + po.mean / po.b) + 1))); pf = function (k) { return E.predGP(k, po.a, po.b); }; plug = function (k) { return Math.exp(-po.mean + k * Math.log(po.mean) - S.lgamma(k + 1)); }; }
        var pm = 0; for (k = 0; k <= kmax; k++) pm = Math.max(pm, pf(k), plug(k));
        var bw = (x1 - x0) / (kmax + 1), Y3 = M.scale(0, pm * 1.12, py0, py1), stp = kmax > 30 ? 5 : kmax > 14 ? 2 : 1;
        out += '<text x="' + x0 + '" y="238">' + esc(m === 'bb' ? fill(t.botbb, { m: P.mp }) : t.botgp) + '</text>';
        for (k = 0; k <= kmax; k++) { var bx = x0 + k * bw, v2 = pf(k);
          out += '<rect class="m1-hist pp-bar" x="' + (bx + bw * 0.14).toFixed(1) + '" y="' + Y3(v2).toFixed(1) + '" width="' + (bw * 0.72).toFixed(1) + '" height="' + Math.max(0, py0 - Y3(v2)).toFixed(1) + '"/><circle class="pp-plug" cx="' + (bx + bw / 2).toFixed(1) + '" cy="' + Y3(plug(k)).toFixed(1) + '" r="3.2"/>';
          if (k % stp === 0) out += '<text class="m1-tl" x="' + (bx + bw / 2).toFixed(1) + '" y="' + (py0 + 15) + '" text-anchor="middle">' + k + '</text>'; }
        out += '<line class="m1-ax" x1="' + x0 + '" x2="' + x1 + '" y1="' + py0 + '" y2="' + py0 + '"/>';
      }
      svg.innerHTML = out;
    }
    function render(rebuild) {
      var m = ST.model, P = ST[m];
      if (m === 'bb') P.x = Math.min(P.x, P.n);
      if (rebuild || ctlKey !== m + ST.how + (m === 'bb' ? P.n : '')) ctl();
      [].forEach.call(q('.pp-model').children, function (b) { var on = b.getAttribute('data-mo') === m; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      [].forEach.call(q('.pp-how').children, function (b) { var on = b.getAttribute('data-how') === ST.how; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      [].forEach.call(q('.pp-conf').children, function (b) { var on = +b.getAttribute('data-cf') === ST.conf; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      [].forEach.call(el.querySelectorAll('.m1-side [data-k]'), function (i) { if (document.activeElement !== i) i.value = P[i.getAttribute('data-k')]; });
      var c = calc(), bad = q('.pp-bad'); bad.hidden = c.ok; bad.textContent = c.ok ? '' : t.bad;
      draw(c);
      if (!c.ok) { q('.pp-stats').innerHTML = ''; q('.pp-kv').innerHTML = ''; C.setStrip('', null); return; }
      var po = c.po, pr = c.pr, dt = c.dt, d3 = m === 'nn' ? 2 : 3;
      var dtx = !dt.n ? t.nodata : m === 'bb' ? dt.x + (en ? ' out of ' : ' de ') + dt.n : m === 'gp' ? dt.s + (en ? ' in ' : ' en ') + dt.n : 'n = ' + dt.n + ', x̄ = ' + num(dt.xb, 1, en);
      q('.pp-stats').innerHTML = '<span><i>' + esc(t.pri) + '</i><b>' + esc(name(m, pr.a, pr.b)) + '</b></span><span><i>' + esc(t.data.toLowerCase()) + '</i><b>' + esc(dtx) + '</b></span><span><i>' + esc(t.pos) + '</i><b>' + esc(name(m, po.a, po.b)) + '</b></span><span><i>' + esc(t.w) + '</i><b>' + Math.round(po.w * 100) + ' %</b></span>';
      var kv = '<dt>' + esc(t.mean) + '</dt><dd><b>' + esc(num(po.mean, d3, en)) + '</b></dd>';
      if (m !== 'nn') kv += '<dt>' + esc(t.mode) + '</dt><dd><b>' + esc(isNaN(po.mode) ? t.nomode : num(po.mode, 3, en)) + '</b></dd><dt>' + esc(t.med) + '</dt><dd><b>' + esc(num(po.med, 3, en)) + '</b></dd>';
      else kv += '<dt>' + esc(t.s0) + '</dt><dd><b>' + esc(num(po.b, 3, en)) + '</b></dd>';
      kv += '<dt>' + esc(t.ci) + ' ' + Math.round(ST.conf * 100) + ' %</dt><dd><b>(' + esc(num(po.lo, d3, en) + sepv + num(po.hi, d3, en)) + ')</b></dd><dt>' + esc(t.mle) + '</dt><dd><b>' + esc(isNaN(po.mle) ? '—' : num(po.mle, d3, en)) + '</b></dd>';
      if (m === 'nn') kv += '<dt>' + esc(t.psd) + '</dt><dd><b>' + esc(num(E.predNN(po, P.sigma).s, 3, en)) + '</b></dd>';
      else { var best = 0, bv = -1, kk, top = m === 'bb' ? P.mp : 80; for (kk = 0; kk <= top; kk++) { var pv = m === 'bb' ? E.predBB(kk, P.mp, po.a, po.b) : E.predGP(kk, po.a, po.b); if (pv > bv) { bv = pv; best = kk; } }
        kv += '<dt>' + esc(t.pm) + '</dt><dd><b>' + best + ' (' + esc(num(bv, 3, en)) + ')</b></dd>'; }
      q('.pp-kv').innerHTML = kv;
      C.setStrip(rcode(c), S.rnum(S.rnd(po.lo, 3)) + ' ' + S.rnum(S.rnd(po.hi, 3)));
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mo],[data-how],[data-cf]'); if (!b || !el.contains(b) || !b.closest('.m1-side')) return;
      if (b.hasAttribute('data-mo')) { ST.model = b.getAttribute('data-mo'); ST.how = 'mf'; render(true); }
      else if (b.hasAttribute('data-how')) { ST.how = b.getAttribute('data-how'); render(true); }
      else { ST.conf = +b.getAttribute('data-cf'); render(); }
    });
    el.addEventListener('input', function (e) {
      var x = e.target, k = x.getAttribute && x.getAttribute('data-k'); if (!k || !el.contains(x) || !x.closest('.m1-side')) return;
      var v = parseFloat(x.value); if (isNaN(v)) return; v = Math.max(+x.min, Math.min(+x.max, v)); ST[ST.model][k] = v;
      [].forEach.call(el.querySelectorAll('.m1-side [data-k="' + k + '"]'), function (i) { if (i !== x) i.value = v; });
      render();
    });
    // ---- «Ponte a prueba»: un nivel por modelo (temas 3, 4 y 5)
    function pk(a) { return a[Math.floor(Math.random() * a.length)]; }
    var LV = [
      { gen: function () { var a = pk([1, 2, 3, 4, 6]), b = pk([1, 2, 3, 5, 8]), n = pk([10, 15, 20, 25, 40]), x = Math.round(n * pk([0.2, 0.3, 0.4, 0.6, 0.7])), v = (a + x) / (a + b + n);
        return { q: fill(t.lq1, { a: a, b: b, x: x, n: n }), code: 'a1 / (a1 + b1)', ans: num(v, 3, en), norm: M.numNorm(v, 0.0011), hint: (en ? 'Posterior ' : 'Posteriori ') + 'beta(' + (a + x) + sepv + (b + n - x) + ')', mode: 'decimal' }; } },
      { gen: function () { var a = pk([2, 3, 4, 6, 9]), b = pk([1, 2, 3]), n = pk([5, 8, 10, 12, 20]), s = Math.round(n * pk([1.5, 2.25, 3.4, 4.5])), v = (a + s) / (b + n);
        return { q: fill(t.lq2, { a: a, b: b, n: n, s: s }), code: 'a1 / b1', ans: num(v, 3, en), norm: M.numNorm(v, 0.0011), hint: (en ? 'Posterior ' : 'Posteriori ') + 'gamma(' + (a + s) + sepv + (b + n) + ')', mode: 'decimal' }; } },
      { gen: function () { var m0 = pk([20, 50, 100, 170]), n0 = pk([1, 2, 4, 5]), n = pk([8, 10, 16, 20, 25]), xb = m0 + pk([-12, -6, 4, 9, 15]), v = (n0 * m0 + n * xb) / (n0 + n);
        return { q: fill(t.lq3, { m: m0, n0: n0, n: n, xb: xb }), code: '(n0 * m0 + n * xb) / (n0 + n)', ans: num(v, 2, en), norm: M.numNorm(v, 0.011), hint: en ? 'Weights n0 and n: a weighted average of the two means.' : 'Pesos n0 y n: una media ponderada de las dos medias.', mode: 'decimal' }; } }
    ];
    LV.forEach(function (l, i) { l.n = [TX.es.lv[i][0], TX.en.lv[i][0]]; l.d = [TX.es.lv[i][1], TX.en.lv[i][1]]; });
    K.levels(UI, { key: 'sl_sim_pp_niveles', need: 3, levels: LV, hl: function (s) { return esc(s); } });
    C.start();
  }
  window.SLPP = { mount: mount, LES: LES, DEF: DEF };
  K.boot('.sl-sim[data-sim="pp"]', mount);
})();
