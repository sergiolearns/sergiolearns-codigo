"""MC-3: escena guiada de Roque «Gradiente y curvas de nivel» (gradiente-y-curvas-de-nivel · gradient-and-level-curves).
La montaña del tema 5: h(x, y) = 20 - x^2 - 2y^2, P = (1, 1). Sin «<» ni «>» dentro del JSON (en KaTeX, \\lt y \\gt)."""
import json
H = 'h(x, y) = 20 - x^2 - 2y^2'
def es_en(es, en): return {'es': es, 'en': en}
E = {
 'id': 'gradiente-y-curvas-de-nivel',
 'titulo': es_en('Gradiente y curvas de nivel', 'Gradient and level curves'),
 'desc': es_en('El mapa de curvas de nivel, el gradiente en el punto que eliges, la derivada direccional según el ángulo, el plano tangente, los puntos críticos y Lagrange.',
               'The level-curve map, the gradient at the point you choose, the directional derivative by angle, the tangent plane, critical points and Lagrange.'),
 'vista': {'modo': '2d', 'x': [-4.5, 4.5], 'y': [-3, 3]},
 'objetos': [H],
 'pasos': [
  {  # 0 el mapa
   'texto': es_en('Esta es una montaña vista desde arriba: $h(x, y) = 20 - x^2 - 2y^2$ (altura en cientos de metros, $x$ hacia el este e $y$ hacia el norte, en km). Cada línea es una **curva de nivel**: todos sus puntos están a la misma altura. La cumbre, 2000 m, está en el centro.',
                  'This is a mountain seen from above: $h(x, y) = 20 - x^2 - 2y^2$ (height in hundreds of metres, $x$ eastwards and $y$ northwards, in km). Each line is a **level curve**: all its points are at the same height. The summit, 2000 m, is in the centre.'),
   'sel': 0, 'abre': 'pasos',
   'pregunta': {
     'texto': es_en('Las curvas están más juntas arriba y abajo que a los lados. ¿Por qué cara es más empinada la montaña?', 'The curves are closer together at the top and bottom than at the sides. Which face of the mountain is steeper?'),
     'opciones': [es_en('Por el este y el oeste', 'East and west'), es_en('Por el norte y el sur', 'North and south'), es_en('Igual por todas', 'The same everywhere'), es_en('Solo por el norte', 'Only the north')],
     'buena': 1,
     'porque': es_en('Curvas juntas = mucha altura en poca distancia. Lo dicen las **derivadas parciales**: $h_x = -2x$ y $h_y = -4y$; hacia el norte o el sur el terreno cambia el doble de deprisa (el 2 delante de $y^2$).',
                     'Curves close together = a lot of height in a short distance. The **partial derivatives** say so: $h_x = -2x$ and $h_y = -4y$; northwards or southwards the ground changes twice as fast (the 2 in front of $y^2$).')}},
  {  # 1 el gradiente en P
   'texto': es_en('Ahora el excursionista está en $P = (a, b) = (1, 1)$, a 1700 m. La flecha coral es el **gradiente**, $\\nabla h(P) = (h_x, h_y) = (-2, -4)$. Abre el paso a paso: primero las dos parciales, después se evalúan en $P$.',
                  'Now the hiker is at $P = (a, b) = (1, 1)$, at 1700 m. The coral arrow is the **gradient**, $\\nabla h(P) = (h_x, h_y) = (-2, -4)$. Open the step by step: first the two partials, then they are evaluated at $P$.'),
   'objetos': [H, 'a = 1 [-3, 3, 0.5]', 'b = 1 [-2, 2, 0.5]', 'gradiente(h, a, b)'], 'sel': 3, 'abre': 'pasos', 'fila': 'gradiente',
   'pregunta': {
     'texto': es_en('¿Hacia dónde apunta la flecha del gradiente?', 'Where does the gradient arrow point?'),
     'opciones': [es_en('A la cumbre, en línea recta', 'Straight to the summit'), es_en('Perpendicular a la curva de nivel de $P$', 'Perpendicular to the level curve through $P$'),
                  es_en('A lo largo de la curva de nivel', 'Along the level curve'), es_en('Cuesta abajo', 'Downhill')],
     'buena': 1,
     'porque': es_en('El gradiente apunta hacia donde la función **sube más rápido**, y eso es siempre perpendicular a la curva de nivel. Aquí no apunta a la cumbre: se tuerce hacia el sur, donde la ladera es más empinada.',
                     'The gradient points to where the function **climbs fastest**, and that is always perpendicular to the level curve. Here it does not point to the summit: it bends southwards, where the slope is steeper.')},
   'despues': {'fila': 'norma'}},
  {  # 2 mover el punto
   'texto': es_en('Su longitud, $\\|\\nabla h\\| = \\sqrt{20} \\approx 4{,}47$, es la **máxima pendiente**: 447 m de subida por km. Mueve el punto con los deslizadores $a$ y $b$: la flecha cambia de tamaño (casi nada arriba, mucho abajo) pero siempre corta su curva en ángulo recto.',
                  'Its length, $\\|\\nabla h\\| = \\sqrt{20} \\approx 4.47$, is the **steepest slope**: 447 m of climb per km. Move the point with the $a$ and $b$ sliders: the arrow changes size (almost nothing at the top, a lot lower down) but it always cuts its curve at a right angle.'),
   'desliza': {'a': 2, 'b': -1}, 'sel': 3, 'abre': 'pasos', 'fila': 'gradiente'},
  {  # 3 la derivada direccional
   'texto': es_en('¿Y si no vas en la dirección del gradiente? El segmento verde es la dirección $\\mathbf{u} = (\\cos w, \\operatorname{sen} w)$, de longitud 1. Lo que subes por ahí es la **derivada direccional**: $D_{\\mathbf{u}}h = \\nabla h \\cdot \\mathbf{u} = -2\\cos w - 4 \\operatorname{sen} w$ en $P = (1, 1)$.',
                  'And if you do not go in the direction of the gradient? The green segment is the direction $\\mathbf{u} = (\\cos w, \\sin w)$, of length 1. What you climb that way is the **directional derivative**: $D_{\\mathbf{u}}h = \\nabla h \\cdot \\mathbf{u} = -2\\cos w - 4 \\sin w$ at $P = (1, 1)$.'),
   'objetos': [H, 'a = 1 [-3, 3, 0.5]', 'b = 1 [-2, 2, 0.5]', 'gradiente(h, a, b)', 'w = 3.93 [0, 6.28, 0.01]', '(a + t cos(w)/6.2832, b + t sin(w)/6.2832)'],
   'sel': 3,
   'pregunta': {
     'texto': es_en('Ahora el segmento verde apunta a la cumbre ($w \\approx 225^\\circ$). ¿Con qué ángulo se sube más deprisa?', 'Now the green segment points to the summit ($w \\approx 225^\\circ$). At what angle do you climb fastest?'),
     'opciones': [es_en('$225^\\circ$, hacia la cumbre', '$225^\\circ$, towards the summit'), es_en('Unos $243^\\circ$', 'About $243^\\circ$'), es_en('$270^\\circ$, hacia el sur', '$270^\\circ$, southwards'), es_en('Da igual el ángulo', 'Any angle')],
     'buena': 1,
     'porque': es_en('Hacia la cumbre subes $3\\sqrt{2} \\approx 4{,}24$. El máximo, $\\sqrt{20} \\approx 4{,}47$, está en la dirección del gradiente $(-2, -4)$: $\\arctan$ da unos $243^\\circ$. El segmento verde se pone encima de la flecha coral.',
                     'Towards the summit you climb $3\\sqrt{2} \\approx 4.24$. The maximum, $\\sqrt{20} \\approx 4.47$, is in the direction of the gradient $(-2, -4)$: $\\arctan$ gives about $243^\\circ$. The green segment lands on the coral arrow.')},
   'despues': {'desliza': {'w': 4.25}}},
  {  # 4 perpendicular: derivada direccional 0
   'texto': es_en('Si giras la dirección $90^\\circ$ respecto del gradiente ($w \\approx 333^\\circ$), vas **por la curva de nivel**: $D_{\\mathbf{u}}h = 0$, ni subes ni bajas. Y en sentido contrario al gradiente bajas lo más rápido posible: $-\\sqrt{20}$. Mueve $w$ y compruébalo.',
                  'If you turn the direction $90^\\circ$ from the gradient ($w \\approx 333^\\circ$), you go **along the level curve**: $D_{\\mathbf{u}}h = 0$, you neither climb nor drop. And opposite to the gradient you go down as fast as possible: $-\\sqrt{20}$. Move $w$ and check it.'),
   'desliza': {'w': 5.82}, 'sel': 3},
  {  # 5 plano tangente en 3D
   'texto': es_en('En 3D, la montaña y el **plano tangente** en $(1, 1, 17)$: el plano que la toca justo ahí y tiene sus mismas pendientes, $-2$ hacia el este y $-4$ hacia el norte. Gíralo con el ratón o el dedo.',
                  'In 3D, the mountain and the **tangent plane** at $(1, 1, 17)$: the plane that touches it right there and has the same slopes, $-2$ eastwards and $-4$ northwards. Rotate it with the mouse or your finger.'),
   'objetos': [H, 'plano(h, 1, 1)'], 'vista': {'modo': '3d', 'az': -40, 'el': 25}, 'sel': 1, 'abre': 'pasos',
   'pregunta': {
     'texto': es_en('¿Cuál es la ecuación del plano tangente en $(1, 1, 17)$?', 'What is the equation of the tangent plane at $(1, 1, 17)$?'),
     'opciones': [es_en('$z = 23 - 2x - 4y$', '$z = 23 - 2x - 4y$'), es_en('$z = 17 - 2x - 4y$', '$z = 17 - 2x - 4y$'), es_en('$2x + 4y = 6$', '$2x + 4y = 6$'), es_en('$z = 17$', '$z = 17$')],
     'buena': 0,
     'porque': es_en('$z = h(1,1) + h_x(x - 1) + h_y(y - 1) = 17 - 2(x - 1) - 4(y - 1) = 23 - 2x - 4y$. La segunda olvida restar el punto; la tercera no tiene $z$ (es la tangente a la curva de nivel); la cuarta sería horizontal, y aquí el gradiente no es cero.',
                     '$z = h(1,1) + h_x(x - 1) + h_y(y - 1) = 17 - 2(x - 1) - 4(y - 1) = 23 - 2x - 4y$. The second forgets to subtract the point; the third has no $z$ (it is the tangent to the level curve); the fourth would be horizontal, and here the gradient is not zero.')},
   'despues': {'fila': 'resultado'}},
  {  # 6 puntos críticos
   'texto': es_en('¿Dónde es **horizontal** el plano tangente? Donde el gradiente vale cero: los **puntos críticos**. Esta superficie, $x^3 - 3x + y^2$, tiene dos. Abre el paso a paso: parciales a cero y después el **hessiano**, $D = f_{xx}f_{yy} - f_{xy}^2$.',
                  'Where is the tangent plane **horizontal**? Where the gradient is zero: the **critical points**. This surface, $x^3 - 3x + y^2$, has two. Open the step by step: partials set to zero and then the **Hessian**, $D = f_{xx}f_{yy} - f_{xy}^2$.'),
   'objetos': ['criticos(x^3 - 3x + y^2)'], 'vista': {'modo': '3d', 'az': -50, 'el': 30}, 'sel': 0, 'abre': 'pasos', 'fila': 'puntos_criticos',
   'pregunta': {
     'texto': es_en('En $(-1, 0)$ sale $D = -12$ y $f_{xx} = -6$. ¿Qué es?', 'At $(-1, 0)$ you get $D = -12$ and $f_{xx} = -6$. What is it?'),
     'opciones': [es_en('Un máximo relativo', 'A relative maximum'), es_en('Un mínimo relativo', 'A relative minimum'), es_en('Un punto de silla', 'A saddle point'), es_en('El criterio no decide', 'The test does not decide')],
     'buena': 2,
     'porque': es_en('Con $D \\lt 0$ es **siempre** un punto de silla, sea cual sea el signo de $f_{xx}$. El otro punto, $(1, 0)$, tiene $D = 12 \\gt 0$ y $f_{xx} = 6 \\gt 0$: mínimo.',
                     'With $D \\lt 0$ it is **always** a saddle point, whatever the sign of $f_{xx}$. The other point, $(1, 0)$, has $D = 12 \\gt 0$ and $f_{xx} = 6 \\gt 0$: minimum.')},
   'despues': {'fila': 'hessiano'}},
  {  # 7 Lagrange
   'texto': es_en('Con una **restricción**: los extremos de $f = xy$ sobre la circunferencia $x^2 + y^2 = 8$. Las hipérbolas son las curvas de nivel de $f$; la circunferencia, la restricción. Lagrange busca dónde se tocan sin cortarse: ahí $\\nabla f = \\lambda \\nabla g$.',
                  'With a **constraint**: the extrema of $f = xy$ on the circle $x^2 + y^2 = 8$. The hyperbolas are the level curves of $f$; the circle, the constraint. Lagrange looks for where they touch without crossing: there $\\nabla f = \\lambda \\nabla g$.'),
   'objetos': ['lagrange(x y, x^2 + y^2 = 8)'], 'vista': {'modo': '2d', 'x': [-4.5, 4.5], 'y': [-3.5, 3.5]}, 'sel': 0, 'abre': 'pasos',
   'pregunta': {
     'texto': es_en('¿En qué puntos de la circunferencia es $xy$ máximo?', 'At which points of the circle is $xy$ largest?'),
     'opciones': [es_en('$(2, 2)$ y $(-2, -2)$', '$(2, 2)$ and $(-2, -2)$'), es_en('$(2, -2)$ y $(-2, 2)$', '$(2, -2)$ and $(-2, 2)$'), es_en('$(\\sqrt{8}, 0)$', '$(\\sqrt{8}, 0)$'), es_en('En el centro, $(0, 0)$', 'At the centre, $(0, 0)$')],
     'buena': 0,
     'porque': es_en('Salen cuatro candidatos con $y = \\pm x$; se comparan: $f = 4$ en $(2, 2)$ y $(-2, -2)$ (máximo) y $f = -4$ en los otros dos (mínimo). El centro ni siquiera está en la circunferencia.',
                     'Four candidates come out with $y = \\pm x$; you compare them: $f = 4$ at $(2, 2)$ and $(-2, -2)$ (maximum) and $f = -4$ at the other two (minimum). The centre is not even on the circle.')},
   'despues': {'fila': 'comparar'}},
  {  # 8 libre
   'texto': es_en('Te toca: vuelve la montaña con su gradiente y la dirección $w$. Mueve $P$ y $w$, cambia la función (prueba $20 - x^2 - y^2$, redonda: ahí el gradiente sí apunta a la cumbre) o pasa a «Libre» y escribe tus propias órdenes, como plano(h, a, b) o criticos(…).',
                  'Your turn: the mountain is back with its gradient and the direction $w$. Move $P$ and $w$, change the function (try $20 - x^2 - y^2$, a round one: there the gradient does point to the summit) or switch to "Free" and type your own commands, like plane(h, a, b) or critical(…).'),
   'objetos': [H, 'a = 1 [-3, 3, 0.5]', 'b = 1 [-2, 2, 0.5]', 'gradiente(h, a, b)', 'w = 4.25 [0, 6.28, 0.01]', '(a + t cos(w)/6.2832, b + t sin(w)/6.2832)'],
   'vista': {'modo': '2d', 'x': [-4.5, 4.5], 'y': [-3, 3]}, 'sel': 0, 'abre': 'objetos'},
 ]}
J = json.dumps({'escena': E}, ensure_ascii=False, separators=(',', ':'))
assert '<' not in J and '>' not in J, 'hay < o > en la escena'
open('escena.json', 'w', encoding='utf-8').write(J)
print(len(J), 'caracteres,', len(E['pasos']), 'pasos,', sum(1 for p in E['pasos'] if 'pregunta' in p), 'preguntas')
