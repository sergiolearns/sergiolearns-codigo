/* SergioLearns — simulador de ME2: regresión y residuos (v105, 26 nov 2026).
 * Pones, mueves y quitas puntos y ves la recta de mínimos cuadrados, los residuos y sus cuadrados, R², los gráficos
 * de diagnóstico, el apalancamiento y la distancia de Cook, con la salida de summary(lm()) que cambia en directo. */
(function () {
  'use strict';
  var K = window.SLK, S = window.SLST, M = window.SLM1, E = window.SLRR;
  if (!K || !S || !M || !E) return;
  var esc = K.esc, fill = K.fill, num = S.num, ico = K.ico;
  var MAXP = 40;
  var TX = {
    es: { title: 'sergio@learns: ~/laboratorio/simuladores/regresion-y-residuos', lyRes: 'Residuos', lySq: 'Cuadrados', lyWo: 'Recta sin el punto', lyInf: 'Influencia',
      hint: 'Toca un hueco para poner un punto, arrástralo para moverlo y márcalo para quitarlo. Con el teclado: flechas para moverlo y Supr para quitarlo.',
      eq: 'recta', r2: 'R²', s: 's (error típico residual)', rss: 'suma de cuadrados', n: 'n', none: 'Hacen falta dos puntos con x distintas para trazar una recta.',
      sel: 'El punto marcado', selNone: 'Marca un punto para ver su residuo, su apalancamiento y su distancia de Cook.', pt: 'punto', fitv: 'valor ajustado ŷ', res: 'residuo y − ŷ', lev: 'apalancamiento h', rstd: 'residuo estandarizado', cook: 'distancia de Cook',
      rm: 'Quitar este punto', vOk: 'Un punto corriente: ni se sale de la nube ni tira de la recta.', vOut: 'Atípico: su residuo es grande (|r| > 2), pero está en el centro de las x y apenas mueve la pendiente.',
      vLev: 'Apalancamiento alto (h > {u}): está lejos de las demás x. Si además se sale de la recta, la arrastra.', vInf: 'Influyente: D > 1. Lejos en x y fuera de la recta: quítalo y la recta cambia.',
      vInf2: 'D > 1: pesa mucho en la recta porque está en un extremo de las x y hay pocos datos.',
      dg: 'Diagnóstico', dgs: { rf: 'Residuos y ajustados', qq: 'Q-Q normal', lev: 'Apalancamiento' }, dgx: { rf: 'valores ajustados', qq: 'cuantiles teóricos', lev: 'apalancamiento h' }, dgy: { rf: 'residuos', qq: 'residuos estandarizados', lev: 'residuos estandarizados' },
      dgNo: 'Con tres puntos o más aparece el diagnóstico.', out: 'La salida de R', code: 'Las órdenes para tu script', copy: 'Copiar', copied: 'Copiado',
      data: 'Datos', dReset: 'Los de la lección', dOut: 'Añadir un punto influyente', dRand: 'Nube al azar', dClear: 'Vaciar', layers: 'Qué se dibuja', full: 'Ya hay {n} puntos: quita alguno para poner más.',
      ptA: 'Punto {i}: x = {x}, y = {y}', wo: 'sin el punto', cookL: 'D = {d}',
      lv: [['Predecir con la recta', 'Sustituye x en ŷ = b0 + b1·x.'], ['El residuo', 'Lo observado menos lo ajustado: e = y − ŷ.'], ['R² desde las sumas de cuadrados', 'R² = 1 − SCE/SCT. Con 3 decimales.'], ['El estadístico t', 't = estimación / error típico. Con 2 decimales.']],
      lq1: 'La recta ajustada es ŷ = {e}·x. ¿Qué predice para x = {x}?', lq2: 'Con ŷ = {e}·x, un dato tiene x = {x} e y = {y}. ¿Cuánto vale su residuo?', lq3: 'Un ajuste deja una suma de cuadrados de los residuos de {rss} y la suma de cuadrados total es {tss}. ¿Cuánto vale R²?',
      lq4: 'En summary(), la pendiente tiene Estimate = {b} y Std. Error = {se}. ¿Cuánto vale su t value?' },
    en: { title: 'sergio@learns: ~/lab/simulators/regression-and-residuals', lyRes: 'Residuals', lySq: 'Squares', lyWo: 'Line without the point', lyInf: 'Influence',
      hint: 'Tap an empty spot to add a point, drag it to move it and mark it to remove it. With the keyboard: arrows to move it and Delete to remove it.',
      eq: 'line', r2: 'R²', s: 's (residual standard error)', rss: 'sum of squares', n: 'n', none: 'You need two points with different x to draw a line.',
      sel: 'The marked point', selNone: 'Mark a point to see its residual, its leverage and its Cook’s distance.', pt: 'point', fitv: 'fitted value ŷ', res: 'residual y − ŷ', lev: 'leverage h', rstd: 'standardized residual', cook: 'Cook’s distance',
      rm: 'Remove this point', vOk: 'An ordinary point: it neither leaves the cloud nor pulls the line.', vOut: 'Outlier: its residual is large (|r| > 2), but it sits in the middle of the x values and barely moves the slope.',
      vLev: 'High leverage (h > {u}): it is far from the other x values. If it also leaves the line, it drags it.', vInf: 'Influential: D > 1. Far in x and off the line: remove it and the line changes.',
      vInf2: 'D > 1: it weighs a lot on the line because it sits at one end of the x values and there are few data.',
      dg: 'Diagnostics', dgs: { rf: 'Residuals vs fitted', qq: 'Normal Q-Q', lev: 'Leverage' }, dgx: { rf: 'fitted values', qq: 'theoretical quantiles', lev: 'leverage h' }, dgy: { rf: 'residuals', qq: 'standardized residuals', lev: 'standardized residuals' },
      dgNo: 'Diagnostics appear with three points or more.', out: 'The R output', code: 'The commands for your script', copy: 'Copy', copied: 'Copied',
      data: 'Data', dReset: 'The lesson’s data', dOut: 'Add an influential point', dRand: 'Random cloud', dClear: 'Clear', layers: 'What is drawn', full: 'There are already {n} points: remove one to add more.',
      ptA: 'Point {i}: x = {x}, y = {y}', wo: 'without the point', cookL: 'D = {d}',
      lv: [['Predict with the line', 'Plug x into ŷ = b0 + b1·x.'], ['The residual', 'Observed minus fitted: e = y − ŷ.'], ['R² from the sums of squares', 'R² = 1 − RSS/TSS. With 3 decimals.'], ['The t statistic', 't = estimate / standard error. With 2 decimals.']],
      lq1: 'The fitted line is ŷ = {e}·x. What does it predict for x = {x}?', lq2: 'With ŷ = {e}·x, a data point has x = {x} and y = {y}. What is its residual?', lq3: 'A fit leaves a residual sum of squares of {rss} and the total sum of squares is {tss}. What is R²?',
      lq4: 'In summary(), the slope has Estimate = {b} and Std. Error = {se}. What is its t value?' }
  };
  var P8 = [[40, 620], [50, 700], [60, 760], [60, 800], [70, 850], [80, 930], [90, 1010], [110, 1210]];
  var AXP = { x0: 30, x1: 140, y0: 400, y1: 1500, sx: 1, sy: 5, xn: ['metros', 'metres'], yn: ['euros', 'euros'], xl: ['superficie (m²)', 'floor area (m²)'], yl: ['alquiler (€ al mes)', 'rent (€ per month)'], far: [130, 800] };
  var AXV = { x0: 0, x1: 12, y0: -150, y1: 550, sx: 0.1, sy: 5, xn: ['dia', 'day'], yn: ['visitas', 'visits'], xl: ['día', 'day'], yl: ['visitas', 'visits'], far: [11.5, 60] };
  var DS = {
    pisos: { ax: AXP, p: P8 },
    ruido: { ax: AXP, p: [[40, 720], [50, 560], [60, 900], [60, 650], [70, 980], [80, 790], [90, 1150], [110, 1120]] },
    curva: { ax: AXV, p: [[1, 28], [2, 35], [3, 55], [4, 70], [5, 105], [6, 135], [7, 190], [8, 260], [9, 350], [10, 490]] },
    embudo: { ax: AXP, p: [[35, 560], [40, 640], [45, 620], [50, 720], [55, 650], [60, 820], [65, 700], [70, 960], [80, 780], [85, 1120], [95, 820], [100, 1300], [105, 900], [110, 1420]] },
    bien: { ax: AXP, p: [[35, 590], [40, 600], [45, 680], [50, 670], [55, 760], [60, 740], [65, 840], [70, 830], [80, 950], [85, 960], [95, 1090], [100, 1080], [105, 1160], [110, 1170]] }
  };
  var LES = [
    { k: 'recta', g: 'target', n: ['La recta de los ocho pisos', 'The line of the eight flats'], d: ['Qué hace mínimos cuadrados: la recta que deja los cuadrados de los residuos lo más pequeños posible.', 'What least squares does: the line that makes the squared residuals as small as possible.'], steps: [
      { d: 'pisos', ly: '', dg: 'rf', s: ['Ocho pisos de Guanarteme: en horizontal los metros, en vertical el alquiler. La recta es la de mínimos cuadrados, ŷ = 282,5 + 8,25·x: cada metro de más sube el alquiler unos 8,25 € al mes.', 'Eight flats in Guanarteme: floor area across, rent up. The line is the least-squares one, ŷ = 282.5 + 8.25·x: each extra square metre raises the rent by about 8.25 € a month.'] },
      { d: 'pisos', ly: 'r', dg: 'rf', sel: 3, s: ['Cada segmento vertical es un residuo: lo que el piso cuesta menos lo que la recta dice, e = y − ŷ. El piso marcado, de 60 m² y 800 €, está 22,5 € por encima: 800 − (282,5 + 8,25·60) = 22,5.', 'Each vertical segment is a residual: what the flat costs minus what the line says, e = y − ŷ. The marked flat, 60 m² and 800 €, is 22.5 € above: 800 − (282.5 + 8.25·60) = 22.5.'] },
      { d: 'pisos', ly: 'rq', dg: 'rf', ask: { q: ['¿Qué hace que esta recta sea «la mejor»?', 'What makes this line «the best»?'], o: [['Pasa por el mayor número de puntos', 'It goes through the most points'], ['Hace mínima la suma de los cuadrados de los residuos', 'It minimises the sum of squared residuals', 1], ['Deja el mismo número de puntos arriba y abajo', 'It leaves as many points above as below']] },
        s: ['Cada residuo se eleva al cuadrado (el área de su cuadrado) y se suman: aquí, 1775. Ninguna otra recta consigue una suma menor. Aquí los cuadrados son pequeños porque los pisos casi están sobre la recta: arrastra uno hacia arriba y mira crecer su cuadrado mientras la recta se recoloca.', 'Each residual is squared (the area of its square) and they are added up: here, 1775. No other line achieves a smaller sum. The squares are small here because the flats lie almost on the line: drag one upwards and watch its square grow while the line settles again.'] },
      { d: 'pisos', ly: 'r', dg: 'rf', s: ['Los residuos suman 0 y la recta pasa siempre por el punto medio (x̄, ȳ) = (70, 860). En R: lm(euros ~ metros). Abajo tienes su salida, igual que en la consola.', 'The residuals add up to 0 and the line always goes through the mean point (x̄, ȳ) = (70, 860). In R: lm(euros ~ metros). Its output is below, just as in the console.'] }
    ] },
    { k: 'r2', g: 'grid', n: ['Qué mide R²', 'What R² measures'], d: ['Casi la misma recta, dos nubes muy distintas: R² dice cuánto se pegan los puntos a ella.', 'Almost the same line, two very different clouds: R² says how close the points are to it.'], steps: [
      { d: 'pisos', ly: 'r', dg: 'rf', hl: 'r2', s: ['Con los ocho pisos, R² = 0,9928: la recta explica el 99,3 % de la variación de los alquileres. Los residuos son pequeños al lado de lo que varían los precios.', 'With the eight flats, R² = 0.9928: the line explains 99.3 % of the variation in rents. The residuals are small next to how much prices vary.'] },
      { d: 'ruido', ly: 'r', dg: 'rf', hl: 'r2', ask: { q: ['Otros ocho pisos, con mucha más dispersión. ¿Qué le pasa a R²?', 'Eight other flats, far more scattered. What happens to R²?'], o: [['Baja: los residuos son más grandes', 'It drops: the residuals are larger', 1], ['No cambia: la pendiente es parecida', 'It stays: the slope is similar'], ['Sube: hay más variación que explicar', 'It rises: there is more variation to explain']] },
        s: ['La pendiente casi no cambia (7,61 € por metro), pero R² cae a 0,639 y el error típico residual pasa de 17 € a 140 €. R² no mide la pendiente: mide cuánto de la variación de y queda explicado, 1 − SCE/SCT.', 'The slope barely changes (7.61 € per metre), but R² falls to 0.639 and the residual standard error goes from 17 € to 140 €. R² does not measure the slope: it measures how much of the variation in y is explained, 1 − RSS/TSS.'] },
      { d: 'ruido', ly: 'r', dg: 'rf', hl: 'b1', s: ['Mira también la fila de la pendiente: su error típico es 2,33 y el p-valor, 0,017. Con más ruido, la misma pendiente se estima con mucha menos precisión.', 'Look at the slope row too: its standard error is 2.33 and the p-value 0.017. With more noise, the same slope is estimated far less precisely.'] }
    ] },
    { k: 'influyente', g: 'flag', n: ['Un punto que manda', 'One point in charge'], d: ['Atípico, con apalancamiento o influyente: no es lo mismo, y la distancia de Cook lo separa.', 'Outlier, high leverage or influential: they are not the same, and Cook’s distance tells them apart.'], steps: [
      { d: 'pisos', add: [70, 1250], ly: 'rwi', dg: 'lev', sel: -1, s: ['Un ático de 70 m² a 1250 €. Su residuo es enorme (347 €), pero está justo en el centro de las x: la pendiente sigue en 8,25 y solo sube la recta entera. Es un atípico con poco apalancamiento (h = 0,11) y su distancia de Cook, 0,43, no llega a 1.', 'A 70 m² penthouse at 1250 €. Its residual is huge (347 €), but it sits right in the middle of the x values: the slope stays at 8.25 and the whole line just moves up. It is an outlier with low leverage (h = 0.11) and its Cook’s distance, 0.43, does not reach 1.'] },
      { d: 'pisos', add: [130, 1355], ly: 'rwi', dg: 'lev', sel: -1, s: ['Ahora un piso de 130 m² a 1355 €: lejísimos en x (h = 0,53, alto), pero justo sobre la recta. Su residuo es 0 y su distancia de Cook también: no cambia nada, solo confirma la recta (R² sube a 0,996).', 'Now a 130 m² flat at 1355 €: very far in x (h = 0.53, high), but right on the line. Its residual is 0 and so is its Cook’s distance: nothing changes, it only confirms the line (R² rises to 0.996).'] },
      { d: 'pisos', add: [130, 800], ly: 'rwi', dg: 'lev', sel: -1, ask: { q: ['El mismo piso de 130 m², pero a 800 €. ¿Qué pasa con la recta?', 'The same 130 m² flat, but at 800 €. What happens to the line?'], o: [['Casi nada: es un solo punto entre nueve', 'Hardly anything: it is one point out of nine'], ['Se tumba: el punto tira de ella', 'It flattens: the point pulls it', 1], ['Se desplaza hacia abajo, con la misma pendiente', 'It shifts down, with the same slope']] },
        s: ['Lejos en x y fuera de la recta: la pendiente se hunde de 8,25 a 3,90 y R² cae a 0,41. La línea discontinua es la recta sin ese punto. Su distancia de Cook es 3,89, muy por encima de 1: un punto influyente.', 'Far in x and off the line: the slope sinks from 8.25 to 3.90 and R² falls to 0.41. The dashed line is the fit without that point. Its Cook’s distance is 3.89, well above 1: an influential point.'] },
      { d: 'pisos', ly: 'ri', dg: 'lev', sel: 7, s: ['Y un aviso: con solo ocho pisos, el de 110 m² ya tiene D = 2,08 sin haber hecho nada raro. Con pocos datos, el del extremo siempre pesa mucho. La distancia de Cook señala a quién mirar, no a quién borrar.', 'And a warning: with only eight flats, the 110 m² one already has D = 2.08 without doing anything odd. With few data, the one at the end always weighs a lot. Cook’s distance tells you whom to look at, not whom to delete.'] }
    ] },
    { k: 'diagnostico', g: 'exam', n: ['Los residuos hablan', 'The residuals speak'], d: ['Un R² alto no basta: la forma de los residuos dice si la recta es el modelo que toca.', 'A high R² is not enough: the shape of the residuals says whether a line is the right model.'], steps: [
      { d: 'bien', ly: 'r', dg: 'rf', s: ['Así se ve un modelo sano: en «Residuos y ajustados» los puntos forman una banda sin forma alrededor del 0, igual de ancha a la izquierda que a la derecha.', 'This is what a healthy model looks like: in «Residuals vs fitted» the points form a shapeless band around 0, as wide on the left as on the right.'] },
      { d: 'curva', ly: 'r', dg: 'rf', ask: { q: ['Las visitas de un blog en sus diez primeros días: R² = 0,87. ¿Vale la recta?', 'A blog’s visits over its first ten days: R² = 0.87. Is the line good enough?'], o: [['Sí: un R² de 0,87 es alto', 'Yes: an R² of 0.87 is high'], ['No: los residuos dibujan una curva', 'No: the residuals draw a curve', 1], ['No se puede saber sin más datos', 'You cannot tell without more data']] },
        s: ['Los residuos son positivos al principio, negativos en medio y positivos al final: una U. La relación es curva (crece cada vez más deprisa) y la recta llega a predecir visitas negativas el día 1. Aquí toca log(visitas).', 'The residuals are positive at the start, negative in the middle and positive at the end: a U. The relation is curved (it grows faster and faster) and the line even predicts negative visits on day 1. This calls for log(visits).'] },
      { d: 'embudo', ly: 'r', dg: 'rf', s: ['Otro síntoma: el embudo. Los residuos se abren al crecer el valor ajustado: los pisos grandes varían mucho más de precio que los pequeños. La varianza no es constante (heterocedasticidad) y los errores típicos de summary() dejan de ser fiables.', 'Another symptom: the funnel. The residuals fan out as the fitted value grows: large flats vary far more in price than small ones. The variance is not constant (heteroscedasticity) and the standard errors in summary() stop being reliable.'] },
      { d: 'bien', ly: 'r', dg: 'qq', s: ['El Q-Q normal compara los residuos estandarizados con los de una normal: si siguen la diagonal, la hipótesis de normalidad aguanta. En R, plot(m, which = 1) y plot(m, which = 2) dibujan estos dos gráficos.', 'The normal Q-Q plot compares the standardized residuals with those of a normal: if they follow the diagonal, the normality assumption holds. In R, plot(m, which = 1) and plot(m, which = 2) draw these two plots.'] }
    ] },
    { k: 'summary', g: 'dice', n: ['Leer summary(lm())', 'Reading summary(lm())'], d: ['Cada número de la salida, de dónde sale y qué dice de los ocho pisos.', 'Every number in the output, where it comes from and what it says about the eight flats.'], steps: [
      { d: 'pisos', ly: '', dg: 'rf', hl: 'b0', s: ['(Intercept) = 282,5 es b0, lo que predice la recta para x = 0. Un piso de 0 m² no existe: es solo donde la recta corta al eje, no un precio.', '(Intercept) = 282.5 is b0, what the line predicts for x = 0. A 0 m² flat does not exist: it is only where the line meets the axis, not a price.'] },
      { d: 'pisos', ly: '', dg: 'rf', hl: 'b1', s: ['La fila de metros: Estimate = 8,25 € por metro, con un error típico de 0,2867. El t value es su cociente, 8,25/0,2867 = 28,78, y el p-valor (1,17·10⁻⁷) dice que una pendiente así no sale por azar si la real fuera 0.', 'The metros row: Estimate = 8.25 € per metre, with a standard error of 0.2867. The t value is their ratio, 8.25/0.2867 = 28.78, and the p-value (1.17·10⁻⁷) says a slope like this does not come up by chance if the true one were 0.'] },
      { d: 'pisos', ly: 'r', dg: 'rf', hl: 'rse', s: ['Residual standard error: 17,2 con 6 grados de libertad (n − 2 = 8 − 2). Es la raíz de 1775/6: el tamaño típico de un residuo, en euros.', 'Residual standard error: 17.2 on 6 degrees of freedom (n − 2 = 8 − 2). It is the square root of 1775/6: the typical size of a residual, in euros.'] },
      { d: 'pisos', ly: '', dg: 'rf', hl: 'f', s: ['El estadístico F contrasta si el modelo entero sirve. Con una sola x es el cuadrado de la t de la pendiente, 28,78² = 828,3, y su p-valor es el mismo.', 'The F statistic tests whether the whole model is of any use. With a single x it is the square of the slope’s t, 28.78² = 828.3, and its p-value is the same.'] }
    ] }
  ];

  function mount(el) {
    var lang = el.getAttribute('data-lang') === 'en' ? 'en' : 'es', t = TX[lang], li = lang === 'en' ? 1 : 0, en = lang === 'en';
    var UI = K.mount(el, { sim: 'rr', title: t.title, d: true }), q = UI.q;
    var ST = { ds: 'pisos', P: P8.map(function (p) { return p.slice(); }), ly: { r: false, q: false, w: false, i: false }, dg: 'rf', sel: -1, hl: '' };
    var F = null, drag = null, kb = false;
    var pill = function (k, lab) { return '<button type="button" class="m1-pill" data-ly="' + k + '" aria-pressed="false">' + esc(lab) + '</button>'; };
    var main = '<div class="m1-grid"><div class="m1-left">'
      + '<div class="m1-plotw rr-pw"><div class="rr-tb"><div class="m1-pills" role="group" aria-label="' + esc(t.layers) + '">' + pill('r', t.lyRes) + pill('q', t.lySq) + pill('w', t.lyWo) + pill('i', t.lyInf) + '</div></div>'
      + '<svg class="m1-plot rr-main" viewBox="0 0 640 380" role="group" aria-label="' + esc(t.hint) + '"></svg><div class="m1-stats rr-stats" aria-live="polite"></div><p class="rr-hint">' + esc(t.hint) + '</p></div>'
      + '<div class="rr-selc" aria-live="polite"></div>'
      + '<div class="rr-two"><div class="m1-plotw rr-dgw"><div class="rr-tb"><p class="m1-h">' + esc(t.dg) + '</p><div class="m1-seg rr-dgs" role="group" aria-label="' + esc(t.dg) + '"><button type="button" data-dg="rf">' + esc(t.dgs.rf) + '</button><button type="button" data-dg="qq">' + esc(t.dgs.qq) + '</button><button type="button" data-dg="lev">' + esc(t.dgs.lev) + '</button></div></div>'
      + '<svg class="m1-plot rr-diag" viewBox="0 0 640 300" role="img"></svg></div>'
      + '<div class="rr-outw"><p class="m1-h">' + esc(t.out) + '</p><pre class="rr-out" tabindex="0"></pre>'
      + '<details class="rr-code"><summary>' + esc(t.code) + '</summary><pre class="rr-rc"></pre><button type="button" class="slk-btn" data-rr="copy">' + ico('link', 14) + '<span>' + esc(t.copy) + '</span></button></details></div></div>'
      + '</div><div class="m1-side"><div class="m1-grp"><p class="m1-h">' + esc(t.data) + '</p><div class="m1-btns"><button type="button" class="slk-btn" data-rr="reset">' + ico('reset', 14) + '<span>' + esc(t.dReset) + '</span></button><button type="button" class="slk-btn" data-rr="far">' + ico('flag', 14) + '<span>' + esc(t.dOut) + '</span></button>'
      + '<button type="button" class="slk-btn" data-rr="rand">' + ico('dice', 14) + '<span>' + esc(t.dRand) + '</span></button><button type="button" class="slk-btn slk-btn--g" data-rr="clear"><span>' + esc(t.dClear) + '</span></button></div></div></div></div>';
    var C = M.card(UI, { lessons: LES, main: main,
      onStep: function (les, k) {
        var s = les.steps[k]; ST.ds = s.d; ST.P = DS[s.d].p.map(function (p) { return p.slice(); }); if (s.add) ST.P.push(s.add.slice());
        var l = s.ly || ''; ST.ly = { r: l.indexOf('r') >= 0, q: l.indexOf('q') >= 0, w: l.indexOf('w') >= 0, i: l.indexOf('i') >= 0 };
        ST.dg = s.dg || 'rf'; ST.sel = s.sel == null ? -1 : s.sel < 0 ? ST.P.length - 1 : s.sel; ST.hl = s.hl || ''; kb = false; render(true);
      },
      xp: xp,
      state: function () { return { d: ST.ds, p: ST.P.map(function (p) { return [+p[0].toFixed(2), +p[1].toFixed(1)]; }), l: (ST.ly.r ? 'r' : '') + (ST.ly.q ? 'q' : '') + (ST.ly.w ? 'w' : '') + (ST.ly.i ? 'i' : ''), g: ST.dg, s: ST.sel }; },
      restore: function (x) {
        if (!x || !DS[x.d] || !Array.isArray(x.p)) return;
        var A = DS[x.d].ax, P = x.p.filter(function (p) { return Array.isArray(p) && isFinite(p[0]) && isFinite(p[1]); }).slice(0, MAXP).map(function (p) { return [cl(+p[0], A.x0, A.x1), cl(+p[1], A.y0, A.y1)]; });
        ST.ds = x.d; ST.P = P; var l = String(x.l || ''); ST.ly = { r: l.indexOf('r') >= 0, q: l.indexOf('q') >= 0, w: l.indexOf('w') >= 0, i: l.indexOf('i') >= 0 };
        ST.dg = /^(rf|qq|lev)$/.test(x.g) ? x.g : 'rf'; ST.sel = x.s >= 0 && x.s < P.length ? x.s | 0 : -1; ST.hl = ''; render();
      }
    });
    var svg = q('.rr-main'), dsv = q('.rr-diag');
    // El texto del paso, «Explícamelo con calma» y la pregunta van justo debajo del gráfico (el diagnóstico queda después).
    (function () { var a = q('.rr-pw'), L = q('.m1-left'); [q('.m1-slot'), q('.pm3-xpbw'), q('.m1-sub')].forEach(function (n) { if (n && a && L) L.insertBefore(n, a.nextSibling); }); })();
    var X0 = 64, X1 = 626, Y0 = 336, Y1 = 28;
    function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function ax() { return DS[ST.ds].ax; }
    function nm(v, k) { return num(v, k == null ? 2 : k, en); }
    function names() { var A = ax(); return { x: A.xn[li], y: A.yn[li], en: en, k: A.sx < 1 ? 1 : 0 }; }
    function eqTxt(f) { return 'ŷ = ' + nm(f.b0, 2) + (f.b1 < 0 ? ' − ' : ' + ') + nm(Math.abs(f.b1), 3) + '·x'; }
    function verdict(i) {
      if (!F || !F.inf) return '';
      var u = 4 / F.n, D = F.cook[i], h = F.h[i], r = F.rstd[i];
      if (D > 1) return Math.abs(r) > 2 ? t.vInf : t.vInf2;
      if (h > u) return fill(t.vLev, { u: nm(u, 2) });
      if (Math.abs(r) > 2) return t.vOut;
      return t.vOk;
    }
    function drawMain() {
      var A = ax(), X = M.scale(A.x0, A.x1, X0, X1), Y = M.scale(A.y0, A.y1, Y0, Y1), P = ST.P, o = '';
      o += '<defs><clipPath id="' + UI.id + '-cp"><rect x="' + X0 + '" y="' + Y1 + '" width="' + (X1 - X0) + '" height="' + (Y0 - Y1) + '"/></clipPath></defs>';
      o += '<rect class="rr-bg" x="' + X0 + '" y="' + Y1 + '" width="' + (X1 - X0) + '" height="' + (Y0 - Y1) + '"/>';
      o += M.gridY(Y, X0, X1, A.y0, A.y1, 6, en, 0) + '<line class="m1-ax" x1="' + X0 + '" x2="' + X1 + '" y1="' + Y0 + '" y2="' + Y0 + '"/>' + M.axisX(X, Y0, A.x0, A.x1, 8, null, en);
      o += '<text x="' + ((X0 + X1) / 2) + '" y="' + (Y0 + 40) + '" text-anchor="middle">' + esc(A.xl[li]) + '</text><text x="' + (X0 - 44) + '" y="14">' + esc(A.yl[li]) + '</text>';
      var g = '<g clip-path="url(#' + UI.id + '-cp)">';
      if (F.ok) {
        var ln = function (f, cls) { return '<line class="' + cls + '" x1="' + X0 + '" x2="' + X1 + '" y1="' + Y(f.b0 + f.b1 * A.x0).toFixed(1) + '" y2="' + Y(f.b0 + f.b1 * A.x1).toFixed(1) + '"/>'; };
        if (ST.ly.q) g += P.map(function (p, i) { var x = X(p[0]), y = Y(p[1]), yf = Y(F.fit[i]), d = Math.abs(yf - y), left = x + d > X1; return '<rect class="rr-sq' + (i === ST.sel ? ' is-sel' : '') + '" x="' + (left ? x - d : x).toFixed(1) + '" y="' + Math.min(y, yf).toFixed(1) + '" width="' + d.toFixed(1) + '" height="' + d.toFixed(1) + '"/>'; }).join('');
        if (ST.ly.w && ST.sel >= 0 && P.length > 2) { var W = E.without(P, ST.sel); if (W.ok) g += ln(W, 'rr-wo'); }
        g += ln(F, 'm1-fit rr-fit');
        if (ST.ly.r || ST.ly.q) g += P.map(function (p, i) { return '<line class="rr-res' + (i === ST.sel ? ' is-sel' : '') + '" x1="' + X(p[0]).toFixed(1) + '" x2="' + X(p[0]).toFixed(1) + '" y1="' + Y(p[1]).toFixed(1) + '" y2="' + Y(F.fit[i]).toFixed(1) + '"/>'; }).join('');
      }
      g += '</g>';
      o += g + P.map(function (p, i) {
        var inf = ST.ly.i && F.inf && F.cook[i] > 1, hi = ST.ly.i && F.inf && !inf && F.h[i] > 4 / F.n;
        return '<g class="rr-pt' + (i === ST.sel ? ' is-sel' : '') + (inf ? ' is-inf' : '') + (hi ? ' is-lev' : '') + '" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(fill(t.ptA, { i: i + 1, x: nm(p[0], 1), y: nm(p[1], 0) })) + '">'
          + (inf || hi ? '<circle class="rr-ring" cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="13"/>' : '') + '<circle class="rr-hit" cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="18"/><circle class="rr-dot" cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="' + (i === ST.sel ? 8 : 6.5) + '"/></g>';
      }).join('');
      if (!F.ok) o += '<text class="rr-none" x="' + ((X0 + X1) / 2) + '" y="' + ((Y0 + Y1) / 2) + '" text-anchor="middle">' + esc(t.none) + '</text>';
      svg.innerHTML = o;
    }
    function drawDiag() {
      var x0 = 64, x1 = 626, y0 = 252, y1 = 30, o = '';
      if (!F.ok || !F.inf) { dsv.innerHTML = '<text class="rr-none" x="345" y="140" text-anchor="middle">' + esc(t.dgNo) + '</text>'; return; }
      var n = F.n, xs, ys, m = ST.dg;
      if (m === 'rf') { xs = F.fit; ys = F.res; }
      else if (m === 'lev') { xs = F.h; ys = F.rstd; }
      else {
        var ord = F.rstd.map(function (r, i) { return i; }).sort(function (a, b) { return F.rstd[a] - F.rstd[b]; }), aa = n <= 10 ? 3 / 8 : 0.5; xs = []; ys = F.rstd;
        ord.forEach(function (i, k) { xs[i] = S.qnorm((k + 1 - aa) / (n + 1 - 2 * aa)); });
      }
      var fin = function (v) { return isFinite(v); }, xa = Math.min.apply(null, xs.filter(fin)), xb = Math.max.apply(null, xs.filter(fin)), ya = Math.min.apply(null, ys.filter(fin)), yb = Math.max.apply(null, ys.filter(fin));
      if (m === 'lev') { xa = 0; xb = Math.max(xb * 1.12, 0.3); }
      var px = (xb - xa) * 0.08 || 1, py = Math.max((yb - ya) * 0.12, 1e-6); if (m !== 'lev') { xa -= px; xb += px; }
      var ym = Math.max(Math.abs(ya), Math.abs(yb)) + py; if (m !== 'rf') ym = Math.max(ym, 2.4); ya = -ym; yb = ym;
      if (m === 'qq') { var lim = Math.max(Math.abs(xa), Math.abs(xb)); xa = -lim; xb = lim; }
      var X = M.scale(xa, xb, x0, x1), Y = M.scale(ya, yb, y0, y1);
      o += '<defs><clipPath id="' + UI.id + '-cd"><rect x="' + x0 + '" y="' + y1 + '" width="' + (x1 - x0) + '" height="' + (y0 - y1) + '"/></clipPath></defs>';
      o += M.gridY(Y, x0, x1, ya, yb, 5, en, m === 'rf' ? (ym < 5 ? 2 : 0) : 1) + '<line class="m1-ax" x1="' + x0 + '" x2="' + x1 + '" y1="' + y0 + '" y2="' + y0 + '"/>' + M.axisX(X, y0, xa, xb, 7, null, en);
      o += '<text x="' + ((x0 + x1) / 2) + '" y="' + (y0 + 40) + '" text-anchor="middle">' + esc(t.dgx[m]) + '</text><text x="' + (x0 - 44) + '" y="14">' + esc(t.dgy[m]) + '</text>';
      o += '<g clip-path="url(#' + UI.id + '-cd)">';
      if (m === 'qq') o += '<line class="rr-ref" x1="' + X(xa) + '" x2="' + X(xb) + '" y1="' + Y(xa) + '" y2="' + Y(xb) + '"/>';
      else o += '<line class="rr-ref" x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(0) + '" y2="' + Y(0) + '"/>';
      if (m === 'lev') {
        [0.5, 1].forEach(function (D) {
          var up = '', dn = '';
          for (var k = 0; k <= 60; k++) { var h = xa + (xb - xa) * (0.02 + 0.98 * k / 60); if (h >= 1) break; var r = Math.sqrt(D * 2 * (1 - h) / h); up += (up ? 'L' : 'M') + X(h).toFixed(1) + ' ' + Y(r).toFixed(1); dn += (dn ? 'L' : 'M') + X(h).toFixed(1) + ' ' + Y(-r).toFixed(1); }
          o += '<path class="rr-ck' + (D === 1 ? ' is-1' : '') + '" d="' + up + '"/><path class="rr-ck' + (D === 1 ? ' is-1' : '') + '" d="' + dn + '"/>';
        });
        var u = 4 / n; if (u < xb) o += '<line class="rr-thr" x1="' + X(u) + '" x2="' + X(u) + '" y1="' + y0 + '" y2="' + y1 + '"/>';
      }
      o += '</g>';
      if (m === 'lev') {
        [0.5, 1].forEach(function (D) { var h = xb * 0.985, r = Math.sqrt(D * 2 * (1 - h) / h); if (h < 1 && r < yb) o += '<text class="m1-tl rr-ckt" x="' + (x1 - 4) + '" y="' + (Y(r) + (D === 1 ? -6 : 15)).toFixed(1) + '" text-anchor="end">' + esc(fill(t.cookL, { d: nm(D, 1) })) + '</text>'; });
        if (4 / n < xb) o += '<text class="m1-tl" x="' + (X(4 / n) + 5) + '" y="' + (y0 - 6) + '">h = 2p/n</text>';
      }
      o += ST.P.map(function (p, i) {
        if (!fin(xs[i]) || !fin(ys[i])) return '';
        return '<g class="rr-pt rr-dp' + (i === ST.sel ? ' is-sel' : '') + (F.cook[i] > 1 && m === 'lev' ? ' is-inf' : '') + '" data-i="' + i + '"><circle class="rr-hit" cx="' + X(xs[i]).toFixed(1) + '" cy="' + Y(ys[i]).toFixed(1) + '" r="14"/><circle class="rr-dot" cx="' + X(xs[i]).toFixed(1) + '" cy="' + Y(ys[i]).toFixed(1) + '" r="' + (i === ST.sel ? 7.5 : 5.5) + '"/></g>';
      }).join('');
      dsv.innerHTML = o;
    }
    function render(anim) {
      F = E.fit(ST.P); if (ST.sel >= ST.P.length) ST.sel = -1;
      [].forEach.call(el.querySelectorAll('[data-ly]'), function (b) { var on = !!ST.ly[b.getAttribute('data-ly')]; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      [].forEach.call(q('.rr-dgs').children, function (b) { var on = b.getAttribute('data-dg') === ST.dg; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      drawMain(); drawDiag();
      var N = names();
      q('.rr-stats').innerHTML = F.ok ? '<span><i>' + esc(t.eq) + '</i><b>' + esc(eqTxt(F)) + '</b></span><span><i>' + t.r2 + '</i><b>' + esc(nm(F.r2, 4)) + '</b></span>' + (F.inf ? '<span><i>' + esc(t.s) + '</i><b>' + esc(nm(F.s, 2)) + '</b></span>' : '') + '<span><i>' + esc(t.rss) + '</i><b>' + esc(nm(F.rss, 1)) + '</b></span><span><i>' + t.n + '</i><b>' + F.n + '</b></span>'
        : '<span><i>' + t.n + '</i><b>' + ST.P.length + '</b></span>';
      var i = ST.sel, sc = q('.rr-selc');
      if (i < 0 || !ST.P[i]) sc.innerHTML = '<p class="m1-h">' + esc(t.sel) + '</p><p class="rr-selp">' + esc(t.selNone) + '</p>';
      else {
        var p = ST.P[i], kv = '<dt>' + esc(t.pt) + '</dt><dd><b>(' + esc(nm(p[0], 1)) + (en ? ', ' : '; ') + esc(nm(p[1], 0)) + ')</b></dd>';
        if (F.ok) kv += '<dt>' + esc(t.fitv) + '</dt><dd><b>' + esc(nm(F.fit[i], 1)) + '</b></dd><dt>' + esc(t.res) + '</dt><dd><b>' + esc(nm(F.res[i], 1)) + '</b></dd><dt>' + esc(t.lev) + '</dt><dd><b>' + esc(nm(F.h[i], 3)) + '</b> <small>hatvalues(m)[' + (i + 1) + ']</small></dd>';
        if (F.inf) kv += '<dt>' + esc(t.rstd) + '</dt><dd><b>' + esc(nm(F.rstd[i], 2)) + '</b> <small>rstandard(m)[' + (i + 1) + ']</small></dd><dt>' + esc(t.cook) + '</dt><dd><b class="' + (F.cook[i] > 1 ? 'is-hot' : '') + '">' + esc(nm(F.cook[i], 3)) + '</b> <small>cooks.distance(m)[' + (i + 1) + ']</small></dd>';
        sc.innerHTML = '<div class="rr-selh"><p class="m1-h">' + esc(t.sel) + '</p><button type="button" class="slk-btn slk-btn--g" data-rr="rm">' + ico('x', 14) + '<span>' + esc(t.rm) + '</span></button></div><dl class="m1-kv rr-kv">' + kv + '</dl>' + (F.inf ? '<p class="rr-selp">' + esc(verdict(i)) + '</p>' : '');
      }
      q('.rr-out').innerHTML = E.summary(F, N).map(function (l) { var on = ST.hl && (l.k === ST.hl); return '<span class="rr-l' + (on ? ' is-hl' : '') + '">' + (l.s ? esc(l.s) : ' ') + '</span>'; }).join('\n');
      q('.rr-rc').textContent = E.rcode(ST.P, N);
      C.setStrip('lm(' + N.y + ' ~ ' + N.x + ')', F.ok ? eqTxt(F) : null);
      if (anim && !K.reduced()) { svg.classList.remove('is-anim'); void svg.getBoundingClientRect(); svg.classList.add('is-anim'); }
      if (kb && ST.sel >= 0) { var g = svg.querySelector('.rr-pt[data-i="' + ST.sel + '"]'); if (g) g.focus({ preventScroll: true }); }
    }
    function xp() {
      if (!F || !F.ok) return null;
      var N = names(), parts = [], u = 4 / F.n;
      parts.push({ c: 'coef(m)', d: esc(en ? 'b0 = ' + nm(F.b0, 2) + ' and b1 = ' + nm(F.b1, 3) + '. The slope is Sxy/Sxx: for each extra unit of ' + N.x + ', ' + N.y + ' changes by ' + nm(F.b1, 3) + ' on average. The intercept makes the line go through (x̄, ȳ) = (' + nm(F.xb, 1) + ', ' + nm(F.yb, 1) + ').' : 'b0 = ' + nm(F.b0, 2) + ' y b1 = ' + nm(F.b1, 3) + '. La pendiente es Sxy/Sxx: por cada unidad más de ' + N.x + ', ' + N.y + ' cambia ' + nm(F.b1, 3) + ' de media. La ordenada hace que la recta pase por (x̄, ȳ) = (' + nm(F.xb, 1) + '; ' + nm(F.yb, 1) + ').') });
      parts.push({ c: 'sum(resid(m)^2)', d: esc(en ? 'The residual sum of squares is ' + nm(F.rss, 1) + ': the total area of the squares. Least squares picks the line that makes it smallest.' : 'La suma de cuadrados de los residuos es ' + nm(F.rss, 1) + ': el área total de los cuadrados. Mínimos cuadrados elige la recta que la hace más pequeña.') });
      parts.push({ c: 'summary(m)$r.squared', d: esc(en ? 'R² = 1 − ' + nm(F.rss, 1) + '/' + nm(F.tss, 1) + ' = ' + nm(F.r2, 4) + ': the share of the variation in ' + N.y + ' that the line explains.' : 'R² = 1 − ' + nm(F.rss, 1) + '/' + nm(F.tss, 1) + ' = ' + nm(F.r2, 4) + ': la parte de la variación de ' + N.y + ' que explica la recta.') });
      if (F.inf) parts.push({ c: 'summary(m)$coefficients', d: esc(en ? 'The slope has standard error ' + nm(F.se1, 4) + ', so t = ' + nm(F.b1, 3) + '/' + nm(F.se1, 4) + ' = ' + nm(F.t1, 2) + ' with ' + F.df + ' degrees of freedom and p-value ' + E.pval(F.p1, 3) + '.' : 'La pendiente tiene error típico ' + nm(F.se1, 4) + ', así que t = ' + nm(F.b1, 3) + '/' + nm(F.se1, 4) + ' = ' + nm(F.t1, 2) + ' con ' + F.df + ' grados de libertad y p-valor ' + E.pval(F.p1, 3).replace('.', en ? '.' : ',') + '.') });
      if (F.inf && ST.sel >= 0) { var i = ST.sel; parts.push({ c: 'cooks.distance(m)[' + (i + 1) + ']', d: esc((en ? 'The marked point: leverage h = ' + nm(F.h[i], 3) + ' (high above 2p/n = ' + nm(u, 2) + '), standardized residual ' + nm(F.rstd[i], 2) + ' and Cook’s distance D = r²·h / (2·(1 − h)) = ' + nm(F.cook[i], 3) + '. ' : 'El punto marcado: apalancamiento h = ' + nm(F.h[i], 3) + ' (alto por encima de 2p/n = ' + nm(u, 2) + '), residuo estandarizado ' + nm(F.rstd[i], 2) + ' y distancia de Cook D = r²·h / (2·(1 − h)) = ' + nm(F.cook[i], 3) + '. ') + verdict(i)) }); }
      var lead = esc(en ? 'The least-squares line is ' + eqTxt(F) + ' with n = ' + F.n + ' points. Everything in summary() comes from three things: the line, the residuals it leaves and how spread out the x values are.' : 'La recta de mínimos cuadrados es ' + eqTxt(F) + ' con n = ' + F.n + ' puntos. Todo lo que enseña summary() sale de tres cosas: la recta, los residuos que deja y lo repartidas que están las x.');
      return { code: 'm <- lm(' + N.y + ' ~ ' + N.x + ')\nsummary(m)', lead: lead, parts: parts, tip: esc(en ? 'Interpret the slope with its units and never read the intercept outside the range of the data. Before trusting the p-values, look at the residual plots: a curve or a funnel means the model is not the right one.' : 'Interpreta la pendiente con sus unidades y no leas la ordenada fuera del rango de los datos. Antes de fiarte de los p-valores, mira los gráficos de residuos: una curva o un embudo dicen que el modelo no es el que toca.') };
    }
    // ---- puntos: poner, mover y quitar
    function toData(e) {
      var m = svg.getScreenCTM(); if (!m) return null;
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; pt = pt.matrixTransform(m.inverse());
      var A = ax(), X = M.scale(A.x0, A.x1, X0, X1), Y = M.scale(A.y0, A.y1, Y0, Y1);
      return { px: pt.x, py: pt.y, x: X.inv(pt.x), y: Y.inv(pt.y), inside: pt.x >= X0 - 4 && pt.x <= X1 + 4 && pt.y >= Y1 - 4 && pt.y <= Y0 + 4 };
    }
    function snap(v, s, a, b) { return cl(+(Math.round(v / s) * s).toFixed(4), a, b); }
    function setPt(i, x, y) { var A = ax(); ST.P[i] = [snap(x, A.sx, A.x0, A.x1), snap(y, A.sy, A.y0, A.y1)]; }
    function userEdit() { ST.hl = ''; C.D.stop(); }
    svg.addEventListener('pointerdown', function (e) {
      if (e.button) return; var g = e.target.closest('.rr-pt'), d = toData(e); if (!d) return;
      kb = false;
      if (g) { var i = +g.getAttribute('data-i'); ST.sel = i; drag = { i: i, id: e.pointerId, moved: false, dx: d.x - ST.P[i][0], dy: d.y - ST.P[i][1] }; try { svg.setPointerCapture(e.pointerId); } catch (x) {} svg.classList.add('is-drag'); render(); e.preventDefault(); }
      else if (d.inside) drag = { i: -1, id: e.pointerId, px: e.clientX, py: e.clientY, moved: false };
    });
    svg.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      if (drag.i < 0) { if (Math.abs(e.clientX - drag.px) + Math.abs(e.clientY - drag.py) > 8) drag.moved = true; return; }
      var d = toData(e); if (!d) return; if (!drag.moved) { drag.moved = true; userEdit(); }
      setPt(drag.i, d.x - drag.dx, d.y - drag.dy); render();
    });
    function up(e) {
      if (!drag || drag.id !== e.pointerId) return; var dr = drag; drag = null; svg.classList.remove('is-drag');
      if (dr.i < 0 && !dr.moved && e.type === 'pointerup') {
        var d = toData(e); if (!d || !d.inside) return;
        if (ST.P.length >= MAXP) { UI.toast(fill(t.full, { n: MAXP })); return; }
        userEdit(); ST.P.push([0, 0]); setPt(ST.P.length - 1, d.x, d.y); ST.sel = ST.P.length - 1; render();
      }
    }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('keydown', function (e) {
      var g = e.target.closest && e.target.closest('.rr-pt'); if (!g) return; var i = +g.getAttribute('data-i'), A = ax(), p = ST.P[i], k = e.key, big = e.shiftKey ? 5 : 1;
      var dx = (A.x1 - A.x0) / 110 * big, dy = (A.y1 - A.y0) / 110 * big;
      if (k === 'Enter' || k === ' ') { ST.sel = i; kb = true; render(); e.preventDefault(); }
      else if (k === 'Delete' || k === 'Backspace') { userEdit(); ST.P.splice(i, 1); ST.sel = -1; kb = false; render(); e.preventDefault(); }
      else if (/^Arrow/.test(k)) { userEdit(); kb = true; ST.sel = i; setPt(i, p[0] + (k === 'ArrowRight' ? Math.max(dx, A.sx) : k === 'ArrowLeft' ? -Math.max(dx, A.sx) : 0), p[1] + (k === 'ArrowUp' ? Math.max(dy, A.sy) : k === 'ArrowDown' ? -Math.max(dy, A.sy) : 0)); render(); e.preventDefault(); e.stopPropagation(); }
    });
    dsv.addEventListener('click', function (e) { var g = e.target.closest('.rr-pt'); if (g) { ST.sel = +g.getAttribute('data-i'); render(); } });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ly],[data-dg],[data-rr]'); if (!b || !el.contains(b)) return;
      if (b.hasAttribute('data-ly')) { var k = b.getAttribute('data-ly'); ST.ly[k] = !ST.ly[k]; if (k === 'w' && ST.ly.w && ST.sel < 0 && F && F.inf) { var mx = 0; F.cook.forEach(function (c, i) { if (c > F.cook[mx]) mx = i; }); ST.sel = mx; } render(); return; }
      if (b.hasAttribute('data-dg')) { ST.dg = b.getAttribute('data-dg'); render(); return; }
      var a = b.getAttribute('data-rr'), A = ax();
      if (a === 'rm') { if (ST.sel >= 0) { userEdit(); ST.P.splice(ST.sel, 1); ST.sel = -1; render(); } }
      else if (a === 'reset') { C.D.reset(C.step); }
      else if (a === 'clear') { userEdit(); ST.P = []; ST.sel = -1; render(); }
      else if (a === 'far') { if (ST.P.length >= MAXP) { UI.toast(fill(t.full, { n: MAXP })); return; } userEdit(); ST.P.push(A.far.slice()); ST.sel = ST.P.length - 1; ST.ly.w = true; ST.ly.i = true; ST.ly.r = true; ST.dg = 'lev'; render(true); }
      else if (a === 'rand') {
        userEdit(); var n = 12 + Math.floor(Math.random() * 9), b1 = (Math.random() < 0.8 ? 1 : -1) * (0.25 + Math.random() * 0.6) * (A.y1 - A.y0) / (A.x1 - A.x0), ym = (A.y0 + A.y1) / 2, xm = (A.x0 + A.x1) / 2, sd = (A.y1 - A.y0) * (0.03 + Math.random() * 0.1), R = S.rng(Math.floor(Math.random() * 1e6) + 1);
        ST.P = []; for (var j = 0; j < n; j++) { var x = A.x0 + (A.x1 - A.x0) * (0.06 + 0.88 * Math.random()); ST.P.push([0, 0]); setPt(j, x, ym + b1 * (x - xm) + sd * R.norm()); }
        ST.sel = -1; render(true);
      }
      else if (a === 'copy') { var s = q('.rr-rc').textContent; if (navigator.clipboard) navigator.clipboard.writeText(s).then(function () { UI.toast(t.copied); }, function () {}); }
    });
    // ---- «Ponte a prueba»
    function pk(a) { return a[Math.floor(Math.random() * a.length)]; }
    function eqs(a, b) { return nm(a, 2) + (b < 0 ? ' − ' : ' + ') + nm(Math.abs(b), 2); }
    function sgn(b) { return b < 0 ? ' - ' + S.rnum(-b) : ' + ' + S.rnum(b); }
    var LV = [
      { gen: function () { var a = pk([12, 35.5, 120, 282.5, 4.2, 60]), b = pk([0.8, 1.5, 2.4, 8.25, -0.6, -3.2, 12]), x = pk([5, 10, 20, 45, 60, 75]), v = a + b * x;
        return { q: fill(t.lq1, { e: eqs(a, b), x: x }), code: S.rnum(a) + sgn(b) + ' * ' + x + '\n# predict(m, data.frame(x = ' + x + '))', ans: nm(v, 2), norm: M.numNorm(v, 0.011), hint: 'ŷ = b0 + b1·x', mode: 'decimal' }; } },
      { gen: function () { var a = pk([12, 35.5, 120, 282.5, 60]), b = pk([0.8, 1.5, 2.4, 8.25, -0.6, 12]), x = pk([5, 10, 20, 45, 60]), e = pk([-14, -6.5, -2, 3, 7.5, 22.5]), y = +(a + b * x + e).toFixed(2);
        return { q: fill(t.lq2, { e: eqs(a, b), x: x, y: nm(y, 2) }), code: S.rnum(y) + ' - (' + S.rnum(a) + sgn(b) + ' * ' + x + ')\n# resid(m)', ans: nm(e, 2), norm: M.numNorm(e, 0.011), hint: 'e = y − ŷ, ŷ = ' + nm(a + b * x, 2), mode: 'decimal' }; } },
      { gen: function () { var tss = pk([400, 1250, 2480, 9600, 246400]), r = pk([0.12, 0.35, 0.58, 0.81, 0.93, 0.07]), rss = Math.round(tss * (1 - r)), v = 1 - rss / tss;
        return { q: fill(t.lq3, { rss: rss, tss: tss }), code: '1 - ' + rss + ' / ' + tss + '\n# summary(m)$r.squared', ans: nm(v, 3), norm: M.numNorm(v, 0.0011), hint: 'R² = 1 − ' + (en ? 'RSS/TSS' : 'SCE/SCT'), mode: 'decimal' }; } },
      { gen: function () { var b = pk([8.25, 1.84, -0.62, 3.9, 0.415, 12.6]), se = pk([0.2867, 0.51, 0.19, 1.74, 0.088, 2.33]), v = b / se;
        return { q: fill(t.lq4, { b: nm(b, 3), se: nm(se, 4) }), code: S.rnum(b) + ' / ' + S.rnum(se) + '\n# 2 * pt(-abs(t), df = n - 2)  ' + (en ? 'gives the p-value' : 'da el p-valor'), ans: nm(v, 2), norm: M.numNorm(v, 0.011), hint: 't = b1 / se(b1)', mode: 'decimal' }; } }
    ];
    LV.forEach(function (l, i) { l.n = [TX.es.lv[i][0], TX.en.lv[i][0]]; l.d = [TX.es.lv[i][1], TX.en.lv[i][1]]; });
    K.levels(UI, { key: 'sl_sim_rr_niveles', need: 3, levels: LV, hl: function (s) { return esc(s); } });
    C.start();
  }
  window.SLRRUI = { mount: mount, LES: LES, DS: DS };
  K.boot('.sl-sim[data-sim="rr"]', mount);
})();
