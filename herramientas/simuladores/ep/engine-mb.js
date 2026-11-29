/* SergioLearns — motor de «Monta el balance» (EP, tema 3; 29 nov 2026, conversación 2 de EP, v142).
 * Sin DOM: los inventarios de ejemplo (los del tema 3: Pantallazo, Ruedas del Barranco, Tablero, Academia Repasa y el día
 * que abrió Pantallazo), un generador de inventarios al azar que siempre cuadra, las masas, el fondo de maniobra, los ratios
 * con su lectura y el porqué de cada sitio. También funciona como módulo de Node (test-mb.js). */
(function (G) {
  'use strict';
  // Las seis cajas: cinco masas y «fuera del balance» (lo que no se puede expresar en dinero).
  var Z = ['anc', 'ac', 'pn', 'pnc', 'pc', 'out'];
  var ZN = {
    anc: ['Activo no corriente', 'Non-current assets'], ac: ['Activo corriente', 'Current assets'], pn: ['Patrimonio neto', 'Equity'],
    pnc: ['Pasivo no corriente', 'Non-current liabilities'], pc: ['Pasivo corriente', 'Current liabilities'], out: ['No va al balance', 'Not on the balance sheet']
  };
  var ZS = { anc: ['ANC', 'NCA'], ac: ['AC', 'CA'], pn: ['PN', 'E'], pnc: ['PNC', 'NCL'], pc: ['PC', 'CL'], out: ['—', '—'] };
  // Por qué no va en la caja elegida (según la caja), antes del porqué de su sitio.
  var NO = {
    anc: ['No es activo no corriente', 'It is not a non-current asset'], ac: ['No es activo corriente', 'It is not a current asset'],
    pn: ['No es patrimonio neto', 'It is not equity'], pnc: ['No es pasivo no corriente', 'It is not a non-current liability'],
    pc: ['No es pasivo corriente', 'It is not a current liability'], out: ['Sí va al balance', 'It does go on the balance sheet']
  };
  // [id, nombre es, nombre en, importe, caja, porqué es, porqué en]
  var WHY = {   // el porqué de su sitio, sin la masa (la pone why())
    maq: ['se usa para trabajar varios años y no se vende', 'it is used for work for several years and is not sold'],
    fianza: ['es un derecho de cobro, pero no se recupera hasta dejar el local, dentro de años', 'it is a right to collect, but it is not recovered until the premises are left, years away'],
    deplp: ['es una inversión financiera que vence a más de un año', 'it is a financial investment that matures in more than a year'],
    intang: ['aunque no se pueda tocar, se usa varios años (es inmovilizado intangible)', 'even though you cannot touch it, it is used for several years (an intangible asset)'],
    exist: ['se vende o se consume en semanas (son existencias)', 'it is sold or used up in weeks (it is inventory)'],
    cli: ['es dinero que le deben por ventas ya hechas y se cobra antes de un año', 'it is money owed for sales already made and is collected within a year'],
    din: ['ya es dinero', 'it is already money'],
    dep: ['es una inversión financiera que vence antes de un año', 'it is a financial investment that matures within a year'],
    cap: ['lo pusieron los dueños y no hay que devolverlo', 'the owners put it in and it does not have to be repaid'],
    res: ['son beneficios de otros años que se quedaron en la empresa', 'they are profits from other years that stayed in the company'],
    rdo: ['es el beneficio del año, que es de los dueños', 'it is the year’s profit, which belongs to the owners'],
    plp: ['es la parte del préstamo que vence a más de un año', 'it is the part of the loan that falls due in more than a year'],
    pcp: ['es la parte del préstamo que vence en los próximos doce meses', 'it is the part of the loan that falls due in the next twelve months'],
    prov: ['es una deuda que se paga en semanas', 'it is a debt paid within weeks'],
    hac: ['es el impuesto del año, que se paga el año que viene', 'it is the year’s tax, paid next year'],
    poliza: ['se renueva cada año y el banco puede reclamarla antes de un año', 'it is renewed every year and the bank can call it in within a year'],
    vend: ['es una deuda con el vendedor que vence a los seis meses', 'it is a debt to the seller that falls due in six months'],
    vend18: ['es una deuda con el vendedor que vence a los 18 meses, a más de un año', 'it is a debt to the seller that falls due in 18 months, more than a year away'],
    fuera: ['no se puede expresar en dinero y la contabilidad no lo recoge', 'it cannot be expressed in money and accounting does not record it']
  };

  function I(id, es, en, v, z, w) { return { id: id, n: [es, en], v: v, z: z, w: w }; }
  var INV = [
    { k: 'pantallazo', n: ['Pantallazo (2026)', 'Pantallazo (2026)'], d: ['La tienda de reparación de móviles de Nayra, a 31 de diciembre de 2026.', 'Nayra’s phone repair shop, at 31 December 2026.'], items: [
      I('est', 'Estación de reparación', 'Repair station', 6000, 'anc', 'maq'), I('est2', 'Segunda estación', 'Second station', 1500, 'anc', 'maq'),
      I('mob', 'Mobiliario y mostrador', 'Furniture and counter', 7000, 'anc', 'maq'), I('ord', 'Ordenador y TPV', 'Computer and card terminal', 1000, 'anc', 'maq'),
      I('fia', 'Fianza del local', 'Shop rental deposit', 1800, 'anc', 'fianza'), I('exi', 'Repuestos en el almacén', 'Spare parts in stock', 7400, 'ac', 'exist'),
      I('cli', 'Lo que debe la empresa de reparto', 'What the delivery company owes', 2600, 'ac', 'cli'), I('caj', 'Caja', 'Cash', 400, 'ac', 'din'),
      I('ban', 'Banco', 'Bank', 7635, 'ac', 'din'), I('cap', 'Capital', 'Share capital', 12000, 'pn', 'cap'), I('res', 'Reservas', 'Reserves', 4315, 'pn', 'res'),
      I('rdo', 'Resultado del ejercicio', 'Profit for the year', 4965, 'pn', 'rdo'), I('plp', 'Préstamo: la parte de 2028', 'Loan: the 2028 part', 3000, 'pnc', 'plp'),
      I('pro', 'Deuda con el mayorista (60 días)', 'Owed to the wholesaler (60 days)', 6400, 'pc', 'prov'), I('pcp', 'Préstamo: la parte de 2027', 'Loan: the 2027 part', 3000, 'pc', 'pcp'),
      I('hac', 'Impuesto del año sin pagar', 'This year’s unpaid tax', 1655, 'pc', 'hac'), I('fam', 'La fama de Nayra en el barrio', 'Nayra’s reputation in the neighbourhood', 0, 'out', 'fuera')] },
    { k: 'apertura', n: ['El día que abrió', 'Opening day'], d: ['Pantallazo el 2 de enero de 2024: todavía no ha vendido nada.', 'Pantallazo on 2 January 2024: it has not sold anything yet.'], items: [
      I('est', 'Estación de reparación', 'Repair station', 15000, 'anc', 'maq'), I('mob', 'Mobiliario y mostrador', 'Furniture and counter', 10000, 'anc', 'maq'),
      I('ord', 'Ordenador y TPV', 'Computer and card terminal', 4000, 'anc', 'maq'), I('fia', 'Fianza del local', 'Shop rental deposit', 1800, 'anc', 'fianza'),
      I('ban', 'Banco', 'Bank', 2200, 'ac', 'din'), I('cap', 'Ahorros que puso Nayra', 'Savings Nayra put in', 12000, 'pn', 'cap'),
      I('plp', 'Préstamo: cuotas de 2025 a 2028', 'Loan: 2025 to 2028 instalments', 12000, 'pnc', 'plp'), I('pcp', 'Préstamo: cuota de 2024', 'Loan: 2024 instalment', 3000, 'pc', 'pcp'),
      I('ven', 'Lo que falta pagar de la estación (6 meses)', 'Still owed on the station (6 months)', 6000, 'pc', 'vend')] },
    { k: 'ruedas', n: ['Ruedas del Barranco', 'Ruedas del Barranco'], d: ['Un taller de reparación y alquiler de bicis eléctricas.', 'An e-bike repair and rental workshop.'], items: [
      I('fur', 'Furgoneta', 'Van', 18000, 'anc', 'maq'), I('bic', 'Bicis de alquiler', 'Rental bikes', 12000, 'anc', 'maq'), I('her', 'Herramientas y elevadores', 'Tools and bike stands', 4800, 'anc', 'maq'),
      I('app', 'Programa de reservas', 'Booking software', 3000, 'anc', 'intang'), I('fia', 'Fianza de la nave', 'Workshop rental deposit', 3000, 'anc', 'fianza'),
      I('rec', 'Recambios', 'Spare parts', 9500, 'ac', 'exist'), I('cli', 'Lo que deben los hoteles (60 días)', 'Owed by the hotels (60 days)', 7200, 'ac', 'cli'),
      I('dep', 'Depósito a 6 meses', '6-month deposit', 5000, 'ac', 'dep'), I('ban', 'Banco', 'Bank', 3900, 'ac', 'din'), I('caj', 'Caja', 'Cash', 600, 'ac', 'din'),
      I('cap', 'Capital', 'Share capital', 20000, 'pn', 'cap'), I('res', 'Reservas', 'Reserves', 9000, 'pn', 'res'), I('rdo', 'Resultado del ejercicio', 'Profit for the year', 12000, 'pn', 'rdo'),
      I('plp', 'Préstamo a largo plazo', 'Long-term loan', 14000, 'pnc', 'plp'), I('pcp', 'Préstamo a corto plazo', 'Short-term loan', 5000, 'pc', 'pcp'),
      I('pro', 'Proveedores', 'Trade payables', 3000, 'pc', 'prov'), I('hac', 'Impuesto del año sin pagar', 'This year’s unpaid tax', 4000, 'pc', 'hac'),
      I('rev', 'Las reseñas de los clientes', 'Customer reviews', 0, 'out', 'fuera')] },
    { k: 'tablero', n: ['Tablero', 'Tablero'], d: ['Un café de juegos de mesa que no llega a fin de mes.', 'A board game café that cannot make ends meet.'], items: [
      I('mob', 'Mobiliario', 'Furniture', 12600, 'anc', 'maq'), I('jue', 'Biblioteca de juegos', 'Game library', 2000, 'anc', 'maq'), I('caf', 'Cafetera', 'Coffee machine', 1800, 'anc', 'maq'),
      I('fia', 'Fianza del local', 'Premises rental deposit', 2000, 'anc', 'fianza'), I('exi', 'Bebida y comida', 'Food and drink', 1300, 'ac', 'exist'),
      I('cli', 'Lo que deben las empresas (30 días)', 'Owed by companies (30 days)', 700, 'ac', 'cli'), I('ban', 'Banco', 'Bank', 1500, 'ac', 'din'), I('caj', 'Caja', 'Cash', 300, 'ac', 'din'),
      I('cap', 'Capital', 'Share capital', 6000, 'pn', 'cap'), I('res', 'Reservas', 'Reserves', 600, 'pn', 'res'), I('rdo', 'Resultado del ejercicio', 'Profit for the year', 600, 'pn', 'rdo'),
      I('plp', 'Préstamo a largo plazo', 'Long-term loan', 4500, 'pnc', 'plp'), I('pcp', 'Préstamo a corto plazo', 'Short-term loan', 4000, 'pc', 'pcp'),
      I('pol', 'Póliza de crédito', 'Credit line', 3500, 'pc', 'poliza'), I('pro', 'Proveedores', 'Trade payables', 2800, 'pc', 'prov'), I('hac', 'Impuesto del año sin pagar', 'This year’s unpaid tax', 200, 'pc', 'hac')] },
    { k: 'academia', n: ['Academia Repasa', 'Academia Repasa'], d: ['Una academia de repaso de matemáticas y física.', 'A maths and physics tutoring academy.'], items: [
      I('mob', 'Mesas, sillas y pizarras', 'Desks, chairs and whiteboards', 6000, 'anc', 'maq'), I('ord', 'Ordenadores y proyectores', 'Computers and projectors', 4500, 'anc', 'maq'),
      I('lic', 'Licencia de la plataforma (3 años)', 'Platform licence (3 years)', 1500, 'anc', 'intang'), I('lib', 'Libros de ejercicios para vender', 'Exercise books for sale', 800, 'ac', 'exist'),
      I('cuo', 'Cuotas de diciembre por cobrar', 'December fees receivable', 2400, 'ac', 'cli'), I('ban', 'Banco', 'Bank', 5300, 'ac', 'din'), I('caj', 'Caja', 'Cash', 200, 'ac', 'din'),
      I('cap', 'Capital', 'Share capital', 9000, 'pn', 'cap'), I('res', 'Reservas', 'Reserves', 4700, 'pn', 'res'), I('plp', 'Préstamo a largo plazo', 'Long-term loan', 4000, 'pnc', 'plp'),
      I('pcp', 'Préstamo a corto plazo', 'Short-term loan', 2000, 'pc', 'pcp'), I('pro', 'Facturas de la papelería', 'Stationery supplier invoices', 1000, 'pc', 'prov'),
      I('ent', 'El entusiasmo de los profesores', 'The teachers’ enthusiasm', 0, 'out', 'fuera')] }
  ];
  // ---- inventario al azar: un negocio, sus piezas con importes redondos, y el banco hace cuadrar (como en clase: se cuenta y cuadra)
  var NEG = [['Una peluquería', 'A hair salon'], ['Una heladería', 'An ice-cream parlour'], ['Un taller de motos', 'A motorbike workshop'], ['Una floristería', 'A florist'],
    ['Una imprenta de camisetas', 'A T-shirt printing shop'], ['Una clínica de fisioterapia', 'A physiotherapy clinic'], ['Una tienda de surf', 'A surf shop'], ['Un estudio de yoga', 'A yoga studio']];
  var POOL = {
    anc: [['Maquinaria', 'Machinery', 'maq', 4, 30], ['Mobiliario', 'Furniture', 'maq', 2, 14], ['Equipos informáticos', 'IT equipment', 'maq', 1, 6], ['Furgoneta', 'Van', 'maq', 8, 25],
      ['Programa de gestión', 'Management software', 'intang', 1, 5], ['Fianza del local', 'Premises rental deposit', 'fianza', 1, 4], ['Depósito a tres años', 'Three-year deposit', 'deplp', 2, 10]],
    ac: [['Mercancías en el almacén', 'Goods in stock', 'exist', 2, 15], ['Clientes (pagan a 30 días)', 'Receivables (30 days)', 'cli', 1, 9], ['Depósito a 6 meses', '6-month deposit', 'dep', 2, 8], ['Caja', 'Cash', 'din', 0.2, 1]],
    pn: [['Capital', 'Share capital', 'cap', 8, 30], ['Reservas', 'Reserves', 'res', 1, 12], ['Resultado del ejercicio', 'Profit for the year', 'rdo', 1, 9]],
    pnc: [['Préstamo: parte a más de un año', 'Loan: part due after a year', 'plp', 3, 25]],
    pc: [['Préstamo: parte de este año', 'Loan: this year’s part', 'pcp', 1, 6], ['Proveedores', 'Trade payables', 'prov', 1, 12], ['Impuesto del año sin pagar', 'This year’s unpaid tax', 'hac', 0.3, 3], ['Póliza de crédito', 'Credit line', 'poliza', 1, 6]],
    out: [['La experiencia del equipo', 'The team’s experience', 'fuera'], ['La buena fama en el barrio', 'A good reputation locally', 'fuera'], ['Las ideas de los socios', 'The partners’ ideas', 'fuera']]
  };
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function random(seed) {
    var R = rng(seed), pick = function (a, n) { var c = a.slice(), o = []; while (o.length < n && c.length) o.push(c.splice(Math.floor(R() * c.length), 1)[0]); return o; };
    var amt = function (lo, hi) { var v = (lo + R() * (hi - lo)) * 1000; return Math.max(100, Math.round(v / 100) * 100); };
    var items = [], k = 0, add = function (p, z) { items.push(I('r' + (k++), p[0], p[1], p[3] != null ? amt(p[3], p[4]) : 0, z, p[2])); };
    pick(POOL.anc, 2 + Math.floor(R() * 3)).forEach(function (p) { add(p, 'anc'); });
    pick(POOL.ac, 2 + Math.floor(R() * 2)).forEach(function (p) { add(p, 'ac'); });
    add(POOL.pn[0], 'pn'); pick(POOL.pn.slice(1), 1 + Math.floor(R() * 2)).forEach(function (p) { add(p, 'pn'); });
    if (R() < 0.8) add(POOL.pnc[0], 'pnc');
    pick(POOL.pc, 2 + Math.floor(R() * 2)).forEach(function (p) { add(p, 'pc'); });
    if (R() < 0.7) add(pick(POOL.out, 1)[0], 'out');
    var tot = function (zs) { return items.filter(function (x) { return zs.indexOf(x.z) >= 0; }).reduce(function (a, x) { return a + x.v; }, 0); };
    var bank = tot(['pn', 'pnc', 'pc']) - tot(['anc', 'ac']);
    if (bank < 500) { var cap = items.filter(function (x) { return x.w === 'cap'; })[0]; cap.v += 500 - bank + Math.round(R() * 40) * 100; bank = tot(['pn', 'pnc', 'pc']) - tot(['anc', 'ac']); }
    items.push(I('rban', 'Banco', 'Bank', bank, 'ac', 'din'));
    var neg = NEG[Math.floor(R() * NEG.length)];
    // barajado estable para que el banco no salga siempre el último
    for (var i = items.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = items[i]; items[i] = items[j]; items[j] = t; }
    return { k: 'azar', seed: seed, n: ['Al azar', 'Random'], d: [neg[0] + ' (inventario inventado)', neg[1] + ' (made-up inventory)'], items: items };
  }
  function inv(k, seed) {
    if (k === 'azar') return random(seed || 1);
    for (var i = 0; i < INV.length; i++) if (INV[i].k === k) return INV[i];
    return INV[0];
  }
  // ---- cuentas
  function sums(items, place) {   // place: {id: caja} con lo colocado; devuelve las masas de lo colocado
    var s = { anc: 0, ac: 0, pn: 0, pnc: 0, pc: 0, out: 0 };
    items.forEach(function (x) { var z = place[x.id]; if (z) s[z] += x.v; });
    s.activo = s.anc + s.ac; s.pasivo = s.pnc + s.pc; s.fin = s.pn + s.pasivo;
    return s;
  }
  function full(items) { var p = {}; items.forEach(function (x) { p[x.id] = x.z; }); return p; }
  function ratios(s) {
    var d = function (a, b) { return b > 0 ? a / b : null; };
    return { fm: s.ac - s.pc, liq: d(s.ac, s.pc), sol: d(s.activo, s.pasivo), end: d(s.pasivo, s.fin), cal: d(s.pc, s.pasivo) };
  }
  // Lectura de cada ratio: estado (ok, warn, bad) y frase, con la referencia de los apuntes.
  function read(k, v) {
    if (v === null || v === undefined) return { st: 'na', t: ['Falta algo para calcularlo.', 'Something is missing to calculate it.'] };
    if (k === 'fm') return v > 0 ? { st: 'ok', t: ['Positivo: lo que cobrará en el año cubre lo que vence.', 'Positive: what it will collect in the year covers what falls due.'] }
      : v === 0 ? { st: 'warn', t: ['Cero: sin margen para un imprevisto.', 'Zero: no margin for the unexpected.'] }
      : { st: 'bad', t: ['Negativo: posibles problemas para pagar a corto (no es la quiebra).', 'Negative: possible problems paying in the short term (not bankruptcy).'] };
    if (k === 'liq') return v < 1 ? { st: 'bad', t: ['Menor que 1: posibles problemas para pagar a corto.', 'Below 1: possible problems paying in the short term.'] }
      : v < 1.2 ? { st: 'warn', t: ['Entre 1 y 1,2: justa, sin mucho colchón.', 'Between 1 and 1.2: tight, without much cushion.'] }
      : v > 2.5 ? { st: 'ok', t: ['Muy por encima de 1,2: sin problemas; quizá hay dinero parado.', 'Well above 1.2: no problems; there may be idle money.'] }
      : { st: 'ok', t: ['Por encima de 1,2: puede pagar a corto con margen.', 'Above 1.2: it can pay in the short term with a margin.'] };
    if (k === 'sol') return v < 1 ? { st: 'bad', t: ['Menor que 1: vendiéndolo todo no pagaría todas sus deudas.', 'Below 1: selling everything it would not pay all its debts.'] }
      : { st: 'ok', t: ['Mayor que 1: su activo cubre todas sus deudas.', 'Above 1: its assets cover all its debts.'] };
    if (k === 'end') return v > 0.6 ? { st: 'bad', t: ['Mayor que 0,6: exceso de deudas, poca capacidad para pedir más.', 'Above 0.6: too much debt, little capacity to borrow more.'] }
      : { st: 'ok', t: ['Hasta 0,6: se financia sobre todo con dinero propio.', 'Up to 0.6: financed mostly with its own money.'] };
    if (k === 'cal') return v > 0.6 ? { st: 'warn', t: ['Mayor que 0,6: la mayoría de sus deudas vencen a corto plazo.', 'Above 0.6: most of its debts fall due in the short term.'] }
      : { st: 'ok', t: ['Hasta 0,6: la mayor parte de la deuda vence a largo.', 'Up to 0.6: most of the debt falls due in the long term.'] };
    return { st: 'na', t: ['', ''] };
  }
  function why(it, chosen, li) {   // «Banco: activo corriente, porque ya es dinero.» (si se eligió mal, empieza por «No es…»)
    var s = it.n[li] + ': ' + ZN[it.z][li].toLowerCase() + (li ? ', because ' : ', porque ') + WHY[it.w][li] + '.';
    if (it.z === 'out') s = it.n[li] + (li ? ': it does not go on the balance sheet, because ' : ': no va al balance, porque ') + WHY[it.w][li] + '.';
    if (chosen && chosen !== it.z) s = NO[chosen][li] + '. ' + s;
    return s;
  }
  function num(x, d, en) {   // 1234.5 → 1.234,50 (es) o 1,234.50 (en)
    if (x === null || x === undefined || isNaN(x)) return '—';
    var neg = x < 0, a = Math.abs(x), s = a.toFixed(d == null ? 0 : d), p = s.split('.'), ent = p[0], dec = p[1];
    if (ent.length > 3) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.');
    return (neg ? '−' : '') + ent + (dec ? (en ? '.' : ',') + dec : '');
  }
  var API = { Z: Z, ZN: ZN, ZS: ZS, NO: NO, WHY: WHY, INV: INV, inv: inv, random: random, sums: sums, full: full, ratios: ratios, read: read, why: why, num: num, rng: rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.SLMBE = API;
})(typeof window !== 'undefined' ? window : this);
