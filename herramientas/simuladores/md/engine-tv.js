/* SergioLearns — motor del simulador «Tabla de verdad y equivalencias» (MD, tema 1; 19 nov 2026).
 * Lee una proposición (¬ ∧ ∨ ⊕ → ↔ y sus equivalentes de teclado), la parte en subfórmulas (de dentro afuera),
 * construye la tabla de verdad con las filas en el orden de los apuntes (de VVV a FFF), la clasifica
 * (tautología, contradicción o contingencia), compara dos proposiciones y da la FND y la FNC.
 * Precedencia de los apuntes: ¬ > ∧ > ∨ > ⊕ > → > ↔ (⊕ al nivel de ∨... ver PREC); → y ↔ asocian por la derecha. */
(function (G) {
  'use strict';
  var PREC = { '↔': 1, '→': 2, '⊕': 3, '∨': 3, '∧': 4 };
  var RIGHT = { '→': true, '↔': true };
  function norm(s) {   // teclado → símbolos
    return String(s)
      .replace(/<->|<=>|\biff\b|\bsii\b/gi, '↔').replace(/->|=>|\bimp\b/gi, '→')
      .replace(/\bxor\b|\^/gi, '⊕').replace(/&&|&|\band\b|\*|·/gi, '∧').replace(/\|\||\||\bor\b|\+/gi, '∨')
      .replace(/!|~|¬|\bnot\b|-/gi, '¬').replace(/\s+/g, '');
  }
  function lex(s) {
    var out = [], i = 0, c;
    while (i < s.length) {
      c = s[i];
      if ('()¬∧∨⊕→↔'.indexOf(c) >= 0) { out.push({ t: c }); i++; continue; }
      if (/[a-z]/.test(c)) { out.push({ t: 'v', v: c }); i++; continue; }
      if (/[VTF10⊤⊥]/.test(c)) { out.push({ t: 'k', v: /[VT1⊤]/.test(c) }); i++; continue; }
      throw { pos: i, ch: c };
    }
    return out;
  }
  function parse(src) {
    var s = norm(src); if (!s) throw { empty: true };
    var tk = lex(s), p = 0;
    function peek() { return tk[p] ? tk[p].t : null; }
    function bin(minP) {
      var l = un();
      while (PREC[peek()] && PREC[peek()] >= minP) {
        var op = tk[p++].t, np = RIGHT[op] ? PREC[op] : PREC[op] + 1;
        l = { op: op, a: l, b: bin(np) };
      }
      return l;
    }
    function un() {
      var t = tk[p];
      if (!t) throw { end: true };
      if (t.t === '¬') { p++; return { op: '¬', a: un() }; }
      if (t.t === '(') { p++; var e = bin(1); if (peek() !== ')') throw { paren: true }; p++; return e; }
      if (t.t === 'v') { p++; return { op: 'v', v: t.v }; }
      if (t.t === 'k') { p++; return { op: 'k', v: t.v }; }
      throw { unexpected: t.t };
    }
    var e = bin(1); if (p < tk.length) throw { unexpected: tk[p].t };
    return e;
  }
  function str(e, top) {   // texto con los paréntesis justos
    if (e.op === 'v') return e.v;
    if (e.op === 'k') return e.v ? 'V' : 'F';
    if (e.op === '¬') { var a = str(e.a); return '¬' + (e.a.op === 'v' || e.a.op === 'k' || e.a.op === '¬' ? a : '(' + a + ')'); }
    var s = sub(e.a, e.op, false) + ' ' + e.op + ' ' + sub(e.b, e.op, true);
    return s;
  }
  function sub(x, op, right) {   // paréntesis en todo binario dentro de otro binario, salvo cadenas de ∧ o de ∨ (más claro para aprender)
    var s = str(x);
    if (x.op === 'v' || x.op === 'k' || x.op === '¬') return s;
    if (x.op === op && (op === '∧' || op === '∨')) return s;
    return '(' + s + ')';
  }
  function vars(e, acc) {
    acc = acc || [];
    if (e.op === 'v') { if (acc.indexOf(e.v) < 0) acc.push(e.v); }
    else if (e.a) { vars(e.a, acc); if (e.b) vars(e.b, acc); }
    return acc;
  }
  function subs(e, acc) {   // subfórmulas en orden de cálculo (de dentro afuera), sin repetir ni variables
    acc = acc || [];
    if (e.op === 'v' || e.op === 'k') return acc;
    subs(e.a, acc); if (e.b) subs(e.b, acc);
    var s = str(e); if (!acc.some(function (x) { return x.s === s; })) acc.push({ s: s, e: e });
    return acc;
  }
  function ev(e, env) {
    switch (e.op) {
      case 'v': return env[e.v];
      case 'k': return e.v;
      case '¬': return !ev(e.a, env);
      case '∧': return ev(e.a, env) && ev(e.b, env);
      case '∨': return ev(e.a, env) || ev(e.b, env);
      case '⊕': return ev(e.a, env) !== ev(e.b, env);
      case '→': return !ev(e.a, env) || ev(e.b, env);
      case '↔': return ev(e.a, env) === ev(e.b, env);
    }
  }
  function rows(vs) {   // 2^n filas, la primera variable cambia cada 2^(n-1); empieza por V
    var n = vs.length, out = [];
    for (var i = 0; i < (1 << n); i++) { var env = {}; for (var j = 0; j < n; j++) env[vs[j]] = !((i >> (n - 1 - j)) & 1); out.push(env); }
    return out;
  }
  function table(src, extraVars) {
    var e = parse(src), vs = vars(e).sort(), S = subs(e);
    if (extraVars) extraVars.forEach(function (v) { if (vs.indexOf(v) < 0) vs.push(v); }), vs.sort();
    if (vs.length > 5) throw { many: vs.length };
    var R = rows(vs), cols = S.map(function (x) { return { s: x.s, v: R.map(function (env) { return ev(x.e, env); }) }; });
    if (!cols.length) cols.push({ s: str(e), v: R.map(function (env) { return ev(e, env); }) });
    var last = cols[cols.length - 1].v;
    var kind = last.every(Boolean) ? 'taut' : last.some(Boolean) ? 'cont' : 'contra';
    return { e: e, s: str(e), vars: vs, rows: R, cols: cols, last: last, kind: kind };
  }
  function lit(v, b) { return b ? v : '¬' + v; }
  function fnd(T) {   // forma normal disyuntiva: una conjunción por fila V
    var t = []; T.rows.forEach(function (env, i) { if (T.last[i]) t.push(T.vars.map(function (v) { return lit(v, env[v]); }).join(' ∧ ')); });
    if (!t.length) return 'F';
    return t.map(function (x) { return T.vars.length > 1 && t.length > 1 ? '(' + x + ')' : x; }).join(' ∨ ');
  }
  function fnc(T) {   // forma normal conjuntiva: una disyunción por fila F (con las letras negadas)
    var t = []; T.rows.forEach(function (env, i) { if (!T.last[i]) t.push(T.vars.map(function (v) { return lit(v, !env[v]); }).join(' ∨ ')); });
    if (!t.length) return 'V';
    return t.map(function (x) { return T.vars.length > 1 && t.length > 1 ? '(' + x + ')' : x; }).join(' ∧ ');
  }
  function compare(a, b) {   // misma tabla con la unión de variables; diferencias = filas donde no coinciden
    var A0 = parse(a), B0 = parse(b), vs = vars(A0); vars(B0, vs); vs.sort();
    var A = table(a, vs), B = table(b, vs), diff = [];
    A.rows.forEach(function (env, i) { if (A.last[i] !== B.last[i]) diff.push(i); });
    return { A: A, B: B, eq: !diff.length, diff: diff };
  }
  function col(T, lang) { return T.last.map(function (x) { return x ? (lang === 'en' ? 'T' : 'V') : 'F'; }).join(''); }
  function py(e) {   // la misma fórmula en Python
    switch (e.op) {
      case 'v': return e.v; case 'k': return e.v ? 'True' : 'False';
      case '¬': return 'not ' + pw(e.a);
      case '∧': return pw(e.a) + ' and ' + pw(e.b); case '∨': return pw(e.a) + ' or ' + pw(e.b);
      case '⊕': return pw(e.a) + ' != ' + pw(e.b); case '↔': return pw(e.a) + ' == ' + pw(e.b);
      case '→': return 'imp(' + py(e.a) + ', ' + py(e.b) + ')';
    }
  }
  function pw(e) { return e.op === 'v' || e.op === 'k' || e.op === '→' ? py(e) : '(' + py(e) + ')'; }
  var API = { parse: parse, norm: norm, str: str, vars: vars, subs: subs, ev: ev, rows: rows, table: table, fnd: fnd, fnc: fnc, compare: compare, col: col, py: py };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  G.SLTV = API;
})(typeof window !== 'undefined' ? window : this);
