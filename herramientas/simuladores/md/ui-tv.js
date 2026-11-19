/* SergioLearns — simulador de MD: Tabla de verdad y equivalencias (19 nov 2026, conversación 1 de MD, v96).
 * Escribes una proposición (con ¬ ∧ ∨ ⊕ → ↔ o con el teclado: !, &, |, ^, ->, <->) y sale su tabla de verdad paso a paso,
 * una columna por subfórmula, con las filas en el orden de los apuntes (de VVV a FFF); dice si es tautología, contradicción
 * o contingencia, compara dos proposiciones fila a fila y da la FND y la FNC. Lecciones del tema 1 de MD (la alarma de casa),
 * modo libre («Tu proposición») y «Ponte a prueba» por niveles. Necesita SLK (kit v2), SLMD (comun-md.js) y SLTV (engine-tv.js). */
(function () {
  'use strict';
  var K = window.SLK, M = window.SLMD, E = window.SLTV;
  if (!K || !M || !E) return;
  var esc = K.esc, fill = K.fill, ico = K.ico;
  var TX = {
    es: { title: 'sergio@learns: ~/laboratorio/simuladores/tabla-de-verdad', V: 'V', F: 'F', fA: 'Proposición', fB: 'Compárala con (opcional)',
      hint: 'Escribe con los símbolos o con el teclado: ! o ¬ (no), & (y), | (o), ^ (o exclusivo), -> (implica), <-> (si y solo si). Variables: letras minúsculas (hasta cinco).',
      showC: 'Tu proposición', hideC: 'Ocultar', go: 'Hacer la tabla', rnd: 'Otra al azar', keysL: 'Teclado de símbolos', yoursN: 'Tu proposición', yoursD: 'La que has escrito, con su tabla completa.',
      bad: 'No entiendo esa proposición: revisa los paréntesis y los símbolos (por ejemplo, (p | q) & r).', many: 'Como mucho cinco variables (32 filas).',
      kind: { taut: 'Tautología', contra: 'Contradicción', cont: 'Contingencia' }, kindD: { taut: 'verdadera en todas las filas', contra: 'falsa en todas las filas', cont: 'hay filas V y filas F' },
      rowsN: '{n} filas', eq: 'Equivalentes: coinciden en las {n} filas', neq: 'No equivalentes: difieren en {n} fila(s), marcadas', fnd: 'FND (una conjunción por fila V)', fnc: 'FNC (una disyunción por fila F)',
      col: 'Columna', pend: 'por calcular', last: 'final',
      lv: [['La columna final', 'Una proposición de dos o tres variables: escribe su columna final, de arriba abajo.'], ['Clasifícala', '¿Tautología, contradicción o contingencia?'], ['¿Equivalentes?', 'Dos proposiciones: ¿tienen la misma tabla?']],
      lq1: 'Escribe la columna final de la tabla de verdad de {f}, de la primera fila a la última (por ejemplo, VFVV).', lq2: '¿Qué es {f}? Escribe tautología, contradicción o contingencia.', lq3: '¿Son lógicamente equivalentes {a} y {b}? Escribe sí o no.',
      h1: 'Primero las variables (2ⁿ filas, empezando por V), después una columna por subfórmula, de dentro afuera. La implicación solo es F en V → F.', h2: 'Haz la columna final: toda V es tautología, toda F contradicción y la mezcla, contingencia.', h3: 'Haz las dos columnas finales con las mismas filas: si coinciden en todas, son equivalentes; una fila distinta basta para decir que no.',
      yes: 'sí', no: 'no',
      xp: { '¬': 'La negación cambia V por F y F por V.', '∧': 'La conjunción solo es V si los dos lados son V.', '∨': 'La disyunción es V si al menos un lado es V (o inclusivo).', '⊕': 'El o exclusivo es V si exactamente un lado es V.', '→': 'La implicación solo es F cuando la hipótesis es V y la conclusión F.', '↔': 'El bicondicional es V cuando los dos lados tienen el mismo valor.' },
      xpRows: 'Las filas: con {n} variables hay 2^{n} = {r}, en el orden de los apuntes (la primera variable cambia cada {h} filas).', xpTip: 'En el examen se elige la columna final entera: antes de marcar, comprueba dos o tres filas sueltas con la fórmula original.' },
    en: { title: 'sergio@learns: ~/lab/simulators/truth-table', V: 'T', F: 'F', fA: 'Proposition', fB: 'Compare it with (optional)',
      hint: 'Type with the symbols or with the keyboard: ! or ¬ (not), & (and), | (or), ^ (exclusive or), -> (implies), <-> (if and only if). Variables: lower-case letters (up to five).',
      showC: 'Your proposition', hideC: 'Hide', go: 'Build the table', rnd: 'Random one', keysL: 'Symbol keyboard', yoursN: 'Your proposition', yoursD: 'The one you typed, with its full table.',
      bad: 'I cannot read that proposition: check the brackets and the symbols (for example, (p | q) & r).', many: 'Five variables at most (32 rows).',
      kind: { taut: 'Tautology', contra: 'Contradiction', cont: 'Contingency' }, kindD: { taut: 'true in every row', contra: 'false in every row', cont: 'there are T rows and F rows' },
      rowsN: '{n} rows', eq: 'Equivalent: they agree on all {n} rows', neq: 'Not equivalent: they differ in {n} row(s), marked', fnd: 'DNF (one conjunction per T row)', fnc: 'CNF (one disjunction per F row)',
      col: 'Column', pend: 'still to compute', last: 'last',
      lv: [['The last column', 'A proposition with two or three variables: write its last column, from top to bottom.'], ['Classify it', 'Tautology, contradiction or contingency?'], ['Equivalent?', 'Two propositions: do they have the same table?']],
      lq1: 'Write the last column of the truth table of {f}, from the first row to the last (for example, TFTT).', lq2: 'What is {f}? Write tautology, contradiction or contingency.', lq3: 'Are {a} and {b} logically equivalent? Write yes or no.',
      h1: 'First the variables (2ⁿ rows, starting with T), then one column per subformula, from the inside out. An implication is only F in T → F.', h2: 'Build the last column: all T is a tautology, all F a contradiction and a mix, a contingency.', h3: 'Build both last columns over the same rows: if they agree everywhere they are equivalent; one different row is enough to say they are not.',
      yes: 'yes', no: 'no',
      xp: { '¬': 'Negation turns T into F and F into T.', '∧': 'A conjunction is only T if both sides are T.', '∨': 'A disjunction is T if at least one side is T (inclusive or).', '⊕': 'Exclusive or is T if exactly one side is T.', '→': 'An implication is only F when the hypothesis is T and the conclusion F.', '↔': 'A biconditional is T when both sides have the same value.' },
      xpRows: 'The rows: with {n} variables there are 2^{n} = {r}, in the course notes’ order (the first variable changes every {h} rows).', xpTip: 'In the exam you choose the whole last column: before ticking, check two or three individual rows against the original formula.' }
  };
  function S(o) { return o; }
  var A = '(p ∨ q) ∧ r';
  /* ------------------------------------------------ lecciones (el tema 1 de MD: la alarma de casa) */
  var LES = [
    { k: 'alarma', g: 'target', n: ['La regla de la alarma', 'The alarm rule'], d: ['(p ∨ q) ∧ r columna a columna: suena si la puerta está abierta o hay movimiento, en modo noche.', '(p ∨ q) ∧ r column by column: it rings if the door is open or there is motion, in night mode.'],
      steps: [
        S({ f: A, upto: 0, s: ['p: la puerta está abierta; q: el sensor detecta movimiento; r: modo noche. Con tres variables hay 2³ = 8 filas: p cambia cada 4, q cada 2 y r en cada fila.', 'p: the door is open; q: the sensor detects motion; r: night mode. With three variables there are 2³ = 8 rows: p changes every 4, q every 2 and r on every row.'] }),
        S({ f: A, upto: 1, hl: 0, s: ['Primero la subfórmula de dentro, p ∨ q: es V si al menos una lo es. Solo es F en las dos últimas filas (puerta cerrada y sin movimiento).', 'First the inner subformula, p ∨ q: it is T if at least one is. It is only F in the last two rows (door shut and no motion).'] }),
        S({ f: A, upto: 1, hl: 0, ask: { q: ['¿En cuántas filas sonará la alarma, (p ∨ q) ∧ r?', 'In how many rows will the alarm ring, (p ∨ q) ∧ r?'], o: [['3', '3', 1], ['4', '4'], ['6', '6']] }, s: ['Ahora la columna final: la conjunción con r. Piensa antes de verla.', 'Now the last column: the conjunction with r. Think before you see it.'] }),
        S({ f: A, upto: 2, hl: 1, s: ['(p ∨ q) ∧ r solo es V cuando las dos partes lo son: filas 1, 3 y 5. Tres filas V de ocho.', '(p ∨ q) ∧ r is only T when both parts are: rows 1, 3 and 5. Three T rows out of eight.'] }),
        S({ f: A, upto: 2, hl: 1, rows: [4], kind: 1, s: ['Hay filas V y filas F: es una contingencia. La fila 5 es la madrugada de la cortina: puerta cerrada, movimiento y modo noche. Suena, y con razón.', 'There are T rows and F rows: it is a contingency. Row 5 is the night of the curtain: door shut, motion and night mode. It rings, and rightly so.'] })
      ] },
    { k: 'promesa', g: 'bulb', n: ['La implicación, como una promesa', 'Implication as a promise'], d: ['Por qué p → q es V cuando p es F: la única fila que la rompe.', 'Why p → q is T when p is F: the only row that breaks it.'],
      steps: [
        S({ f: 'q → s', upto: 0, s: ['«Si hay movimiento (q), la alarma suena (s)». Es una promesa. Dos variables, cuatro filas.', '"If there is motion (q), the alarm rings (s)". It is a promise. Two variables, four rows.'] }),
        S({ f: 'q → s', upto: 0, ask: { q: ['¿Qué vale la promesa cuando no hay movimiento y la alarma suena (F → V)?', 'What is the promise worth when there is no motion and the alarm rings (F → T)?'], o: [['V: no prometió nada para ese caso', 'T: it promised nothing for that case', 1], ['F: ha sonado sin motivo', 'F: it rang for no reason']] }, s: ['Antes de ver la columna, piensa en la fila 3.', 'Before you see the column, think about row 3.'] }),
        S({ f: 'q → s', upto: 1, hl: 0, rows: [1], s: ['Solo hay una F, en la fila V → F: hubo movimiento y no sonó. Es la única forma de romper la promesa. Con q falsa, la implicación es V pase lo que pase.', 'There is only one F, in the T → F row: there was motion and it did not ring. It is the only way to break the promise. With q false, the implication is T whatever happens.'] }),
        S({ f: 'q → s', g: '¬q ∨ s', upto: 1, cmp: 1, s: ['Por eso p → q ≡ ¬p ∨ q: las dos columnas finales coinciden fila a fila. Es la equivalencia que sirve para quitar flechas.', 'That is why p → q ≡ ¬p ∨ q: both last columns agree row by row. It is the equivalence used to remove arrows.'] })
      ] },
    { k: 'silogismo', g: 'check', n: ['Una tautología de 8 filas', 'An 8-row tautology'], d: ['El silogismo hipotético, [(p → q) ∧ (q → r)] → (p → r), columna a columna.', 'The hypothetical syllogism, [(p → q) ∧ (q → r)] → (p → r), column by column.'],
      steps: [
        S({ f: '((p → q) ∧ (q → r)) → (p → r)', upto: 2, hl: 1, s: ['Las dos primeras columnas: p → q es F en las filas 3 y 4; q → r, en las filas 2 y 6.', 'The first two columns: p → q is F in rows 3 and 4; q → r, in rows 2 and 6.'] }),
        S({ f: '((p → q) ∧ (q → r)) → (p → r)', upto: 3, hl: 2, s: ['Su conjunción solo es V donde las dos lo son: filas 1, 5, 7 y 8.', 'Their conjunction is only T where both are: rows 1, 5, 7 and 8.'] }),
        S({ f: '((p → q) ∧ (q → r)) → (p → r)', upto: 4, hl: 3, ask: { q: ['La final sería F solo en una fila con la hipótesis V y p → r F. ¿Hay alguna?', 'The last column would be F only in a row with the hypothesis T and p → r F. Is there one?'], o: [['No: es una tautología', 'No: it is a tautology', 1], ['Sí, la fila 2', 'Yes, row 2'], ['Sí, la fila 4', 'Yes, row 4']] }, s: ['p → r es F en las filas 2 y 4… pero ahí la hipótesis ya es F.', 'p → r is F in rows 2 and 4… but there the hypothesis is already F.'] }),
        S({ f: '((p → q) ∧ (q → r)) → (p → r)', upto: 5, hl: 4, kind: 1, s: ['Toda V: es una tautología. Por eso el silogismo hipotético es una regla de inferencia válida.', 'All T: it is a tautology. That is why the hypothetical syllogism is a valid rule of inference.'] })
      ] },
    { k: 'morgan', g: 'grid', n: ['De Morgan, comprobado', 'De Morgan, checked'], d: ['¬(p ∧ q) frente a ¬p ∨ ¬q (equivalentes) y frente a ¬p ∧ ¬q (el error típico).', '¬(p ∧ q) versus ¬p ∨ ¬q (equivalent) and versus ¬p ∧ ¬q (the classic mistake).'],
      steps: [
        S({ f: '¬(p ∧ q)', g: '¬p ∨ ¬q', upto: 9, cmp: 1, s: ['Dos fórmulas son equivalentes si sus columnas finales coinciden en todas las filas. ¬(p ∧ q) y ¬p ∨ ¬q coinciden: es la ley de De Morgan.', 'Two formulas are equivalent if their last columns agree on every row. ¬(p ∧ q) and ¬p ∨ ¬q agree: it is De Morgan’s law.'] }),
        S({ f: '¬(p ∧ q)', g: '¬p ∧ ¬q', upto: 9, cmp: 1, ask: { q: ['¿Y si al negar se deja el «y»: ¬p ∧ ¬q?', 'And what if you keep the "and" when negating: ¬p ∧ ¬q?'], o: [['Ya no son equivalentes', 'They are no longer equivalent', 1], ['Siguen siendo equivalentes', 'They are still equivalent']] }, s: ['El error más común con De Morgan.', 'The most common De Morgan mistake.'] }),
        S({ f: '¬(p ∧ q)', g: '¬p ∧ ¬q', upto: 9, cmp: 1, show: 1, s: ['Difieren en las filas 2 y 3: basta una fila distinta para decir que no son equivalentes. Al negar, la conectiva cambia: ∧ pasa a ∨.', 'They differ in rows 2 and 3: one different row is enough to say they are not equivalent. When you negate, the connective changes: ∧ becomes ∨.'] })
      ] },
    { k: 'reciproca', g: 'arrow', n: ['Recíproca y contrarrecíproca', 'Converse and contrapositive'], d: ['Solo la contrarrecíproca dice lo mismo que la implicación.', 'Only the contrapositive says the same as the implication.'],
      steps: [
        S({ f: 'q → s', g: 's → q', upto: 9, cmp: 1, s: ['La recíproca da la vuelta a la flecha: «si suena, hay movimiento». No es equivalente: falla en las filas 2 y 3 (la alarma también suena por la puerta).', 'The converse turns the arrow round: "if it rings, there is motion". It is not equivalent: it fails in rows 2 and 3 (the alarm also rings because of the door).'] }),
        S({ f: 'q → s', g: '¬s → ¬q', upto: 9, cmp: 1, s: ['La contrarrecíproca, «si no suena, no hay movimiento», coincide en las cuatro filas. Por eso demostrar ¬q → ¬p sirve para demostrar p → q.', 'The contrapositive, "if it does not ring, there is no motion", agrees on all four rows. That is why proving ¬q → ¬p proves p → q.'] })
      ] },
    { k: 'formas', g: 'code', n: ['De la tabla a la fórmula', 'From the table to the formula'], d: ['FND con las filas V y FNC con las filas F: (p ↔ ¬q) ∨ (q → r).', 'DNF from the T rows and CNF from the F rows: (p ↔ ¬q) ∨ (q → r).'],
      steps: [
        S({ f: '(p ↔ ¬q) ∨ (q → r)', upto: 9, hl: 3, rows: [1], kind: 1, s: ['Una disyunción solo es F si los dos lados lo son: aquí, una sola fila (V, V, F). Es una contingencia, aunque se parezca a una tautología.', 'A disjunction is only F if both sides are: here, a single row (T, T, F). It is a contingency, even though it looks like a tautology.'] }),
        S({ f: '(p ↔ ¬q) ∨ (q → r)', upto: 9, hl: 3, rows: [1], kind: 1, fnc: 1, s: ['FNC: por cada fila F, una disyunción que la «prohíbe» (las letras al revés). Con una sola fila F queda ¬p ∨ ¬q ∨ r, mucho más corta que la original.', 'CNF: for each F row, a disjunction that "forbids" it (the letters flipped). With one F row we get ¬p ∨ ¬q ∨ r, much shorter than the original.'] }),
        S({ f: '(p ↔ ¬q) ∨ (q → r)', upto: 9, hl: 3, kind: 1, fnd: 1, fnc: 1, s: ['FND: por cada fila V, la conjunción de sus letras. Aquí son siete filas, así que la FNC es la cómoda. No están en los apuntes, pero explican por qué con ¬, ∧ y ∨ basta para escribir cualquier tabla.', 'DNF: for each T row, the conjunction of its letters. Here there are seven rows, so the CNF is the handy one. They are not in the course notes, but they explain why ¬, ∧ and ∨ are enough to write any table.'] })
      ] }
  ];
  /* ------------------------------------------------ montaje */
  function mount(el) {
    var lang = el.getAttribute('data-lang') === 'en' ? 'en' : 'es', t = TX[lang], li = lang === 'en' ? 1 : 0, en = li === 1;
    var UI = K.mount(el, { sim: 'tv', title: t.title, d: true }), q = UI.q;
    var ED = { a: A, b: '' }, LAST = 'a';
    var KEYS = ['¬', '∧', '∨', '⊕', '→', '↔', '(', ')', 'p', 'q', 'r', 's'];
    var main = '<div class="gj-edw tv-edw" hidden><div class="gj-edl"><div class="m1-grp tv-ins">'
      + '<label class="tv-in"><span>' + esc(t.fA) + '</span><input type="text" data-ti="a" spellcheck="false" autocomplete="off" autocapitalize="off"></label>'
      + '<label class="tv-in"><span>' + esc(t.fB) + '</span><input type="text" data-ti="b" spellcheck="false" autocomplete="off" autocapitalize="off"></label></div>'
      + '<p class="gj-edh">' + esc(t.hint) + '</p></div><div class="gj-edr"><div class="m1-grp"><p class="m1-h">' + esc(t.keysL) + '</p><div class="m1-seg tv-keys" role="group">'
      + KEYS.map(function (k) { return '<button type="button" data-tk="' + k + '">' + k + '</button>'; }).join('') + '<button type="button" data-tk="del" aria-label="⌫">⌫</button></div></div>'
      + '<div class="m1-btns"><button type="button" class="slk-btn slk-btn--p" data-ta="go">' + ico('play', 14) + '<span>' + esc(t.go) + '</span></button><button type="button" class="slk-btn" data-ta="rnd">' + ico('dice', 14) + '<span>' + esc(t.rnd) + '</span></button></div></div></div>'
      + '<div class="tv-board"><div class="gj-op tv-op" aria-live="polite"></div><div class="tv-tw"></div><div class="tv-side"></div></div>';
    var CUR = null;
    var C = M.card(UI, { lessons: LES, main: main,
      onLoad: function (les) { CUR = les; if (les.k !== 'tuya') { ED.a = les.steps[0].f; ED.b = les.steps[0].g || ''; edDraw(); } },
      onStep: function (les, k, ox) { render(les.steps[k], ox.anim); },
      xp: function () { return xp(CUR.steps[C.D.pos()]); },
      state: function () { return CUR && CUR.k === 'tuya' ? { ED: { a: ED.a, b: ED.b } } : null; },
      restore: function (x) { if (x && x.ED) { ED.a = x.ED.a; ED.b = x.ED.b || ''; edDraw(); free(); } }
    });
    var TOG = document.createElement('button'); TOG.type = 'button'; TOG.className = 'slk-btn pm3-codeb gj-tog'; TOG.setAttribute('data-ta', 'tog'); TOG.setAttribute('aria-expanded', 'false');
    q('.m1-head__r').insertBefore(TOG, q('.m1-head__r').firstChild);
    function tog(open) { var w = q('.tv-edw'); w.hidden = !open; TOG.setAttribute('aria-expanded', open ? 'true' : 'false'); TOG.innerHTML = ico('grid', 16) + '<span>' + esc(open ? t.hideC : t.showC) + '</span>'; if (open) K.anim(w, [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); }
    tog(false);
    function vf(b) { return b ? t.V : t.F; }
    function cell(b, cls) { return '<td class="tv-c ' + (b ? 'is-v' : 'is-f') + (cls ? ' ' + cls : '') + '">' + vf(b) + '</td>'; }
    var CACHE = {};
    function tab(f, vs) { var k = f + '|' + (vs || []).join(''); if (!CACHE[k]) CACHE[k] = E.table(f, vs); return CACHE[k]; }
    function render(st, anim) {
      var html, side = '', op = '';
      if (st.g) {   // comparar dos proposiciones fila a fila
        var R = E.compare(st.f, st.g), TA = R.A, TB = R.B, show = st.cmp;
        html = '<table class="tv-t"><thead><tr>' + TA.vars.map(function (v) { return '<th class="tv-v">' + esc(v) + '</th>'; }).join('')
          + '<th class="tv-h is-a">' + esc(TA.s) + '</th><th class="tv-h is-b">' + esc(TB.s) + '</th></tr></thead><tbody>'
          + TA.rows.map(function (env, i) { var d = show && R.diff.indexOf(i) >= 0; return '<tr' + (d ? ' class="is-diff"' : '') + '>' + TA.vars.map(function (v) { return cell(env[v], 'tv-cv'); }).join('') + cell(TA.last[i], 'is-a') + cell(TB.last[i], 'is-b') + '</tr>'; }).join('') + '</tbody></table>';
        op = '<span class="gj-op__k">' + esc(fill(t.rowsN, { n: TA.rows.length })) + '</span><b>' + esc(TA.s) + '</b><span class="tv-vs">≟</span><b>' + esc(TB.s) + '</b>';
        side = '<p class="tv-verd ' + (R.eq ? 'is-eq' : 'is-neq') + '">' + ico(R.eq ? 'check' : 'x', 16) + '<span>' + esc(R.eq ? fill(t.eq, { n: TA.rows.length }) : fill(t.neq, { n: R.diff.length })) + '</span></p>';
        C.setStrip('[' + E.py(TA.e) + ' for …] == [' + E.py(TB.e) + ' for …]', R.eq ? 'True' : 'False');
      } else {
        var T = tab(st.f), up = st.upto == null ? T.cols.length : Math.min(st.upto, T.cols.length);
        html = '<table class="tv-t"><thead><tr>' + T.vars.map(function (v) { return '<th class="tv-v">' + esc(v) + '</th>'; }).join('')
          + T.cols.map(function (c, j) { return '<th class="tv-h' + (j >= up ? ' is-pend' : '') + (j === st.hl ? ' is-now' : '') + (j === T.cols.length - 1 ? ' is-last' : '') + '"' + (j >= up ? ' title="' + esc(t.pend) + '"' : '') + '>' + esc(c.s) + '</th>'; }).join('') + '</tr></thead><tbody>'
          + T.rows.map(function (env, i) {
            return '<tr' + (st.rows && st.rows.indexOf(i) >= 0 ? ' class="is-row"' : '') + '>' + T.vars.map(function (v) { return cell(env[v], 'tv-cv'); }).join('')
              + T.cols.map(function (c, j) { return j >= up ? '<td class="tv-c is-pend">·</td>' : cell(c.v[i], (j === st.hl ? 'is-now' : '') + (j === T.cols.length - 1 ? ' is-last' : '')); }).join('') + '</tr>';
          }).join('') + '</tbody></table>';
        op = '<span class="gj-op__k">' + esc(fill(t.rowsN, { n: T.rows.length })) + '</span><b>' + esc(T.s) + '</b>';
        var done = up >= T.cols.length;
        if (st.kind && done) side += '<p class="tv-kind is-' + T.kind + '"><b>' + esc(t.kind[T.kind]) + '</b><span>' + esc(t.kindD[T.kind]) + '</span></p>';
        if (st.fnd) side += '<div class="tv-nf"><p class="tv-nf__k">' + esc(t.fnd) + '</p><code>' + esc(E.fnd(T)) + '</code></div>';
        if (st.fnc) side += '<div class="tv-nf"><p class="tv-nf__k">' + esc(t.fnc) + '</p><code>' + esc(E.fnc(T)) + '</code></div>';
        C.setStrip(E.py(T.e), done ? E.col(T, lang) : null);
      }
      q('.tv-op').innerHTML = op; q('.tv-tw').innerHTML = html; q('.tv-side').innerHTML = side;
      if (anim) { var n = q('.tv-t td.is-now') ? q('.tv-t') : null; if (n) [].forEach.call(n.querySelectorAll('td.is-now'), function (td, i) { K.anim(td, [{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * 40 }); }); }
    }
    function xp(st) {
      var parts = [], f = st.f, T = tab(f), n = T.vars.length;
      parts.push({ c: '2^' + n + ' = ' + (1 << n), d: esc(fill(t.xpRows, { n: n, r: 1 << n, h: 1 << (n - 1) })) });
      if (st.g) { parts.push({ c: '≡', d: esc(en ? 'Equivalent means the same last column in every row; it is not a connective.' : 'Equivalentes quiere decir la misma columna final en todas las filas; ≡ no es una conectiva.') }); }
      else { var c = T.cols[st.hl != null ? st.hl : T.cols.length - 1]; var op = c && (function find(e, s) { if (!e) return null; if (E.str(e) === s) return e.op; return find(e.a, s) || find(e.b, s); })(T.e, c.s); if (op && t.xp[op]) parts.push({ c: c.s, d: esc(t.xp[op]) }); }
      var code = 'from itertools import product\nimp = lambda a, b: (not a) or b\nfor ' + T.vars.join(', ') + ' in product([True, False], repeat=' + n + '):\n    print(' + T.vars.join(', ') + ', ' + E.py(T.e) + ')';
      return { code: code, lead: esc(st.s[li]), parts: parts, tip: esc(t.xpTip) };
    }
    /* ---------- tu proposición (modo libre) */
    function edDraw() { q('[data-ti="a"]').value = ED.a; q('[data-ti="b"]').value = ED.b; }
    function free(noLoad) {
      var st = { f: ED.a, g: ED.b || null, upto: 99, hl: null, kind: 1, cmp: 1, fnd: !ED.b, fnc: !ED.b };
      var T = ED.b ? E.compare(ED.a, ED.b) : E.table(ED.a);
      st.s = ED.b ? [T.eq ? 'Son equivalentes: coinciden en todas las filas.' : 'No son equivalentes: mira las filas marcadas.', T.eq ? 'They are equivalent: they agree on every row.' : 'They are not equivalent: look at the marked rows.']
        : ['Es una ' + TX.es.kind[T.kind].toLowerCase() + ' (' + TX.es.kindD[T.kind] + '). Columna final: ' + E.col(T, 'es') + '.', 'It is a ' + TX.en.kind[T.kind].toLowerCase() + ' (' + TX.en.kindD[T.kind] + '). Last column: ' + E.col(T, 'en') + '.'];
      var les = { k: 'tuya', g: 'pen', n: [TX.es.yoursN, TX.en.yoursN], d: [TX.es.yoursD, TX.en.yoursD], steps: [st] };
      var i = LES.findIndex(function (l) { return l.k === 'tuya'; }); if (i >= 0) LES[i] = les; else LES.push(les);
      C.load('tuya');
    }
    function go() {
      var a = q('[data-ti="a"]').value.trim(), b = q('[data-ti="b"]').value.trim();
      try { var TA = E.table(a); if (b) E.compare(a, b); } catch (e) { UI.toast(e && e.many ? t.many : t.bad); q('[data-ti="' + (b && TA ? 'b' : 'a') + '"]').focus(); return; }
      ED.a = TA.s; ED.b = b ? E.table(b).s : ''; edDraw(); free();
    }
    function rndF(nv) {
      var V = ['p', 'q', 'r'].slice(0, nv), O = ['∧', '∨', '→', '∧', '∨', '→', '↔', '⊕'];
      function lit() { return (Math.random() < .25 ? '¬' : '') + V[Math.floor(Math.random() * V.length)]; }
      function r(d) { if (d === 0 || Math.random() < .3) return lit(); var a = r(d - 1), b = r(d - 1); if (a.replace('¬', '') === b.replace('¬', '')) return a; var s = '(' + a + ' ' + O[Math.floor(Math.random() * O.length)] + ' ' + b + ')'; return Math.random() < .12 ? '¬' + s : s; }
      for (var k = 0; k < 80; k++) { var f = r(2), T = E.table(f); if (T.vars.length === nv && T.cols.length >= 2 && T.cols.length <= 4) return T.s; }
      return '(p → q) ∧ ¬r';
    }
    function rnd() { ED.a = rndF(3); ED.b = ''; edDraw(); free(); }
    el.addEventListener('focusin', function (e) { var x = e.target; if (x.hasAttribute && x.hasAttribute('data-ti') && el.contains(x)) LAST = x.getAttribute('data-ti'); });
    el.addEventListener('keydown', function (e) { var x = e.target; if (e.key === 'Enter' && x.hasAttribute && x.hasAttribute('data-ti') && el.contains(x)) { e.preventDefault(); go(); } });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tk],[data-ta]'); if (!b || !el.contains(b)) return;
      if (b.hasAttribute('data-tk')) {
        var k = b.getAttribute('data-tk'), inp = q('[data-ti="' + LAST + '"]'), s = inp.selectionStart != null ? inp.selectionStart : inp.value.length, e2 = inp.selectionEnd != null ? inp.selectionEnd : s;
        if (k === 'del') { if (s === e2 && s > 0) s--; inp.value = inp.value.slice(0, s) + inp.value.slice(e2); inp.focus(); inp.setSelectionRange(s, s); return; }
        var ins = /[∧∨⊕→↔]/.test(k) ? ' ' + k + ' ' : k; inp.value = inp.value.slice(0, s) + ins + inp.value.slice(e2); inp.focus(); inp.setSelectionRange(s + ins.length, s + ins.length); return;
      }
      var a = b.getAttribute('data-ta');
      if (a === 'tog') { tog(q('.tv-edw').hidden); return; }
      if (a === 'go') { go(); } else if (a === 'rnd') rnd();
    });
    /* ---------- «Ponte a prueba» */
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function normCol(x) { return String(x).toUpperCase().replace(/[^VTF01]/g, '').replace(/[T1]/g, 'V').replace(/0/g, 'F'); }
    function normKind(x) { var s = String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); return /^tau/.test(s) ? 'taut' : /^contr/.test(s) ? 'contra' : /^conti/.test(s) ? 'cont' : '?'; }
    function normYN(x) { var s = String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); return /^(s|y)/.test(s) ? '1' : /^n/.test(s) ? '0' : '?'; }
    var PAIRS = [['p → q', '¬p ∨ q', 1], ['p → q', '¬q → ¬p', 1], ['p → q', 'q → p', 0], ['¬(p ∨ q)', '¬p ∧ ¬q', 1], ['¬(p ∨ q)', '¬p ∨ ¬q', 0], ['¬(p → q)', 'p ∧ ¬q', 1], ['¬(p → q)', '¬p → ¬q', 0],
      ['p ↔ q', '(p → q) ∧ (q → p)', 1], ['¬(p ↔ q)', 'p ⊕ q', 1], ['(p → q) → r', 'p → (q → r)', 0], ['p ∨ (q ∧ r)', '(p ∨ q) ∧ (p ∨ r)', 1], ['p ∧ (q ∨ r)', '(p ∧ q) ∨ r', 0], ['(p → r) ∧ (q → r)', '(p ∨ q) → r', 1], ['(p → q) ∨ (p → r)', 'p → (q ∧ r)', 0], ['p ∨ (p ∧ q)', 'p', 1], ['p ⊕ q', 'p ∨ q', 0]];
    var LV = [
      { gen: function () { var f = rndF(Math.random() < .5 ? 2 : 3), T = E.table(f); return { q: fill(t.lq1, { f: T.s }), code: 'from itertools import product\nimp = lambda a, b: (not a) or b\n[' + E.py(T.e) + ' for ' + T.vars.join(', ') + ' in product([True, False], repeat=' + T.vars.length + ')]', ans: E.col(T, lang), norm: normCol, hint: t.h1, mode: 'text' }; } },
      { gen: function () {
        var want = pick(['taut', 'contra', 'cont', 'cont']), POOL = { taut: ['p ∨ ¬p', '(p ∧ q) → p', 'p → (p ∨ q)', '((p → q) ∧ p) → q', '(p → q) ∨ (q → p)', '¬(p ∧ ¬p)', '((p → q) ∧ ¬q) → ¬p', '(p ↔ q) ∨ (p ⊕ q)'], contra: ['p ∧ ¬p', '(p ∨ q) ∧ (¬p ∧ ¬q)', '¬(p → p)', '(p ↔ q) ∧ (p ⊕ q)', '(p → q) ∧ (p ∧ ¬q)', '¬(p ∨ ¬p)'] };
        var f = want === 'cont' ? rndF(2) : pick(POOL[want]), T = E.table(f);
        return { q: fill(t.lq2, { f: T.s }), code: 'col = [' + E.py(T.e) + ' for …]\n"' + (en ? 'tautology' : 'tautología') + '" if all(col) else "' + (en ? 'contradiction' : 'contradicción') + '" if not any(col) else "' + (en ? 'contingency' : 'contingencia') + '"', ans: t.kind[T.kind].toLowerCase(), norm: normKind, hint: t.h2, mode: 'text' };
      } },
      { gen: function () { var P = pick(PAIRS), sw = Math.random() < .5, a = sw ? P[1] : P[0], b = sw ? P[0] : P[1], R = E.compare(a, b); return { q: fill(t.lq3, { a: a, b: b }), code: 'all((' + E.py(R.A.e) + ') == (' + E.py(R.B.e) + ') for …)', ans: R.eq ? t.yes : t.no, norm: normYN, hint: t.h3, mode: 'text' }; } }
    ];
    LV.forEach(function (l, i) { l.n = [TX.es.lv[i][0], TX.en.lv[i][0]]; l.d = [TX.es.lv[i][1], TX.en.lv[i][1]]; });
    K.levels(UI, { key: 'sl_sim_tv_niveles', need: 3, levels: LV, hl: function (s) { return esc(s); } });
    edDraw();
    C.start();
  }
  window.SLTVUI = { mount: mount, LES: LES };
  K.boot('.sl-sim[data-sim="tv"]', mount);
})();
