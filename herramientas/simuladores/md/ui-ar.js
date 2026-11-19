/* SergioLearns — simulador de MD: Árboles (19 nov 2026, tema 5).
 * Un árbol dibujado vértice a vértice: los tres recorridos (preorden, inorden y postorden) con el orden de visita, el árbol binario
 * de búsqueda de las inscripciones del torneo, el árbol de una expresión con sus tres notaciones y la evaluación de la postfija con
 * una pila, el código de Huffman de los avisos de la app paso a paso y la decodificación bajando por el árbol.
 * «Tu árbol»: un árbol escrito como a(b,c), una expresión, una lista para el ABB o unas frecuencias. «Ponte a prueba» con tres niveles.
 * Necesita SLK (kit v2), SLMD (comun-md.js) y SLAR (engine-ar.js). Sin emoticonos. */
(function () {
  'use strict';
  var K = window.SLK, CA = window.SLMD, E = window.SLAR;
  if (!K || !CA || !E) return;
  var esc = K.esc, fill = K.fill, ico = K.ico;
  var GL = {
    tree: '<circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M10.5 7L7.5 15.8M13.5 7l3 8.8"/>',
    down: '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v11M8 15l4 4 4-4"/>',
    mid: '<circle cx="12" cy="12" r="2.5"/><path d="M3 12h5M16 12h5"/>',
    up: '<circle cx="12" cy="19" r="2.5"/><path d="M12 16V5M8 9l4-4 4 4"/>',
    sort: '<path d="M4 6h10M4 12h7M4 18h4M17 5v14M14 16l3 3 3-3"/>',
    expr: '<path d="M7 4L4 12l3 8M17 4l3 8-3 8M10 9l4 6M14 9l-4 6"/>',
    zip: '<path d="M4 7h16M4 12h10M4 17h6"/><circle cx="18" cy="16" r="3"/>',
    bits: '<rect x="3" y="7" width="5" height="10" rx="1.5"/><rect x="10" y="7" width="5" height="10" rx="1.5"/><path d="M19 7v10"/>'
  };
  var TX = {
    es: { title: 'sergio@learns: ~/laboratorio/simuladores/arboles', showM: 'Tu árbol', hideM: 'Ocultar',
      tr: 'Árbol', trHint: 'Cada vértice con sus hijos entre paréntesis, separados por comas. Un hueco (a(,c)) deja el hijo izquierdo vacío.', pre: 'Preorden', ino: 'Inorden', post: 'Postorden',
      ex: 'Expresión', exHint: 'Números, letras, + − · (o *), / y ^, con paréntesis.', env: 'Valores (opcional)', envHint: 'Por ejemplo: v=4, e=2, d=5. Sin valores, solo se ven las notaciones.', exGo: 'Construir el árbol',
      bst: 'Árbol binario de búsqueda', bstHint: 'Los datos en el orden en que llegan, separados por comas.', bstGo: 'Insertar uno a uno',
      hf: 'Código de Huffman', hfHint: 'Símbolo y peso (probabilidad o frecuencia), separados por «;». Ejemplo: A 0,4; B 0,3; C 0,2; D 0,1', bits: 'Bits para decodificar (opcional)', hfGo: 'Construir el código',
      err: { empty: 'Escribe algo primero.', par: 'Revisa los paréntesis y las comas.', lab: 'Hay un vértice sin nombre o unos paréntesis vacíos.', big: 'Como mucho 31 vértices (o 12 símbolos), para que quepa en el dibujo.', tok: 'Hay un carácter que no entiendo.', ops: 'Falta un operando o un operador.', unary: 'El menos de un número negativo no vale: escribe 0 − x.', env: 'Los valores van como v=4, e=2.', vars: 'Falta el valor de {v}.', freq: 'Cada símbolo con su peso, una sola vez y separados por «;».', few: 'Hacen falta al menos dos símbolos.', bits: 'Los bits solo pueden ser 0 y 1.', list: 'Escribe al menos un dato.' },
      trN: 'Tu árbol', trD: 'El que has escrito, recorrido paso a paso.', exN: 'Tu expresión', exD: 'Su árbol, sus notaciones y, con valores, su evaluación.', bsN: 'Tu ABB', bsD: 'Tus datos, insertados uno a uno.', hfN: 'Tu código de Huffman', hfD: 'Tus pesos, unidos de dos en dos.',
      kinds: { pre: 'preorden', in: 'inorden', post: 'postorden' }, rule: { pre: 'raíz, después cada hijo', in: 'primer hijo, raíz, el resto', post: 'cada hijo, la raíz al final' },
      trav: 'Recorrido', order: 'Orden de llegada', cmp: 'Comparaciones', inord: 'Inorden', nots: 'Notaciones', prefix: 'Prefija', infix: 'Infija', postfix: 'Postfija', stack: 'Pila', forest: 'Bosque (de menor a mayor peso)',
      codes: 'Códigos', sym: 'Símbolo', w: 'Peso', code: 'Código', len: 'Bits', mean: 'Longitud media', bitsL: 'Bits', msg: 'Mensaje', res: 'Resultado', empty: '(vacía)', none: '—',
      lv: [['Los recorridos', 'Escribe el recorrido que se pide, vértice a vértice (por ejemplo: a b d e c).'], ['La postfija', 'Evalúa la expresión en notación postfija con una pila y escribe el resultado.'], ['Huffman', 'Construye el código de Huffman y escribe la longitud media en bits, con dos decimales.']],
      lq1: '¿Cuál es el {k} de este árbol?', lq2: '¿Cuánto vale esta postfija?', lq3: '¿Cuál es la longitud media del código de Huffman?',
      h1: { pre: 'Preorden: anota cada vértice la primera vez que pasas a su lado rodeando el árbol por fuera.', in: 'Inorden: izquierdo, raíz, derecho; anota cada vértice cuando pasas por debajo.', post: 'Postorden: un padre siempre sale después de todos sus hijos; la raíz es la última.' },
      h2: 'Lee de izquierda a derecha: apila los números y, con cada operador, opera los dos últimos (el de abajo va primero).', h3: 'Une siempre los dos de menor peso de todo lo que queda. La longitud media es la suma de peso × bits.',
      plane: 'Dibujo del árbol' },
    en: { title: 'sergio@learns: ~/lab/simulators/trees', showM: 'Your tree', hideM: 'Hide',
      tr: 'Tree', trHint: 'Each vertex with its children in brackets, separated by commas. A gap (a(,c)) leaves the left child empty.', pre: 'Preorder', ino: 'Inorder', post: 'Postorder',
      ex: 'Expression', exHint: 'Numbers, letters, + − · (or *), / and ^, with brackets.', env: 'Values (optional)', envHint: 'For example: v=4, e=2, d=5. Without values you only see the notations.', exGo: 'Build the tree',
      bst: 'Binary search tree', bstHint: 'The data in the order they arrive, separated by commas.', bstGo: 'Insert one by one',
      hf: 'Huffman code', hfHint: 'Symbol and weight (probability or frequency), separated by «;». Example: A 0.4; B 0.3; C 0.2; D 0.1', bits: 'Bits to decode (optional)', hfGo: 'Build the code',
      err: { empty: 'Type something first.', par: 'Check the brackets and commas.', lab: 'There is a vertex without a name or empty brackets.', big: 'At most 31 vertices (or 12 symbols), so that it fits in the drawing.', tok: 'There is a character I do not understand.', ops: 'An operand or an operator is missing.', unary: 'The minus of a negative number is not allowed: write 0 − x.', env: 'Values go like v=4, e=2.', vars: 'The value of {v} is missing.', freq: 'Each symbol with its weight, only once and separated by «;».', few: 'At least two symbols are needed.', bits: 'Bits can only be 0 and 1.', list: 'Type at least one item.' },
      trN: 'Your tree', trD: 'The one you typed, traversed step by step.', exN: 'Your expression', exD: 'Its tree, its notations and, with values, its evaluation.', bsN: 'Your BST', bsD: 'Your data, inserted one by one.', hfN: 'Your Huffman code', hfD: 'Your weights, joined two by two.',
      kinds: { pre: 'preorder', in: 'inorder', post: 'postorder' }, rule: { pre: 'root, then each child', in: 'first child, root, the rest', post: 'each child, the root last' },
      trav: 'Traversal', order: 'Arrival order', cmp: 'Comparisons', inord: 'Inorder', nots: 'Notations', prefix: 'Prefix', infix: 'Infix', postfix: 'Postfix', stack: 'Stack', forest: 'Forest (from lightest to heaviest)',
      codes: 'Codes', sym: 'Symbol', w: 'Weight', code: 'Code', len: 'Bits', mean: 'Average length', bitsL: 'Bits', msg: 'Message', res: 'Result', empty: '(empty)', none: '—',
      lv: [['The traversals', 'Type the traversal asked for, vertex by vertex (for example: a b d e c).'], ['Postfix', 'Evaluate the expression in postfix notation with a stack and type the result.'], ['Huffman', 'Build the Huffman code and type the average length in bits, with two decimals.']],
      lq1: 'What is the {k} of this tree?', lq2: 'What is the value of this postfix expression?', lq3: 'What is the average length of the Huffman code?',
      h1: { pre: 'Preorder: write each vertex down the first time you pass by it going round the tree from the outside.', in: 'Inorder: left, root, right; write each vertex down when you pass underneath it.', post: 'Postorder: a parent always comes after all its children; the root is the last one.' },
      h2: 'Read from left to right: push the numbers and, with each operator, operate on the last two (the lower one goes first).', h3: 'Always join the two lightest of everything that is left. The average length is the sum of weight × bits.',
      plane: 'Drawing of the tree' }
  };
  /* ------------------------------------------------ datos de las lecciones (los del tema 5) */
  var TT = 'a(b(e,f),c,d(g,h))', INS = ['Nacho', 'Gara', 'Unai', 'Bea', 'Lola', 'Tere', 'Yeray', 'Ana'];
  var EXP = '(3*v+e)*2-d', ENV = { v: 4, e: 2, d: 5 }, FRQ = [['G', 0.32], ['P', 0.21], ['F', 0.14], ['C', 0.13], ['T', 0.12], ['X', 0.08]];
  var LES = [
    { k: 'preorden', g: GL.down, kind: 'trav', tk: 'pre', src: TT,
      n: ['Preorden: la raíz primero', 'Preorder: the root first'], d: ['Se visita la raíz y después cada subárbol entero, de izquierda a derecha.', 'Visit the root and then each whole subtree, from left to right.'],
      say: { 0: ['El árbol ordenado de la teoría: a tiene tres hijos (b, c y d). En preorden, cada vértice se apunta antes que sus hijos: primero la raíz y después cada subárbol entero, empezando por el de la izquierda.', 'The ordered tree from the theory: a has three children (b, c and d). In preorder each vertex is written down before its children: first the root and then each whole subtree, starting with the leftmost one.'] },
      ask: { 5: { q: ['Ya llevas a, b, e y f: el subárbol de b está terminado. ¿Quién va ahora?', 'You have a, b, e and f: the subtree of b is finished. Who comes next?'], o: [['c', 'c', 1], ['d', 'd'], ['g', 'g']] } } },
    { k: 'inorden', g: GL.mid, kind: 'trav', tk: 'in', src: TT,
      n: ['Inorden: la raíz en medio', 'Inorder: the root in the middle'], d: ['Primero el subárbol del primer hijo, después la raíz y después el resto.', 'First the subtree of the first child, then the root and then the rest.'],
      say: { 0: ['El mismo árbol en inorden. Un vértice solo se apunta cuando su primer subárbol está terminado; después vienen el resto de hijos. En un binario es izquierdo, raíz, derecho.', 'The same tree in inorder. A vertex is only written down once its first subtree is finished; then come the rest of its children. In a binary tree it is left, root, right.'] },
      ask: { 4: { q: ['Ya llevas e, b y f: el primer subárbol de a está terminado. ¿Quién va ahora?', 'You have e, b and f: the first subtree of a is finished. Who comes next?'], o: [['a', 'a', 1], ['c', 'c'], ['g', 'g']] } } },
    { k: 'postorden', g: GL.up, kind: 'trav', tk: 'post', src: TT,
      n: ['Postorden: la raíz al final', 'Postorder: the root last'], d: ['Cada padre espera a que todos sus hijos estén visitados.', 'Each parent waits until all its children have been visited.'],
      say: { 0: ['Ahora en postorden: cada vértice se apunta cuando todos sus subárboles ya están. Es el orden en el que se evalúa un árbol de abajo arriba.', 'Now in postorder: each vertex is written down once all its subtrees are done. It is the order in which a tree is evaluated from the bottom up.'] },
      ask: { 1: { q: ['¿En qué posición saldrá a, la raíz?', 'In which position will a, the root, come out?'], o: [['La última', 'The last one', 1], ['La primera', 'The first one'], ['En medio', 'In the middle']] } } },
    { k: 'abb', g: GL.sort, kind: 'bst', list: INS,
      n: ['El ABB de las inscripciones', 'The BST of the sign-ups'], d: ['Ocho nombres que llegan en orden y se cuelgan comparando: menor, a la izquierda; mayor, a la derecha.', 'Eight names that arrive in order and hang by comparing: smaller to the left, bigger to the right.'],
      say: { 0: ['Las inscripciones del torneo llegan en este orden: Nacho, Gara, Unai, Bea, Lola, Tere, Yeray y Ana. La primera, Nacho, es la raíz. Cada nombre nuevo baja desde la raíz comparando alfabéticamente.', 'The tournament sign-ups arrive in this order: Nacho, Gara, Unai, Bea, Lola, Tere, Yeray and Ana. The first one, Nacho, is the root. Each new name goes down from the root comparing alphabetically.'] },
      ask: { 5: { q: ['Llega Lola. Lola < Nacho y Lola > Gara. ¿Dónde se cuelga?', 'Lola arrives. Lola < Nacho and Lola > Gara. Where does she hang?'], o: [['A la derecha de Gara', 'To the right of Gara', 1], ['A la izquierda de Gara', 'To the left of Gara'], ['A la izquierda de Bea', 'To the left of Bea']] } } },
    { k: 'expresion', g: GL.expr, kind: 'expr', src: EXP, env: ENV,
      n: ['El árbol de una expresión', 'The tree of an expression'], d: ['(3·v + e)·2 − d: sus tres notaciones y la postfija evaluada con una pila.', '(3·v + e)·2 − d: its three notations and the postfix form evaluated with a stack.'],
      say: { 0: ['Los puntos de un jugador: (3·v + e)·2 − d. Cada operador es un vértice interno y sus dos operandos, sus hijos; los números y las letras son las hojas. La raíz es la última operación que se hace: la resta.', 'A player\'s points: (3·v + e)·2 − d. Each operator is an internal vertex and its two operands are its children; numbers and letters are the leaves. The root is the last operation done: the subtraction.'] },
      ask: { 8: { q: ['La pila tiene 12 y 2 y llega «+». ¿Qué queda en la pila?', 'The stack holds 12 and 2 and «+» arrives. What is left on the stack?'], o: [['14', '14', 1], ['24', '24'], ['12, 2, +', '12, 2, +']] } } },
    { k: 'huffman', g: GL.zip, kind: 'huff', F: FRQ,
      n: ['El código de Huffman', 'The Huffman code'], d: ['Los seis avisos de la app: se unen los dos de menor peso hasta que queda un árbol.', 'The app\'s six alerts: the two lightest are joined until a single tree is left.'],
      say: { 0: ['Los seis avisos de la app del torneo con sus probabilidades. Cada uno empieza como un árbol de un solo vértice. En cada paso se unen los dos de menor peso; el mayor va a la izquierda (0) y el menor, a la derecha (1).', 'The six alerts of the tournament app with their probabilities. Each starts as a one-vertex tree. At each step the two lightest are joined; the heavier goes left (0) and the lighter right (1).'] },
      ask: { 2: { q: ['Quedan G 0,32 · P 0,21 · F 0,14 · C 0,13 · (TX) 0,20. ¿Qué dos se unen ahora?', 'Left: G 0.32 · P 0.21 · F 0.14 · C 0.13 · (TX) 0.20. Which two are joined now?'], o: [['F y C', 'F and C', 1], ['(TX) y G', '(TX) and G'], ['C y (TX)', 'C and (TX)']] } } },
    { k: 'decodificar', g: GL.bits, kind: 'dec', F: FRQ, bits: '0011010',
      n: ['Decodificar 0011010', 'Decoding 0011010'], d: ['Se baja por el árbol bit a bit y, al llegar a una hoja, se vuelve a la raíz.', 'Go down the tree bit by bit and, on reaching a leaf, go back to the root.'],
      say: { 0: ['Llega el mensaje 0011010, sin separaciones. Como ningún código es prefijo de otro, basta con bajar por el árbol: 0 a la izquierda, 1 a la derecha; al llegar a una hoja, se apunta el aviso y se vuelve a la raíz.', 'The message 0011010 arrives, with no separators. Since no code is a prefix of another, it is enough to go down the tree: 0 left, 1 right; on reaching a leaf, write the alert down and go back to the root.'] },
      ask: { 2: { q: ['Has leído 0 y 0 desde la raíz. ¿Dónde estás?', 'You have read 0 and 0 from the root. Where are you?'], o: [['En la hoja G', 'At leaf G', 1], ['En un vértice interno', 'At an internal vertex'], ['En la hoja F', 'At leaf F']] } } }
  ];
  /* ------------------------------------------------ pasos */
  function nm(x, lang) { return E.num(x, lang); }
  function fw(H, x, lang) { return E.fw(x, H.dec, lang); }
  function pyl(L) { return '[' + L.map(function (x) { return '"' + x + '"'; }).join(', ') + ']'; }
  function edgesTo(T, n) {   // aristas de la raíz a n
    var out = [], P = E.layout(T), me = null;
    P.forEach(function (p) { if (p.n === n) me = p; });
    while (me && me.par) { out.push([me.par.n, me.n]); me = me.par; }
    return out;
  }
  function stepsOf(les, lang) {
    var en = lang === 'en', li = en ? 1 : 0, t = TX[lang], out = [];
    var say = function (k) { return les.say && les.say[k] ? les.say[k][li] : null; };
    var ask = function (k) { return les.ask && les.ask[k] ? les.ask[k] : null; };
    function push(st, s) { st.s = [s, s]; st.ask = ask(out.length); out.push(st); }
    if (les.kind === 'trav') {
      var T = les.T || E.parse(les.src).T, tk = les.tk, V = E.trav(T, tk), fn = { pre: 'preorden', in: 'inorden', post: 'postorden' }[tk];
      if (en) fn = { pre: 'preorder', in: 'inorder', post: 'postorder' }[tk];
      push({ kind: 'trav', T: T, tk: tk, V: V, i: 0, code: fn + '(' + T.v + ')', res: '[]' },
        say(0) || (en ? 'A tree with ' + E.size(T) + ' vertices, root ' + T.v + '. In ' + t.kinds[tk] + ': ' + t.rule[tk] + '.' : 'Un árbol de ' + E.size(T) + ' vértices con raíz ' + T.v + '. En ' + t.kinds[tk] + ': ' + t.rule[tk] + '.'));
      V.forEach(function (n, i) {
        var kids = n.ch.filter(Boolean), s, leaf = !kids.length;
        if (tk === 'pre') s = leaf ? (en ? n.v + ' is a leaf: I write it down and go back up.' : n.v + ' es una hoja: la apunto y vuelvo a subir.') : (en ? 'I write ' + n.v + ' down before its children; now I go down to ' + kids.map(function (c) { return c.v; }).join(', ') + ', from left to right.' : 'Apunto ' + n.v + ' antes que sus hijos; ahora bajo a ' + kids.map(function (c) { return c.v; }).join(', ') + ', de izquierda a derecha.');
        else if (tk === 'in') {
          var f = n.ch[0];
          s = leaf ? (en ? n.v + ' is a leaf: nothing to its left, so it goes now.' : n.v + ' es una hoja: no tiene nada a la izquierda, así que va ya.')
            : (f ? (en ? 'The subtree of ' + f.v + ' is finished, so ' + n.v + ' goes now' : 'El subárbol de ' + f.v + ' está terminado, así que va ' + n.v) : (en ? n.v + ' has no left child, so it goes now' : n.v + ' no tiene hijo izquierdo, así que va ya'))
              + (n.ch.length > 1 ? (en ? '; then come ' + n.ch.slice(1).filter(Boolean).map(function (c) { return c.v; }).join(', ') + '.' : '; después vienen ' + n.ch.slice(1).filter(Boolean).map(function (c) { return c.v; }).join(', ') + '.') : '.');
        } else s = leaf ? (en ? n.v + ' is a leaf: it has no children to wait for.' : n.v + ' es una hoja: no tiene hijos a los que esperar.') : (en ? 'All the children of ' + n.v + ' (' + kids.map(function (c) { return c.v; }).join(', ') + ') are done: now ' + n.v + '.' : 'Todos los hijos de ' + n.v + ' (' + kids.map(function (c) { return c.v; }).join(', ') + ') están: ahora ' + n.v + '.');
        var last = i === V.length - 1;
        if (last) s += ' ' + (en ? 'Complete ' + t.kinds[tk] + ': ' : 'El ' + t.kinds[tk] + ' completo: ') + E.labels(V).join(' ') + '.' + (tk === 'pre' && les.k === 'preorden' ? (en ? ' It matches the dictionary order of the universal labels: 0, 1, 1.1, 1.2, 2, 3, 3.1, 3.2.' : ' Coincide con el orden de diccionario del etiquetado universal: 0, 1, 1.1, 1.2, 2, 3, 3.1, 3.2.') : '');
        push({ kind: 'trav', T: T, tk: tk, V: V, i: i + 1, cur: n, hot: edgesTo(T, n), code: last ? fn + '(' + T.v + ')' : 'visita("' + n.v + '")', res: pyl(E.labels(V.slice(0, i + 1))), fin: last }, s);
      });
    } else if (les.kind === 'bst') {
      var B = E.bstSteps(les.list), ST = B.steps;
      push({ kind: 'bst', T: null, list: les.list, i: 0, code: 'abb = None', res: 'None' }, say(0) || (en ? 'An empty BST. The data arrive in this order: ' + les.list.join(', ') + '.' : 'Un ABB vacío. Los datos llegan en este orden: ' + les.list.join(', ') + '.'));
      ST.forEach(function (st, i) {
        var s, cmp = st.path.map(function (p) { return st.x + (p.c < 0 ? ' < ' : p.c > 0 ? ' > ' : ' = ') + p.n.v; });
        var T2 = st.T, nn = st.n ? E.find(T2, st.x) : null, path = st.path.map(function (p) { return E.find(T2, p.n.v); });
        if (!st.path.length) s = en ? st.x + ' arrives at an empty tree: it is the root.' : st.x + ' llega a un árbol vacío: es la raíz.';
        else if (st.dup) s = en ? st.x + ' is already in the tree: a BST does not repeat data, so it is not inserted.' : st.x + ' ya está en el árbol: un ABB no repite datos, así que no se inserta.';
        else s = (en ? st.x + ': ' : st.x + ': ') + cmp.join(', ') + '. ' + (en ? 'The search falls off the tree there, so it hangs to the ' + (st.side ? 'right' : 'left') + ' of ' + st.par.v + '.' : 'Ahí la búsqueda se cae del árbol, así que se cuelga a la ' + (st.side ? 'derecha' : 'izquierda') + ' de ' + st.par.v + '.');
        var hot = nn ? edgesTo(T2, nn) : [];
        push({ kind: 'bst', T: T2, list: les.list, i: i + 1, cur: nn, path: path, cmp: cmp, hot: hot, code: 'insertar(abb, ' + (/^-?\d/.test(st.x) ? st.x : '"' + st.x + '"') + ')', res: st.dup ? (en ? 'repeated' : 'repetido') : (st.par ? (en ? (st.side ? 'right' : 'left') + ' of ' : (st.side ? 'derecha' : 'izquierda') + ' de ') + st.par.v : (en ? 'root' : 'raíz')) }, s);
      });
      var TF = ST[ST.length - 1].T, IO = E.ino(TF);
      push({ kind: 'bst', T: TF, list: les.list, i: les.list.length, cur: null, V: IO, done: true, code: 'inorden(abb)', res: pyl(E.labels(IO)) },
        (en ? 'Done. The inorder of a BST always comes out sorted: ' : 'Terminado. El inorden de un ABB sale siempre ordenado: ') + E.labels(IO).join(', ') + (en ? '. That is how you check that a BST is well built. Height ' + E.height(TF) + ': looking for a name costs at most ' + (E.height(TF) + 1) + ' comparisons.' : '. Así se comprueba que un ABB está bien construido. Altura ' + E.height(TF) + ': buscar un nombre cuesta como mucho ' + (E.height(TF) + 1) + ' comparaciones.'));
    } else if (les.kind === 'expr') {
      var X = les.T || E.expr(les.src).T, env = les.env, pre = E.prefix(X), inf = E.infix(X), pos = E.postfix(X);
      var nots = { pre: pre, in: inf, post: pos };
      push({ kind: 'expr', T: X, nots: nots, show: 0, code: 'arbol = expresion("' + inf.replace(/ /g, '').replace(/·/g, '*').replace(/−/g, '-') + '")', res: X.v }, say(0) || (en ? 'The root is the last operation: ' + X.v + '. Each operator has its two operands as children.' : 'La raíz es la última operación: ' + X.v + '. Cada operador tiene a sus dos operandos como hijos.'));
      push({ kind: 'expr', T: X, nots: nots, show: 1, trk: 'pre', code: 'preorden(arbol)', res: pre }, en ? 'Preorder gives the prefix or Polish notation: ' + pre + '. Each operator goes in front of its operands.' : 'El preorden da la notación prefija o polaca: ' + pre + '. Cada operador va delante de sus operandos.');
      push({ kind: 'expr', T: X, nots: nots, show: 2, trk: 'in', code: 'inorden(arbol)', res: inf }, en ? 'Inorder gives the usual infix notation, ' + inf + ', but the brackets have to be added: the tree does not need them, the written expression does.' : 'El inorden da la infija de siempre, ' + inf + ', pero hay que añadir los paréntesis: el árbol no los necesita; la expresión escrita, sí.');
      push({ kind: 'expr', T: X, nots: nots, show: 3, trk: 'post', code: 'postorden(arbol)', res: pos }, en ? 'Postorder gives the postfix or reverse Polish notation: ' + pos + '. It is how stack calculators work.' : 'El postorden da la postfija o polaca inversa: ' + pos + '. Es como calculan las calculadoras de pila.');
      var vs = E.vars(X);
      if (env && vs.every(function (v) { return env[v] !== undefined; })) {
        var EV = E.evalSteps(X, env), val = new Map();
        EV.steps.forEach(function (s0, i) {
          val.set(s0.n, s0.push !== undefined ? s0.push : s0.r);
          var s, last = i === EV.steps.length - 1;
          if (s0.push !== undefined) s = /^\d/.test(s0.n.v) ? (en ? 'Read ' + s0.n.v + ': a number, onto the stack.' : 'Leo ' + s0.n.v + ': un número, a la pila.') : (en ? 'Read ' + s0.n.v + ': its value, ' + nm(s0.push, lang) + ', onto the stack.' : 'Leo ' + s0.n.v + ': su valor, ' + nm(s0.push, lang) + ', a la pila.');
          else s = (en ? 'Read ' + s0.n.v + ': I take the last two, ' : 'Leo ' + s0.n.v + ': saco los dos últimos, ') + nm(s0.a, lang) + (en ? ' and ' : ' y ') + nm(s0.b, lang) + (en ? ', and push ' : ', y apilo ') + nm(s0.a, lang) + ' ' + s0.n.v + ' ' + nm(s0.b, lang) + ' = ' + nm(s0.r, lang) + '.';
          if (last) s += ' ' + (en ? 'One number is left: the result is ' + nm(EV.res, lang) + '. In infix, with the same values, it gives the same.' : 'Queda un solo número: el resultado es ' + nm(EV.res, lang) + '. En infija, con los mismos valores, da lo mismo.');
          var vv = new Map(val);
          push({ kind: 'expr', T: X, nots: nots, show: 3, ev: true, cur: s0.n, val: vv, st: s0.st, done: E.post(X).slice(0, i + 1), code: s0.push !== undefined ? 'pila.append(' + nm(s0.push, 'en') + ')' : 'pila.append(' + nm(s0.a, 'en') + ' ' + E.py(s0.n.v) + ' ' + nm(s0.b, 'en') + ')', res: '[' + s0.st.map(function (x) { return nm(x, 'en'); }).join(', ') + ']', fin: last, v: last ? EV.res : undefined }, s);
        });
        if (les.k === 'expresion') { out[4].s[0] = (en ? 'Now we evaluate the postfix form with v = 4, e = 2 and d = 5, reading from left to right. ' : 'Ahora evaluamos la postfija con v = 4, e = 2 y d = 5, leyendo de izquierda a derecha. ') + out[4].s[0]; out[4].s[1] = out[4].s[0]; }
      }
    } else if (les.kind === 'huff' || les.kind === 'dec') {
      var H = E.huffman(les.F), S = H.steps;
      if (les.kind === 'huff') {
        S.forEach(function (h, i) {
          var s;
          if (!i) s = say(0) || (en ? 'One one-vertex tree per symbol, each with its weight.' : 'Un árbol de un vértice por símbolo, cada uno con su peso.');
          else {
            var a = h.pick[0], b = h.pick[1], nmT = function (x) { return x.sym ? x.v : '(' + E.leaves(x).map(function (l) { return l.v; }).join('') + ')'; };
            s = (en ? 'The two lightest: ' : 'Los dos de menor peso: ') + nmT(a) + ' ' + fw(H, a.w, lang) + (en ? ' and ' : ' y ') + nmT(b) + ' ' + fw(H, b.w, lang) + '. ' + (en ? 'They join into a tree of weight ' : 'Se unen en un árbol de peso ') + fw(H, h.made.w, lang) + (en ? ', the heavier on the left (0).' : ', el mayor a la izquierda (0).');
            if (h.forest.length === 1) s += ' ' + (en ? 'A single tree is left: done.' : 'Queda un solo árbol: terminado.');
          }
          push({ kind: 'huff', forest: h.forest, made: h.made, pick: h.pick, i: i, H: H, code: i ? 'heapq.heappush(m, ' + nm(h.made.w, 'en') + ')' : 'heapq.heapify(m)', res: '[' + h.forest.map(function (x) { return x.w; }).sort(function (x, y) { return x - y; }).map(function (x) { return nm(x, 'en'); }).join(', ') + ']' }, s);
        });
        var cs = les.F.map(function (f) { return f[0] + ' = ' + H.codes[f[0]]; }).join(', ');
        push({ kind: 'huff', forest: [H.T], H: H, i: S.length, codes: true, code: 'huffman(frec)', res: nm(H.mean, 'en') + ' bits' },
          (en ? 'Reading the paths (left 0, right 1): ' : 'Leyendo los caminos (izquierda 0, derecha 1): ') + cs + '. ' + (en ? 'Average length: sum of weight × bits = ' : 'Longitud media: suma de peso × bits = ') + nm(H.mean, lang) + ' bits' + (H.total !== 1 ? (en ? ' (dividing by the total weight, ' + nm(H.total, lang) + ')' : ' (dividiendo entre el peso total, ' + nm(H.total, lang) + ')') : '') + '.'
          + (Math.abs(H.total - 1) < 1e-9 && les.F.length > 2 ? ' ' + (en ? 'With a fixed-length code it would be ' : 'Con un código de longitud fija serían ') + Math.ceil(Math.log2(les.F.length)) + ' bits.' : ''));
      }
      if (les.kind === 'dec' || les.bits) {
        var D = E.decode(H.T, les.bits), cur = H.T, at = 0;
        if (les.kind === 'dec') push({ kind: 'dec', T: H.T, H: H, bits: les.bits, i: 0, cur: H.T, msg: [], code: 'nodo = raiz', res: '' }, say(0) || '');
        else push({ kind: 'dec', T: H.T, H: H, bits: les.bits, i: 0, cur: H.T, msg: [], code: 'nodo = raiz', res: '' }, en ? 'Now we decode ' + les.bits + ' with that tree.' : 'Ahora decodificamos ' + les.bits + ' con ese árbol.');
        D.steps.forEach(function (d, i) {
          var s, last = i === D.steps.length - 1;
          if (d.bad) s = en ? 'Bit ' + d.b + ': there is no branch there. This is not a valid message for this code; I go back to the root.' : 'Bit ' + d.b + ': ahí no hay rama. No es un mensaje válido para este código; vuelvo a la raíz.';
          else if (d.leaf) s = (en ? 'Bit ' + d.b + ': ' + (d.b === '0' ? 'left' : 'right') + ', and it is leaf ' + d.n.v + '. I write it down and go back to the root.' : 'Bit ' + d.b + ': a la ' + (d.b === '0' ? 'izquierda' : 'derecha') + ', y es la hoja ' + d.n.v + '. La apunto y vuelvo a la raíz.');
          else s = en ? 'Bit ' + d.b + ': ' + (d.b === '0' ? 'left' : 'right') + '. Not a leaf yet: I keep going down.' : 'Bit ' + d.b + ': a la ' + (d.b === '0' ? 'izquierda' : 'derecha') + '. Todavía no es una hoja: sigo bajando.';
          if (last) s += ' ' + (D.rest ? (en ? 'The bits run out halfway down: the message is incomplete.' : 'Los bits se acaban a medio camino: el mensaje está incompleto.') : (en ? 'Message: ' + D.msg.join(', ') + ', with no separators between the alerts: that is what a prefix code gives.' : 'Mensaje: ' + D.msg.join(', ') + ', sin ninguna marca de separación: eso es lo que da un código prefijo.'));
          push({ kind: 'dec', T: H.T, H: H, bits: les.bits, i: i + 1, cur: d.n || H.T, leaf: d.leaf, hot: d.n ? edgesTo(H.T, d.n) : [], msg: d.msg, code: d.bad ? 'KeyError' : 'nodo = nodo[' + d.b + ']', res: d.leaf ? '"' + d.n.v + '"' : (d.n ? (en ? 'internal' : 'interno') : '—'), fin: last }, s);
        });
      }
    }
    return out;
  }
  /* ------------------------------------------------ montar */
  function mount(el) {
    var lang = el.getAttribute('data-lang') === 'en' ? 'en' : 'es', t = TX[lang], li = lang === 'en' ? 1 : 0, en = li === 1;
    var UI = K.mount(el, { sim: 'ar', title: t.title, d: true }), q = UI.q, uid = UI.id;
    LES.forEach(function (l) { l.steps = stepsOf(l, lang); });
    var ED = { tr: TT, ex: EXP, env: 'v=4, e=2, d=5', bst: INS.join(', '), hf: en ? 'G 0.32; P 0.21; F 0.14; C 0.13; T 0.12; X 0.08' : 'G 0,32; P 0,21; F 0,14; C 0,13; T 0,12; X 0,08', bits: '0011010' };
    var inp = function (cls, lab) { return '<input type="text" class="ar-in ' + cls + '" spellcheck="false" autocomplete="off" aria-label="' + esc(lab) + '">'; };
    var btn = function (a, icon, lab, p) { return '<button type="button" class="slk-btn' + (p ? ' slk-btn--p' : '') + '" data-ra="' + a + '">' + ico(icon, 14) + '<span>' + esc(lab) + '</span></button>'; };
    var main = '<div class="ar-edw" hidden>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.tr) + '</p>' + inp('ar-tr', t.tr) + '<p class="ar-h">' + esc(t.trHint) + '</p>'
      + '<div class="m1-btns">' + btn('pre', GL.down, t.pre, 1) + btn('in', GL.mid, t.ino) + btn('post', GL.up, t.post) + '</div>'
      + '<p class="m1-h ar-sp">' + esc(t.ex) + '</p>' + inp('ar-ex', t.ex) + '<p class="ar-h">' + esc(t.exHint) + '</p>'
      + '<p class="m1-h">' + esc(t.env) + '</p>' + inp('ar-env', t.env) + '<p class="ar-h">' + esc(t.envHint) + '</p>'
      + '<div class="m1-btns">' + btn('ex', GL.expr, t.exGo) + '</div></div>'
      + '<div class="m1-grp"><p class="m1-h">' + esc(t.bst) + '</p>' + inp('ar-bst', t.bst) + '<p class="ar-h">' + esc(t.bstHint) + '</p>'
      + '<div class="m1-btns">' + btn('bst', GL.sort, t.bstGo) + '</div>'
      + '<p class="m1-h ar-sp">' + esc(t.hf) + '</p>' + inp('ar-hf', t.hf) + '<p class="ar-h">' + esc(t.hfHint) + '</p>'
      + '<p class="m1-h">' + esc(t.bits) + '</p>' + inp('ar-bits', t.bits)
      + '<div class="m1-btns ar-sp">' + btn('hf', GL.zip, t.hfGo) + '</div><p class="ar-err" aria-live="polite"></p></div></div>'
      + '<div class="ar-board"><div class="ar-plw"><svg class="ar-pl" viewBox="0 0 600 300" role="img" aria-label="' + esc(t.plane) + '"><g class="ar-g"></g></svg></div>'
      + '<div class="ar-side"><div class="ar-s1"></div><div class="ar-s2"></div><div class="ar-s3"></div><p class="ar-ver" aria-live="polite"></p></div></div>';
    var CUR = null;
    var C = CA.card(UI, { lessons: LES, main: main,
      onLoad: function (les) { CUR = les; },
      onStep: function (les, k, ox) { render(les.steps[k], ox.anim); },
      xp: function () { return xp(CUR.steps[C.D.pos()]); },
      state: function () { return CUR && /^tuy/.test(CUR.k) ? { ED: ED, k: CUR.k, tk: CUR.tk } : null; },
      restore: function () {}
    });
    var TOG = document.createElement('button'); TOG.type = 'button'; TOG.className = 'slk-btn pm3-codeb ar-tog'; TOG.setAttribute('data-ra', 'tog'); TOG.setAttribute('aria-expanded', 'false');
    q('.m1-head__r').insertBefore(TOG, q('.m1-head__r').firstChild);
    function tog(open) { var w = q('.ar-edw'); w.hidden = !open; TOG.setAttribute('aria-expanded', open ? 'true' : 'false'); TOG.innerHTML = ico(GL.tree, 16) + '<span>' + esc(open ? t.hideM : t.showM) + '</span>'; }
    tog(false);
    /* ---------- el dibujo */
    function f1(x) { return Math.round(x * 10) / 10; }
    function lab(n, huff, H) { return huff && !n.sym ? E.fw(n.w, H.dec, lang) : n.v; }
    function draw(st) {
      var huff = st.kind === 'huff' || st.kind === 'dec', trees = st.forest || (st.T ? [st.T] : []), P = [], col = 0;
      trees.forEach(function (T) { var L = E.layout(T, col); P = P.concat(L); col += L.length + 1; });
      var NC = Math.max(1, col - 1), D = 0; P.forEach(function (p) { D = Math.max(D, p.d); });
      var W = (q('.ar-plw').clientWidth || 600) < 480 ? 430 : 600, cw = Math.min(70, (W - 70) / Math.max(NC - 1, 1)), x0 = (W - cw * (NC - 1)) / 2, rh = D > 4 ? 56 : 66, H = 44 + D * rh + (huff ? 46 : 34);
      var R = Math.max(12, Math.min(19, cw * 0.42)), pos = new Map();
      P.forEach(function (p) {
        var lb = lab(p.n, huff, st.H), w = Math.max(2 * R, String(lb).length * 10 + 14);
        pos.set(p.n, { x: x0 + p.x * cw, y: 30 + p.d * rh, w: w, p: p });
      });
      var hot = st.hot || [], isHot = function (a, b) { return hot.some(function (h) { return h[0] === a && h[1] === b; }); };
      var s = '', done = st.V ? st.V.slice(0, st.i) : (st.done || []), path = st.path || [], pick = st.pick || [];
      if (st.kind === 'bst' && st.V) done = st.V;
      P.forEach(function (p) {
        if (!p.par) return;
        var a = pos.get(p.par.n), b = pos.get(p.n), h = isHot(p.par.n, p.n) || (st.made && p.par.n === st.made);
        var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ra = 15, rb = 15;
        s += '<line class="ar-e' + (h ? ' is-hot' : '') + '" x1="' + f1(a.x + dx / d * ra) + '" y1="' + f1(a.y + dy / d * ra) + '" x2="' + f1(b.x - dx / d * rb) + '" y2="' + f1(b.y - dy / d * rb) + '"/>';
        if (huff) {
          var side = p.par.n.ch.indexOf(p.n), mx = (a.x + b.x) / 2 + (side ? 9 : -9), my = (a.y + b.y) / 2 - 2;
          s += '<text class="ar-el' + (h ? ' is-hot' : '') + '" x="' + f1(mx) + '" y="' + f1(my) + '" text-anchor="middle">' + side + '</text>';
        }
      });
      P.forEach(function (p) {
        var n = p.n, o = pos.get(n), on = st.cur === n || (st.made === n), dn = done.indexOf(n) >= 0, pa = path.indexOf(n) >= 0 || pick.indexOf(n) >= 0;
        var leafHit = st.kind === 'dec' && st.leaf && st.cur === n;
        var cls = 'ar-n' + (on ? ' is-on' : '') + (dn && !on ? ' is-done' : '') + (pa && !on ? ' is-path' : '') + (leafHit ? ' is-fin' : '') + (huff && n.sym ? ' is-sym' : '');
        var lb = lab(n, huff, st.H), w = o.w, r = R;
        s += '<g class="' + cls + '">' + (w > 2 * R + 1 ? '<rect x="' + f1(o.x - w / 2) + '" y="' + f1(o.y - r) + '" width="' + f1(w) + '" height="' + (2 * r) + '" rx="' + r + '"/>' : '<circle cx="' + f1(o.x) + '" cy="' + o.y + '" r="' + r + '"/>')
          + '<text x="' + f1(o.x) + '" y="' + (o.y + 5) + '" text-anchor="middle">' + esc(lb) + '</text></g>';
        if (huff && n.sym) s += '<text class="ar-w" x="' + f1(o.x) + '" y="' + (o.y + r + 15) + '" text-anchor="middle">' + esc(st.codes ? st.H.codes[n.v] : E.fw(n.w, st.H.dec, lang)) + '</text>';
        if (st.V && st.kind === 'trav') { var k = st.V.indexOf(n); if (k >= 0 && k < st.i) s += '<text class="ar-ord" x="' + f1(o.x + R + 4) + '" y="' + (o.y - R + 4) + '">' + (k + 1) + '</text>'; }
        if (st.val && st.val.has(n)) s += '<text class="ar-val" x="' + f1(o.x) + '" y="' + (o.y + r + 16) + '" text-anchor="middle">' + esc(nm(st.val.get(n), lang)) + '</text>';
      });
      return { svg: s, H: H, W: W };
    }
    function chips(L, curI, cls) {
      return '<div class="ar-chips">' + (L.length ? L.map(function (x, i) { return '<span class="ar-chip' + (i === curI ? ' is-now' : '') + (cls ? ' ' + cls : '') + '">' + esc(x) + '</span>'; }).join('') : '<span class="ar-emp">' + esc(t.empty) + '</span>') + '</div>';
    }
    function cells(L, i, now) {
      return '<div class="ar-cells">' + L.map(function (c, k) { return '<span class="ar-cell' + (k < i - (now ? 1 : 0) ? ' is-read' : '') + (now && k === i - 1 ? ' is-now' : '') + '">' + esc(c) + '</span>'; }).join('') + '</div>';
    }
    function lbl(x) { return '<p class="ar-lbl">' + esc(x) + '</p>'; }
    function side(st) {
      var s1 = '', s2 = '', s3 = '', ver = '';
      if (st.kind === 'trav') {
        s1 = '<div class="ar-kind"><span class="ar-pill">' + esc(t.kinds[st.tk]) + '</span><span class="ar-sig">' + esc(t.rule[st.tk]) + '</span></div>';
        s2 = lbl(t.trav) + '<div class="ar-cells">' + st.V.map(function (n, k) { return '<span class="ar-cell' + (k < st.i - 1 ? ' is-read' : k === st.i - 1 ? ' is-now' : ' is-todo') + '">' + (k < st.i ? esc(n.v) : '') + '</span>'; }).join('') + '</div>';
        if (st.fin) ver = E.labels(st.V).join(' ');
      } else if (st.kind === 'bst') {
        s1 = '<div class="ar-kind"><span class="ar-pill">' + (en ? 'BST' : 'ABB') + '</span><span class="ar-sig">' + esc(en ? 'smaller left · bigger right' : 'menor izquierda · mayor derecha') + '</span></div>';
        s2 = lbl(t.order) + cells(st.list, st.i, !st.done && st.i > 0);
        if (st.done) s3 = lbl(t.inord) + chips(E.labels(st.V), -1, 'is-ok');
        else if (st.cmp && st.cmp.length) s3 = lbl(t.cmp) + '<ul class="ar-cmp">' + st.cmp.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
      } else if (st.kind === 'expr') {
        var rows = [['pre', t.prefix], ['in', t.infix], ['post', t.postfix]];
        s1 = lbl(t.nots) + '<div class="ar-tw"><table class="ar-t"><tbody>' + rows.map(function (r, k) {
          var vis = st.show > k; return '<tr' + (st.show === k + 1 && !st.ev ? ' class="is-on"' : '') + '><th>' + esc(r[1]) + '</th><td>' + (vis ? esc(st.nots[r[0]]) : '…') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
        if (st.ev) s2 = lbl(t.stack) + chips(st.st.map(function (x) { return nm(x, lang); }), st.st.length - 1);
        if (st.fin) ver = t.res + ': ' + nm(st.v, lang);
      } else if (st.kind === 'huff') {
        if (st.codes) {
          var H = st.H, F = Object.keys(H.codes);
          s1 = lbl(t.codes) + '<div class="ar-tw"><table class="ar-t"><thead><tr><th>' + esc(t.sym) + '</th><th>' + esc(t.w) + '</th><th>' + esc(t.code) + '</th><th>' + esc(t.len) + '</th></tr></thead><tbody>'
            + H.F.map(function (f) { var l = { v: f[0], w: f[1] }; return '<tr><th>' + esc(l.v) + '</th><td>' + esc(E.fw(l.w, H.dec, lang)) + '</td><td>' + H.codes[l.v] + '</td><td>' + H.codes[l.v].length + '</td></tr>'; }).join('') + '</tbody></table></div>';
          ver = t.mean + ': ' + nm(st.H.mean, lang) + ' bits'; void F;
        } else {
          var fs = st.forest.slice().sort(function (a, b) { return a.w - b.w || a.k - b.k; });
          s1 = lbl(t.forest) + '<div class="ar-chips">' + fs.map(function (x) {
            var nmx = x.sym ? x.v : E.leaves(x).map(function (l) { return l.v; }).join('');
            return '<span class="ar-chip' + (x === st.made ? ' is-now' : '') + '"><b>' + esc(nmx) + '</b> ' + esc(E.fw(x.w, st.H.dec, lang)) + '</span>';
          }).join('') + '</div>';
        }
      } else if (st.kind === 'dec') {
        s1 = lbl(t.bitsL) + cells(st.bits.split(''), st.i, st.i > 0);
        s2 = lbl(t.msg) + chips(st.msg, st.leaf ? st.msg.length - 1 : -1, 'is-ok');
        if (st.fin) ver = st.msg.join(' ');
      }
      q('.ar-s1').innerHTML = s1; q('.ar-s2').innerHTML = s2; q('.ar-s3').innerHTML = s3;
      var v = q('.ar-ver'); v.textContent = ver; v.className = 'ar-ver' + (ver ? ' is-yes' : '');
    }
    function render(st, anim) {
      var r = draw(st);
      q('.ar-g').innerHTML = r.svg;
      q('.ar-pl').setAttribute('viewBox', '0 0 ' + r.W + ' ' + Math.max(150, Math.round(r.H)));
      side(st);
      C.setStrip(st.code, st.res);
      if (anim) K.anim(q('.ar-g'), [{ opacity: 0.55 }, { opacity: 1 }], { duration: 260 });
    }
    /* ---------- «Explícamelo con calma» */
    function xp(st) {
      var lead, tip, parts = [];
      if (st.kind === 'trav') {
        lead = en ? 'The three traversals are recursive and only differ in when the root is visited: before its subtrees (preorder), after the first one (inorder) or after all of them (postorder).' : 'Los tres recorridos son recursivos y solo cambian en cuándo se visita la raíz: antes que sus subárboles (preorden), después del primero (inorden) o después de todos (postorden).';
        parts.push({ c: st.tk === 'pre' ? 'return [r] + sum(pre(h) for h in hijos)' : st.tk === 'in' ? 'return ino(h1) + [r] + sum(ino(h) for h in resto)' : 'return sum(post(h) for h in hijos) + [r]', d: en ? 'The recursive definition, written in one line.' : 'La definición recursiva, escrita en una línea.' });
        parts.push({ c: st.code, d: en ? 'This step: the vertex that is written down now (the number next to each vertex is its position).' : 'Este paso: el vértice que se apunta ahora (el número junto a cada vértice es su posición).' });
        tip = en ? 'go round the tree from the outside starting left of the root: preorder writes a vertex the first time you pass it, postorder the last time, inorder when you pass underneath.' : 'rodea el árbol por fuera empezando por la izquierda de la raíz: el preorden apunta un vértice la primera vez que pasas, el postorden la última y el inorden cuando pasas por debajo.';
      } else if (st.kind === 'bst') {
        lead = en ? 'In a BST, everything in the left subtree is smaller and everything in the right one is bigger. Inserting is searching: where the search falls off the tree, the new leaf hangs.' : 'En un ABB, todo lo del subárbol izquierdo es menor y todo lo del derecho, mayor. Insertar es buscar: donde la búsqueda se cae del árbol, se cuelga la hoja nueva.';
        parts.push({ c: 'if x < arbol[0]: arbol[1] = insertar(arbol[1], x)', d: en ? 'Smaller: down the left.' : 'Menor: se baja por la izquierda.' });
        parts.push({ c: 'else: arbol[2] = insertar(arbol[2], x)', d: en ? 'Bigger: down the right.' : 'Mayor: se baja por la derecha.' });
        tip = en ? 'the shape depends on the arrival order: the same names in alphabetical order would give a single long branch.' : 'la forma depende del orden de llegada: los mismos nombres en orden alfabético darían una sola rama larga.';
      } else if (st.kind === 'expr') {
        lead = st.ev ? (en ? 'A stack: numbers go on top; an operator takes the last two (the lower one is the left operand), operates and pushes the result.' : 'Una pila: los números se ponen encima; un operador saca los dos últimos (el de abajo es el operando izquierdo), opera y apila el resultado.')
          : (en ? 'Internal vertices are operators and leaves are operands. Each traversal writes the same tree in a different notation.' : 'Los vértices internos son operadores y las hojas, operandos. Cada recorrido escribe el mismo árbol en una notación distinta.');
        parts.push({ c: 'preorden → ' + st.nots.pre, d: en ? 'Prefix (Polish).' : 'Prefija (polaca).' });
        parts.push({ c: 'postorden → ' + st.nots.post, d: en ? 'Postfix (reverse Polish): no brackets needed.' : 'Postfija (polaca inversa): no necesita paréntesis.' });
        tip = en ? 'in infix, put back the brackets the tree had implicitly; without them it would be a different calculation.' : 'en la infija, pon los paréntesis que el árbol tenía implícitos; sin ellos sería otra cuenta.';
      } else if (st.kind === 'huff') {
        lead = en ? 'Huffman always joins the two lightest trees of everything that is left, not the new tree with the next symbol. Rare symbols end up deep (long codes) and frequent ones near the root.' : 'Huffman une siempre los dos árboles de menor peso de todo lo que queda, no el árbol nuevo con el siguiente símbolo. Los raros acaban abajo (códigos largos) y los frecuentes, cerca de la raíz.';
        parts.push({ c: 'L = Σ p · bits', d: en ? 'The average length: each probability by the length of its code.' : 'La longitud media: cada probabilidad por la longitud de su código.' });
        tip = en ? 'if the convention puts the lighter one on the left, the 0s and 1s change but the lengths and the average do not.' : 'si la convención pone el menor a la izquierda, cambian los ceros y unos, pero no las longitudes ni la media.';
      } else {
        lead = en ? 'Symbols are only at the leaves, so no path to a symbol goes through another one: no code is a prefix of another and the message needs no separators.' : 'Los símbolos solo están en las hojas, así que ningún camino a un símbolo pasa por otro: ningún código es prefijo de otro y el mensaje no necesita separaciones.';
        parts.push({ c: st.code, d: en ? '0 is the left child and 1 the right one.' : '0 es el hijo izquierdo y 1, el derecho.' });
        tip = en ? 'when you reach a leaf, write it down and start again from the root.' : 'al llegar a una hoja, apúntala y vuelve a empezar desde la raíz.';
      }
      return { code: st.code, lead: esc(lead), parts: parts.map(function (p) { return { c: p.c, d: esc(p.d) }; }), tip: esc(tip) };
    }
    /* ---------- «Tu árbol» */
    function edDraw() { q('.ar-tr').value = ED.tr; q('.ar-ex').value = ED.ex; q('.ar-env').value = ED.env; q('.ar-bst').value = ED.bst; q('.ar-hf').value = ED.hf; q('.ar-bits').value = ED.bits; }
    function edRead() { ED.tr = q('.ar-tr').value; ED.ex = q('.ar-ex').value; ED.env = q('.ar-env').value; ED.bst = q('.ar-bst').value; ED.hf = q('.ar-hf').value; ED.bits = q('.ar-bits').value.replace(/\s+/g, ''); }
    function err(m) { q('.ar-err').textContent = m || ''; }
    function build(k, tk) {   // la lección de «tu árbol» a partir de lo escrito; null y el error si no vale
      if (k === 'tuyo-tr') { var r = E.parse(ED.tr); if (r.err) return { err: t.err[r.err] }; return { les: { k: k, tk: tk, g: GL.tree, kind: 'trav', T: r.T, n: [TX.es.trN, TX.en.trN], d: [TX.es.trD, TX.en.trD] } }; }
      if (k === 'tuyo-ex') {
        var x = E.expr(ED.ex); if (x.err) return { err: t.err[x.err] };
        var env = E.parseEnv(ED.env); if (!env) return { err: t.err.env };
        var vs = E.vars(x.T), miss = vs.filter(function (v) { return env[v] === undefined; });
        if (Object.keys(env).length && miss.length) return { err: fill(t.err.vars, { v: miss[0] }) };
        return { les: { k: k, g: GL.expr, kind: 'expr', T: x.T, env: miss.length ? null : env, n: [TX.es.exN, TX.en.exN], d: [TX.es.exD, TX.en.exD] } };
      }
      if (k === 'tuyo-bst') {
        var L = ED.bst.split(/[,;]/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (!L.length) return { err: t.err.list }; if (L.length > 31) return { err: t.err.big };
        return { les: { k: k, g: GL.sort, kind: 'bst', list: L, n: [TX.es.bsN, TX.en.bsN], d: [TX.es.bsD, TX.en.bsD] } };
      }
      var f = E.parseFreq(ED.hf); if (f.err) return { err: t.err[f.err] };
      if (ED.bits && /[^01]/.test(ED.bits)) return { err: t.err.bits };
      return { les: { k: 'tuyo-hf', g: GL.zip, kind: 'huff', F: f.F, bits: ED.bits.slice(0, 40), n: [TX.es.hfN, TX.en.hfN], d: [TX.es.hfD, TX.en.hfD] } };
    }
    function addLes(les) { les.steps = stepsOf(les, lang); var i = LES.findIndex(function (l) { return /^tuy/.test(l.k); }); if (i >= 0) LES[i] = les; else LES.push(les); C.load(les.k); }
    function go(k, tk) { edRead(); var r = build(k, tk); if (r.err) { err(r.err); return; } err(''); addLes(r.les); tog(false); }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ra]'); if (!b || !el.contains(b)) return;
      var a = b.getAttribute('data-ra');
      if (a === 'tog') tog(q('.ar-edw').hidden);
      else if (a === 'pre' || a === 'in' || a === 'post') go('tuyo-tr', a);
      else if (a === 'ex') go('tuyo-ex'); else if (a === 'bst') go('tuyo-bst'); else if (a === 'hf') go('tuyo-hf');
    });
    el.addEventListener('keydown', function (e) {
      var x = e.target; if (e.key !== 'Enter' || !x.classList || !x.classList.contains('ar-in') || !el.contains(x)) return;
      e.preventDefault();
      if (x.classList.contains('ar-tr')) go('tuyo-tr', 'pre'); else if (x.classList.contains('ar-ex') || x.classList.contains('ar-env')) go('tuyo-ex'); else if (x.classList.contains('ar-bst')) go('tuyo-bst'); else go('tuyo-hf');
    });
    /* ---------- «Ponte a prueba» */
    function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function randBin(n) {   // binario de n vértices con letras a, b, c… en preorden
      var root = E.node('?'), all = [root];
      while (all.length < n) {
        var p = all[ri(0, all.length - 1)], s = ri(0, 1);
        while (p.ch.length < 2) p.ch.push(null);
        if (!p.ch[s]) { var c = E.node('?'); p.ch[s] = c; all.push(c); }
      }
      all.forEach(function (m) { while (m.ch.length && m.ch[m.ch.length - 1] === null) m.ch.pop(); });
      E.pre(root).forEach(function (m, i) { m.v = 'abcdefghij'[i]; });
      return root;
    }
    function ascii(T) {   // el árbol en texto, para la caja del reto
      var P = E.layout(T), D = 0, px = function (p) { return p.x * 3 + 1; };
      P.forEach(function (p) { D = Math.max(D, p.d); });
      var W = P.length * 3 + 2, rows = [];
      for (var d = 0; d <= D; d++) {
        var a = new Array(W).fill(' '), b = new Array(W).fill(' ');
        P.forEach(function (p) {
          if (p.d === d) a[px(p)] = p.n.v;
          if (p.d === d + 1) { var m = Math.round((px(p) + px(p.par)) / 2); b[m] = p.par.n.ch.indexOf(p.n) === 0 ? '/' : '\\'; }
        });
        rows.push(a.join('').replace(/\s+$/, ''));
        if (d < D) rows.push(b.join('').replace(/\s+$/, ''));
      }
      return rows.join('\n');
    }
    function randExpr() {   // 3 o 4 operadores, enteros del 1 al 9, sin divisiones; resultado entero y no enorme
      var X, v;
      do {
        var leaves = [E.node(String(ri(1, 9)))], nOps = ri(3, 4);
        for (var i = 0; i < nOps; i++) {
          var k = ri(0, leaves.length - 1), o = ['+', '−', '·'][ri(0, 2)], nw = E.node(o, Math.random() < 0.5 ? [leaves[k], E.node(String(ri(1, 9)))] : [E.node(String(ri(1, 9))), leaves[k]]);
          leaves[k] = nw;
        }
        X = leaves[0]; v = E.evalSteps(X, {}).res;
      } while (Math.abs(v) > 200);
      return { X: X, v: v };
    }
    function randFreq() {
      var n = ri(4, 6), w, S = 'ABCDEFG'.slice(0, n).split('');
      do { w = S.map(function () { return ri(4, 40); }); } while (new Set(w).size < n);
      var tot = w.reduce(function (a, b) { return a + b; }, 0), F = S.map(function (s, i) { return [s, w[i]]; });
      // a centésimas que sumen 100
      var P = F.map(function (f) { return [f[0], Math.round(f[1] / tot * 100)]; }), sum = P.reduce(function (a, f) { return a + f[1]; }, 0);
      P[0][1] += 100 - sum; if (new Set(P.map(function (f) { return f[1]; })).size < n || P.some(function (f) { return f[1] < 1; })) return randFreq();
      return P.map(function (f) { return [f[0], f[1] / 100]; });
    }
    var LV = [
      { gen: function () { var T = randBin(ri(6, 7)), tk = ['pre', 'in', 'post'][ri(0, 2)];
        return { q: fill(t.lq1, { k: t.kinds[tk] }), code: ascii(T), ans: E.labels(E.trav(T, tk)).join(' '), hint: t.h1[tk], mode: 'text', norm: function (x) { return String(x).toLowerCase().replace(/[^a-j]/g, ''); } }; } },
      { gen: function () { var r = randExpr(); return { q: t.lq2, code: E.postfix(r.X), ans: nm(r.v, lang), hint: t.h2, mode: 'text', norm: function (x) { var m = String(x).replace(/\s/g, '').replace('−', '-').match(/-?\d+/); return m ? String(+m[0]) : ''; } }; } },
      { gen: function () { var F = randFreq(), H = E.huffman(F);
        return { q: t.lq3, code: F.map(function (f) { return f[0] + '  ' + nm(f[1], lang); }).join('\n'), ans: nm(H.mean, lang), hint: t.h3, mode: 'decimal', norm: function (x) { var v = parseFloat(String(x).replace(',', '.')); return isNaN(v) ? '' : v.toFixed(2); } }; } }
    ];
    LV.forEach(function (l, i) { l.n = [TX.es.lv[i][0], TX.en.lv[i][0]]; l.d = [TX.es.lv[i][1], TX.en.lv[i][1]]; });
    K.levels(UI, { key: 'sl_sim_ar_niveles', need: 3, levels: LV, hl: function (s) { return esc(s); } });
    edDraw();
    // si lo guardado o el enlace compartido es «tu árbol», se rehace antes de arrancar
    var hs = K.hashState(), sv = K.jget('sl_sim_ar_' + lang, null), st0 = hs && hs.k ? hs : sv;
    if (st0 && st0.x && st0.x.ED && /^tuy/.test(st0.k)) {
      ED = st0.x.ED; edDraw();
      var r0 = build(st0.k, st0.x.tk || 'pre');
      if (r0.les) { r0.les.steps = stepsOf(r0.les, lang); LES.push(r0.les); }
    }
    C.start();
  }
  window.SLARUI = { mount: mount, LES: LES, steps: stepsOf };
  K.boot('.sl-sim[data-sim="ar"]', mount);
})();
