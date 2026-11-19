"""Monta el fragmento «SergioLearns — simulador Tabla de verdad de MD» (v96) con el JS y el CSS minificados (esbuild).
Uso: python3 build-96.py salida.php [--publico]   (los enlaces a las entradas del tema 1 se buscan por slug; el kit v2 de ../comun/kit2.js va dentro)"""
import subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__))
def mini(args, inp):
    return subprocess.run(['npx', '--yes', 'esbuild', '--minify', *args], input=inp, capture_output=True, text=True, check=True).stdout.strip()
rd = lambda p: open(os.path.join(H, p), encoding='utf-8').read()
JS = mini(['--loader=js', '--target=es2020'], '\n'.join(rd(p) for p in ['../comun/kit2.js', 'engine-tv.js', 'comun-md.js', 'ui-tv.js']))
CSS = mini(['--loader=css'], rd('../ag/ag.css') + rd('tv.css'))
import json
for v in (JS, CSS):
    for bad in ('SL96JS', 'SL96CSS'):
        assert bad not in v
pub = 'true' if '--publico' in sys.argv else 'false'
q = lambda x: "'" + x.replace('\\', '\\\\').replace("'", "\\'") + "'"
INFO = [
    ('tabla-de-verdad', 'truth-table', 'tv', ('tabla-de-verdad', 'truth-table'), 'Python · itertools.product', 'logica',
     ('Tabla de verdad', 'Truth table'),
     ('Escribe una fórmula y sale su tabla de verdad columna a columna: tautología, contradicción o contingencia, equivalencias lado a lado y sus formas normales', 'Type a formula and get its truth table column by column: tautology, contradiction or contingency, equivalences side by side and their normal forms'),
     ('--alarma (p∨q)∧r', '--alarm (p∨q)∧r'),
     ('El simulador necesita JavaScript. Ejemplo: la alarma suena con (p ∨ q) ∧ r; con tres variables la tabla tiene 2³ = 8 filas y la fórmula es verdadera en 3 de ellas, así que es una contingencia.', 'The simulator needs JavaScript. Example: the alarm rings with (p ∨ q) ∧ r; with three variables the table has 2³ = 8 rows and the formula is true in 3 of them, so it is a contingency.')),
]
info = ''
for es, en, sc, cmd, eng, ico, d, home, demo, ns in INFO:
    info += f"\t\t{q(es)} => array(\n\t\t\t'cmd'  => array( {q(cmd[0])}, {q(cmd[1])} ),\n\t\t\t'eng'  => {q(eng)},\n\t\t\t'ico'  => {q(ico)},\n\t\t\t'd'    => array( {q(d[0])}, {q(d[1])} ),\n\t\t\t'home' => array( {q(home[0])}, {q(home[1])} ),\n\t\t\t'demo' => array( {q(demo[0])}, {q(demo[1])} ),\n\t\t\t'sc'   => {q(sc)},\n\t\t),\n"
nsr = ''.join(f"\t\t{q(sc)} => array( {q(ns[0])}, {q(ns[1])} ),\n" for es, en, sc, cmd, eng, ico, d, home, demo, ns in INFO)
ens = ''.join(f"{q(es)} => {q(en)}, " for es, en, *r in INFO)
PHP = r"""/**
 * SergioLearns — simulador Tabla de verdad de MD (v96, conversación 1 de MD, historial (139)). Escribe una fórmula (con
 * símbolos o con el teclado: ->, <->, &, |, !) y sale su tabla de verdad columna a columna, de dentro afuera; la clasifica
 * (tautología, contradicción o contingencia), compara dos fórmulas lado a lado para ver si son equivalentes y da sus formas
 * normales disyuntiva y conjuntiva. Kit v2 en diseño D: lecciones con «¿Qué crees que pasa?», tu fórmula en modo libre y
 * «Ponte a prueba» por niveles (temas 1 y 2). Fuente: sergiolearns-codigo/herramientas/simuladores/md/ (engine-tv.js,
 * comun-md.js, ui-tv.js, tv.css; pruebas: test-tv.js). Aquí va minificado.
 * Necesita «simuladores» (módulo 89: sl6_css, sl6_css7, sl6_link) y se registra en sl6_info() y sl6_mini() (ganchos v96).
 * Shortcode [sl_sim_tv]. Mientras SL_V96_PUBLICO sea false, solo lo ve el administrador con ?sl_v96=1
 * (cookie; ?sl_v96=0 la quita). Sin emoticonos.
 */
if ( ! defined( 'SL_V96_PUBLICO' ) ) {
	define( 'SL_V96_PUBLICO', __PUB__ );
}
add_filter( 'litespeed_vary_cookies', function ( $l ) { $l[] = 'sl_v96'; return $l; } );
function sl_v96() {
	static $on = null;
	if ( null !== $on ) {
		return $on;
	}
	if ( ! function_exists( 'sl_v6' ) || ! sl_v6() ) {
		return $on = false;
	}
	if ( SL_V96_PUBLICO ) {
		return $on = true;
	}
	if ( ! is_user_logged_in() || ! current_user_can( 'manage_options' ) ) {
		return $on = false;
	}
	if ( isset( $_GET['sl_v96'] ) ) {
		$v = ( '1' === $_GET['sl_v96'] );
		if ( ! headers_sent() ) {
			setcookie( 'sl_v96', $v ? '1' : '', $v ? time() + 30 * DAY_IN_SECONDS : time() - 3600, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
		}
		return $on = $v;
	}
	return $on = ! empty( $_COOKIE['sl_v96'] );
}
add_action( 'init', 'sl_v96', 1 );
function sl96_ids() {
	return array( 'tv' );
}
/** Registro (por el slug ES de su página), con el formato de sl6_info(). */
function sl96_info() {
	return array(
__INFO__	);
}
function sl96_en_slugs() {
	return array( __ENS__);
}
// Vista previa: el administrador ve las páginas privadas en el htop, el menú y la portada.
add_filter( 'sl4_lab_preview', function ( $v ) {
	return $v || ( sl_v96() && ! SL_V96_PUBLICO && current_user_can( 'edit_pages' ) );
} );
/** Id de una entrada por su slug (las del tema 1 se programan el 3 dic; así el fragmento no depende de los id). */
function sl96_pid( $slug ) {
	static $c = array();
	if ( ! isset( $c[ $slug ] ) ) {
		$p          = get_posts( array( 'name' => $slug, 'post_type' => 'post', 'post_status' => array( 'publish', 'future', 'draft', 'private' ), 'numberposts' => 1, 'fields' => 'ids', 'lang' => '' ) );
		$c[ $slug ] = $p ? (int) $p[0] : 0;
	}
	return $c[ $slug ];
}
function sl96_slugs() {
	return array( 'logica-y-demostraciones', 'logica-y-demostraciones-practica', 'logica-y-demostraciones-ejercicios', 'logic-and-proofs', 'logic-and-proofs-practice', 'logic-and-proofs-exercises' );
}
function sl96_links( $id, $en ) {
	$s = sl96_slugs();
	$o = 0;   // sl6_link() ya cambia el id español por el inglés con Polylang
	$L = array(
		'tv' => array(
			array( sl96_pid( $s[ $o ] ), '', $en ? 'Logic and proofs' : 'Lógica y demostraciones', $en ? 'Truth tables, quantifiers and induction' : 'Tablas de verdad, cuantificadores e inducción', 'book' ),
			array( sl96_pid( $s[ $o + 1 ] ), '', $en ? 'Logic and proofs, step by step' : 'Lógica y demostraciones paso a paso', $en ? 'Guided problems checked with Python' : 'Problemas guiados comprobados con Python', 'pen' ),
			array( sl96_pid( $s[ $o + 2 ] ), '', $en ? 'Logic and proofs exercises' : 'Ejercicios de lógica y demostraciones', $en ? 'Exam style, with an 18-question quiz' : 'Tipo examen, con un test de 18', 'exam' ),
		),
	);
	$out = array();
	foreach ( isset( $L[ $id ] ) ? $L[ $id ] : array() as $x ) {
		$out[] = function_exists( 'sl6_link' ) ? sl6_link( $x[0], $x[1], $x[2], $x[3], $x[4] ) : null;
	}
	return array_values( array_filter( $out ) );
}
// Cuando se publica un artículo enlazado en «Sigue aprendiendo», se purgan las páginas del simulador.
add_action( 'transition_post_status', function ( $new, $old, $post ) {
	if ( 'publish' === $new && 'publish' !== $old && 'post' === $post->post_type && in_array( $post->post_name, sl96_slugs(), true ) ) {
		foreach ( get_pages( array( 'post_status' => 'publish' ) ) as $pg ) {
			if ( false !== strpos( $pg->post_content, '[sl_sim_tv' ) ) {
				do_action( 'litespeed_purge_post', $pg->ID );
			}
		}
	}
}, 10, 3 );
add_shortcode( 'sl_sim_tv', function ( $atts ) {
	$a  = shortcode_atts( array( 'id' => 'tv' ), $atts );
	$id = $a['id'];
	if ( ! sl_v96() || ! in_array( $id, sl96_ids(), true ) || ! function_exists( 'sl6_css' ) ) {
		return '';
	}
	$en = function_exists( 'sl6_en' ) ? sl6_en() : false;
	$ns = array(
__NS__	);
	$GLOBALS['sl96_need'][ $id ] = true;
	$h  = '<div class="sl-sim" data-sim="' . esc_attr( $id ) . '" data-lang="' . ( $en ? 'en' : 'es' ) . '" data-links="' . esc_attr( wp_json_encode( sl96_links( $id, $en ) ) ) . '">';
	$h .= '<noscript><p>' . esc_html( $ns[ $id ][ $en ? 1 : 0 ] ) . '</p></noscript></div>';
	return $h . sl6_css() . ( function_exists( 'sl6_css7' ) ? sl6_css7() : '' ) . sl96_css();
} );
function sl96_css() {
	static $done = false;
	if ( $done ) {
		return '';
	}
	$done = true;
	return '<style id="sl96-css">' . <<<'SL96CSS'
__CSS__
SL96CSS
	. '</style>';
}
add_action( 'wp_footer', function () {
	if ( empty( $GLOBALS['sl96_need'] ) ) {
		return;
	}
	echo '<script id="sl96-js">' . <<<'SL96JS'
__JS__
SL96JS
	. '</script>';
}, 41 );

/* ------------------------------------------------------------------ animaciones de las tarjetas (las pide sl6_mini, v81) */
function sl96_mini( $slug ) {
	if ( ! sl_v96() || ! function_exists( 'sl19_tl' ) || ! function_exists( 'sl19_tx' ) ) {
		return '';
	}
	if ( 'tabla-de-verdad' !== $slug ) {
		return '';
	}
	// La tabla de p ∧ q, p ∨ q y p → q: las filas van saliendo una a una y al final se marca la columna de la implicación.
	$it = array(
		array( 'm' => '<rect x="10" y="8" width="150" height="80" rx="8" fill="none" stroke="#4A4566" stroke-width="1.2"/><line x1="10" y1="24" x2="160" y2="24" stroke="#4A4566" stroke-width="1.2"/><line x1="58" y1="8" x2="58" y2="88" stroke="#4A4566" stroke-width="1.2"/>', 'a' => 1, 'b' => 92 ),
		array( 'm' => sl19_tx( 18, 20, array( array( 'p  q', '#A99EF5' ) ), 10 ) . sl19_tx( 66, 20, array( array( '∧   ∨   →', '#E8E6F5' ) ), 10 ), 'a' => 4, 'b' => 92 ),
	);
	$en   = function_exists( 'sl6_en' ) && sl6_en();
	$rows = array( array( 'V V', 'V   V   V' ), array( 'V F', 'F   V   F' ), array( 'F V', 'F   V   V' ), array( 'F F', 'F   F   V' ) );
	if ( $en ) {
		foreach ( $rows as $k => $r ) {
			$rows[ $k ] = str_replace( 'V', 'T', $r );
		}
	}
	foreach ( $rows as $k => $r ) {
		$y    = 38 + 16 * $k;
		$it[] = array( 'm' => sl19_tx( 18, $y, array( array( $r[0], '#E8E6F5' ) ), 10 ) . sl19_tx( 66, $y, array( array( $r[1], 1 === $k ? '#FF9B80' : '#E8E6F5' ) ), 10 ), 'a' => 12 + $k * 8, 'b' => 92, 'g' => 1 );
	}
	$it[] = array( 'm' => '<rect x="121" y="27" width="22" height="60" rx="5" fill="#A99EF5" fill-opacity=".14" stroke="#A99EF5" stroke-width="1.4"/>', 'a' => 50, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 172, 40, array( array( 'p → q', '#FF9B80' ) ), 10 ), 'a' => 54, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 172, 62, array( array( $en ? '3 of 4: T' : '3 de 4: V', '#A99EF5' ) ), 10 ), 'a' => 62, 'b' => 92 );
	return sl19_tl( 'm96c', $it, 250 );
}
"""
PHP = PHP.replace('__PUB__', pub).replace('__INFO__', info).replace('__ENS__', ens).replace('__NS__', nsr).replace('__CSS__', CSS).replace('__JS__', JS)
open(sys.argv[1], 'w', encoding='utf-8').write(PHP)
print('fragmento', len(PHP), 'JS', len(JS), 'CSS', len(CSS))
