// Pruebas del motor del simulador «Árboles» (node test-ar.js). Los resultados esperados salen de la teoría del tema 5.
const E = require('./engine-ar.js');
let ok = 0, bad = 0;
const t = (name, got, exp) => { const g = JSON.stringify(got), e = JSON.stringify(exp); if (g === e) ok++; else { bad++; console.log('MAL', name, g, '≠', e); } };
const T = E.parse('a(b(e,f),c,d(g,h))').T;
t('pre', E.labels(E.pre(T)).join(''), 'abefcdgh'); t('in', E.labels(E.ino(T)).join(''), 'ebfacgdh'); t('post', E.labels(E.post(T)).join(''), 'efbcghda');
t('altura', E.height(T), 2); t('hojas', E.labels(E.leaves(T)).join(''), 'efcgh'); t('texto', E.toText(T), 'a(b(e,f),c,d(g,h))');
const B = E.parse('a(,c(d))').T; t('hueco', E.labels(E.ino(B)).join(''), 'adc'); t('hueco txt', E.toText(B), 'a(,c(d))');
t('err', [E.parse('a(b').err, E.parse('').err, E.parse('a()').err], ['par', 'empty', 'lab']);
const X = E.expr('(3*v+e)*2-d').T;
t('prefija', E.prefix(X), '− · + · 3 v e 2 d'); t('postfija', E.postfix(X), '3 v · e + 2 · d −'); t('infija', E.infix(X), '(3 · v + e) · 2 − d');
const ev = E.evalSteps(X, { v: 4, e: 2, d: 5 }); t('eval', ev.res, 23); t('pila', ev.steps.map(s => s.st.join(',')), ['3', '3,4', '12', '12,2', '14', '14,2', '28', '28,5', '23']);
t('infija2', ['a-(b-c)', 'a-b-c', '2^3^2', '(2^3)^2', 'a·(b+c)', 'a+b·c'].map(s => E.infix(E.expr(s).T)), ['a − (b − c)', 'a − b − c', '2 ^ 3 ^ 2', '(2 ^ 3) ^ 2', 'a · (b + c)', 'a + b · c']);
t('expr err', ['-3+2', '(3+', '3 4', '(3+2'].concat(['3+2)']).map(s => E.expr(s).err), ['unary', 'ops', 'ops', 'par', 'par']);
t('evalPost', E.evalPost('3 4 · 2 +', {}), 14);
const L = ['Nacho', 'Gara', 'Unai', 'Bea', 'Lola', 'Tere', 'Yeray', 'Ana'], A = E.bstSteps(L);
t('abb', E.labels(E.ino(A.T)), ['Ana', 'Bea', 'Gara', 'Lola', 'Nacho', 'Tere', 'Unai', 'Yeray']);
t('lola', A.steps[4].path.map(p => p.n.v).concat([A.steps[4].side]), ['Nacho', 'Gara', 1]);
t('buscar', [E.search(A.T, 'Lola').path.length, E.search(A.T, 'Pedro').found, E.search(A.T, 'Pedro').path.map(p => p.n.v)], [3, false, ['Nacho', 'Unai', 'Tere']]);
t('abb num', E.labels(E.ino(E.bstSteps(['10', '9', '100', '2']).T)), ['2', '9', '10', '100']);
const H = E.huffman([['G', 0.32], ['P', 0.21], ['F', 0.14], ['C', 0.13], ['T', 0.12], ['X', 0.08]]);
t('codigos', Object.fromEntries(Object.entries(H.codes).sort((a,b)=>'GPFCTX'.indexOf(a[0])-'GPFCTX'.indexOf(b[0]))), { G: '00', P: '10', F: '010', C: '011', T: '110', X: '111' }); t('media', H.mean, 2.47);
t('uniones', H.steps.slice(1).map(s => s.pick.map(n => n.w).join('+')), ['0.12+0.08', '0.14+0.13', '0.21+0.2', '0.32+0.27', '0.59+0.41']);
const D = E.decode(H.T, '0011010'); t('decod', D.msg, ['G', 'T', 'P']); t('decod resto', D.rest, false);
t('encode', E.encode(H.codes, ['G', 'T', 'P']), '0011010');
t('freq', E.parseFreq('G 0,32; P 0,21').F, [['G', 0.32], ['P', 0.21]]); t('freq2', E.parseFreq('A 5, B 2, C 1').F.length, 3); t('freq err', E.parseFreq('A x').err, 'freq');
t('env', E.parseEnv('v=4, e=2, d=5'), { v: 4, e: 2, d: 5 }); t('vars', E.vars(X), ['v', 'e', 'd']);
// colocación sin pisarse
const P = E.layout(T); t('layout', P.map(p => p.n.v + p.x + p.d).join(' '), 'e02 b11 f22 a30 c41 g52 d61 h72');
// prefijo: ningún código es prefijo de otro, con frecuencias al azar
let pref = 0; for (let r = 0; r < 200; r++) { const F = 'ABCDEFG'.split('').slice(0, 2 + r % 6).map((s, i) => [s, 1 + ((r * 7 + i * 13) % 20)]); const c = Object.values(E.huffman(F).codes); c.forEach(a => c.forEach(b => { if (a !== b && b.startsWith(a)) pref++; })); }
t('prefijo', pref, 0);
console.log(ok + ' bien, ' + bad + ' mal'); if (bad) process.exit(1);
