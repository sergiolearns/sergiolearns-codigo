/* SergioLearns — simulador de EP: Monta el balance (29 nov 2026, conversación 2 de EP, v142).
 * Arrastras (o tocas) cada elemento de un inventario a su masa: activo no corriente o corriente, patrimonio neto, pasivo no
 * corriente o corriente, o fuera del balance. Si fallas, te dice por qué va en otro sitio; las sumas, el fondo de maniobra y
 * los ratios se recalculan con cada pieza. Usa el kit v2 (window.SLK), la tarjeta D de EP (window.SLEPC) y el motor (window.SLMBE). */
(function () {
  'use strict';
  var K = window.SLK, M = window.SLEPC, E = window.SLMBE;
  if (!K || !M || !E) return;
  var esc = K.esc, fill = K.fill, ico = K.ico, num = E.num;
  var TX = {
    es: { title: 'sergio@learns: ~/laboratorio/simuladores/monta-el-balance', ln: 'cuenta', inv: 'Inventario', left: '{n} por colocar', done: 'Todo colocado',
      tap: 'Toca un elemento y después su caja, o arrástralo.', sel: 'Ahora toca la caja donde va «{n}».', drop: 'Suéltalo aquí', back: 'Devolver al inventario',
      assets: 'ACTIVO', fin: 'PATRIMONIO NETO Y PASIVO', total: 'Total', ok: 'Cuadra', nok: 'Todavía no cuadra', errs: '{n} fallos', errs1: '1 fallo', errs0: 'Sin fallos',
      rat: 'Equilibrio y ratios', prov: 'provisional: faltan {n}', fm: 'Fondo de maniobra', liq: 'Liquidez', sol: 'Solvencia', end: 'Endeudamiento', cal: 'Calidad de la deuda',
      fmF: 'AC − PC', liqF: 'AC / PC', solF: 'Activo / Pasivo', endF: 'Pasivo / (PN + Pasivo)', calF: 'PC / Pasivo',
      good: 'Bien: ', bad: 'No va ahí. ', all: '¡Balance montado! Activo = PN + pasivo.', pick: 'Inventario', rand: 'Otro al azar', reset: 'Empezar de cero', solve: 'Colocarlo todo',
      ctlInv: 'Elige un inventario', azar: 'Al azar', ctlAct: 'Acciones', none: 'Coloca algún elemento para empezar.', zero: '0',
      lv: [['¿Dónde va?', 'Escribe el número de su masa: 1 activo no corriente, 2 activo corriente, 3 patrimonio neto, 4 pasivo no corriente, 5 pasivo corriente.'],
        ['Fondo de maniobra', 'Activo corriente menos pasivo corriente, en euros (puede salir negativo).'], ['Un ratio', 'Con dos decimales, como en clase.']],
      lq1: '«{n}». ¿En qué masa del balance va?', lq2: 'Una empresa tiene un activo corriente de {a} € y un pasivo corriente de {b} €. ¿Cuál es su fondo de maniobra?',
      lq3: 'Activo corriente {ac} €, activo no corriente {anc} €, patrimonio neto {pn} €, pasivo no corriente {pnc} € y pasivo corriente {pc} €. ¿Cuánto vale su ratio de {r}?',
      h1: 'Dos preguntas: ¿lo tiene o la ha financiado? ¿Antes o después de un año?', h2: 'FM = AC − PC', h3: 'Liquidez = AC / PC; endeudamiento = pasivo / (PN + pasivo); calidad = PC / pasivo.',
      rn: { liq: 'liquidez', end: 'endeudamiento', cal: 'calidad de la deuda' } },
    en: { title: 'sergio@learns: ~/lab/simulators/build-the-balance-sheet', ln: 'calc', inv: 'Inventory', left: '{n} to place', done: 'All placed',
      tap: 'Tap an item and then its box, or drag it.', sel: 'Now tap the box where “{n}” goes.', drop: 'Drop it here', back: 'Back to the inventory',
      assets: 'ASSETS', fin: 'EQUITY AND LIABILITIES', total: 'Total', ok: 'It balances', nok: 'It does not balance yet', errs: '{n} mistakes', errs1: '1 mistake', errs0: 'No mistakes',
      rat: 'Balance and ratios', prov: 'provisional: {n} missing', fm: 'Working capital', liq: 'Liquidity', sol: 'Solvency', end: 'Debt ratio', cal: 'Debt quality',
      fmF: 'CA − CL', liqF: 'CA / CL', solF: 'Assets / Liabilities', endF: 'Liabilities / (E + Liabilities)', calF: 'CL / Liabilities',
      good: 'Right: ', bad: 'Not there. ', all: 'Balance sheet built! Assets = equity + liabilities.', pick: 'Inventory', rand: 'Another random one', reset: 'Start over', solve: 'Place everything',
      ctlInv: 'Choose an inventory', azar: 'Random', ctlAct: 'Actions', none: 'Place an item to start.', zero: '0',
      lv: [['Where does it go?', 'Type the number of its group: 1 non-current assets, 2 current assets, 3 equity, 4 non-current liabilities, 5 current liabilities.'],
        ['Working capital', 'Current assets minus current liabilities, in euros (it can be negative).'], ['A ratio', 'With two decimals, as in class.']],
      lq1: '“{n}”. Which balance sheet group does it go in?', lq2: 'A company has current assets of €{a} and current liabilities of €{b}. What is its working capital?',
      lq3: 'Current assets €{ac}, non-current assets €{anc}, equity €{pn}, non-current liabilities €{pnc} and current liabilities €{pc}. What is its {r} ratio?',
      h1: 'Two questions: does it have it or did it finance it? Within a year or later?', h2: 'WC = CA − CL', h3: 'Liquidity = CA / CL; debt ratio = liabilities / (E + liabilities); debt quality = CL / liabilities.',
      rn: { liq: 'liquidity', end: 'debt', cal: 'debt quality' } }
  };
  var ALL = ['est', 'est2', 'mob', 'ord', 'fia', 'exi', 'cli', 'caj', 'ban', 'cap', 'res', 'rdo', 'plp', 'pro', 'pcp', 'hac', 'fam'];
  var LES = [
    { k: 'dos', g: 'target', n: ['Las dos preguntas', 'The two questions'], d: ['Ordenar lo que tiene y lo que debe una tienda de móviles.', 'Sorting what a phone shop has and owes.'], steps: [
      { inv: 'pantallazo', put: [], s: ['Este es el inventario de Pantallazo, la tienda de reparación de móviles de Nayra, el 31 de diciembre. Cada cosa va a una de cinco cajas (o fuera del balance). Primera pregunta: ¿lo tiene la tienda o es dinero con el que se ha pagado lo que tiene?', 'This is the inventory of Pantallazo, Nayra’s phone repair shop, on 31 December. Each thing goes into one of five boxes (or off the balance sheet). First question: does the shop have it, or is it money that paid for what it has?'] },
      { inv: 'pantallazo', put: ['est', 'est2', 'mob', 'ord'], hl: ['anc'], s: ['Las máquinas, los muebles y el ordenador se usan para trabajar durante años y no se venden: activo no corriente. La segunda pregunta es de tiempo: ¿se convierte en dinero antes de un año o después?', 'The machines, the furniture and the computer are used for work for years and are not sold: non-current assets. The second question is about time: does it turn into money within a year or later?'] },
      { inv: 'pantallazo', put: ['est', 'est2', 'mob', 'ord', 'fia'], hl: ['anc'], ask: { q: ['La fianza que Nayra dejó al casero se la devolverán cuando deje el local, dentro de muchos años. ¿Dónde va?', 'The deposit Nayra left with the landlord will be returned when she leaves the shop, many years from now. Where does it go?'], o: [['Activo no corriente', 'Non-current assets', 1], ['Activo corriente: es dinero', 'Current assets: it is money'], ['Fuera del balance: ya no es suyo', 'Off the balance sheet: it is no longer hers']] },
        s: ['La fianza es un derecho de cobro, pero a muchos años vista: activo no corriente. Lo que decide es el plazo, no que sea dinero.', 'The deposit is a right to collect, but many years away: a non-current asset. What decides is the time frame, not whether it is money.'] },
      { inv: 'pantallazo', put: ['est', 'est2', 'mob', 'ord', 'fia', 'exi', 'cli', 'caj', 'ban'], hl: ['ac'], s: ['Los repuestos se venden en semanas, la empresa de reparto paga a 30 días y la caja y el banco ya son dinero: activo corriente. Ya está todo lo que tiene: 35.335 €.', 'The parts are sold within weeks, the delivery company pays at 30 days and the till and the bank are already money: current assets. That is everything it has: €35,335.'] },
      { inv: 'pantallazo', put: ['est', 'est2', 'mob', 'ord', 'fia', 'exi', 'cli', 'caj', 'ban', 'cap', 'res', 'rdo'], hl: ['pn'], s: ['Ahora la otra columna: de dónde salió el dinero. Lo que puso Nayra, los beneficios que dejó dentro y el beneficio de este año son suyos y no hay que devolverlos: patrimonio neto.', 'Now the other column: where the money came from. What Nayra put in, the profits she left inside and this year’s profit are hers and do not have to be repaid: equity.'] },
      { inv: 'pantallazo', put: ['est', 'est2', 'mob', 'ord', 'fia', 'exi', 'cli', 'caj', 'ban', 'cap', 'res', 'rdo', 'plp', 'pcp'], hl: ['pnc', 'pc'], ask: { q: ['Del préstamo le quedan 6.000 €: 3.000 € vencen en 2027 y 3.000 € en 2028. ¿Cómo se pone?', '€6,000 of the loan is left: €3,000 falls due in 2027 and €3,000 in 2028. How is it recorded?'], o: [['Todo en el pasivo no corriente: es un préstamo a largo', 'All under non-current liabilities: it is a long-term loan'], ['Partido: 3.000 € corriente y 3.000 € no corriente', 'Split: €3,000 current and €3,000 non-current', 1], ['Todo en el pasivo corriente', 'All under current liabilities']] },
        s: ['Se parte: la cuota de los próximos doce meses es pasivo corriente y el resto, no corriente. Es el error más frecuente de la práctica.', 'It is split: the instalment for the next twelve months is a current liability and the rest, non-current. It is the most frequent mistake in the assignment.'] },
      { inv: 'pantallazo', put: 'all', hl: ['pc', 'out'], ask: { q: ['¿Y la fama que tiene Nayra en el barrio?', 'And Nayra’s reputation in the neighbourhood?'], o: [['Activo no corriente: vale mucho y dura años', 'Non-current assets: it is worth a lot and lasts for years'], ['No va al balance', 'It does not go on the balance sheet', 1], ['Patrimonio neto: es suya', 'Equity: it is hers']] },
        s: ['Lo que debe al mayorista y el impuesto sin pagar vencen antes de un año: pasivo corriente. La fama no se puede expresar en dinero y no entra. Ahora las dos columnas suman lo mismo: 35.335 €. El balance siempre cuadra.', 'What she owes the wholesaler and the unpaid tax fall due within a year: current liabilities. Reputation cannot be expressed in money and stays out. Now both columns add up to the same: €35,335. The balance sheet always balances.'] }
    ] },
    { k: 'fm', g: 'flag', n: ['El fondo de maniobra', 'Working capital'], d: ['El día que abrió Pantallazo salió negativo.', 'On the day Pantallazo opened it came out negative.'], steps: [
      { inv: 'apertura', put: 'all', hl: ['ac', 'pc', 'fm'], s: ['El 2 de enero de 2024, el día que abrió. Casi todo el dinero está en máquinas y muebles, y solo quedan 2.200 € en el banco. Pero antes de un año vencen 9.000 €: la cuota del préstamo y lo que falta pagar de la estación.', 'On 2 January 2024, the day it opened. Almost all the money is in machines and furniture, and only €2,200 is left in the bank. But €9,000 falls due within a year: the loan instalment and what is still owed on the station.'] },
      { inv: 'apertura', put: 'all', hl: ['fm', 'liq'], ask: { q: ['El fondo de maniobra es 2.200 − 9.000 = −6.800 €. ¿Qué significa?', 'The working capital is 2,200 − 9,000 = −€6,800. What does it mean?'], o: [['Que la tienda está en quiebra', 'That the shop is bankrupt'], ['Que puede tener problemas para pagar a corto plazo', 'That it may have problems paying in the short term', 1], ['Que tiene demasiadas deudas en total', 'That it has too much debt overall']] },
        s: ['Un fondo de maniobra negativo indica posibles problemas de liquidez, no la quiebra. Ha usado dinero que vence pronto para comprar algo que dura años.', 'Negative working capital shows possible liquidity problems, not bankruptcy. She has used money that falls due soon to buy something that lasts for years.'] },
      { inv: 'apertura', put: 'all', mod: { ven: { z: 'pnc', w: 'vend18', n: ['Lo que falta pagar de la estación (18 meses)', 'Still owed on the station (18 months)'] } }, hl: ['pnc', 'pc', 'fm'], s: ['¿Y si Nayra hubiera negociado pagar la estación en 18 meses? Esa deuda pasa al pasivo no corriente, el pasivo corriente baja a 3.000 € y el fondo de maniobra sube a −800 €. Alargar el plazo de las deudas es una de las soluciones.', 'What if Nayra had negotiated paying for the station over 18 months? That debt moves to non-current liabilities, current liabilities drop to €3,000 and the working capital rises to −€800. Lengthening the term of debts is one of the solutions.'] }
    ] },
    { k: 'ratios', g: 'grid', n: ['Los ratios', 'The ratios'], d: ['Un café que no llega a fin de mes frente a un taller sano.', 'A café that cannot make ends meet against a healthy workshop.'], steps: [
      { inv: 'tablero', put: 'all', hl: ['liq', 'end', 'cal'], s: ['Tablero, un café de juegos de mesa. Liquidez 0,36 (muy por debajo de 1), endeudamiento 0,68 (más de 0,6) y calidad de la deuda 0,70: casi todo lo que debe vence pronto y debe demasiado.', 'Tablero, a board game café. Liquidity 0.36 (far below 1), debt ratio 0.68 (above 0.6) and debt quality 0.70: almost everything it owes falls due soon, and it owes too much.'] },
      { inv: 'tablero', put: 'all', hl: ['cal'], ask: { q: ['Su pasivo corriente entre su pasivo total es 0,70. ¿Qué indica?', 'Its current liabilities over total liabilities is 0.70. What does it show?'], o: [['Que tiene exceso de deudas', 'That it has too much debt'], ['Que la mayoría de sus deudas vencen a corto plazo', 'That most of its debts fall due in the short term', 1], ['Que no podría pagarlo todo vendiendo su activo', 'That it could not pay everything by selling its assets']] },
        s: ['Es la calidad de la deuda: por encima de 0,6, la mayoría de las deudas vencen a corto. El exceso de deudas lo dice el endeudamiento, y no poder pagarlo todo, la solvencia (aquí 1,48: sí podría).', 'That is debt quality: above 0.6, most debts fall due in the short term. Too much debt is shown by the debt ratio, and not being able to pay everything, by solvency (1.48 here: it could).'] },
      { inv: 'ruedas', put: 'all', hl: ['fm', 'liq', 'sol', 'end', 'cal'], s: ['Ruedas del Barranco, un taller de bicis: fondo de maniobra de 14.200 €, liquidez 2,18, solvencia 2,58, endeudamiento 0,39 y calidad 0,46. Todo en su sitio. Ahora elige un inventario en Controles, o uno al azar, y móntalo tú.', 'Ruedas del Barranco, a bike workshop: working capital €14,200, liquidity 2.18, solvency 2.58, debt ratio 0.39 and quality 0.46. Everything in place. Now pick an inventory in Controls, or a random one, and build it yourself.'] }
    ] }
  ];

  function mount(el) {
    var lang = el.getAttribute('data-lang') === 'en' ? 'en' : 'es', t = TX[lang], li = lang === 'en' ? 1 : 0, en = lang === 'en';
    var UI = K.mount(el, { sim: 'mb', title: t.title, d: true }), q = UI.q, qa = UI.qa;
    var ST = { inv: 'pantallazo', seed: 1, place: {}, errs: 0, sel: null, hl: [], mod: null, last: null }, IV = null;
    var main = '<div class="m1-grid mb-grid"><div class="m1-left mb-left">'
      + '<div class="mb-invw"><div class="mb-invh"><p class="m1-h mb-invt"></p><span class="mb-prog"></span></div><div class="mb-chips" role="group"></div><p class="mb-tip"></p></div>'
      + '<div class="mb-t"><div class="mb-col"><p class="mb-colh">' + esc(t.assets) + '</p>' + zone('anc') + zone('ac') + '<p class="mb-tot"><span>' + esc(t.total) + '</span><b class="mb-ta"></b></p></div>'
      + '<div class="mb-col"><p class="mb-colh">' + esc(t.fin) + '</p>' + zone('pn') + zone('pnc') + zone('pc') + '<p class="mb-tot"><span>' + esc(t.total) + '</span><b class="mb-tp"></b></p></div></div>'
      + zone('out') + '<div class="mb-why" aria-live="polite"></div>'
      + '<div class="mb-ratw"><p class="m1-h mb-rath"></p><div class="mb-rat"></div></div></div>'
      + '<div class="m1-side"><div class="m1-grp"><p class="m1-h">' + esc(t.ctlInv) + '</p><div class="m1-pills mb-invs">'
      + E.INV.map(function (x) { return '<button type="button" class="m1-pill" data-inv="' + x.k + '">' + esc(x.n[li]) + '</button>'; }).join('')
      + '<button type="button" class="m1-pill" data-inv="azar">' + esc(t.azar) + '</button></div></div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.ctlAct) + '</p><div class="m1-btns"><button type="button" class="slk-btn slk-btn--p" data-a="rand">' + ico('dice', 14) + '<span>' + esc(t.rand) + '</span></button>'
      + '<button type="button" class="slk-btn" data-a="solve">' + ico('check', 14) + '<span>' + esc(t.solve) + '</span></button><button type="button" class="slk-btn slk-btn--g" data-a="reset">' + ico('reset', 14) + '<span>' + esc(t.reset) + '</span></button></div></div></div></div>';
    function zone(z) {
      return '<div class="mb-z mb-z--' + z + '" data-z="' + z + '"><button type="button" class="mb-zb" data-z="' + z + '"><span class="mb-zn">' + esc(E.ZN[z][li]) + '</span><span class="mb-zs"></span></button><div class="mb-zi"></div></div>';
    }
    function items() { return IV ? IV.items.map(function (x) { var m = ST.mod && ST.mod[x.id]; return m ? { id: x.id, n: m.n || x.n, v: x.v, z: m.z || x.z, w: m.w || x.w } : x; }) : []; }
    function byId(id) { var a = items(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
    function load(k, seed) { ST.inv = k; if (seed) ST.seed = seed; IV = E.inv(k, ST.seed); ST.place = {}; ST.errs = 0; ST.sel = null; ST.last = null; ST.mod = null; }
    function chip(x, inZone) {
      var ok = !!ST.place[x.id];
      return '<button type="button" class="mb-chip' + (ST.sel === x.id ? ' is-sel' : '') + (inZone ? ' is-in' : '') + (x.z === 'out' && inZone ? ' is-outc' : '') + '" data-id="' + x.id + '"' + (inZone ? ' title="' + esc(t.back) + '"' : ' aria-pressed="' + (ST.sel === x.id) + '"') + '>'
        + '<span class="mb-cn">' + esc(x.n[li]) + '</span>' + (x.v ? '<b class="mb-cv">' + esc(num(x.v, 0, en)) + '</b>' : '') + (ok ? '' : '') + '</button>';
    }
    function render(anim) {
      var A = items(), s = E.sums(A, ST.place), r = E.ratios(s), left = A.filter(function (x) { return !ST.place[x.id]; });
      q('.mb-invt').textContent = t.inv + ' · ' + (IV.k === 'azar' ? IV.d[li] : IV.n[li]);
      q('.mb-prog').innerHTML = left.length ? esc(fill(t.left, { n: left.length })) : ico('check', 14) + ' ' + esc(t.done);
      q('.mb-chips').innerHTML = left.map(function (x) { return chip(x, false); }).join('');
      q('.mb-tip').textContent = ST.sel ? fill(t.sel, { n: (byId(ST.sel) || { n: ['', ''] }).n[li] }) : (left.length ? t.tap : '');
      E.Z.forEach(function (z) {
        var box = q('.mb-z[data-z="' + z + '"]'), its = A.filter(function (x) { return ST.place[x.id] === z; });
        box.querySelector('.mb-zi').innerHTML = its.map(function (x) { return chip(x, true); }).join('');
        box.querySelector('.mb-zs').textContent = z === 'out' ? '' : num(s[z], 0, en);
        box.classList.toggle('is-hl', ST.hl.indexOf(z) >= 0); box.classList.toggle('is-target', !!ST.sel);
        box.classList.toggle('is-empty', !its.length);
      });
      var all = !left.length, cuadra = all && Math.abs(s.activo - s.fin) < 0.5;
      q('.mb-ta').textContent = num(s.activo, 0, en); q('.mb-tp').textContent = num(s.fin, 0, en);
      [].forEach.call(qa('.mb-tot'), function (p) { p.classList.toggle('is-ok', cuadra); });
      var R = [['fm', t.fm, t.fmF, r.fm, 0], ['liq', t.liq, t.liqF, r.liq, 2], ['sol', t.sol, t.solF, r.sol, 2], ['end', t.end, t.endF, r.end, 2], ['cal', t.cal, t.calF, r.cal, 2]];
      var any = s.activo + s.fin > 0;
      q('.mb-rath').textContent = t.rat + (any && left.length ? ' · ' + fill(t.prov, { n: left.length }) : '');
      q('.mb-rat').classList.toggle('is-prov', any && left.length > 0);
      q('.mb-rat').innerHTML = R.map(function (x) {
        var rd = any ? E.read(x[0], x[3]) : { st: 'na', t: x[0] === 'fm' ? [t.none, t.none] : ['', ''] };
        return '<div class="mb-r is-' + rd.st + (ST.hl.indexOf(x[0]) >= 0 ? ' is-hl' : '') + '" data-r="' + x[0] + '"><p class="mb-rn">' + esc(x[1]) + ' <code>' + esc(x[2]) + '</code></p><b class="mb-rv">' + esc(any ? num(x[3], x[4], en) + (x[0] === 'fm' && x[3] !== null ? (en ? '' : ' €') : '') : '—') + '</b><p class="mb-rt">' + esc(rd.t[li]) + '</p></div>';
      }).join('');
      // la franja: activo = PN + pasivo
      C.setStrip((en ? 'Assets ' : 'Activo ') + num(s.activo, 0, en) + (en ? ' = equity + liabilities ' : ' = PN + pasivo ') + num(s.fin, 0, en), all ? (cuadra ? t.ok : t.nok) : fill(t.left, { n: left.length }));
      var w = q('.mb-why'), L = ST.last;
      w.className = 'mb-why' + (L ? (L.ok ? ' is-ok' : ' is-bad') : '');
      w.innerHTML = L ? '<p>' + (L.ok ? ico('check', 15) : ico('x', 15)) + '<span>' + esc(L.txt) + '</span></p><p class="mb-errs">' + esc(ST.errs === 0 ? t.errs0 : ST.errs === 1 ? t.errs1 : fill(t.errs, { n: ST.errs })) + '</p>' : '';
      if (anim && L && w.firstChild) K.anim(w.firstChild, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 260 });
      if (anim && L && L.id) { var c = q('.mb-z .mb-chip[data-id="' + L.id + '"]'); if (c) K.anim(c, [{ transform: 'scale(.6)', opacity: .2 }, { transform: 'scale(1.06)' }, { transform: 'none', opacity: 1 }], { duration: 380 }); }
    }
    function put(id, z) {   // intenta colocar id en z
      var x = byId(id); if (!x) return;
      ST.sel = null;
      if (x.z === z) {
        ST.place[id] = z; ST.last = { ok: true, id: id, txt: E.why(x, null, li) };
        var A = items(), all = A.every(function (y) { return ST.place[y.id]; });
        render(true); if (all) UI.toast(t.all);
      } else {
        ST.errs++; ST.last = { ok: false, txt: E.why(x, z, li) };
        render(true);
        var c = q('.mb-chips .mb-chip[data-id="' + id + '"]'); if (c) K.anim(c, [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 380 });
      }
      save();
    }
    function save() { if (UI.state) K.jset('sl_sim_mb_' + lang, UI.state()); }   // la misma clave que usa la tarjeta: se recupera al volver
    var C = M.card(UI, { lessons: LES, main: main, ln: t.ln,
      onStep: function (les, k, ox) {
        var st = les.steps[k];
        IV = E.inv(st.inv); ST.inv = st.inv; ST.mod = st.mod || null; ST.sel = null; ST.errs = 0; ST.last = null; ST.hl = st.hl || [];
        ST.place = {}; var A = items();
        A.forEach(function (x) { if (st.put === 'all' || st.put.indexOf(x.id) >= 0) ST.place[x.id] = x.z; });
        render(ox && ox.anim);
      },
      xp: function () {
        var A = items(), s = E.sums(A, ST.place), r = E.ratios(s), parts = [];
        var line = function (z) { var its = A.filter(function (x) { return ST.place[x.id] === z; }); return E.ZS[z][li] + ' = ' + (its.length ? its.map(function (x) { return num(x.v, 0, en); }).join(' + ') + ' = ' + num(s[z], 0, en) : '0'); };
        parts.push({ c: line('anc') + '  ·  ' + line('ac'), d: esc(en ? 'What the company has: for more than a year (non-current) and what turns into money within a year (current). Together, ' + num(s.activo, 0, en) + ' of assets.' : 'Lo que tiene la empresa: a más de un año (no corriente) y lo que será dinero antes de un año (corriente). Juntos, ' + num(s.activo, 0, en) + ' de activo.') });
        parts.push({ c: line('pn') + '  ·  ' + line('pnc') + '  ·  ' + line('pc'), d: esc(en ? 'Who paid for it: the owners (equity, not repaid) and creditors (liabilities, repaid later or within a year). Together, ' + num(s.fin, 0, en) + '.' : 'Quién lo ha pagado: los dueños (patrimonio neto, no se devuelve) y los acreedores (pasivo, a más o a menos de un año). Juntos, ' + num(s.fin, 0, en) + '.') });
        if (s.pc > 0) parts.push({ c: (en ? 'WC = ' : 'FM = ') + num(s.ac, 0, en) + ' − ' + num(s.pc, 0, en) + ' = ' + num(r.fm, 0, en), d: esc(E.read('fm', r.fm).t[li]) });
        if (s.pc > 0) parts.push({ c: (en ? 'Liquidity = ' : 'Liquidez = ') + num(s.ac, 0, en) + ' / ' + num(s.pc, 0, en) + ' = ' + num(r.liq, 2, en), d: esc(E.read('liq', r.liq).t[li]) });
        if (s.pasivo > 0) parts.push({ c: (en ? 'Debt ratio = ' : 'Endeudamiento = ') + num(s.pasivo, 0, en) + ' / ' + num(s.fin, 0, en) + ' = ' + num(r.end, 2, en), d: esc(E.read('end', r.end).t[li]) });
        if (s.pasivo > 0) parts.push({ c: (en ? 'Debt quality = ' : 'Calidad = ') + num(s.pc, 0, en) + ' / ' + num(s.pasivo, 0, en) + ' = ' + num(r.cal, 2, en), d: esc(E.read('cal', r.cal).t[li]) });
        var les = C.lesson(), st = les.steps[C.D ? C.D.pos() : 0];
        return { code: q('.pm3-cl').textContent, lead: esc(st && st.s ? st.s[li] : t.tap), parts: parts,
          tip: esc(en ? 'Classify with the two questions, check that assets = equity + liabilities before any ratio, and remember: current liabilities / liabilities above 0.6 is debt quality (most debt falls due soon), not too much debt.' : 'Clasifica con las dos preguntas, comprueba que activo = PN + pasivo antes de ningún ratio y recuerda: pasivo corriente / pasivo por encima de 0,6 es la calidad de la deuda (casi todo vence pronto), no exceso de deudas.') };
      },
      state: function () { return { inv: ST.inv, seed: ST.seed, place: ST.place }; },
      restore: function (x) { if (x && x.inv) { load(x.inv, x.seed); ST.hl = []; var A = items(); A.forEach(function (it) { if (x.place && x.place[it.id] === it.z) ST.place[it.id] = it.z; }); render(false); } }
    });
    // ---- tocar: elemento → caja
    el.addEventListener('click', function (e) {
      if (DR && DR.moved) return;
      var c = e.target.closest('.mb-chip'), z = e.target.closest('.mb-z'), b = e.target.closest('[data-inv],[data-a]');
      if (b && el.contains(b) && b.closest('.m1-side')) {
        if (b.hasAttribute('data-inv')) { var k = b.getAttribute('data-inv'); load(k, k === 'azar' ? (Date.now() % 100000) + 1 : 1); }
        else { var a = b.getAttribute('data-a'); if (a === 'rand') load('azar', (Date.now() % 100000) + 1); else if (a === 'reset') load(ST.inv, ST.seed); else if (a === 'solve') { ST.place = E.full(items()); ST.sel = null; ST.last = null; } }
        ST.hl = []; render(true); save(); return;
      }
      if (c && el.contains(c)) {
        var id = c.getAttribute('data-id');
        if (c.classList.contains('is-in')) { delete ST.place[id]; ST.sel = id; ST.last = null; render(false); save(); return; }   // vuelve al inventario y queda elegido
        ST.sel = ST.sel === id ? null : id; render(false); return;
      }
      if (z && el.contains(z) && ST.sel) put(ST.sel, z.getAttribute('data-z'));
    });
    // ---- arrastrar (ratón y dedo, con pointer events)
    var DR = null;
    el.addEventListener('pointerdown', function (e) {
      var c = e.target.closest('.mb-chip'); if (!c || !el.contains(c) || e.button > 0) return;
      DR = { id: c.getAttribute('data-id'), x: e.clientX, y: e.clientY, c: c, moved: false, g: null, pid: e.pointerId };
    });
    window.addEventListener('pointermove', function (e) {
      if (!DR || e.pointerId !== DR.pid) return;
      var dx = e.clientX - DR.x, dy = e.clientY - DR.y;
      if (!DR.moved && dx * dx + dy * dy < 49) return;
      if (!DR.moved) {
        DR.moved = true; var r = DR.c.getBoundingClientRect(); DR.ox = DR.x - r.left; DR.oy = DR.y - r.top;
        DR.g = DR.c.cloneNode(true); DR.g.classList.add('mb-ghost'); DR.g.style.width = r.width + 'px';
        (el.classList.contains('is-focus') ? UI.win : document.body).appendChild(DR.g); DR.c.classList.add('is-drag'); el.classList.add('is-dragging');
      }
      e.preventDefault();
      DR.g.style.transform = 'translate(' + (e.clientX - DR.ox) + 'px,' + (e.clientY - DR.oy) + 'px) rotate(-2deg)';
      var u = document.elementFromPoint(e.clientX, e.clientY), z = u && u.closest && u.closest('.mb-z');
      [].forEach.call(qa('.mb-z'), function (b) { b.classList.toggle('is-over', b === z); });
    }, { passive: false });
    function end(e) {
      if (!DR || e.pointerId !== DR.pid) return;
      var d = DR; setTimeout(function () { DR = null; }, 0);
      if (!d.moved) return;
      if (d.g) d.g.remove(); d.c.classList.remove('is-drag'); el.classList.remove('is-dragging');
      [].forEach.call(qa('.mb-z'), function (b) { b.classList.remove('is-over'); });
      var u = document.elementFromPoint(e.clientX, e.clientY), z = u && u.closest && u.closest('.mb-z');
      if (z && el.contains(z)) { if (ST.place[d.id]) delete ST.place[d.id]; put(d.id, z.getAttribute('data-z')); }
    }
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    // ---- «Ponte a prueba»
    function pk(a) { return a[Math.floor(Math.random() * a.length)]; }
    var POOLQ = []; E.INV.forEach(function (iv) { iv.items.forEach(function (x) { if (x.z !== 'out') POOLQ.push(x); }); });
    var r100 = function (lo, hi) { return Math.round((lo + Math.random() * (hi - lo)) / 100) * 100; };
    var intNorm = function (s) { var m = String(s).replace(/\s/g, '').replace(/[−–]/g, '-').replace(/€/g, '').replace(/[.,](?=\d{3}(\D|$))/g, ''); var v = parseInt(m, 10); return isNaN(v) ? '?' : String(v); };
    var decNorm = function (val) { return function (s) { var x = parseFloat(String(s).replace(/\s/g, '').replace(',', '.').replace(/[−–]/, '-')); return isNaN(x) ? '?' : Math.abs(x - val) <= 0.0051 ? 'ok' : 'x' + x; }; };
    var LV = [
      { gen: function () { var x = pk(POOLQ), n = E.Z.indexOf(x.z) + 1; return { q: fill(t.lq1, { n: x.n[li] }), code: E.Z.slice(0, 5).map(function (z, i) { return (i + 1) + ' ' + E.ZN[z][li]; }).join('  ·  '), ans: String(n), norm: function (s) { var m = String(s).match(/[1-5]/); return m ? m[0] : '?'; }, hint: t.h1, mode: 'numeric' }; } },
      { gen: function () { var a = r100(1500, 30000), b = r100(1500, 30000), v = a - b; return { q: fill(t.lq2, { a: num(a, 0, en), b: num(b, 0, en) }), code: (en ? 'WC = ' : 'FM = ') + num(a, 0, en) + ' − ' + num(b, 0, en), ans: num(v, 0, en), norm: intNorm, hint: t.h2, mode: 'text' }; } },
      { gen: function () {
        var ac = r100(2000, 30000), anc = r100(5000, 60000), pc = r100(1500, 25000), pnc = r100(0, 20000), pn = ac + anc - pc - pnc;
        if (pn < 2000) { pn = r100(3000, 15000); anc = pn + pc + pnc - ac; if (anc < 1000) { anc = 1000 + r100(0, 3000); pn = ac + anc - pc - pnc; } }
        var k = pk(['liq', 'end', 'cal']), P = pc + pnc, v = k === 'liq' ? ac / pc : k === 'end' ? P / (pn + P) : pc / P;
        return { q: fill(t.lq3, { ac: num(ac, 0, en), anc: num(anc, 0, en), pn: num(pn, 0, en), pnc: num(pnc, 0, en), pc: num(pc, 0, en), r: t.rn[k] }),
          code: (k === 'liq' ? (en ? 'CA / CL' : 'AC / PC') : k === 'end' ? (en ? 'L / (E + L)' : 'P / (PN + P)') : (en ? 'CL / L' : 'PC / P')), ans: num(v, 2, en), norm: decNorm(Math.round(v * 100) / 100), hint: t.h3, mode: 'decimal' }; } }
    ];
    LV.forEach(function (l, i) { l.n = [TX.es.lv[i][0], TX.en.lv[i][0]]; l.d = [TX.es.lv[i][1], TX.en.lv[i][1]]; });
    K.levels(UI, { key: 'sl_sim_mb_niveles', need: 3, levels: LV, hl: function (s) { return esc(s); } });
    C.start();
  }
  window.SLMB = { mount: mount, LES: LES };
  K.boot('.sl-sim[data-sim="mb"]', mount);
})();
