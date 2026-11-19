const T = require('./engine-tv.js'); let ok = 0, bad = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { bad++; console.log('FALLA', m, a, b); } };
eq(T.col(T.table('(p ∨ q) ∧ r')), 'VFVFVFFF', 'alarma');
eq(T.table('(p or q) and r').kind, 'cont', 'teclado');
eq(T.col(T.table('[(p→q)∧(q→r)]→(p→r)'.replace(/[\[\]]/g, m => m === '[' ? '(' : ')'))), 'VVVVVVVV', 'silogismo');
eq(T.table('((p->q)&(q->r))->(p->r)').kind, 'taut', 'silog teclado');
eq(T.col(T.table('(¬p ∨ q) → (r ↔ p)')), 'VFVVFVFV', 'examen');
eq(T.col(T.table('(p ⊕ q) → (¬r ∧ q)')), 'VVFFFVVV', 'pruebalo');
eq(T.col(T.table('¬p → (q ∧ ¬r)')), 'VVVVFVFF', 'ej1');
eq(T.col(T.table('(p ↔ ¬q) ∨ (q → r)')), 'VFVVVVVV', 'ej6');
eq(T.table('p & !p').kind, 'contra', 'contradiccion');
eq(T.compare('!(p&q)', '!p|!q').eq, true, 'De Morgan');
eq(T.compare('p->q', 'q->p').diff, [1, 2], 'reciproca');
eq(T.compare('p->q', '!q->!p').eq, true, 'contrarreciproca');
eq(T.compare('(p->q)->r', 'p->(q->r)').diff, [5, 7], 'no asociativa');
eq(T.fnc(T.table('(p <-> !q) | (q -> r)')), '¬p ∨ ¬q ∨ r', 'fnc una fila');
eq(T.fnd(T.table('p xor q')), '(p ∧ ¬q) ∨ (¬p ∧ q)', 'fnd xor');
eq(T.str(T.parse('p->q->r')), 'p → (q → r)', 'derecha');
eq(T.str(T.parse('(p->q)->r')), '(p → q) → r', 'parentesis');
eq(T.str(T.parse('!(p&q)|r')), '¬(p ∧ q) ∨ r', 'str');
eq(T.str(T.parse('p&q|r')), '(p ∧ q) ∨ r', 'precedencia');
eq(T.table('p&q|r').s, '(p ∧ q) ∨ r', 's');
eq(T.subs(T.parse('(p | q) & r')).map(x => x.s), ['p ∨ q', '(p ∨ q) ∧ r'], 'subs');
eq(T.py(T.parse('(¬p ∨ q) → (r ↔ p)')), 'imp((not p) or q, r == p)', 'py');
// comprobación cruzada con fuerza bruta en 2000 fórmulas aleatorias: FND y FNC equivalentes a la original
const ops = ['∧', '∨', '⊕', '→', '↔'], V = ['p', 'q', 'r'];
function rnd(d) { if (d === 0 || Math.random() < .25) return V[Math.random() * 3 | 0]; if (Math.random() < .2) return '¬' + rnd(d - 1); return '(' + rnd(d - 1) + ' ' + ops[Math.random() * 5 | 0] + ' ' + rnd(d - 1) + ')'; }
for (let i = 0; i < 2000; i++) { const f = rnd(3), t = T.table(f, ['p', 'q', 'r']); const a = T.compare(f, T.fnd(t)), b = T.compare(f, T.fnc(t)); if (t.vars.length === 3) { if (a.eq) ok++; else { bad++; console.log('FND', f); } if (b.eq) ok++; else { bad++; console.log('FNC', f); } } }
try { T.parse('p &'); bad++; } catch (e) { ok++; }
try { T.parse('(p'); bad++; } catch (e) { ok++; }
console.log(ok, 'bien,', bad, 'mal');
