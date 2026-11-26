"""Monta el fragmento «SergioLearns — simulador Metropolis paso a paso de ME2» (v107) con el JS y el CSS minificados (esbuild).
Uso: python3 build-107.py salida.php [--publico] [--ids t9t,t9p,t9e] [--en <los 3 EN>]
El kit v2 (../comun/kit2.js), el motor y la tarjeta de ME1 (../me1/engine.js, ../me1/comun.js) van dentro: la página solo carga este fragmento.
La base visual (m1-*) es ../me1/me1.css y lo propio va en mh.css.
Con --ids, los artículos del tema 9 (ES) salen en «Sigue aprendiendo» (sl6_link pone el EN y calla los que no están publicados)."""
import subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__))
def mini(args, inp):
    return subprocess.run(['npx', '--yes', 'esbuild', '--minify', *args], input=inp, capture_output=True, text=True, check=True).stdout.strip()
rd = lambda p: open(os.path.join(H, p), encoding='utf-8').read()
JS = mini(['--loader=js', '--target=es2020'], '\n'.join(rd(p) for p in ['../comun/kit2.js', '../me1/engine.js', '../me1/comun.js', 'ui-mh.js']))
CSS = mini(['--loader=css'], rd('../me1/me1.css') + rd('mh.css'))
for v in (JS, CSS):
    for bad in ('SL107JS', 'SL107CSS'):
        assert bad not in v
pub = 'true' if '--publico' in sys.argv else 'false'
ids, enids = [0] * 3, []
if '--ids' in sys.argv:
    ids = [int(x) for x in sys.argv[sys.argv.index('--ids') + 1].split(',')]
if '--en' in sys.argv:
    enids = [int(x) for x in sys.argv[sys.argv.index("--en") + 1].split(",")]
q = lambda x: "'" + x.replace('\\', '\\\\').replace("'", "\\'") + "'"
INFO = [
    ('metropolis-paso-a-paso', 'metropolis-step-by-step', 'mh', ('metropolis', 'metropolis'), 'MCMC · R', 'metropolis',
     ('Una cadena que dibuja la posteriori', 'A chain that draws the posterior'),
     ('Una cadena de Markov que dibuja una posteriori sin fórmula: propone un valor cercano, compara dos alturas y acepta o repite, con la traza, la tasa de aceptación y el tamaño efectivo según el tamaño del paso', 'A Markov chain that draws a posterior with no closed form: it proposes a nearby value, compares two heights and accepts or repeats, with the trace, the acceptance rate and the effective size depending on the step size'),
     ('--paso 0.25 --iter 1500', '--step 0.25 --iter 1500'),
     ('El simulador necesita JavaScript. Ejemplo: si la posteriori vale 2 en el valor actual y 0,8 en la propuesta, r = 0,8 / 2 = 0,40 y la propuesta se acepta con probabilidad 0,40; si se rechaza, la cadena apunta otra vez el valor actual.', 'The simulator needs JavaScript. Example: if the posterior is 2 at the current value and 0.8 at the proposal, r = 0.8 / 2 = 0.40 and the proposal is accepted with probability 0.40; if it is rejected, the chain writes the current value down again.')),
]
info = ''
for es, en, sc, cmd, eng, ico, d, home, demo, ns in INFO:
    info += f"\t\t{q(es)} => array(\n\t\t\t'cmd'  => array( {q(cmd[0])}, {q(cmd[1])} ),\n\t\t\t'eng'  => {q(eng)},\n\t\t\t'ico'  => {q(ico)},\n\t\t\t'd'    => array( {q(d[0])}, {q(d[1])} ),\n\t\t\t'home' => array( {q(home[0])}, {q(home[1])} ),\n\t\t\t'demo' => array( {q(demo[0])}, {q(demo[1])} ),\n\t\t\t'sc'   => {q(sc)},\n\t\t),\n"
nsr = ''.join(f"\t\t{q(sc)} => array( {q(ns[0])}, {q(ns[1])} ),\n" for es, en, sc, cmd, eng, ico, d, home, demo, ns in INFO)
ens = ''.join(f"{q(es)} => {q(en)}, " for es, en, *r in INFO)
LK = [
    (ids[0], 'Inferencia bayesiana aproximada', 'Approximate Bayesian inference', 'Monte Carlo, Metropolis, Gibbs y diagnósticos', 'Monte Carlo, Metropolis, Gibbs and diagnostics', 'book'),
    (ids[1], 'MCMC paso a paso con R', 'MCMC step by step in R', 'Práctica guiada con el fichero de datos', 'Guided practice with the data file', 'pen'),
    (ids[2], 'Ejercicios de MCMC', 'MCMC exercises', 'Al estilo de las EC, con R', 'Coursework style, with R', 'exam'),
]
links = ''.join(f"\t\t\tarray( {i}, '', $en ? {q(te)} : {q(ts)}, $en ? {q(se)} : {q(ss)}, {q(ic)} ),\n" for i, ts, te, ss, se, ic in LK if i)
purge = ', '.join(str(i) for i in ids + enids if i) or '0'
PHP = r"""/**
 * SergioLearns — simulador «Metropolis paso a paso» de ME2 (v107, 26 nov 2026, conversación 5 de ME2: tema 9).
 * La posteriori del tema 9 (12 tiempos de carga y una priori lognormal, sin fórmula cerrada) y una cadena de Metropolis que la dibuja:
 * propone un valor cercano, compara dos alturas, acepta o repite. Arriba, la curva con las barras de por dónde ha pasado la cadena y
 * el salto de ahora; abajo, la traza. Con la tasa de aceptación, la media y el tamaño efectivo para ver qué hace un paso demasiado
 * corto o demasiado largo y el calentamiento. Kit v2 en diseño D: lecciones con «¿Qué crees que pasa?» y «Ponte a prueba» por niveles.
 * Fuente: sergiolearns-codigo/herramientas/simuladores/me2/ (ui-mh.js, mh.css; motor y tarjeta de ../me1/; montaje: build-107.py).
 * Aquí va minificado. TEMPORAL: fundirlo en el módulo 89 lo hace el cierre de ME2.
 * Necesita «simuladores» (módulo 89: sl6_css, sl6_css7, sl6_link) y se registra en sl6_info() y sl6_mini() (sus ganchos v107).
 * Shortcode [sl_sim_mh]. Mientras SL_V107_PUBLICO sea false, solo lo ve el administrador con ?sl_v107=1
 * (cookie; ?sl_v107=0 la quita). Sin emoticonos.
 */
if ( ! defined( 'SL_V107_PUBLICO' ) ) {
	define( 'SL_V107_PUBLICO', __PUB__ );
}
add_filter( 'litespeed_vary_cookies', function ( $l ) { $l[] = 'sl_v107'; return $l; } );
function sl_v107() {
	static $on = null;
	if ( null !== $on ) {
		return $on;
	}
	if ( ! function_exists( 'sl_v6' ) || ! sl_v6() ) {
		return $on = false;
	}
	if ( SL_V107_PUBLICO ) {
		return $on = true;
	}
	if ( ! is_user_logged_in() || ! current_user_can( 'manage_options' ) ) {
		return $on = false;
	}
	if ( isset( $_GET['sl_v107'] ) ) {
		$v = ( '1' === $_GET['sl_v107'] );
		if ( ! headers_sent() ) {
			setcookie( 'sl_v107', $v ? '1' : '', $v ? time() + 30 * DAY_IN_SECONDS : time() - 3600, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
		}
		return $on = $v;
	}
	return $on = ! empty( $_COOKIE['sl_v107'] );
}
add_action( 'init', 'sl_v107', 1 );
function sl107_ids() {
	return array( 'mh' );
}
/** Registro (por el slug ES de su página), con el formato de sl6_info(). */
function sl107_info() {
	return array(
__INFO__	);
}
function sl107_en_slugs() {
	return array( __ENS__);
}
// Vista previa: el administrador ve las páginas privadas en el htop, el menú y la portada.
add_filter( 'sl4_lab_preview', function ( $v ) {
	return $v || ( sl_v107() && ! SL_V107_PUBLICO && current_user_can( 'edit_pages' ) );
} );
function sl107_links( $id, $en ) {
	$L = array(
		'mh' => array(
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
			if ( false !== strpos( $pg->post_content, '[sl_sim_mh' ) ) {
				do_action( 'litespeed_purge_post', $pg->ID );
			}
		}
	}
}, 10, 3 );
add_shortcode( 'sl_sim_mh', function ( $atts ) {
	$a  = shortcode_atts( array( 'id' => 'mh' ), $atts );
	$id = $a['id'];
	if ( ! sl_v107() || ! in_array( $id, sl107_ids(), true ) || ! function_exists( 'sl6_css' ) ) {
		return '';
	}
	$en = function_exists( 'sl6_en' ) ? sl6_en() : false;
	$ns = array(
__NS__	);
	$GLOBALS['sl107_need'][ $id ] = true;
	$h  = '<div class="sl-sim" data-sim="' . esc_attr( $id ) . '" data-lang="' . ( $en ? 'en' : 'es' ) . '" data-links="' . esc_attr( wp_json_encode( sl107_links( $id, $en ) ) ) . '">';
	$h .= '<noscript><p>' . esc_html( $ns[ $id ][ $en ? 1 : 0 ] ) . '</p></noscript></div>';
	return $h . sl6_css() . ( function_exists( 'sl6_css7' ) ? sl6_css7() : '' ) . sl107_css();
} );
function sl107_css() {
	static $done = false;
	if ( $done ) {
		return '';
	}
	$done = true;
	return '<style id="sl107-css">' . <<<'SL107CSS'
__CSS__
SL107CSS
	. '</style>';
}
add_action( 'wp_footer', function () {
	if ( empty( $GLOBALS['sl107_need'] ) ) {
		return;
	}
	echo '<script id="sl107-js">' . <<<'SL107JS'
__JS__
SL107JS
	. '</script>';
}, 41 );

/* ------------------------------------------------------------------ animación de su tarjeta (la pide sl6_mini) */
function sl107_mini( $slug ) {
	if ( ! sl_v107() || ! function_exists( 'sl19_tl' ) || ! function_exists( 'sl19_tx' ) ) {
		return '';
	}
	if ( 'metropolis-paso-a-paso' !== $slug && 'metropolis-step-by-step' !== $slug ) {
		return '';
	}
	// La posteriori (violeta) se dibuja; la cadena da tres saltos (el tercero, rechazado, vuelve) y las barras de sus visitas la rellenan.
	$en = function_exists( 'sl19_en' ) && sl19_en();
	$f  = function ( $u ) {
		return $u * $u * $u * exp( -1.5 * $u ) / 0.3983;
	};
	$it = array( array( 'm' => '<line x1="8" y1="80" x2="240" y2="80" stroke="#3A3554"/>', 'a' => 1, 'b' => 92 ) );
	$d  = '';
	foreach ( range( 0, 48 ) as $j ) {
		$u  = $j * 6.4 / 48;
		$d .= ( $j ? 'L' : 'M' ) . round( 12 + $u * 35, 1 ) . ' ' . round( 80 - 60 * $f( $u ), 1 );
	}
	$it[] = array( 'm' => '<path d="' . $d . '" fill="none" stroke="#A99EF5" stroke-width="2" pathLength="100"/>', 'a' => 3, 'b' => 92, 'dr' => 1 );
	$J    = array( array( 3.6, 2.6, 1 ), array( 2.6, 1.9, 1 ), array( 1.9, 4.4, 0 ) );
	foreach ( $J as $k => $j ) {
		$x1   = 12 + $j[0] * 35;
		$x2   = 12 + $j[1] * 35;
		$y1   = 80 - 60 * $f( $j[0] );
		$y2   = 80 - 60 * $f( $j[1] );
		$col  = $j[2] ? '#FF6B4A' : '#8E8AA3';
		$a    = 16 + $k * 9;
		$it[] = array( 'm' => '<path d="M' . round( $x1, 1 ) . ' ' . round( $y1, 1 ) . 'Q' . round( ( $x1 + $x2 ) / 2, 1 ) . ' ' . round( min( $y1, $y2 ) - 16, 1 ) . ' ' . round( $x2, 1 ) . ' ' . round( $y2, 1 ) . '" fill="none" stroke="' . $col . '" stroke-width="1.6"' . ( $j[2] ? '' : ' stroke-dasharray="3 3"' ) . '/><circle cx="' . round( $x2, 1 ) . '" cy="' . round( $y2, 1 ) . '" r="3.4" fill="' . $col . '"/>', 'a' => $a, 'b' => $a + 9 );
	}
	foreach ( range( 0, 14 ) as $i ) {
		$u    = 0.5 + $i * 0.38;
		$h    = max( 2, 56 * $f( $u ) * ( 0.86 + 0.14 * ( ( $i * 7 ) % 5 ) / 4 ) );
		$it[] = array( 'm' => '<rect x="' . round( 12 + $u * 35 - 5.6, 1 ) . '" y="' . round( 80 - $h, 1 ) . '" width="11.2" height="' . round( $h, 1 ) . '" rx="2" fill="#FF6B4A" fill-opacity=".5"/>', 'a' => 46 + $i * 2, 'b' => 92, 'gy' => 1 );
	}
	$it[] = array( 'm' => sl19_tx( 150, 12, array( array( $en ? 'accept: min(1, r)' : 'acepta: min(1, r)', '#FF9B80' ) ), 10 ), 'a' => 16, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 8, 94, array( array( $en ? 'the chain draws the posterior' : 'la cadena dibuja la posteriori', '#C9C5DC' ) ), 10 ), 'a' => 46, 'b' => 92 );
	return sl19_tl( 'm107', $it, 250 );
}
"""
PHP = PHP.replace('__PUB__', pub).replace('__INFO__', info).replace('__ENS__', ens).replace('__NS__', nsr).replace('__LINKS__', links).replace('__PURGE__', purge).replace('__CSS__', CSS).replace('__JS__', JS)
open(sys.argv[1], 'w', encoding='utf-8').write(PHP)
print('fragmento', len(PHP), 'JS', len(JS), 'CSS', len(CSS))
