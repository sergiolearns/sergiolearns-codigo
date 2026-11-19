"""Monta el fragmento «SergioLearns — simulador Árboles de MD» (v99) con el JS y el CSS minificados (esbuild).
Uso: python3 build-99.py salida.php [--publico] [--ids t5t,t5p,t5e] [--en <los 3 EN>]
El kit v2 (../comun/kit2.js) y la tarjeta de MD (comun-md.js) van dentro: la página del simulador solo carga este fragmento.
La base visual (m1-*) es la de los simuladores de AG (../ag/ag.css, parte común) y lo propio va en ar.css.
Con --ids, los artículos del tema 5 (ES) salen en «Sigue aprendiendo» (sl6_link pone el EN)."""
import subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__))
def mini(args, inp):
    return subprocess.run(['npx', '--yes', 'esbuild', '--minify', *args], input=inp, capture_output=True, text=True, check=True).stdout.strip()
rd = lambda p: open(os.path.join(H, p), encoding='utf-8').read()
JS = mini(['--loader=js', '--target=es2020'], '\n'.join(rd(p) for p in ['../comun/kit2.js', 'engine-ar.js', 'comun-md.js', 'ui-ar.js']))
CSS = mini(['--loader=css'], rd('../ag/ag.css').split('/* ---- Gauss-Jordan paso a paso */')[0] + rd('ar.css'))
for v in (JS, CSS):
    for bad in ('SL99JS', 'SL99CSS'):
        assert bad not in v
pub = 'true' if '--publico' in sys.argv else 'false'
ids, enids = [0] * 3, []
if '--ids' in sys.argv:
    ids = [int(x) for x in sys.argv[sys.argv.index('--ids') + 1].split(',')]
if '--en' in sys.argv:
    enids = [int(x) for x in sys.argv[sys.argv.index("--en") + 1].split(",")]
q = lambda x: "'" + x.replace('\\', '\\\\').replace("'", "\\'") + "'"
INFO = [
    ('arboles', 'trees', 'ar', ('arbol', 'tree'), 'Python · Huffman', 'arbol',
     ('Árboles', 'Trees'),
     ('Un árbol vértice a vértice: los recorridos en preorden, inorden y postorden, el árbol binario de búsqueda, el árbol de una expresión con su notación polaca y el código de Huffman paso a paso', 'A tree vertex by vertex: preorder, inorder and postorder traversals, the binary search tree, the tree of an expression with its Polish notation and the Huffman code step by step'),
     ('--recorrido preorden', '--traversal preorder'),
     ('El simulador necesita JavaScript. Ejemplo: en el árbol a(b(e,f),c,d(g,h)), el preorden es a b e f c d g h, el inorden e b f a c g d h y el postorden e f b c g h d a.', 'The simulator needs JavaScript. Example: in the tree a(b(e,f),c,d(g,h)), the preorder is a b e f c d g h, the inorder e b f a c g d h and the postorder e f b c g h d a.')),
]
info = ''
for es, en, sc, cmd, eng, ico, d, home, demo, ns in INFO:
    info += f"\t\t{q(es)} => array(\n\t\t\t'cmd'  => array( {q(cmd[0])}, {q(cmd[1])} ),\n\t\t\t'eng'  => {q(eng)},\n\t\t\t'ico'  => {q(ico)},\n\t\t\t'd'    => array( {q(d[0])}, {q(d[1])} ),\n\t\t\t'home' => array( {q(home[0])}, {q(home[1])} ),\n\t\t\t'demo' => array( {q(demo[0])}, {q(demo[1])} ),\n\t\t\t'sc'   => {q(sc)},\n\t\t),\n"
nsr = ''.join(f"\t\t{q(sc)} => array( {q(ns[0])}, {q(ns[1])} ),\n" for es, en, sc, cmd, eng, ico, d, home, demo, ns in INFO)
ens = ''.join(f"{q(es)} => {q(en)}, " for es, en, *r in INFO)
LK = [
    (ids[0], 'Árboles', 'Trees', 'Recorridos, ABB y Huffman', 'Traversals, BST and Huffman', 'book'),
    (ids[1], 'Árboles paso a paso', 'Trees, step by step', 'Práctica guiada con Python', 'Guided practice with Python', 'pen'),
    (ids[2], 'Ejercicios de árboles', 'Tree exercises', 'Tipo examen, con un test de 20', 'Exam style, with a 20-question quiz', 'exam'),
]
links = ''.join(f"\t\t\tarray( {i}, '', $en ? {q(te)} : {q(ts)}, $en ? {q(se)} : {q(ss)}, {q(ic)} ),\n" for i, ts, te, ss, se, ic in LK if i)
purge = ', '.join(str(i) for i in ids + enids if i) or '0'
PHP = r"""/**
 * SergioLearns — simulador «Árboles» de MD (v99, 19 nov 2026, conversación 4 de MD: tema 5).
 * Un árbol dibujado vértice a vértice: los recorridos en preorden, inorden y postorden con el orden de visita, el árbol binario de
 * búsqueda de las inscripciones, el árbol de una expresión con sus notaciones prefija, infija y postfija y la evaluación con una pila,
 * el código de Huffman de los avisos de la app paso a paso y la decodificación bajando por el árbol. Kit v2 en diseño D: lecciones con
 * «¿Qué crees que pasa?», «Tu árbol» plegable y «Ponte a prueba» por niveles.
 * Fuente: sergiolearns-codigo/herramientas/simuladores/md/ (engine-ar.js, comun-md.js, ui-ar.js, ar.css sobre la base de ag.css;
 * pruebas: test-ar.js; montaje: build-99.py). Aquí va minificado.
 * Necesita «simuladores» (módulo 89: sl6_css, sl6_css7, sl6_link) y se registra en sl6_info() y sl6_mini() (sus ganchos v99).
 * Shortcode [sl_sim_ar]. Mientras SL_V99_PUBLICO sea false, solo lo ve el administrador con ?sl_v99=1
 * (cookie; ?sl_v99=0 la quita). Sin emoticonos.
 */
if ( ! defined( 'SL_V99_PUBLICO' ) ) {
	define( 'SL_V99_PUBLICO', __PUB__ );
}
add_filter( 'litespeed_vary_cookies', function ( $l ) { $l[] = 'sl_v99'; return $l; } );
function sl_v99() {
	static $on = null;
	if ( null !== $on ) {
		return $on;
	}
	if ( ! function_exists( 'sl_v6' ) || ! sl_v6() ) {
		return $on = false;
	}
	if ( SL_V99_PUBLICO ) {
		return $on = true;
	}
	if ( ! is_user_logged_in() || ! current_user_can( 'manage_options' ) ) {
		return $on = false;
	}
	if ( isset( $_GET['sl_v99'] ) ) {
		$v = ( '1' === $_GET['sl_v99'] );
		if ( ! headers_sent() ) {
			setcookie( 'sl_v99', $v ? '1' : '', $v ? time() + 30 * DAY_IN_SECONDS : time() - 3600, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
		}
		return $on = $v;
	}
	return $on = ! empty( $_COOKIE['sl_v99'] );
}
add_action( 'init', 'sl_v99', 1 );
function sl99_ids() {
	return array( 'ar' );
}
/** Registro (por el slug ES de su página), con el formato de sl6_info(). */
function sl99_info() {
	return array(
__INFO__	);
}
function sl99_en_slugs() {
	return array( __ENS__);
}
// Vista previa: el administrador ve las páginas privadas en el htop, el menú y la portada.
add_filter( 'sl4_lab_preview', function ( $v ) {
	return $v || ( sl_v99() && ! SL_V99_PUBLICO && current_user_can( 'edit_pages' ) );
} );
function sl99_links( $id, $en ) {
	$L = array(
		'ar' => array(
__LINKS__		),
	);
	$out = array();
	foreach ( isset( $L[ $id ] ) ? $L[ $id ] : array() as $x ) {
		$out[] = function_exists( 'sl6_link' ) ? sl6_link( $x[0], $x[1], $x[2], $x[3], $x[4] ) : null;
	}
	return array_values( array_filter( $out ) );
}
// Cuando se publica un artículo enlazado en «Sigue aprendiendo», se purgan las páginas del simulador.
add_action( 'transition_post_status', function ( $new, $old, $post ) {
	if ( 'publish' === $new && 'publish' !== $old && in_array( (int) $post->ID, array( __PURGE__ ), true ) ) {
		foreach ( get_pages( array( 'post_status' => 'publish' ) ) as $pg ) {
			if ( false !== strpos( $pg->post_content, '[sl_sim_ar' ) ) {
				do_action( 'litespeed_purge_post', $pg->ID );
			}
		}
	}
}, 10, 3 );
add_shortcode( 'sl_sim_ar', function ( $atts ) {
	$a  = shortcode_atts( array( 'id' => 'ar' ), $atts );
	$id = $a['id'];
	if ( ! sl_v99() || ! in_array( $id, sl99_ids(), true ) || ! function_exists( 'sl6_css' ) ) {
		return '';
	}
	$en = function_exists( 'sl6_en' ) ? sl6_en() : false;
	$ns = array(
__NS__	);
	$GLOBALS['sl99_need'][ $id ] = true;
	$h  = '<div class="sl-sim" data-sim="' . esc_attr( $id ) . '" data-lang="' . ( $en ? 'en' : 'es' ) . '" data-links="' . esc_attr( wp_json_encode( sl99_links( $id, $en ) ) ) . '">';
	$h .= '<noscript><p>' . esc_html( $ns[ $id ][ $en ? 1 : 0 ] ) . '</p></noscript></div>';
	return $h . sl6_css() . ( function_exists( 'sl6_css7' ) ? sl6_css7() : '' ) . sl99_css();
} );
function sl99_css() {
	static $done = false;
	if ( $done ) {
		return '';
	}
	$done = true;
	return '<style id="sl99-css">' . <<<'SL99CSS'
__CSS__
SL99CSS
	. '</style>';
}
add_action( 'wp_footer', function () {
	if ( empty( $GLOBALS['sl99_need'] ) ) {
		return;
	}
	echo '<script id="sl99-js">' . <<<'SL99JS'
__JS__
SL99JS
	. '</script>';
}, 41 );

/* ------------------------------------------------------------------ animación de su tarjeta (la pide sl6_mini) */
function sl99_mini( $slug ) {
	if ( ! sl_v99() || ! function_exists( 'sl19_tl' ) || ! function_exists( 'sl19_tx' ) ) {
		return '';
	}
	if ( 'arboles' !== $slug ) {
		return '';
	}
	// El preorden: a, b, d, e, c. El vértice que se visita (coral) baja por la izquierda y después pasa a la derecha.
	$en = function_exists( 'sl19_en' ) && sl19_en();
	$P  = array( array( 50, 16 ), array( 28, 40 ), array( 14, 64 ), array( 42, 64 ), array( 72, 40 ) );
	$E  = array( array( 0, 1 ), array( 1, 2 ), array( 1, 3 ), array( 0, 4 ) );
	$g  = '';
	foreach ( $E as $e ) {
		$g .= '<line x1="' . $P[ $e[0] ][0] . '" y1="' . $P[ $e[0] ][1] . '" x2="' . $P[ $e[1] ][0] . '" y2="' . $P[ $e[1] ][1] . '" stroke="#E8E6F5" stroke-width="1.2"/>';
	}
	$lab = array( 'a', 'b', 'd', 'e', 'c' );
	foreach ( $P as $k => $p ) {
		$g .= '<circle cx="' . $p[0] . '" cy="' . $p[1] . '" r="8" fill="#2A2640" stroke="#A99EF5" stroke-width="1.4"/>';
		$g .= '<text x="' . $p[0] . '" y="' . ( $p[1] + 3 ) . '" font-size="8" text-anchor="middle" fill="#E8E6F5" font-family="JetBrains Mono,monospace">' . $lab[ $k ] . '</text>';
	}
	$on = function ( $k ) use ( $P, $lab ) {
		return '<circle cx="' . $P[ $k ][0] . '" cy="' . $P[ $k ][1] . '" r="8" fill="#FF6B4A" fill-opacity=".3" stroke="#FF6B4A" stroke-width="2"/>';
	};
	$base = '<rect x="4" y="4" width="92" height="72" rx="8" fill="#2A2640"/>' . $g;
	$it   = array(
		array( 'm' => $base, 'a' => 1, 'b' => 92 ),
		array( 'm' => $on( 0 ), 'a' => 4, 'b' => 20 ),
		array( 'm' => $on( 1 ), 'a' => 20, 'b' => 36 ),
		array( 'm' => $on( 2 ), 'a' => 36, 'b' => 52 ),
		array( 'm' => $on( 3 ), 'a' => 52, 'b' => 68 ),
		array( 'm' => $on( 4 ), 'a' => 68, 'b' => 92 ),
		array( 'm' => sl19_tx( 108, 26, array( array( $en ? 'preorder' : 'preorden', '#E8E6F5' ) ), 10 ), 'a' => 4, 'b' => 92 ),
		array( 'm' => sl19_tx( 108, 50, array( array( 'a b d e c', '#A99EF5' ) ), 10 ), 'a' => 20, 'b' => 92 ),
		array( 'm' => sl19_tx( 108, 74, array( array( $en ? 'root first' : 'la raíz primero', '#FF9B80' ) ), 10 ), 'a' => 68, 'b' => 92 ),
	);
	return sl19_tl( 'm99t', $it, 250 );
}
"""
PHP = PHP.replace('__PUB__', pub).replace('__INFO__', info).replace('__ENS__', ens).replace('__NS__', nsr).replace('__LINKS__', links).replace('__PURGE__', purge).replace('__CSS__', CSS).replace('__JS__', JS)
open(sys.argv[1], 'w', encoding='utf-8').write(PHP)
print('fragmento', len(PHP), 'JS', len(JS), 'CSS', len(CSS))
