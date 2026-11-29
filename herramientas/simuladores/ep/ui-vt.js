/* SergioLearns — simulador de EP: VAN y TIR paso a paso (29 nov 2026, conversación 5 de EP, v145).
 * Los flujos de una inversión sobre una línea de tiempo, cada uno llevado a hoy, la curva del VAN según la tasa con la TIR
 * donde corta el cero, el plazo de recuperación (simple y descontado) y «¿qué precio necesito?».
 * Usa el kit v2 (window.SLK), la tarjeta de ME1 (window.SLM1) y el motor propio (window.SLVTE). */
(function () {
  'use strict';
  var K = window.SLK, M = window.SLM1, E = window.SLVTE;
  if (!K || !M || !E) return;
  var esc = K.esc, fill = K.fill;
  function cp(o) { return JSON.parse(JSON.stringify(o)); }
  var DEF = { mode: 'q', view: 'f', i: 0.10, A: 25000, Q: [8000, 10000, 9000, 6000], VR: 2500, p: 3, N: [6000, 7000, 7000, 6000], G: [10000, 11000, 12000, 12000] };
  function fmt(x, d, en) {   // 3104.64 → «3.104,64» (es) o «3,104.64» (en)
    if (x == null || !isFinite(x)) return '—';
    var neg = x < 0, s = Math.abs(x).toFixed(d == null ? 2 : d), pr = s.split('.'), ent = pr[0].replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.');
    return (neg ? '−' : '') + ent + (pr[1] ? (en ? '.' : ',') + pr[1] : '');
  }
  function pct(x, d, en) { return x == null ? '—' : fmt(100 * x, d == null ? 2 : d, en) + (en ? '%' : ' %'); }
  function py(x) { return String(+(+x).toFixed(4)); }
  var TX = {
    es: { title: 'sergio@learns: ~/laboratorio/simuladores/van-y-tir-paso-a-paso', rate: 'Tasa exigida', data: 'Los datos', how: { q: 'flujos', p: 'precio y viajes' }, view: 'Arriba', vw: { f: 'flujos y su valor hoy', a: 'flujo acumulado' },
      A: 'Desembolso (año 0)', VR: 'Valor residual', year: 'Año', n: 'Años', p: 'Precio por viaje', N: 'viajes', G: 'pagos', add: 'Añadir un año', del: 'Quitar el último año',
      top: 'Flujos de caja (barras) y lo que vale cada uno hoy (barras claras)', topA: 'Flujo acumulado (barras) y acumulado llevado a hoy (puntos)', bot: 'VAN según la tasa', today: 'hoy',
      res: 'Lo que sale', van: 'VAN', tir: 'TIR', pz: 'plazo', pzd: 'plazo descontado', pmin: 'precio mínimo', yrs: '{x} años', none: 'no se recupera', notir: 'no tiene',
      pbtn: 'Precio mínimo a esta tasa', pgo: 'Precio mínimo: {p} € por viaje (VAN = 0 al {i})', pq: 'Cambia a «precio y viajes» para buscar el precio mínimo.', acc: 'se acepta', rej: 'se rechaza', ind: 'indiferente',
      lv: [['VAN', 'El VAN a la tasa que te dan, con 2 decimales.'], ['Plazo de recuperación', 'En años, con 2 decimales (el dinero entra repartido durante el año).'], ['TIR', 'La TIR en %, con 1 decimal (vale una décima arriba o abajo).'], ['Precio mínimo', 'El precio por unidad que deja el VAN en 0, con 2 decimales.']],
      lq1: 'Una inversión de {A} € deja {f} € en los años 1, 2 y 3. ¿Cuál es su VAN al {i} %?', lq2: 'Una inversión de {A} € deja {f} € en los años 1 a {n}. ¿Cuál es su plazo de recuperación?',
      lq3: 'Una inversión de {A} € deja {f} € en los años 1, 2 y 3. ¿Cuál es su TIR aproximada?', lq4: 'Hoy se invierten {A} € en una máquina que dentro de un año hará {N} unidades con {G} € de costes y después no valdrá nada. Si se exige un {i} %, ¿cuál es el precio mínimo por unidad?',
      h1: 'Divide cada flujo entre 1 + i elevado a su año y resta el desembolso.', h2: 'Acumula los flujos desde −{A} y reparte el año en que el acumulado cambia de signo.', h3: 'Busca dos tasas con VAN de signo contrario e interpola. El simulador de arriba te ayuda: mete los flujos y mueve la tasa.', h4: '(N · p − costes)/(1 + i) = desembolso: despeja p.' },
    en: { title: 'sergio@learns: ~/lab/simulators/npv-and-irr-step-by-step', rate: 'Required rate', data: 'The data', how: { q: 'flows', p: 'price and rides' }, view: 'Top', vw: { f: 'flows and their value today', a: 'cumulative flow' },
      A: 'Outlay (year 0)', VR: 'Residual value', year: 'Year', n: 'Years', p: 'Price per ride', N: 'rides', G: 'payments', add: 'Add a year', del: 'Remove the last year',
      top: 'Cash flows (bars) and what each one is worth today (light bars)', topA: 'Cumulative flow (bars) and cumulative brought to today (dots)', bot: 'NPV against the rate', today: 'today',
      res: 'What comes out', van: 'NPV', tir: 'IRR', pz: 'payback', pzd: 'discounted payback', pmin: 'minimum price', yrs: '{x} years', none: 'not recovered', notir: 'none',
      pbtn: 'Minimum price at this rate', pgo: 'Minimum price: {p} € per ride (NPV = 0 at {i})', pq: 'Switch to “price and rides” to look for the minimum price.', acc: 'accepted', rej: 'rejected', ind: 'indifferent',
      lv: [['NPV', 'The NPV at the rate you are given, with 2 decimals.'], ['Payback period', 'In years, with 2 decimals (money comes in evenly during the year).'], ['IRR', 'The IRR in %, with 1 decimal (a tenth either way is fine).'], ['Minimum price', 'The price per unit that leaves the NPV at 0, with 2 decimals.']],
      lq1: 'An investment of {A} € brings in {f} € in years 1, 2 and 3. What is its NPV at {i}%?', lq2: 'An investment of {A} € brings in {f} € in years 1 to {n}. What is its payback period?',
      lq3: 'An investment of {A} € brings in {f} € in years 1, 2 and 3. What is its approximate IRR?', lq4: '{A} € is invested today in a machine that in one year will make {N} units with {G} € of costs and will then be worth nothing. If {i}% is required, what is the minimum price per unit?',
      h1: 'Divide each flow by 1 + i to the power of its year and subtract the outlay.', h2: 'Accumulate the flows from −{A} and split the year in which the cumulative flow changes sign.', h3: 'Find two rates with NPVs of opposite sign and interpolate. The simulator above helps: enter the flows and move the rate.', h4: '(N · p − costs)/(1 + i) = outlay: solve for p.' }
  };
  // Lecciones: cada paso fija el estado (st) y dice lo que hay que mirar (s). Las cifras son las del tema 7b.
  var LES = [
    { k: 'hoy', g: 'target', n: ['Un euro de mañana vale menos', 'A euro tomorrow is worth less'], d: ['La flota de Brisa Patín, sumada tal cual y llevada a hoy.', 'Brisa Patín’s fleet, added up as it is and brought to today.'], steps: [
      { st: { i: 0 }, s: ['Brisa Patín paga hoy 25.000 € por una flota de patinetes que le deja 8.000, 10.000, 9.000 y 8.500 € (el último con 2.500 € de la venta de los patinetes). Con una tasa del 0 % cada barra vale lo que pone: el VAN es la suma tal cual, 10.500 €.', 'Brisa Patín pays 25,000 € today for a fleet of e-scooters that brings in 8,000, 10,000, 9,000 and 8,500 € (the last one with 2,500 € from selling the scooters). At a 0% rate each bar is worth what it says: the NPV is the plain sum, 10,500 €.'] },
      { st: { i: 0.10 }, ask: { q: ['La empresa exige un 10 %. ¿Qué flujos pierden más valor al llevarlos a hoy?', 'The company requires 10%. Which flows lose the most value when brought to today?'], o: [['Los primeros años', 'The early years'], ['Los últimos años', 'The last years', 1], ['Todos lo mismo', 'All the same']] },
        s: ['Al 10 % cada flujo se divide entre 1,1 elevado a su año: las barras claras son lo que vale hoy cada uno. El del año 4 se queda en 5.805,61 €. La suma de lo de hoy menos los 25.000 € es el VAN: 3.104,64 €, positivo, así que se acepta.', 'At 10% each flow is divided by 1.1 to the power of its year: the light bars are what each one is worth today. The year 4 one shrinks to 5,805.61 €. The sum of today’s values minus the 25,000 € is the NPV: 3,104.64 €, positive, so it is accepted.'] },
      { st: { i: 0.20 }, s: ['Si se exigiera un 20 %, los flujos se encogen tanto que ya no pagan los 25.000 €: VAN de −2.081,40 €. La flota sigue dejando más de lo que cuesta, pero no llega a lo que se le exige.', 'If 20% were required, the flows shrink so much that they no longer pay the 25,000 €: NPV of −2,081.40 €. The fleet still brings in more than it costs, but it falls short of what is required of it.'] }
    ] },
    { k: 'tir', g: 'flag', n: ['La TIR: donde la curva corta el cero', 'The IRR: where the curve crosses zero'], d: ['Mueve la tasa y mira la curva del VAN.', 'Move the rate and watch the NPV curve.'], steps: [
      { st: { i: 0.10 }, s: ['Abajo está el VAN para cada tasa. Baja de izquierda a derecha: cuanto más se exige, menos valen hoy los flujos. La línea vertical es la tasa elegida, el 10 %.', 'Below is the NPV for every rate. It falls from left to right: the more is required, the less the flows are worth today. The vertical line is the chosen rate, 10%.'] },
      { st: { i: 0.15 }, ask: { q: ['Al 15 % el VAN todavía es positivo (295,51 €). ¿Dónde está la TIR?', 'At 15% the NPV is still positive (295.51 €). Where is the IRR?'], o: [['Por debajo del 15 %', 'Below 15%'], ['Por encima del 15 %', 'Above 15%', 1], ['Justo en el 15 %', 'Exactly at 15%']] },
        s: ['VAN positivo a una tasa quiere decir que la curva aún no ha cortado el cero: la TIR está más a la derecha. Es la regla del test: VAN positivo a la tasa i ⇔ TIR mayor que i.', 'A positive NPV at a rate means the curve has not crossed zero yet: the IRR is further right. It is the exam rule: positive NPV at rate i ⇔ IRR above i.'] },
      { st: { i: 0.18 }, s: ['Al 18 % el VAN ya es negativo (−1.176,61 €): la TIR está entre el 15 % y el 18 %. Interpolando entre los dos puntos sale 15,60 %; la de verdad, el punto coral, es 15,58 %.', 'At 18% the NPV is already negative (−1,176.61 €): the IRR is between 15% and 18%. Interpolating between the two points gives 15.60%; the real one, the coral dot, is 15.58%.'] }
    ] },
    { k: 'plazo', g: 'grid', n: ['Cuándo se recupera la inversión', 'When the investment pays back'], d: ['El flujo acumulado, simple y descontado.', 'The cumulative flow, simple and discounted.'], steps: [
      { st: { i: 0.10, view: 'a' }, s: ['Arriba, ahora, el flujo acumulado: empieza en −25.000 € y sube con cada año. Cruza el cero durante el tercer año: faltaban 7.000 € y entran 9.000, así que el plazo es 2 + 7.000/9.000 = 2,78 años.', 'At the top, now, the cumulative flow: it starts at −25,000 € and rises each year. It crosses zero during the third year: 7,000 € were missing and 9,000 come in, so the payback is 2 + 7,000/9,000 = 2.78 years.'] },
      { st: { i: 0.10, view: 'a' }, ask: { q: ['Los puntos son el acumulado con los flujos llevados a hoy al 10 %. ¿Se recupera antes o después?', 'The dots are the cumulative flow with the flows brought to today at 10%. Does it pay back sooner or later?'], o: [['Antes', 'Sooner'], ['Después', 'Later', 1], ['Igual', 'The same']] },
        s: ['Después: con euros de hoy cuesta más juntar los 25.000 €. Es el plazo de recuperación descontado, 3,47 años. El simple no actualiza y no mira lo que llega después: por eso no decide, solo informa del riesgo.', 'Later: with today’s euros it takes longer to gather the 25,000 €. That is the discounted payback period, 3.47 years. The simple one does not discount and ignores what comes later: that is why it does not decide, it only informs about risk.'] }
    ] },
    { k: 'precio', g: 'target', n: ['¿Qué precio necesito?', 'What price do I need?'], d: ['El problema al revés: del VAN al precio.', 'The problem in reverse: from NPV to price.'], steps: [
      { st: { mode: 'p', i: 0.10, p: 3 }, s: ['Ahora los flujos salen de viajes por precio menos pagos: 6.000, 7.000, 7.000 y 6.000 viajes a 3 €. Con ese precio el VAN al 10 % es el de siempre, 3.104,64 €.', 'Now the flows come from rides times price minus payments: 6,000, 7,000, 7,000 and 6,000 rides at 3 €. At that price the NPV at 10% is the usual 3,104.64 €.'] },
      { st: { mode: 'p', i: 0.10, p: 2.85 }, ask: { q: ['Si baja el precio, el VAN baja en línea recta. ¿Hasta dónde puede bajar al 10 % sin que el VAN sea negativo?', 'If the price drops, the NPV falls in a straight line. How low can it go at 10% without the NPV turning negative?'], o: [['Hasta 2,50 €', 'Down to 2.50 €'], ['Hasta unos 2,85 €', 'Down to about 2.85 €', 1], ['No puede bajar de 3 €', 'It cannot go below 3 €']] },
        s: ['Con 2,85 € el VAN es prácticamente cero: es el precio mínimo para rendir el 10 %. Sale de igualar a cero la recta VAN(p) = 20.596,95 · p − 58.686,22, sin tanteos.', 'At 2.85 € the NPV is practically zero: it is the minimum price to return 10%. It comes from setting the line NPV(p) = 20,596.95 · p − 58,686.22 to zero, with no trial and error.'] },
      { st: { mode: 'p', i: 0.20, p: 3.12 }, s: ['Para que la flota rindiera un 20 % haría falta cobrar 3,12 €. Pedir una TIR del 20 % es pedir un VAN de cero al 20 %. Ahora te toca: abre los controles, mueve la tasa o cambia viajes, pagos y precio.', 'For the fleet to return 20% it would need to charge 3.12 €. Asking for a 20% IRR is asking for a zero NPV at 20%. Your turn now: open the controls, move the rate or change rides, payments and price.'] }
    ] }
  ];
  function mount(el) {
    var lang = el.getAttribute('data-lang') === 'en' ? 'en' : 'es', t = TX[lang], en = lang === 'en';
    var UI = K.mount(el, { sim: 'vt', title: t.title, d: true }), q = UI.q;
    var ST = cp(DEF);
    var main = '<div class="m1-grid"><div class="m1-left"><div class="m1-plotw"><svg class="m1-plot vt-plot" viewBox="0 0 640 430" role="img"></svg><div class="m1-stats vt-stats"></div></div></div>'
      + '<div class="m1-side"><div class="m1-grp"><p class="m1-h">' + esc(t.rate) + '</p><label class="m1-p"><span class="m1-p__l"><code>i</code></span><input type="range" min="0" max="40" step="0.5" data-k="i" aria-label="' + esc(t.rate) + '"><input type="number" class="m1-num" min="0" max="40" step="0.5" data-k="i" aria-label="' + esc(t.rate) + ' (%)"></label></div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.view) + '</p><div class="m1-seg vt-view" role="group"><button type="button" data-vw="f">' + esc(t.vw.f) + '</button><button type="button" data-vw="a">' + esc(t.vw.a) + '</button></div></div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.data) + '</p><div class="m1-seg vt-how" role="group"><button type="button" data-how="q">' + esc(t.how.q) + '</button><button type="button" data-how="p">' + esc(t.how.p) + '</button></div><div class="vt-dat"></div></div>'
      + '<div class="m1-res-c"><p class="m1-h">' + esc(t.res) + '</p><dl class="m1-kv vt-kv"></dl><p class="vt-pmin"></p></div></div></div>';
    function flows() { return ST.mode === 'p' ? E.flujosPrecio({ A: ST.A, N: ST.N, G: ST.G, VR: ST.VR }, ST.p) : [-ST.A].concat(ST.Q.slice(0, -1), [ST.Q[ST.Q.length - 1] + ST.VR]); }
    var ctlKey = '';
    function ctl() {
      var n = ST.mode === 'p' ? ST.N.length : ST.Q.length, h = '';
      h += '<label class="vt-r"><span>' + esc(t.A) + '</span><input type="number" class="m1-num vt-in" min="0" max="1000000" step="100" data-k="A"></label>';
      if (ST.mode === 'p') h += '<label class="vt-r"><span>' + esc(t.p) + '</span><input type="number" class="m1-num vt-in" min="0" max="1000" step="0.01" data-k="p"></label>';
      h += '<div class="vt-yrs">';
      for (var y = 0; y < n; y++) {
        h += '<div class="vt-y"><span class="vt-y__n">' + esc(t.year) + ' ' + (y + 1) + '</span>';
        if (ST.mode === 'p') h += '<input type="number" class="m1-num vt-in" min="0" max="10000000" step="10" data-k="N" data-y="' + y + '" aria-label="' + esc(t.year + ' ' + (y + 1) + ': ' + t.N) + '" title="' + esc(t.N) + '"><input type="number" class="m1-num vt-in" min="0" max="10000000" step="100" data-k="G" data-y="' + y + '" aria-label="' + esc(t.year + ' ' + (y + 1) + ': ' + t.G) + '" title="' + esc(t.G) + '">';
        else h += '<input type="number" class="m1-num vt-in" min="-10000000" max="10000000" step="100" data-k="Q" data-y="' + y + '" aria-label="' + esc(t.year + ' ' + (y + 1)) + '">';
        h += '</div>';
      }
      h += '</div>' + (ST.mode === 'p' ? '<p class="vt-leg"><span>' + esc(t.N) + '</span><span>' + esc(t.G) + '</span></p>' : '');
      h += '<div class="vt-pm"><button type="button" class="slk-btn" data-yr="-"' + (n <= 1 ? ' disabled' : '') + ' aria-label="' + esc(t.del) + '" title="' + esc(t.del) + '">−</button><span>' + esc(t.n) + ': ' + n + '</span><button type="button" class="slk-btn" data-yr="+"' + (n >= 8 ? ' disabled' : '') + ' aria-label="' + esc(t.add) + '" title="' + esc(t.add) + '">+</button></div>';
      h += '<label class="vt-r"><span>' + esc(t.VR) + '</span><input type="number" class="m1-num vt-in" min="0" max="1000000" step="100" data-k="VR"></label>';
      q('.vt-dat').innerHTML = h; ctlKey = ST.mode + n;
    }
    function sync() {
      [].forEach.call(el.querySelectorAll('.m1-side [data-k]'), function (x) {
        if (document.activeElement === x) return; var k = x.getAttribute('data-k'), y = x.getAttribute('data-y');
        x.value = k === 'i' ? +(100 * ST.i).toFixed(2) : y != null ? ST[k][+y] : ST[k];
      });
    }
    var svg;
    function draw(f) {
      var out = '', x0 = 56, x1 = 624, n = f.length, i = ST.i, view = ST.view, dx = Math.min(96, (x1 - x0 - 30) / Math.max(1, n - 1)), r = E.tir(f);
      // ---- arriba: flujos (o acumulado)
      var top = 36, bot = 196, vals, ghost;
      if (view === 'a') { vals = E.acum(f); ghost = E.acum(f, i); } else { vals = f; ghost = f.map(function (v, t) { return v / Math.pow(1 + i, t); }); }
      var mx = 1; vals.concat(ghost).forEach(function (v) { mx = Math.max(mx, Math.abs(v)); });
      var hasNeg = vals.concat(ghost).some(function (v) { return v < 0; }), hasPos = vals.concat(ghost).some(function (v) { return v > 0; });
      var base = hasNeg && hasPos ? (top + 22 + (bot - top - 40) * (Math.max.apply(null, vals.concat(ghost).map(function (v) { return Math.max(0, v); })) / (Math.max.apply(null, vals.concat(ghost).map(function (v) { return Math.abs(v); })) * 2))) : hasPos ? bot - 22 : top + 22;
      base = Math.max(top + 30, Math.min(bot - 30, base));
      var sc = (Math.max(base - top - 20, bot - base - 20)) / mx;
      out += '<text x="' + x0 + '" y="14">' + esc(view === 'a' ? t.topA : t.top) + '</text>';
      out += '<line class="m1-ax" x1="' + (x0 - 24) + '" x2="' + x1 + '" y1="' + base.toFixed(1) + '" y2="' + base.toFixed(1) + '"/>';
      for (var tt = 0; tt < n; tt++) {
        var x = x0 + dx * tt, v = vals[tt], h = Math.abs(v) * sc, yb = v >= 0 ? base - h : base;
        out += '<rect class="vt-bar ' + (v >= 0 ? 'is-pos' : 'is-neg') + '" x="' + (x - 14).toFixed(1) + '" y="' + yb.toFixed(1) + '" width="22" height="' + Math.max(1, h).toFixed(1) + '" rx="3"/>';
        if (view === 'a') { var gy = base - ghost[tt] * sc; out += '<circle class="vt-dot" cx="' + (x + 18).toFixed(1) + '" cy="' + gy.toFixed(1) + '" r="4.5"/>'; }
        else if (tt > 0 && i > 0) { var g = ghost[tt], gh = Math.abs(g) * sc; out += '<rect class="vt-ghost ' + (g >= 0 ? 'is-pos' : 'is-neg') + '" x="' + (x + 10).toFixed(1) + '" y="' + (g >= 0 ? base - gh : base).toFixed(1) + '" width="12" height="' + Math.max(1, gh).toFixed(1) + '" rx="2"/>'; }
        out += '<text class="m1-tl vt-v' + (v < 0 ? ' is-neg' : '') + '" x="' + (x - 3).toFixed(1) + '" y="' + (v >= 0 ? base - h - 7 : base + h + 15).toFixed(1) + '" text-anchor="middle">' + esc(fmt(v, 0, en)) + '</text>';
        out += '<text class="m1-tl" x="' + (x - 3).toFixed(1) + '" y="' + (v >= 0 ? base + 15 : base - 6).toFixed(1) + '" text-anchor="middle">' + tt + '</text>';
        if (view !== 'a' && tt > 0 && i > 0) out += '<text class="m1-tl vt-pv" x="' + (x - 3).toFixed(1) + '" y="' + (bot + 18) + '" text-anchor="middle">' + esc(fmt(ghost[tt], 0, en)) + '</text>';
      }
      if (view !== 'a' && i > 0) out += '<text class="m1-tl vt-pvh" x="' + (x0 - 30) + '" y="' + (bot + 18) + '">' + esc(t.today) + '</text>';
      if (view === 'a') {
        var pz = E.plazo(f);
        if (pz != null && pz > 0) { var xp = x0 + dx * pz; out += '<line class="m1-mk" x1="' + xp.toFixed(1) + '" x2="' + xp.toFixed(1) + '" y1="' + top + '" y2="' + bot + '"/><text class="m1-tl vt-mk" x="' + (xp + 6).toFixed(1) + '" y="' + (top + 10) + '">' + esc(fill(t.yrs, { x: fmt(pz, 2, en) })) + '</text>'; }
      }
      // ---- abajo: curva del VAN
      var yt = 252, ybb = 402, rmax = Math.max(0.3, Math.min(1.5, (r != null ? r * 1.35 : 0.3)), i * 1.2), N = 160, pts = [], lo = Infinity, hi = -Infinity, k, vv;
      for (k = 0; k <= N; k++) { vv = E.van(f, rmax * k / N); pts.push(vv); lo = Math.min(lo, vv); hi = Math.max(hi, vv); }
      lo = Math.min(lo, 0); hi = Math.max(hi, 0); var pad = (hi - lo) * 0.1 || 1; lo -= pad; hi += pad;
      var X = M.scale(0, rmax, x0, x1), Y = M.scale(lo, hi, ybb, yt);
      out += '<text x="' + x0 + '" y="' + (yt - 14) + '">' + esc(t.bot) + '</text>';
      M.ticks(0, rmax, 7).forEach(function (u) { out += '<line class="m1-gl" x1="' + X(u).toFixed(1) + '" x2="' + X(u).toFixed(1) + '" y1="' + yt + '" y2="' + ybb + '"/><text class="m1-tl" x="' + X(u).toFixed(1) + '" y="' + (ybb + 17) + '" text-anchor="middle">' + esc(pct(u, 0, en)) + '</text>'; });
      out += '<line class="m1-ax" x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '"/><text class="m1-tl" x="' + (x0 - 6) + '" y="' + (Y(0) + 4).toFixed(1) + '" text-anchor="end">0</text>';
      out += '<polyline class="vt-curve" points="' + pts.map(function (v2, j) { return X(rmax * j / N).toFixed(1) + ',' + Y(v2).toFixed(1); }).join(' ') + '"/>';
      var vi = E.van(f, i);
      out += '<line class="m1-mk is-h" x1="' + X(i).toFixed(1) + '" x2="' + X(i).toFixed(1) + '" y1="' + yt + '" y2="' + ybb + '"/><circle class="m1-dot is-h" cx="' + X(i).toFixed(1) + '" cy="' + Y(vi).toFixed(1) + '" r="5.5"/>';
      var lx = X(i) + (X(i) > 470 ? -8 : 8);
      out += '<text class="m1-tl vt-lab" x="' + lx.toFixed(1) + '" y="' + Math.max(yt + 12, Y(vi) - 10).toFixed(1) + '" text-anchor="' + (X(i) > 470 ? 'end' : 'start') + '">' + esc(t.van + ' ' + fmt(vi, 2, en) + ' €') + '</text>';
      if (r != null && r <= rmax) out += '<circle class="m1-dot" cx="' + X(r).toFixed(1) + '" cy="' + Y(0).toFixed(1) + '" r="6"/><text class="m1-tl vt-tirl" x="' + (X(r) + 8).toFixed(1) + '" y="' + (Math.abs(X(r) - X(i)) < 120 ? Y(0) + 22 : Y(0) - 10).toFixed(1) + '">' + esc(t.tir + ' ' + pct(r, 2, en)) + '</text>';
      svg.innerHTML = out;
    }
    function render(rebuild) {
      if (rebuild || ctlKey !== ST.mode + (ST.mode === 'p' ? ST.N.length : ST.Q.length)) ctl();
      [].forEach.call(q('.vt-how').children, function (b) { var on = b.getAttribute('data-how') === ST.mode; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      [].forEach.call(q('.vt-view').children, function (b) { var on = b.getAttribute('data-vw') === ST.view; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      sync();
      var f = flows(), i = ST.i, v = E.van(f, i), r = E.tir(f), pz = E.plazo(f), pd = E.plazoDesc(f, i);
      draw(f);
      var dec = Math.abs(v) < 0.005 ? t.ind : v > 0 ? t.acc : t.rej;
      q('.vt-stats').innerHTML = '<span><i>' + esc(t.van) + ' (' + esc(pct(i, i * 100 % 1 ? 1 : 0, en)) + ')</i><b>' + esc(fmt(v, 2, en)) + ' €</b></span><span><i>' + esc(t.tir) + '</i><b>' + esc(r == null ? t.notir : pct(r, 2, en)) + '</b></span><span><i>' + esc(t.pz) + '</i><b>' + esc(pz == null ? t.none : fill(t.yrs, { x: fmt(pz, 2, en) })) + '</b></span><span><i>' + esc(t.pzd) + '</i><b>' + esc(pd == null ? t.none : fill(t.yrs, { x: fmt(pd, 2, en) })) + '</b></span>';
      var kv = '<dt>' + esc(t.van) + '</dt><dd><b>' + esc(fmt(v, 2, en)) + ' €</b> · ' + esc(dec) + '</dd><dt>' + esc(t.tir) + '</dt><dd><b>' + esc(r == null ? t.notir : pct(r, 2, en)) + '</b></dd><dt>' + esc(t.pz) + '</dt><dd><b>' + esc(pz == null ? t.none : fill(t.yrs, { x: fmt(pz, 2, en) })) + '</b></dd><dt>' + esc(t.pzd) + '</dt><dd><b>' + esc(pd == null ? t.none : fill(t.yrs, { x: fmt(pd, 2, en) })) + '</b></dd>';
      if (ST.mode === 'p') { var pm = E.precio({ A: ST.A, N: ST.N, G: ST.G, VR: ST.VR }, i); kv += '<dt>' + esc(t.pmin) + '</dt><dd><b>' + esc(pm ? fmt(pm.p, 2, en) + ' €' : '—') + '</b></dd>'; }
      q('.vt-kv').innerHTML = kv;
      q('.vt-pmin').innerHTML = ST.mode === 'p' ? '<button type="button" class="slk-btn" data-pmin="1">' + esc(t.pbtn) + '</button>' : '<span>' + esc(t.pq) + '</span>';
      C.setStrip((en ? 'npv([' : 'van([') + f.map(function (x) { return py(Math.round(x * 100) / 100); }).join(', ') + '], ' + py(i) + ')', (+v.toFixed(2)).toString());
    }
    var C = M.card(UI, { lessons: LES, main: main,
      onStep: function (les, k) { var s = les.steps[k]; ST = cp(DEF); for (var key in s.st) ST[key] = s.st[key]; render(true); },
      xp: function () {
        var f = flows(), i = ST.i, parts = [], v = E.van(f, i), r = E.tir(f);
        if (ST.mode === 'p') parts.push({ c: (en ? 'flows = [-' : 'flujos = [-') + py(ST.A) + '] + [n * ' + py(ST.p) + (en ? ' - g for n, g in zip(rides, payments)]' : ' - g for n, g in zip(viajes, pagos)]'), d: esc(en ? 'Each year’s flow is rides times the price minus payments; the residual value (' + fmt(ST.VR, 0, en) + ' €) is added to the last one.' : 'El flujo de cada año es viajes por precio menos pagos; el valor residual (' + fmt(ST.VR, 0, en) + ' €) se suma al último.') });
        f.forEach(function (x, t2) { if (t2 === 0) return; parts.push({ c: py(Math.round(x * 100) / 100) + ' / ' + py(1 + i) + ' ** ' + t2, d: esc((en ? 'Year ' : 'Año ') + t2 + ': ' + fmt(x, 2, en) + ' € ' + (en ? 'is worth ' : 'valen hoy ') + fmt(x / Math.pow(1 + i, t2), 2, en) + ' €' + (en ? ' today.' : '.')) }); });
        parts.push({ c: (en ? 'npv(flows, ' : 'van(flujos, ') + py(i) + ')', d: esc((en ? 'Everything today minus the ' : 'Todo lo de hoy menos los ') + fmt(-f[0], 2, en) + (en ? ' € outlay: NPV ' : ' € del desembolso: VAN ') + fmt(v, 2, en) + ' €. ' + (r == null ? '' : (en ? 'The IRR is ' : 'La TIR es ') + pct(r, 2, en) + (en ? ', so at ' : ', así que al ') + pct(i, 1, en) + ' ' + (v >= 0 ? (en ? 'it is accepted.' : 'se acepta.') : (en ? 'it is rejected.' : 'se rechaza.')))) });
        return { code: q('.pm3-cl').textContent.replace(/ → .*$/, ''), lead: esc(en ? 'NPV brings each flow to today by dividing it by (1 + i) to the power of its year, adds them up and subtracts the outlay.' : 'El VAN lleva cada flujo a hoy dividiéndolo entre (1 + i) elevado a su año, los suma y resta el desembolso.'), parts: parts,
          tip: esc(en ? 'In the test you rarely need the IRR: the sign of the NPV at the given rate already says whether the IRR is above or below it.' : 'En el test casi nunca hace falta la TIR: el signo del VAN a la tasa que te dan ya dice si la TIR está por encima o por debajo.') };
      },
      state: function () { return cp(ST); },
      restore: function (x) { if (!x || !x.Q || !x.N) return; var o = cp(DEF); for (var k in o) if (x[k] != null) o[k] = x[k]; o.i = Math.max(0, Math.min(0.4, +o.i || 0)); ST = o; render(true); }
    });
    svg = q('.vt-plot');
    var codeLn = q('.pm3-ln'); if (codeLn) codeLn.textContent = 'Py';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-how],[data-vw],[data-yr],[data-pmin]'); if (!b || !el.contains(b) || !b.closest('.m1-side, .m1-res-c')) return;
      if (b.hasAttribute('data-how')) { ST.mode = b.getAttribute('data-how'); render(true); }
      else if (b.hasAttribute('data-vw')) { ST.view = b.getAttribute('data-vw'); render(); }
      else if (b.hasAttribute('data-yr')) {
        var add = b.getAttribute('data-yr') === '+';
        if (ST.mode === 'p') { if (add && ST.N.length < 8) { ST.N.push(ST.N[ST.N.length - 1]); ST.G.push(ST.G[ST.G.length - 1]); } else if (!add && ST.N.length > 1) { ST.N.pop(); ST.G.pop(); } }
        else { if (add && ST.Q.length < 8) ST.Q.push(ST.Q[ST.Q.length - 1]); else if (!add && ST.Q.length > 1) ST.Q.pop(); }
        render(true);
      } else if (b.hasAttribute('data-pmin')) { var pm = E.precio({ A: ST.A, N: ST.N, G: ST.G, VR: ST.VR }, ST.i); if (pm) { ST.p = Math.ceil(pm.p * 100 - 1e-9) / 100; render(); UI.toast(fill(t.pgo, { p: fmt(ST.p, 2, en), i: pct(ST.i, 1, en) })); } }
    });
    el.addEventListener('input', function (e) {
      var x = e.target, k = x.getAttribute && x.getAttribute('data-k'); if (!k || !el.contains(x) || !x.closest('.m1-side')) return;
      var v = parseFloat(String(x.value).replace(',', '.')); if (isNaN(v)) return; v = Math.max(+x.min, Math.min(+x.max, v));
      var y = x.getAttribute('data-y');
      if (k === 'i') ST.i = v / 100; else if (y != null) ST[k][+y] = v; else ST[k] = v;
      if (k === 'i') [].forEach.call(el.querySelectorAll('.m1-side [data-k="i"]'), function (o) { if (o !== x) o.value = v; });
      render();
    });
    // ---- «Ponte a prueba»
    function pk(a) { return a[Math.floor(Math.random() * a.length)]; }
    function lst(a) { return a.map(function (x) { return fmt(x, 0, en); }).join(en ? ', ' : '; '); }
    function parseNum(s) {   // acepta «3.104,64», «3104,64», «3,104.64» o «3104.64»
      s = String(s).replace(/[\s€%]/g, '').replace(/−/g, '-'); var lc = s.lastIndexOf(','), ld = s.lastIndexOf('.');
      if (lc >= 0 && ld >= 0) { var dec = lc > ld ? ',' : '.'; s = s.split(dec === ',' ? '.' : ',').join('').replace(dec, '.'); }
      else if (lc >= 0) s = /^-?\d{1,3}(,\d{3})+$/.test(s) && en ? s.replace(/,/g, '') : s.split(',').length > 2 ? s.replace(/,/g, '') : s.replace(',', '.');
      else if (ld >= 0 && (/^-?\d{1,3}(\.\d{3})+$/.test(s) && !en || s.split('.').length > 2)) s = s.replace(/\./g, '');
      return parseFloat(s);
    }
    function near(val, tol) { return function (s) { var x = parseNum(s); return isNaN(x) ? '?' : Math.abs(x - val) <= tol + 1e-9 ? 'ok' : 'x' + x; }; }
    var LV = [
      { gen: function () { var A = pk([5000, 8000, 10000, 12000, 20000]), f = [0, 0, 0].map(function () { return Math.round(A * pk([0.3, 0.35, 0.4, 0.45]) / 100) * 100; }), i = pk([0.05, 0.06, 0.08, 0.1, 0.12]), fl = [-A].concat(f), v = E.van(fl, i);
        return { q: fill(t.lq1, { A: fmt(A, 0, en), f: lst(f), i: fmt(100 * i, 0, en) }), code: (en ? 'npv([' : 'van([') + fl.join(', ') + '], ' + py(i) + ')', ans: fmt(v, 2, en), norm: near(+v.toFixed(2), 0.011), hint: t.h1, mode: 'decimal' }; } },
      { gen: function () { var A = pk([6000, 9000, 12000, 15000]), n = pk([3, 4]), f = []; for (var j = 0; j < n; j++) f.push(Math.round(A * pk([0.25, 0.3, 0.35, 0.4, 0.5]) / 100) * 100); var fl = [-A].concat(f), p = E.plazo(fl);
        if (p == null) return LV[1].gen(); return { q: fill(t.lq2, { A: fmt(A, 0, en), f: lst(f), n: n }), code: (en ? 'payback([' : 'plazo([') + fl.join(', ') + '])', ans: fmt(p, 2, en), norm: near(+p.toFixed(2), 0.011), hint: fill(t.h2, { A: fmt(A, 0, en) }), mode: 'decimal' }; } },
      { gen: function () { var A = pk([10000, 12000, 15000]), f = [0, 0, 0].map(function () { return Math.round(A * pk([0.35, 0.4, 0.45, 0.5]) / 100) * 100; }), fl = [-A].concat(f), r = E.tir(fl);
        if (r == null || r < 0.01) return LV[2].gen(); return { q: fill(t.lq3, { A: fmt(A, 0, en), f: lst(f) }), code: (en ? 'irr([' : 'tir([') + fl.join(', ') + '])', ans: pct(r, 1, en), norm: near(+(100 * r).toFixed(1), 0.11), hint: t.h3, mode: 'decimal' }; } },
      { gen: function () { var A = pk([5000, 8000, 10000, 20000]), N = pk([1000, 2000, 2500, 4000]), Gc = pk([1000, 2000, 3000, 5000]), i = pk([0.05, 0.08, 0.1, 0.12]), p = (A * (1 + i) + Gc) / N;
        return { q: fill(t.lq4, { A: fmt(A, 0, en), N: fmt(N, 0, en), G: fmt(Gc, 0, en), i: fmt(100 * i, 0, en) }), code: '(' + A + ' * ' + py(1 + i) + ' + ' + Gc + ') / ' + N, ans: fmt(p, 2, en) + ' €', norm: near(+p.toFixed(2), 0.011), hint: t.h4, mode: 'decimal' }; } }
    ];
    LV.forEach(function (l, j) { l.n = [TX.es.lv[j][0], TX.en.lv[j][0]]; l.d = [TX.es.lv[j][1], TX.en.lv[j][1]]; });
    K.levels(UI, { key: 'sl_sim_vt_niveles', need: 3, levels: LV, hl: function (s) { return esc(s); } });
    C.start();
  }
  window.SLVT = { mount: mount, LES: LES, DEF: DEF };
  K.boot('.sl-sim[data-sim="vt"]', mount);
})();
