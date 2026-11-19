/* SergioLearns — motor del simulador de MD «Árboles» (19 nov 2026, tema 5). Sin DOM: se prueba con node test-ar.js.
 * Un vértice es { v: etiqueta, ch: [hijos] } (en los binarios, un hijo puede ser null: el hueco cuenta para saber si es izquierdo o derecho).
 * Recorridos (preorden, inorden, postorden), árbol de una expresión (con su prefija, infija y postfija y la evaluación con pila),
 * árbol binario de búsqueda (inserción con el camino de comparaciones), código de Huffman paso a paso y decodificación. */
(function (G) {
  'use strict';
  var E = {};
  function N(v, ch) { return { v: v, ch: ch || [] }; }
  E.node = N;
  /* ------------------------------------------------ árbol escrito como a(b(e,f),c,d(g,h)) */
  E.parse = function (s) {
    var i = 0, t = String(s || '').replace(/\s+/g, '');
    if (!t) return { err: 'empty' };
    function lab() { var m = /^[^(),]+/.exec(t.slice(i)); if (!m) return null; i += m[0].length; return m[0]; }
    function node() {
      var v = lab(); if (v === null) throw 'lab';
      var n = N(v);
      if (t[i] === '(') {
        i++;
        for (;;) {
          if (t[i] === ',' || t[i] === ')') n.ch.push(null); else n.ch.push(node());
          if (t[i] === ',') { i++; continue; }
          if (t[i] === ')') { i++; break; }
          throw 'par';
        }
        while (n.ch.length && n.ch[n.ch.length - 1] === null) n.ch.pop();
        if (!n.ch.length) throw 'lab';
      }
      return n;
    }
    try { var r = node(); if (i !== t.length) return { err: 'par' }; if (E.size(r) > 31) return { err: 'big' }; return { T: r }; }
    catch (x) { return { err: typeof x === 'string' ? x : 'par' }; }
  };
  E.toText = function (n) {
    if (!n) return '';
    var k = n.ch; if (!k.length) return n.v;
    return n.v + '(' + k.map(E.toText).join(',') + ')';
  };
  E.size = function (n) { if (!n) return 0; var s = 1; n.ch.forEach(function (c) { s += E.size(c); }); return s; };
  E.height = function (n) { if (!n) return -1; var h = 0; n.ch.forEach(function (c) { if (c) h = Math.max(h, 1 + E.height(c)); }); return h; };
  E.leaves = function (n) { if (!n) return []; var k = n.ch.filter(Boolean); if (!k.length) return [n]; return [].concat.apply([], k.map(E.leaves)); };
  E.isBinary = function (n) { if (!n) return true; return n.ch.length <= 2 && n.ch.every(E.isBinary); };
  /* ------------------------------------------------ recorridos: la lista de vértices visitados (objetos) */
  E.pre = function (n) { if (!n) return []; var o = [n]; n.ch.forEach(function (c) { o = o.concat(E.pre(c)); }); return o; };
  E.post = function (n) { if (!n) return []; var o = []; n.ch.forEach(function (c) { o = o.concat(E.post(c)); }); o.push(n); return o; };
  E.ino = function (n) {   // el primer hijo, la raíz y el resto (en un binario: izquierdo, raíz, derecho)
    if (!n) return [];
    var o = n.ch.length ? E.ino(n.ch[0]) : [];
    o.push(n);
    n.ch.slice(1).forEach(function (c) { o = o.concat(E.ino(c)); });
    return o;
  };
  E.trav = function (n, k) { return k === 'pre' ? E.pre(n) : k === 'in' ? E.ino(n) : E.post(n); };
  E.labels = function (L) { return L.map(function (x) { return x.v; }); };
  /* colocación: columna = posición en inorden (no se pisan nunca), fila = nivel */
  E.layout = function (n, x0) {
    var P = [], col = x0 || 0;
    (function go(m, d, par) {
      if (!m) return;
      var me = { n: m, d: d, par: par, x: 0 };
      if (m.ch.length) go(m.ch[0], d + 1, me);
      me.x = col++; P.push(me);
      m.ch.slice(1).forEach(function (c) { go(c, d + 1, me); });
    })(n, 0, null);
    return P;
  };
  E.childSide = function (par, m) { var i = par.ch.indexOf(m); return par.ch.length === 2 ? i : (par.ch.length === 1 ? 0 : -1); };
  /* ------------------------------------------------ expresiones */
  var OPS = { '+': [1, 'L'], '−': [1, 'L'], '·': [2, 'L'], '/': [2, 'L'], '^': [3, 'R'] };
  E.OPS = OPS;
  E.tokens = function (s) {
    var t = String(s || '').replace(/[*×⋅]/g, '·').replace(/[-–]/g, '−'), out = [], m, re = /\s*(\d+(?:[.,]\d+)?|[A-Za-zÁÉÍÓÚáéíóúñÑ_]\w*|[−+·/^()])/y;
    re.lastIndex = 0;
    while (re.lastIndex < t.length) {
      var at = re.lastIndex; m = re.exec(t);
      if (!m) { if (/^\s*$/.test(t.slice(at))) break; throw 'tok'; }
      out.push(m[1].replace(',', '.'));
    }
    return out;
  };
  E.expr = function (s) {   // shunting-yard directo a árbol
    var tk; try { tk = E.tokens(s); } catch (x) { return { err: 'tok' }; }
    if (!tk.length) return { err: 'empty' };
    var outS = [], ops = [], prev = 'op';
    function reduce() {
      var o = ops.pop(); if (o === '(') throw 'par';
      var b = outS.pop(), a = outS.pop(); if (!a || !b) throw 'ops';
      outS.push(N(o, [a, b]));
    }
    try {
      tk.forEach(function (x) {
        if (x === '(') { if (prev === 'val') throw 'ops'; ops.push(x); prev = 'op'; }
        else if (x === ')') { while (ops.length && ops[ops.length - 1] !== '(') reduce(); if (!ops.length) throw 'par'; ops.pop(); prev = 'val'; }
        else if (OPS[x]) {
          if (prev === 'op') throw 'unary';
          while (ops.length && OPS[ops[ops.length - 1]] && (OPS[ops[ops.length - 1]][0] > OPS[x][0] || (OPS[ops[ops.length - 1]][0] === OPS[x][0] && OPS[x][1] === 'L'))) reduce();
          ops.push(x); prev = 'op';
        } else { if (prev === 'val') throw 'ops'; outS.push(N(x)); prev = 'val'; }
      });
      if (prev === 'op') throw 'ops';
      while (ops.length) reduce();
      if (outS.length !== 1) throw 'ops';
    } catch (x) { return { err: typeof x === 'string' ? x : 'ops' }; }
    if (E.size(outS[0]) > 31) return { err: 'big' };
    return { T: outS[0] };
  };
  E.isOp = function (v) { return !!OPS[v]; };
  E.prefix = function (n) { return E.labels(E.pre(n)).join(' '); };
  E.postfix = function (n) { return E.labels(E.post(n)).join(' '); };
  E.infix = function (n, par, right) {   // solo los paréntesis que hacen falta
    if (!n.ch.length) return n.v;
    var p = OPS[n.v][0], s = E.infix(n.ch[0], n, false) + ' ' + n.v + ' ' + E.infix(n.ch[1], n, true);
    if (par) {
      var pp = OPS[par.v][0];
      if (p < pp || (p === pp && (right ? OPS[par.v][1] === 'L' : OPS[par.v][1] === 'R') && !(par.v === n.v && (n.v === '+' || n.v === '·')))) s = '(' + s + ')';
    }
    return s;
  };
  E.vars = function (n) { var o = []; E.pre(n).forEach(function (m) { if (!m.ch.length && !/^\d/.test(m.v) && o.indexOf(m.v) < 0) o.push(m.v); }); return o; };
  E.parseEnv = function (s) {
    var o = {}, bad = false;
    String(s || '').split(/[;\n]|,(?!\d)/).forEach(function (p) {
      p = p.trim(); if (!p) return;
      var m = /^([A-Za-zÁÉÍÓÚáéíóúñÑ_]\w*)\s*=\s*(-?\d+(?:[.,]\d+)?)$/.exec(p);
      if (!m) { bad = true; return; }
      o[m[1]] = parseFloat(m[2].replace(',', '.'));
    });
    return bad ? null : o;
  };
  E.ap = function (o, a, b) { return o === '+' ? a + b : o === '−' ? a - b : o === '·' ? a * b : o === '/' ? a / b : Math.pow(a, b); };
  E.r6 = function (x) { return Math.round(x * 1e6) / 1e6; };
  E.evalSteps = function (n, env) {   // la postfija con una pila: un paso por símbolo
    var st = [], out = [], val = new Map();
    E.post(n).forEach(function (m) {
      if (!m.ch.length) {
        var x = /^\d/.test(m.v) ? parseFloat(m.v) : env[m.v];
        st.push(x); val.set(m, x); out.push({ n: m, push: x, st: st.slice() });
      } else {
        var b = st.pop(), a = st.pop(), r = E.r6(E.ap(m.v, a, b));
        st.push(r); val.set(m, r); out.push({ n: m, a: a, b: b, r: r, st: st.slice() });
      }
    });
    return { steps: out, val: val, res: st[0] };
  };
  E.evalPost = function (s, env) {   // evaluar una postfija escrita (para «Ponte a prueba»)
    var st = []; s.trim().split(/\s+/).forEach(function (x) { if (OPS[x]) { var b = st.pop(), a = st.pop(); st.push(E.ap(x, a, b)); } else st.push(/^\d/.test(x) ? +x : env[x]); });
    return st[0];
  };
  /* ------------------------------------------------ árbol binario de búsqueda */
  E.cmp = function (a, b) {
    var na = /^-?\d+(\.\d+)?$/.test(a), nb = /^-?\d+(\.\d+)?$/.test(b);
    if (na && nb) return +a - +b;
    return a < b ? -1 : a > b ? 1 : 0;   // como Python: comparación de cadenas por código
  };
  E.bstSteps = function (list) {   // un paso por inserción, con el camino de comparaciones
    var root = null, out = [];
    list.forEach(function (x) {
      var path = [], side = null, par = null, cur = root, dup = false;
      while (cur) {
        var c = E.cmp(x, cur.v); path.push({ n: cur, c: c });
        if (c === 0) { dup = true; break; }
        par = cur; side = c < 0 ? 0 : 1; cur = cur.ch[side] || null;
      }
      var nn = null;
      if (!dup) {
        nn = N(x);
        if (!root) root = nn;
        else { while (par.ch.length < 2) par.ch.push(null); par.ch[side] = nn; }
      }
      out.push({ x: x, path: path, par: par, side: side, n: nn, dup: dup, T: E.clone(root) , map: null });
    });
    return { steps: out, T: root };
  };
  E.clone = function (n) { if (!n) return null; var c = N(n.v, n.ch.map(E.clone)); c.id = n.id; return c; };
  E.find = function (T, v) { var r = null; E.pre(T).some(function (m) { if (m.v === v) { r = m; return true; } return false; }); return r; };
  E.search = function (T, x) { var p = [], cur = T; while (cur) { var c = E.cmp(x, cur.v); p.push({ n: cur, c: c }); if (!c) return { path: p, found: true }; cur = cur.ch[c < 0 ? 0 : 1] || null; } return { path: p, found: false }; };
  /* ------------------------------------------------ Huffman: el mayor a la izquierda (0) y el menor a la derecha (1), como en las transparencias */
  E.huffman = function (F) {   // F: [[símbolo, peso], …]
    var k = 0, forest = F.map(function (f) { var n = N(f[0]); n.w = f[1]; n.k = k++; n.sym = true; return n; }), steps = [];
    function sorted(L) { return L.slice().sort(function (a, b) { return a.w - b.w || a.k - b.k; }); }
    steps.push({ forest: forest.slice(), pick: [] });
    while (forest.length > 1) {
      var s = sorted(forest), lo = s[0], hi = s[1];   // el menor y el segundo menor; en empate, el más antiguo es el «menor»
      var n = N('', [hi, lo]); n.w = E.r6(hi.w + lo.w); n.k = k++;
      forest = forest.filter(function (t) { return t !== lo && t !== hi; }); forest.push(n);
      steps.push({ forest: forest.slice(), pick: [hi, lo], made: n });
    }
    var T = forest[0], codes = {};
    (function go(m, c) { if (m.sym) codes[m.v] = c || '0'; else { go(m.ch[0], c + '0'); go(m.ch[1], c + '1'); } })(T, '');
    var tot = F.reduce(function (a, f) { return a + f[1]; }, 0), L = E.r6(F.reduce(function (a, f) { return a + f[1] * codes[f[0]].length; }, 0) / tot);
    var dec = Math.max.apply(null, F.map(function (f) { return (String(f[1]).split('.')[1] || '').length; }));
    return { steps: steps, T: T, codes: codes, mean: L, total: E.r6(tot), dec: Math.min(dec, 3), F: F };
  };
  E.parseFreq = function (s) {   // «G 0,32; P 0,21» o «A 5, B 2»
    var o = [], bad = false;
    String(s || '').split(/[;\n]|,(?!\d)/).forEach(function (p) {
      p = p.trim(); if (!p) return;
      var m = /^(\S+?)\s*[:=]?\s+(\d+(?:[.,]\d+)?)$/.exec(p) || /^(\S+?)[:=](\d+(?:[.,]\d+)?)$/.exec(p);
      if (!m || o.some(function (x) { return x[0] === m[1]; })) { bad = true; return; }
      var w = parseFloat(m[2].replace(',', '.')); if (!(w > 0)) { bad = true; return; }
      o.push([m[1], w]);
    });
    if (bad) return { err: 'freq' };
    if (o.length < 2) return { err: 'few' };
    if (o.length > 12) return { err: 'big' };
    return { F: o };
  };
  E.decode = function (T, bits) {   // un paso por bit
    var out = [], cur = T, msg = [];
    bits.split('').forEach(function (b) {
      cur = cur.ch[+b] || null;
      if (!cur) { out.push({ b: b, n: null, msg: msg.slice(), bad: true }); cur = T; return; }
      var leaf = !!cur.sym; if (leaf) msg.push(cur.v);
      out.push({ b: b, n: cur, leaf: leaf, msg: msg.slice() });
      if (leaf) cur = T;
    });
    return { steps: out, msg: msg, rest: cur !== T };
  };
  E.encode = function (codes, syms) { return syms.map(function (s) { return codes[s]; }).join(''); };
  /* ------------------------------------------------ números con coma en español */
  E.fw = function (x, d, lang) { var s = d ? (Math.round(x * 1e6) / 1e6).toFixed(d) : String(E.r6(x)); return lang === 'en' ? s : s.replace('.', ','); };
  E.py = function (o) { return o === '·' ? '*' : o === '−' ? '-' : o === '^' ? '**' : o; };
  E.num = function (x, lang) { var s = String(E.r6(x)); return lang === 'en' ? s : s.replace('.', ','); };
  if (typeof module !== 'undefined' && module.exports) module.exports = E; else G.SLAR = E;
})(typeof window !== 'undefined' ? window : this);
