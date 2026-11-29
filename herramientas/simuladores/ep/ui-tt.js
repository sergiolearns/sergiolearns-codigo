/* SergioLearns — simulador de EP: Del TIN a la TAE (29 nov 2026, conversación 4 de EP, v144).
 * Importe, plazo, TIN, comisión de apertura (% o €) y gasto fijo mensual → la cuota, el cuadro de amortización que se va llenando,
 * lo que se paga en total y la TAE paso a paso con la equivalencia (1 + TAE) = (1 + im)^12, con la diferencia con el TIN explicada
 * (intereses de intereses + comisiones). Modo «Comprueba un anuncio»: la TAE anunciada, pasada a tipo mensual, ¿iguala lo que recibes?
 * Usa el kit v2 en diseño D (window.SLK), la tarjeta de los simuladores de ME1 (window.SLM1, con SLST para leer números) y el motor
 * propio (window.SLTTE). La franja de la tarjeta enseña la cuenta en Python (como el «Compruébalo con Python» de los artículos). */
(function () {
  'use strict';
  var K = window.SLK, S = window.SLST, M = window.SLM1, E = window.SLTTE;
  if (!K || !S || !M || !E) return;
  var esc = K.esc, fill = K.fill;
  var DEF = { mode: 'prestamo', P: 1200, n: 24, tin: 7.2, apM: 'pct', ap: 0, gasto: 0, taeA: 9.6 };
  var TX = {
    es: { title: 'sergio@learns: ~/laboratorio/simuladores/del-tin-a-la-tae', mode: 'Qué quieres hacer', mo: { prestamo: 'Calcular un préstamo', anuncio: 'Comprobar un anuncio' },
      loan: 'El préstamo', P: 'importe (€)', n: 'plazo (meses)', tin: 'TIN (%)', fees: 'Comisiones y gastos', apM: { pct: 'apertura en %', eur: 'apertura en €' }, ap: 'apertura', gasto: 'gasto fijo (€/mes)', ad: 'El anuncio', taeA: 'TAE anunciada (%)',
      top: 'Lo que debes cada mes (pendiente)', bot: 'Qué hay dentro de cada cuota', it: 'intereses', am: 'amortización', gs: 'gasto fijo', month: 'mes',
      tab: 'Cuadro de amortización', th: ['Mes', 'Cuota', 'Intereses', 'Amortización', 'Pendiente'], more: 'y {k} filas más, hasta el mes {n}',
      st: { C: 'cuota', total: 'pagas en total', tin: 'TIN', tae: 'TAE' }, res: 'La TAE, paso a paso',
      k1: 'tipo mensual del TIN', k2: 'cuota (préstamo francés)', k3: 'lo que recibes', k4: 'lo que pagas cada mes', k5: 'tipo mensual que iguala las dos cosas', k6: 'TAE = (1 + im)¹² − 1',
      dif: 'De TIN a TAE: {a} puntos por los intereses de los intereses y {b} por las comisiones y gastos.', dif0: 'De TIN a TAE: {a} puntos, solo por los intereses de los intereses (no hay comisiones).',
      a1: 'tipo mensual de la TAE anunciada', a2: 'tus pagos, traídos a hoy a ese tipo', a3: 'lo que recibes de verdad', okA: 'Cuadra: la TAE anunciada es correcta.', badLo: 'No cuadra: la TAE anunciada es demasiado baja (se olvida de algún gasto). La real es {t}.', badHi: 'No cuadra: la TAE anunciada es demasiado alta. La real es {t}.',
      bad: 'Con esos datos recibes más de lo que pagas: el tipo saldría negativo. Revisa la comisión o el gasto mensual.',
      lv: [['La cuota', 'La cuota mensual, con 2 decimales (en €).'], ['La TAE sin comisiones', 'La TAE en %, con 2 decimales.'], ['La TAE con comisión', 'La TAE en %, con 2 decimales (la buscas aquí con el simulador o con Python).']],
      lq1: 'Préstamo de {P} € al {t} % de TIN, en {n} cuotas mensuales. ¿De cuánto es la cuota?', lq2: 'Un préstamo sin comisiones tiene un TIN del {t} % con cuotas mensuales. ¿Cuál es su TAE?',
      lq3: 'Préstamo de {P} € al {t} % de TIN en {n} meses, con una comisión de apertura del {c} %. ¿Cuál es su TAE?' },
    en: { title: 'sergio@learns: ~/lab/simulators/from-nominal-to-effective-rate', mode: 'What do you want to do', mo: { prestamo: 'Work out a loan', anuncio: 'Check an advert' },
      loan: 'The loan', P: 'amount (€)', n: 'term (months)', tin: 'nominal rate (%)', fees: 'Fees and charges', apM: { pct: 'fee in %', eur: 'fee in €' }, ap: 'arrangement fee', gasto: 'fixed charge (€/month)', ad: 'The advert', taeA: 'advertised APR (%)',
      top: 'What you owe each month (balance)', bot: 'What is inside each payment', it: 'interest', am: 'principal', gs: 'fixed charge', month: 'month',
      tab: 'Amortisation table', th: ['Month', 'Payment', 'Interest', 'Principal', 'Balance'], more: 'and {k} more rows, up to month {n}',
      st: { C: 'payment', total: 'total paid', tin: 'nominal', tae: 'APR' }, res: 'The APR, step by step',
      k1: 'monthly rate from the nominal rate', k2: 'payment (French loan)', k3: 'what you receive', k4: 'what you pay each month', k5: 'monthly rate that matches both', k6: 'APR = (1 + im)¹² − 1',
      dif: 'From nominal rate to APR: {a} points for interest on interest and {b} for fees and charges.', dif0: 'From nominal rate to APR: {a} points, only for interest on interest (there are no fees).',
      a1: 'monthly rate of the advertised APR', a2: 'your payments, brought to today at that rate', a3: 'what you really receive', okA: 'It matches: the advertised APR is correct.', badLo: 'It does not match: the advertised APR is too low (it leaves out a charge). The real one is {t}.', badHi: 'It does not match: the advertised APR is too high. The real one is {t}.',
      bad: 'With these figures you receive more than you pay: the rate would be negative. Check the fee or the monthly charge.',
      lv: [['The payment', 'The monthly payment, with 2 decimals (in €).'], ['APR with no fees', 'The APR in %, with 2 decimals.'], ['APR with a fee', 'The APR in %, with 2 decimals (find it here with the simulator or with Python).']],
      lq1: 'A €{P} loan at a {t}% nominal rate, in {n} monthly payments. How much is the payment?', lq2: 'A loan with no fees has a {t}% nominal rate with monthly payments. What is its APR?',
      lq3: 'A €{P} loan at a {t}% nominal rate over {n} months, with a {c}% arrangement fee. What is its APR?' }
  };
  var LES = [
    { k: 'cuota', g: 'target', n: ['Del TIN a la cuota', 'From nominal rate to payment'], d: ['El portátil de la carrera: 1.200 € a 24 meses.', 'The university laptop: €1,200 over 24 months.'], steps: [
      { st: { P: 1200, n: 24, tin: 7.2, ap: 0, gasto: 0 }, s: ['Un portátil de 1.200 € financiado al 7,2 % de TIN en 24 meses. El TIN se divide entre 12: el tipo de cada mes es 0,6 %, y con la fórmula del préstamo francés la cuota es 53,84 €. Mira el cuadro llenarse mes a mes.', 'A €1,200 laptop financed at a 7.2% nominal rate over 24 months. The nominal rate is divided by 12: the monthly rate is 0.6%, and the French-loan formula gives a payment of €53.84. Watch the table fill up month by month.'] },
      { st: { P: 1200, n: 24, tin: 7.2, ap: 0, gasto: 0 }, ask: { q: ['La cuota no cambia. ¿Y lo que hay dentro de ella?', 'The payment does not change. And what is inside it?'], o: [['Los intereses bajan y la amortización sube', 'Interest falls and principal rises', 1], ['Las dos partes son siempre iguales', 'Both parts are always the same'], ['Los intereses suben con el tiempo', 'Interest rises over time']] },
        s: ['Los intereses son el 0,6 % de lo que todavía debes: 7,20 € el primer mes y 32 céntimos el último. Como la cuota es fija, lo que sobra (la amortización) va creciendo. Por eso la línea del pendiente baja cada vez más deprisa.', 'Interest is 0.6% of what you still owe: €7.20 in the first month and 32 cents in the last. Since the payment is fixed, what is left over (principal) keeps growing. That is why the balance line falls faster and faster.'] },
      { st: { P: 1200, n: 24, tin: 7.2, ap: 0, gasto: 0 }, ask: { q: ['Sin comisiones, ¿la TAE es mayor, igual o menor que el TIN del 7,2 %?', 'With no fees, is the APR above, equal to or below the 7.2% nominal rate?'], o: [['Igual: no hay comisiones', 'Equal: there are no fees'], ['Mayor', 'Above', 1], ['Menor', 'Below']] },
        s: ['Mayor: 7,44 %. Aunque no haya comisiones, los intereses se liquidan cada mes y generan intereses: (1 + 0,006)¹² − 1 = 0,0744. Esos 0,24 puntos son los intereses de los intereses.', 'Above: 7.44%. Even with no fees, interest is settled every month and earns interest: (1 + 0.006)¹² − 1 = 0.0744. Those 0.24 points are interest on interest.'] }
    ] },
    { k: 'comision', g: 'bulb', n: ['La comisión de apertura', 'The arrangement fee'], d: ['Un 2 % que sube la TAE más de dos puntos.', 'A 2% fee that adds more than two points.'], steps: [
      { st: { P: 1200, n: 24, tin: 7.2, ap: 2, gasto: 0 }, ask: { q: ['Ponemos una comisión de apertura del 2 % (24 €). ¿Qué cambia?', 'We add a 2% arrangement fee (€24). What changes?'], o: [['Sube la cuota', 'The payment rises'], ['La cuota es la misma, pero sube la TAE', 'The payment stays, but the APR rises', 1], ['Sube el TIN', 'The nominal rate rises']] },
        s: ['La cuota sigue siendo 53,84 € (se calcula con el TIN sobre los 1.200 €), pero ahora recibes 1.176 €. El tipo mensual que iguala 1.176 € con las 24 cuotas es 0,767 %, y la TAE sube al 9,60 %: más de dos puntos por 24 €.', 'The payment is still €53.84 (it comes from the nominal rate on €1,200), but now you receive €1,176. The monthly rate that matches €1,176 with the 24 payments is 0.767%, and the APR rises to 9.60%: over two points for €24.'] },
      { st: { P: 1200, n: 60, tin: 7.2, ap: 2, gasto: 0 }, s: ['El mismo 2 % en un préstamo a 60 meses pesa menos: la comisión se reparte entre más meses y la TAE se queda en 8,36 %. Cuanto más corto es el préstamo, más sube la TAE una comisión.', 'The same 2% on a 60-month loan weighs less: the fee is spread over more months and the APR stays at 8.36%. The shorter the loan, the more a fee pushes the APR up.'] },
      { st: { P: 1200, n: 24, tin: 7.2, ap: 0, gasto: 3 }, s: ['Un gasto fijo de 3 € al mes (un seguro obligatorio, por ejemplo) se suma a la cuota en la ecuación: pagas 56,84 € cada mes por los mismos 1.200 €. La TAE sube al 13,38 %, aunque el TIN siga en el 7,2 %.', 'A fixed charge of €3 a month (compulsory insurance, say) is added to the payment in the equation: you pay €56.84 a month for the same €1,200. The APR rises to 13.38%, even though the nominal rate is still 7.2%.'] }
    ] },
    { k: 'tin0', g: 'dice', n: ['«TIN 0 %» no es gratis', '"0% nominal" is not free'], d: ['La financiación de la tienda: 12 cuotas de 100 €.', 'The shop financing: 12 payments of €100.'], steps: [
      { st: { P: 1200, n: 12, tin: 0, ap: 0, gasto: 0 }, s: ['Sin intereses y sin comisiones, el TIN y la TAE son 0 %: devuelves 1.200 € en 12 cuotas de 100 €. Es el único caso en que «sin intereses» es verdad.', 'No interest and no fees: nominal rate and APR are both 0%: you pay back €1,200 in 12 payments of €100. It is the only case where "no interest" is true.'] },
      { st: { P: 1200, n: 12, tin: 0, apM: 'eur', ap: 42, gasto: 0 }, ask: { q: ['Ahora la tienda cobra 42 € de apertura. ¿Cuál será la TAE?', 'Now the shop charges a €42 fee. What will the APR be?'], o: [['0 %: el TIN es 0 %', '0%: the nominal rate is 0%'], ['Algo más del 3,5 % (42 de 1.200)', 'A bit over 3.5% (42 of 1,200)'], ['Casi el doble: un 6,83 %', 'Almost double that: 6.83%', 1]] },
        s: ['Recibes 1.200 − 42 = 1.158 € y devuelves 1.200 € en un año, pero no todo al final: la deuda va bajando, así que de media debes la mitad. Por eso la TAE (6,83 %) es casi el doble del 3,5 %. «Sin intereses» cuesta un 6,83 % al año.', 'You receive 1,200 − 42 = €1,158 and pay back €1,200 in a year, but not all at the end: the debt keeps falling, so on average you owe half. That is why the APR (6.83%) is almost double 3.5%. "No interest" costs 6.83% a year.'] }
    ] },
    { k: 'anuncio', g: 'grid', n: ['Comprueba un anuncio', 'Check an advert'], d: ['La TAE pasada a mes: ¿iguala lo que recibes?', 'The APR turned monthly: does it match what you get?'], steps: [
      { mode: 'anuncio', st: { P: 1200, n: 24, tin: 7.2, ap: 2, gasto: 0, taeA: 9.6 }, s: ['El anuncio dice «TIN 7,20 %, apertura 2 %, TAE 9,60 %». Se pasa la TAE a tipo mensual con la equivalencia: 1,096^(1/12) − 1 = 0,767 %. Las 24 cuotas traídas a hoy a ese tipo valen 1.176,04 €, lo que recibes: cuadra.', 'The advert says "nominal 7.20%, 2% fee, APR 9.60%". The APR is turned into a monthly rate with the equivalence: 1.096^(1/12) − 1 = 0.767%. The 24 payments brought to today at that rate are worth €1,176.04, what you receive: it matches.'] },
      { mode: 'anuncio', st: { P: 1200, n: 24, tin: 7.2, ap: 2, gasto: 0, taeA: 7.44 }, ask: { q: ['Otro anuncio con los mismos datos dice TAE 7,44 %. ¿Es correcta?', 'Another advert with the same figures says APR 7.44%. Is it correct?'], o: [['Sí: es la TAE del TIN 7,2 %', 'Yes: it is the APR of 7.2% nominal'], ['No: se olvida de la comisión', 'No: it leaves out the fee', 1]] },
        s: ['A 0,6 % mensual, las cuotas valen hoy 1.200 €, pero tú recibes 1.176 €: sale más de lo que recibes, así que la TAE anunciada es demasiado baja. Es la TAE sin comisión: el anuncio se ha olvidado de los 24 €.', 'At 0.6% a month, the payments are worth €1,200 today, but you receive €1,176: it comes out above what you receive, so the advertised APR is too low. It is the APR without the fee: the advert forgot the €24.'] },
      { mode: 'anuncio', st: { P: 2400, n: 12, tin: 0, ap: 2.5, gasto: 3, taeA: 4.8 }, s: ['«Financia tu curso»: TIN 0 %, apertura 2,5 % y 3 € al mes de gestión, con TAE 4,80 %. Con los 3 € dentro de cada pago no cuadra: la TAE real es 7,75 %. Cambia aquí cualquier dato y comprueba tus propios anuncios.', '"Fund your course": 0% nominal, 2.5% fee and €3 a month handling charge, with an APR of 4.80%. With the €3 inside each payment it does not match: the real APR is 7.75%. Change any figure here and check your own adverts.'] }
    ] }
  ];
  function eur(x, en, d) { if (x == null || !isFinite(x)) return '—'; d = d == null ? 2 : d; var s = Math.abs(x).toFixed(d).split('.'), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.'), r = (x < 0 ? '−' : '') + i + (d ? (en ? '.' : ',') + s[1] : ''); return en ? '€' + r : r + ' €'; }
  function pct(x, en, d) { if (x == null || !isFinite(x)) return '—'; d = d == null ? 2 : d; var s = (x * 100).toFixed(d).replace('-', '−'); if (!en) s = s.replace('.', ','); return en ? s + '%' : s + ' %'; }
  function fx(x, d, en) { var s = (+x).toFixed(d).replace('-', '−'); return en ? s : s.replace('.', ','); }
  function py(x) { return S.rnum(S.rnd(x, 6)); }
  function mount(el) {
    var lang = el.getAttribute('data-lang') === 'en' ? 'en' : 'es', t = TX[lang], en = lang === 'en';
    var UI = K.mount(el, { sim: 'tt', title: t.title, d: true }), q = UI.q;
    var ST = JSON.parse(JSON.stringify(DEF)), F = 0, RAF = 0;
    var main = '<div class="m1-grid"><div class="m1-left"><div class="m1-plotw"><svg class="m1-plot tt-plot" viewBox="0 0 640 380" role="img"></svg><div class="m1-stats tt-stats"></div></div>'
      + '<div class="tt-tabw"><p class="m1-h">' + esc(t.tab) + '</p><div class="tt-tabs"><table class="tt-tab"><thead><tr>' + t.th.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody></tbody></table></div><p class="tt-more"></p></div></div>'
      + '<div class="m1-side"><div class="m1-grp"><p class="m1-h">' + esc(t.mode) + '</p><div class="m1-seg tt-mode" role="group"><button type="button" data-mo="prestamo">' + esc(t.mo.prestamo) + '</button><button type="button" data-mo="anuncio">' + esc(t.mo.anuncio) + '</button></div></div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.loan) + '</p>' + row('P', t.P, 100, 60000, 100) + row('n', t.n, 2, 120, 1) + row('tin', t.tin, 0, 25, 0.05) + '</div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.fees) + '</p><div class="m1-seg tt-apm" role="group"><button type="button" data-apm="pct">' + esc(t.apM.pct) + '</button><button type="button" data-apm="eur">' + esc(t.apM.eur) + '</button></div><div class="tt-ap"></div>' + row('gasto', t.gasto, 0, 50, 0.5) + '</div>'
      + '<div class="m1-grp tt-adg"><p class="m1-h">' + esc(t.ad) + '</p>' + row('taeA', t.taeA, 0, 40, 0.01) + '</div>'
      + '<div class="m1-res-c"><p class="m1-h">' + esc(t.res) + '</p><dl class="m1-kv tt-kv"></dl><p class="tt-dif"></p><p class="tt-bad" hidden></p></div></div></div>';
    function row(k, lab, lo, hi, st) { return '<label class="m1-p"><span class="m1-p__l"><code>' + esc(lab) + '</code></span><input type="range" min="' + lo + '" max="' + hi + '" step="' + st + '" data-k="' + k + '" aria-label="' + esc(lab) + '"><input type="number" class="m1-num" min="' + lo + '" max="' + hi + '" step="' + st + '" data-k="' + k + '" aria-label="' + esc(lab) + '"></label>'; }
    function apRow() { var pc = ST.apM === 'pct'; q('.tt-ap').innerHTML = row('ap', t.ap + (pc ? ' (%)' : ' (€)'), 0, pc ? 10 : 600, pc ? 0.05 : 1); }
    function calc() { return E.calc({ P: ST.P, n: ST.n, tin: ST.tin / 100, apM: ST.apM, ap: ST.ap, gasto: ST.gasto, taeA: ST.mode === 'anuncio' ? ST.taeA / 100 : null }); }
    function code(c) {
      if (ST.mode === 'anuncio') return (en ? 'pv(' : 'va(') + py(c.pago) + ', ' + py(1 + ST.taeA / 100) + ' ** (1 / 12) - 1, ' + c.n + ')';
      return (en ? 'payment(' : 'cuota(') + py(ST.P) + ', ' + py(ST.tin / 100) + ' / 12, ' + c.n + ')';
    }
    var C = M.card(UI, { lessons: LES, main: main,
      onStep: function (les, k) { var s = les.steps[k], b = JSON.parse(JSON.stringify(DEF)); for (var key in s.st) b[key] = s.st[key]; b.mode = s.mode || 'prestamo'; ST = b; apRow(); render(true); },
      xp: function () {
        var c = calc(); if (!c.ok) return { code: '', lead: esc(t.bad), parts: [], tip: '' };
        var parts = [], im = c.im;
        parts.push({ c: 'im = ' + py(ST.tin / 100) + ' / 12', d: esc((en ? 'The nominal rate is divided by 12: ' : 'El TIN se divide entre 12: ') + pct(im, en, 4) + (en ? ' a month. This is the rate the bank uses for the payment.' : ' al mes. Es el tipo con el que el banco calcula la cuota.')) });
        parts.push({ c: 'C = P * im / (1 - (1 + im) ** -n)', d: esc((en ? 'Level payment: the amount borrowed equals the present value of the ' : 'Cuota constante: lo prestado es igual al valor actual de las ') + c.n + (en ? ' payments. C = ' : ' cuotas. C = ') + eur(c.C, en) + '.') });
        parts.push({ c: (en ? 'received = ' : 'recibido = ') + py(c.P) + ' - ' + py(c.ap) + (en ? '; monthly = ' : '; pago = ') + py(S.rnd(c.C, 2)) + ' + ' + py(c.gasto), d: esc(en ? 'The upfront fee comes off what you receive (' + eur(c.rec, en) + '); a fixed monthly charge goes with the payment (' + eur(c.pago, en) + ' a month).' : 'La comisión de apertura se resta de lo que recibes (' + eur(c.rec, en) + '); un gasto fijo mensual va con la cuota (' + eur(c.pago, en) + ' al mes).') });
        parts.push({ c: en ? 'pv(monthly, i, n) == received' : 'va(pago, i, n) == recibido', d: esc(en ? 'The real monthly rate is the one that makes the payments, brought to today, worth exactly what you receive. It cannot be solved directly: it is found by trial (bisection). It comes out at ' + pct(c.imr, en, 4) + '.' : 'El tipo mensual de verdad es el que hace que los pagos, traídos a hoy, valgan justo lo que recibes. No se despeja: se busca por tanteo (bisección). Sale ' + pct(c.imr, en, 4) + '.') });
        parts.push({ c: (en ? 'APR = (1 + ' : 'TAE = (1 + ') + py(c.imr) + ') ** 12 - 1', d: esc((en ? 'The equivalence (1 + APR) = (1 + im)¹² turns that monthly rate into the APR: ' : 'La equivalencia (1 + TAE) = (1 + im)¹² convierte ese tipo mensual en la TAE: ') + pct(c.tae, en) + '.') });
        if (c.anuncio) parts.push({ c: en ? 'pv(monthly, (1 + advertised_apr) ** (1 / 12) - 1, n)' : 'va(pago, (1 + TAE_anunciada) ** (1 / 12) - 1, n)', d: esc((en ? 'Advert check: at the advertised APR the payments are worth ' : 'Comprobar el anuncio: a la TAE anunciada los pagos valen ') + eur(c.anuncio.va, en) + (en ? ' against the ' : ' frente a los ') + eur(c.rec, en) + (en ? ' you receive.' : ' que recibes.')) });
        return { code: code(c), lead: esc(en ? 'The nominal rate gives the payment; the APR is the rate that matches what you really receive with everything you really pay.' : 'El TIN da la cuota; la TAE es el tipo que iguala lo que recibes de verdad con todo lo que pagas de verdad.'), parts: parts,
          tip: esc(en ? 'In the exam you are given the APR and asked to check it: write (1 + APR) = (1 + im)¹², get im by raising to 1/12 (never dividing by 12) and discount the payments.' : 'En el examen te dan la TAE y te piden comprobarla: escribe (1 + TAE) = (1 + im)¹², saca im elevando a 1/12 (nunca dividiendo entre 12) y actualiza las cuotas.') };
      },
      state: function () { return { m: ST.mode, P: ST.P, n: ST.n, i: ST.tin, a: ST.apM, c: ST.ap, g: ST.gasto, T: ST.taeA }; },
      restore: function (x) {
        if (!x) return; var ok = function (v, lo, hi) { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null; };
        ST.mode = x.m === 'anuncio' ? 'anuncio' : 'prestamo'; ST.apM = x.a === 'eur' ? 'eur' : 'pct';
        [['P', x.P, 100, 60000], ['n', x.n, 2, 120], ['tin', x.i, 0, 25], ['ap', x.c, 0, 600], ['gasto', x.g, 0, 50], ['taeA', x.T, 0, 40]].forEach(function (r) { var v = ok(r[1], r[2], r[3]); if (v != null) ST[r[0]] = v; });
        apRow(); render(true);
      }
    });
    q('.pm3-ln').textContent = 'Py';
    var svg = q('.tt-plot');
    function draw(c, f) {   // f: meses que ya se han «llenado»
      var x0 = 64, x1 = 620, n = c.n, R = c.cuadro, w = (x1 - x0) / n, out = '';
      // arriba: el pendiente, de P a 0
      var yt0 = 34, yt1 = 170, Yt = M.scale(0, c.P, yt1, yt0), Xm = function (k) { return x0 + w * k; };
      out += '<text class="tt-h" x="' + x0 + '" y="20">' + esc(t.top) + '</text>';
      M.ticks(0, c.P, 3).forEach(function (v) { out += '<line class="m1-gl" x1="' + x0 + '" x2="' + x1 + '" y1="' + Yt(v).toFixed(1) + '" y2="' + Yt(v).toFixed(1) + '"/><text class="m1-tl" x="' + (x0 - 6) + '" y="' + (Yt(v) + 4).toFixed(1) + '" text-anchor="end">' + esc(eur(v, en, 0)) + '</text>'; });
      var pts = [], k; for (k = 0; k <= Math.min(f, n); k++) pts.push(Xm(k).toFixed(1) + ',' + Yt(R[k][4]).toFixed(1));
      if (pts.length > 1) out += '<polygon class="tt-area" points="' + Xm(0).toFixed(1) + ',' + yt1 + ' ' + pts.join(' ') + ' ' + Xm(Math.min(f, n)).toFixed(1) + ',' + yt1 + '"/><polyline class="tt-line" points="' + pts.join(' ') + '"/>';
      out += '<line class="m1-ax" x1="' + x0 + '" x2="' + x1 + '" y1="' + yt1 + '" y2="' + yt1 + '"/>';
      // abajo: cada cuota, intereses (coral) + amortización (verde) + gasto fijo (gris)
      var yb0 = 214, yb1 = 344, top = c.pago * 1.08, Yb = M.scale(0, top, yb1, yb0);
      out += '<text class="tt-h" x="' + x0 + '" y="200">' + esc(t.bot) + '</text>';
      M.ticks(0, top, 3).forEach(function (v) { out += '<line class="m1-gl" x1="' + x0 + '" x2="' + x1 + '" y1="' + Yb(v).toFixed(1) + '" y2="' + Yb(v).toFixed(1) + '"/><text class="m1-tl" x="' + (x0 - 6) + '" y="' + (Yb(v) + 4).toFixed(1) + '" text-anchor="end">' + esc(eur(v, en, 0)) + '</text>'; });
      var bw = Math.max(1, w - (n > 60 ? 0.6 : 2));
      for (k = 1; k <= Math.min(f, n); k++) {
        var r = R[k], x = Xm(k - 1) + (w - bw) / 2, ya = Yb(r[3]), yi = Yb(r[3] + r[2]);
        out += '<rect class="tt-am" x="' + x.toFixed(1) + '" y="' + ya.toFixed(1) + '" width="' + bw.toFixed(2) + '" height="' + (yb1 - ya).toFixed(1) + '"/>';
        if (r[2] > 1e-9) out += '<rect class="tt-it" x="' + x.toFixed(1) + '" y="' + yi.toFixed(1) + '" width="' + bw.toFixed(2) + '" height="' + (ya - yi).toFixed(1) + '"/>';
        if (c.gasto > 0) { var yg = Yb(c.pago); out += '<rect class="tt-gs" x="' + x.toFixed(1) + '" y="' + yg.toFixed(1) + '" width="' + bw.toFixed(2) + '" height="' + (yi - yg).toFixed(1) + '"/>'; }
      }
      out += '<line class="m1-ax" x1="' + x0 + '" x2="' + x1 + '" y1="' + yb1 + '" y2="' + yb1 + '"/>';
      [1, Math.round(n / 2), n].forEach(function (m) { out += '<text class="m1-tl" x="' + (Xm(m - 1) + w / 2).toFixed(1) + '" y="' + (yb1 + 16) + '" text-anchor="middle">' + m + '</text>'; });
      out += '<text class="m1-tl" x="' + x1 + '" y="' + (yb1 + 32) + '" text-anchor="end">' + esc(t.month) + '</text>';
      var lg = function (x, cls, lab) { return '<rect class="' + cls + '" x="' + x + '" y="' + (yb1 + 23) + '" width="12" height="10" rx="2"/><text class="m1-tl" x="' + (x + 17) + '" y="' + (yb1 + 32) + '">' + esc(lab) + '</text>'; };
      out += lg(x0, 'tt-it', t.it) + lg(x0 + 100, 'tt-am', t.am) + (c.gasto > 0 ? lg(x0 + 230, 'tt-gs', t.gs) : '');
      svg.innerHTML = out;
      svg.setAttribute('aria-label', t.top + '. ' + t.bot + '. ' + t.st.C + ' ' + eur(c.C, en));
    }
    function table(c, f) {
      var R = c.cuadro, n = c.n, show = n <= 36 ? n : 30, body = '', k;
      for (k = 0; k <= Math.min(f, show); k++) { var r = R[k]; body += '<tr' + (k === Math.min(f, show) && f < n ? ' class="is-new"' : '') + '><td>' + r[0] + '</td><td>' + (k ? eur(r[1], en) : '') + '</td><td class="tt-c">' + (k ? eur(r[2], en) : '') + '</td><td class="tt-g">' + (k ? eur(r[3], en) : '') + '</td><td><b>' + eur(r[4], en) + '</b></td></tr>'; }
      if (n > show && f >= n) { var L = R[n]; body += '<tr class="tt-dots"><td colspan="5">…</td></tr><tr><td>' + L[0] + '</td><td>' + eur(L[1], en) + '</td><td class="tt-c">' + eur(L[2], en) + '</td><td class="tt-g">' + eur(L[3], en) + '</td><td><b>' + eur(L[4], en) + '</b></td></tr>'; }
      q('.tt-tab tbody').innerHTML = body;
      q('.tt-more').textContent = n > show && f >= n ? fill(t.more, { k: n - show - 1, n: n }) : '';
      var sc = q('.tt-tabs'); if (f < n && f <= show) sc.scrollTop = sc.scrollHeight;
    }
    function grow(c) {   // el cuadro se llena mes a mes (de golpe si se pide menos movimiento)
      cancelAnimationFrame(RAF);
      if (K.reduced()) { F = c.n; draw(c, F); table(c, F); return; }
      var t0 = performance.now(), dur = Math.min(1600, 260 + 40 * c.n);
      (function step(now) { var p = Math.min(1, (now - t0) / dur), f = Math.max(1, Math.round(p * c.n)); if (f !== F) { F = f; draw(c, F); table(c, F); } if (p < 1) RAF = requestAnimationFrame(step); })(t0);
    }
    var last = '';
    function render(rebuild) {
      [].forEach.call(q('.tt-mode').children, function (b) { var on = b.getAttribute('data-mo') === ST.mode; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      [].forEach.call(q('.tt-apm').children, function (b) { var on = b.getAttribute('data-apm') === ST.apM; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      q('.tt-adg').hidden = ST.mode !== 'anuncio';
      if (!q('.tt-ap input')) apRow();
      [].forEach.call(el.querySelectorAll('.m1-side [data-k]'), function (i) { if (document.activeElement !== i) i.value = ST[i.getAttribute('data-k')]; });
      var c = calc(), bad = q('.tt-bad'); bad.hidden = c.ok; bad.textContent = c.ok ? '' : t.bad;
      var key = [ST.P, ST.n, ST.tin, ST.apM, ST.ap, ST.gasto].join('|');
      if (rebuild || key !== last) { last = key; F = 0; grow(c); } else { draw(c, F); table(c, F); }
      q('.tt-stats').innerHTML = '<span><i>' + esc(t.st.C) + '</i><b>' + esc(eur(c.C, en)) + '</b></span><span><i>' + esc(t.st.total) + '</i><b>' + esc(eur(c.total, en)) + '</b></span><span><i>' + esc(t.st.tin) + '</i><b>' + esc(pct(c.tin, en)) + '</b></span><span><i>' + esc(t.st.tae) + '</i><b class="tt-tae">' + esc(c.ok ? pct(c.tae, en) : '—') + '</b></span>';
      var kv = '', d = q('.tt-dif');
      if (c.ok) {
        kv += '<dt>1 · ' + esc(t.k1) + '</dt><dd><b>' + esc(pct(c.im, en, 4)) + '</b></dd><dt>2 · ' + esc(t.k2) + '</dt><dd><b>' + esc(eur(c.C, en)) + '</b></dd>'
          + '<dt>3 · ' + esc(t.k3) + '</dt><dd><b>' + esc(eur(c.rec, en)) + '</b></dd><dt>4 · ' + esc(t.k4) + '</dt><dd><b>' + esc(eur(c.pago, en)) + '</b></dd>'
          + '<dt>5 · ' + esc(t.k5) + '</dt><dd><b>' + esc(pct(c.imr, en, 4)) + '</b></dd><dt>6 · ' + esc(t.k6) + '</dt><dd><b class="tt-tae">' + esc(pct(c.tae, en)) + '</b></dd>';
        var a = fx((c.tae0 - c.tin) * 100, 2, en), b = fx((c.tae - c.tae0) * 100, 2, en);
        d.textContent = Math.abs(c.tae - c.tae0) < 5e-7 ? fill(t.dif0, { a: a }) : fill(t.dif, { a: a, b: b });
        if (c.anuncio) {
          var A = c.anuncio;
          kv += '<dt class="tt-sep">' + esc(t.a1) + '</dt><dd class="tt-sep"><b>' + esc(pct(A.imA, en, 4)) + '</b></dd><dt>' + esc(t.a2) + '</dt><dd><b>' + esc(eur(A.va, en)) + '</b></dd><dt>' + esc(t.a3) + '</dt><dd><b>' + esc(eur(c.rec, en)) + '</b></dd>';
          d.innerHTML = '<b class="' + (A.ok ? 'tt-ok' : 'tt-no') + '">' + esc(A.ok ? t.okA : fill(A.dif > 0 ? t.badLo : t.badHi, { t: pct(c.tae, en) })) + '</b> ' + esc(d.textContent);
        }
      } else d.textContent = '';
      q('.tt-kv').innerHTML = kv;
      var res = ST.mode === 'anuncio' && c.anuncio ? fx(c.anuncio.va, 2, en) : fx(c.C, 2, en);
      C.setStrip(code(c), res);
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mo],[data-apm]'); if (!b || !el.contains(b) || !b.closest('.m1-side')) return;
      if (b.hasAttribute('data-mo')) { ST.mode = b.getAttribute('data-mo'); render(); }
      else { var m = b.getAttribute('data-apm'); if (m !== ST.apM) { ST.ap = m === 'eur' ? Math.round(ST.P * ST.ap / 100) : S.rnd(ST.ap / ST.P * 100, 2); ST.apM = m; apRow(); render(); } }
    });
    el.addEventListener('input', function (e) {
      var x = e.target, k = x.getAttribute && x.getAttribute('data-k'); if (!k || !el.contains(x) || !x.closest('.m1-side')) return;
      var v = parseFloat(x.value); if (isNaN(v)) return; v = Math.max(+x.min, Math.min(+x.max, v)); if (k === 'n') v = Math.round(v); ST[k] = v;
      [].forEach.call(el.querySelectorAll('.m1-side [data-k="' + k + '"]'), function (i) { if (i !== x) i.value = v; });
      render();
    });
    // ---- «Ponte a prueba»: la cuota, la TAE sin comisiones y la TAE con comisión
    function pk(a) { return a[Math.floor(Math.random() * a.length)]; }
    var LV = [
      { gen: function () { var P = pk([900, 1500, 2400, 6000, 9000, 12000]), tt = pk([3.6, 4.8, 6, 6.6, 7.2, 8.4, 9]), n = pk([12, 18, 24, 36, 48]), v = E.cuota(P, tt / 1200, n);
        return { q: fill(t.lq1, { P: eur(P, en, 0).replace(/[€ ]/g, ''), t: S.num(tt, 2, en), n: n }), code: (en ? 'payment(' : 'cuota(') + P + ', ' + py(tt / 100) + ' / 12, ' + n + ')', ans: fx(v, 2, en), norm: M.numNorm(v, 0.011), hint: (en ? 'Monthly rate ' : 'Tipo mensual ') + pct(tt / 1200, en, 4), mode: 'decimal' }; } },
      { gen: function () { var tt = pk([2.4, 3, 3.6, 4.8, 5.4, 6, 6.6, 7.2, 8.4, 9.6, 12]), v = E.tae(tt / 1200) * 100;
        return { q: fill(t.lq2, { t: S.num(tt, 2, en) }), code: '(1 + ' + py(tt / 100) + ' / 12) ** 12 - 1', ans: fx(v, 2, en), norm: M.numNorm(v, 0.011), hint: en ? 'Raise (1 + nominal/12) to 12, not nominal × 12.' : 'Eleva (1 + TIN/12) a 12, no multipliques el TIN por 12.', mode: 'decimal' }; } },
      { gen: function () { var P = pk([1000, 1500, 3000, 6000, 10000]), tt = pk([0, 4.8, 6, 7.2, 8.4]), n = pk([12, 18, 24, 36]), cm = pk([1, 1.5, 2, 2.5, 3]), o = E.calc({ P: P, n: n, tin: tt / 100, apM: 'pct', ap: cm, gasto: 0 }), v = o.tae * 100;
        return { q: fill(t.lq3, { P: eur(P, en, 0).replace(/[€ ]/g, ''), t: S.num(tt, 2, en), n: n, c: S.num(cm, 2, en) }), code: (en ? 'pv(payment, i, ' : 'va(cuota, i, ') + n + ') == ' + py(P * (1 - cm / 100)), ans: fx(v, 2, en), norm: M.numNorm(v, 0.021), hint: (en ? 'You receive ' : 'Recibes ') + eur(o.rec, en) + (en ? ' and pay ' : ' y pagas ') + eur(o.C, en) + (en ? ' a month.' : ' al mes.'), mode: 'decimal' }; } }
    ];
    LV.forEach(function (l, i) { l.n = [TX.es.lv[i][0], TX.en.lv[i][0]]; l.d = [TX.es.lv[i][1], TX.en.lv[i][1]]; });
    K.levels(UI, { key: 'sl_sim_tt_niveles', need: 3, levels: LV, hl: function (s) { return esc(s); } });
    C.start();
  }
  window.SLTT = { mount: mount, LES: LES, DEF: DEF };
  K.boot('.sl-sim[data-sim="tt"]', mount);
})();
