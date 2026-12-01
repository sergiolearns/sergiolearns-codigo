"""Contenido de las páginas del simulador «Cónicas y cuádricas» (ES/EN), con el patrón de las otras escenas guiadas de MC
(10141/10142): lead en html, [sl_roque]{escena}[/sl_roque] en un bloque shortcode, «Cómo se usa», «Lo que calcula», «Para aprenderlo»."""
import json
ESC = json.dumps(json.load(open('escena.json', encoding='utf-8')), ensure_ascii=False, separators=(',', ':'))
# Sin «<» ni «>» crudos: WordPress los toma por HTML dentro del shortcode y Roque no recibe la escena.
ESC = ESC.replace('<', '\\u003c').replace('>', '\\u003e')


def H(anchor, txt):
    return '<!-- wp:heading {"anchor":"%s"} -->\n<h2 class="wp-block-heading" id="%s">%s</h2>\n<!-- /wp:heading -->' % (anchor, anchor, txt)


def P(txt):
    return '<!-- wp:paragraph -->\n<p>' + txt + '</p>\n<!-- /wp:paragraph -->'


def OL(items):
    return ('<!-- wp:list {"ordered":true} -->\n<ol class="wp-block-list">'
            + '\n'.join('<!-- wp:list-item -->\n<li>' + i + '</li>\n<!-- /wp:list-item -->' for i in items)
            + '</ol>\n<!-- /wp:list -->')


def page(en):
    L = []
    lead = ('Take a conic from its <strong>general equation</strong> to its picture by <strong>completing the square</strong>, with the centre, the vertices, the foci and the asymptotes marked; then spin <strong>quadrics in 3D</strong> and slice them with planes to see their <strong>traces</strong>. It is a guided lesson in Roque, the site\'s graphing tool: before each key step it asks what you think will happen. It works in the browser, on your phone too.'
            if en else
            'Lleva una cónica de su <strong>ecuación general</strong> a su figura <strong>completando cuadrados</strong>, con el centro, los vértices, los focos y las asíntotas marcados; después gira <strong>cuádricas en 3D</strong> y córtalas con planos para ver sus <strong>trazas</strong>. Es una lección guiada de Roque, la graficadora de la web: antes de cada paso clave te pregunta qué crees que pasa. Funciona en el navegador, también en el móvil.')
    L.append('<!-- wp:html -->\n<p class="sl6-lead">' + lead + '</p>\n<!-- /wp:html -->')
    L.append('<!-- wp:shortcode -->\n[sl_roque]' + ESC + '[/sl_roque]\n<!-- /wp:shortcode -->')
    if en:
        L.append(H('how-to-use-it', 'How to use it'))
        L.append(OL([
            'Start in <strong>Guided</strong> mode with a satellite orbit: answer before moving on, and open the «Step by step» tab to see the line of the working you are on (group, complete the square, divide so that it equals 1).',
            'With the probe that never comes back, a hyperbola, move the slider <em>k</em> (the constant) and watch it flatten into two lines and change orientation.',
            'When the lesson goes up to 3D, drag to rotate the cooling tower, the hyperboloid of two sheets and the saddle roof, and move the slider <em>h</em> to slide the cutting plane.',
            'At the end, switch to <strong>Free</strong> mode and type your own conics and quadrics, or <code>traza(F, z = 2)</code> to cut one with a plane.',
            '«Export to MATLAB» opens what you see as a script in the site\'s MATLAB playground.',
        ]))
        L.append(H('what-it-works-out', 'What it works out'))
        L.append(P('From the general equation: the type of conic from the signs of the squares and the discriminant <em>B</em>² − 4<em>AC</em>; the standard form by completing the square, for the orbit (<em>x</em> − 2)²/100 + <em>y</em>²/96 = 1 and the probe (<em>x</em> − 2)²/9 − (<em>y</em> + 3)²/4 = 1; the centre, the semi-axes, the focal distance (<em>c</em>² = <em>a</em>² − <em>b</em>² in the ellipse, <em>c</em>² = <em>a</em>² + <em>b</em>² in the hyperbola), the foci, the eccentricity and the asymptotes. In 3D: the type of quadric with the equation equal to +1 and its traces when you fix <em>z</em>, <em>y</em> or <em>x</em>, such as the circle <em>x</em>² + <em>y</em>² = 16 at the throat of the tower. The figures match those in the conic sections and 3D space topics.'))
        L.append(H('to-learn-it', 'To learn it'))
        L.append(P('[sl_si_hay slug="conicas"]The full theory is in <a href="/en/conic-sections/">conic sections</a>, with the same orbit, and you can practise it with <a href="/en/conic-sections-practice/">MATLAB</a> and in <a href="/en/conic-sections-exercises/">its exam-style exercises</a>. [/sl_si_hay][sl_si_hay slug="espacio-3d-y-cuadricas"]Quadrics and their traces are in <a href="/en/3d-space-and-quadric-surfaces/">3D space and quadric surfaces</a>, with the same tower.[/sl_si_hay] And if you want to draw anything else, you have the whole of <a href="/en/playgrounds/roque/">Roque</a>.'))
    else:
        L.append(H('como-se-usa', 'Cómo se usa'))
        L.append(OL([
            'Empieza en modo <strong>Guiado</strong> con la órbita de un satélite: contesta antes de pasar de paso y abre la pestaña «Paso a paso» para ver la línea de la cuenta en la que estás (agrupar, completar cuadrados, dividir para que quede 1).',
            'Con la sonda que no vuelve, una hipérbola, mueve el deslizador <em>k</em> (el número suelto) y mira cómo se aplasta en dos rectas y cambia de orientación.',
            'Cuando la lección sube a 3D, arrastra para girar la torre de refrigeración, el hiperboloide de dos hojas y el tejado en silla de montar, y mueve el deslizador <em>h</em> para desplazar el plano de corte.',
            'Al final, pasa a modo <strong>Libre</strong> y escribe tus propias cónicas y cuádricas, o <code>traza(F, z = 2)</code> para cortar una con un plano.',
            '«Exportar a MATLAB» abre lo que ves como un script en el entorno de MATLAB de la web.',
        ]))
        L.append(H('lo-que-calcula', 'Lo que calcula'))
        L.append(P('Desde la ecuación general: el tipo de cónica por los signos de los cuadrados y el discriminante <em>B</em>² − 4<em>AC</em>; la forma canónica completando cuadrados, la de la órbita (<em>x</em> − 2)²/100 + <em>y</em>²/96 = 1 y la de la sonda (<em>x</em> − 2)²/9 − (<em>y</em> + 3)²/4 = 1; el centro, los semiejes, la distancia focal (<em>c</em>² = <em>a</em>² − <em>b</em>² en la elipse, <em>c</em>² = <em>a</em>² + <em>b</em>² en la hipérbola), los focos, la excentricidad y las asíntotas. En 3D: el tipo de cuádrica con la ecuación igualada a +1 y sus trazas al fijar <em>z</em>, <em>y</em> o <em>x</em>, como la circunferencia <em>x</em>² + <em>y</em>² = 16 de la garganta de la torre. Las cifras coinciden con las de los temas de cónicas y de espacio 3D.'))
        L.append(H('para-aprenderlo', 'Para aprenderlo'))
        L.append(P('[sl_si_hay slug="conicas"]La teoría completa está en <a href="/conicas/">cónicas</a>, con la misma órbita, y la practicas con <a href="/conicas-practica/">MATLAB</a> y en <a href="/conicas-ejercicios/">sus ejercicios tipo examen</a>. [/sl_si_hay][sl_si_hay slug="espacio-3d-y-cuadricas"]Las cuádricas y sus trazas, en <a href="/espacio-3d-y-cuadricas/">espacio 3D y superficies cuádricas</a>, con la misma torre.[/sl_si_hay] Y si quieres dibujar cualquier otra cosa, tienes <a href="/entornos/roque/">Roque</a> entero.'))
    return '\n\n'.join(L) + '\n'


META = {
    'es': {'title': 'Cónicas y cuádricas', 'slug': 'conicas-y-cuadricas',
           'rt': 'Simulador de cónicas y cuádricas con trazas | SergioLearns',
           'rd': 'Lleva una cónica de su ecuación general a su figura completando cuadrados y gira cuádricas en 3D para ver sus trazas, paso a paso.',
           'rk': 'simulador de cónicas'},
    'en': {'title': 'Conics and quadrics', 'slug': 'conics-and-quadrics',
           'rt': 'Conic sections and quadric surfaces simulator | SergioLearns',
           'rd': 'Take a conic from its general equation to its picture by completing the square, and spin quadrics in 3D to see their traces, step by step.',
           'rk': 'conic sections simulator'},
}
if __name__ == '__main__':
    out = {k: dict(META[k], content=page(k == 'en')) for k in ('es', 'en')}
    for k in out:
        assert len(out[k]['rd']) <= 160 and len(out[k]['rt']) <= 60, (k, len(out[k]['rd']), len(out[k]['rt']))
    open('simpage.json', 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False))
    print({k: len(v['content']) for k, v in out.items()}, [len(out[k]['rt']) for k in out], [len(out[k]['rd']) for k in out])
