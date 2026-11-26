"""Monta el fragmento «SergioLearns — simulador De la priori a la posteriori de ME2» (v104) con el JS y el CSS minificados (esbuild).
Uso: python3 build-104.py salida.php [--publico] [--ico nombre] [--ids t3t,t3e,t4t,t4e,t5t] [--en <los 5 EN>]
El kit v2 (../comun/kit2.js), el motor y la tarjeta de ME1 (../me1/engine.js, ../me1/comun.js) van dentro: la página solo carga este fragmento.
La base visual (m1-*) es ../me1/me1.css y lo propio va en pp.css.
Con --ids, los artículos de los temas 3, 4 y 5 (ES) salen en «Sigue aprendiendo» (sl6_link pone el EN y calla los que no están publicados)."""
import subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__))
def mini(args, inp):
    return subprocess.run(['npx', '--yes', 'esbuild', '--minify', *args], input=inp, capture_output=True, text=True, check=True).stdout.strip()
rd = lambda p: open(os.path.join(H, p), encoding='utf-8').read()
JS = mini(['--loader=js', '--target=es2020'], '\n'.join(rd(p) for p in ['../comun/kit2.js', '../me1/engine.js', '../me1/comun.js', 'engine-pp.js', 'ui-pp.js']))
CSS = mini(['--loader=css'], rd('../me1/me1.css') + rd('pp.css'))
for v in (JS, CSS):
    for bad in ('SL104JS', 'SL104CSS'):
        assert bad not in v
pub = 'true' if '--publico' in sys.argv else 'false'
ids, enids = [0] * 5, []
ICO = sys.argv[sys.argv.index('--ico') + 1] if '--ico' in sys.argv else 'priori'
if '--ids' in sys.argv:
    ids = [int(x) for x in sys.argv[sys.argv.index('--ids') + 1].split(',')]
if '--en' in sys.argv:
    enids = [int(x) for x in sys.argv[sys.argv.index("--en") + 1].split(",")]
q = lambda x: "'" + x.replace('\\', '\\\\').replace("'", "\\'") + "'"
INFO = [
    ('de-la-priori-a-la-posteriori', 'prior-to-posterior', 'pp', ('priori-posteriori', 'prior-posterior'), 'Bayes · R', ICO,
     ('De la priori a la posteriori', 'From prior to posterior'),
     ('Tres modelos conjugados (beta-binomial, gamma-Poisson y normal-normal): mueves lo que crees antes y los datos, y ves la posteriori, sus estimadores, el intervalo de credibilidad y la predictiva, con la orden de R de cada cosa', 'Three conjugate models (beta-binomial, gamma-Poisson and normal-normal): you move what you believe beforehand and the data, and see the posterior, its estimators, the credible interval and the predictive, with the R command for each'),
     ('--priori "beta(3, 9)" --datos "8 de 20"', '--prior "beta(3, 9)" --data "8 of 20"'),
     ('El simulador necesita JavaScript. Ejemplo: con una priori beta(3; 9) y 8 éxitos en 20 ensayos, la posteriori es beta(3 + 8; 9 + 12) = beta(11; 21), con media 11/32 = 0,344 e intervalo de credibilidad del 95 % (0,192; 0,514).', 'The simulator needs JavaScript. Example: with a beta(3, 9) prior and 8 successes in 20 trials, the posterior is beta(3 + 8, 9 + 12) = beta(11, 21), with mean 11/32 = 0.344 and 95% credible interval (0.192, 0.514).')),
]
info = ''
for es, en, sc, cmd, eng, ico, d, home, demo, ns in INFO:
    info += f"\t\t{q(es)} => array(\n\t\t\t'cmd'  => array( {q(cmd[0])}, {q(cmd[1])} ),\n\t\t\t'eng'  => {q(eng)},\n\t\t\t'ico'  => {q(ico)},\n\t\t\t'd'    => array( {q(d[0])}, {q(d[1])} ),\n\t\t\t'home' => array( {q(home[0])}, {q(home[1])} ),\n\t\t\t'demo' => array( {q(demo[0])}, {q(demo[1])} ),\n\t\t\t'sc'   => {q(sc)},\n\t\t),\n"
nsr = ''.join(f"\t\t{q(sc)} => array( {q(ns[0])}, {q(ns[1])} ),\n" for es, en, sc, cmd, eng, ico, d, home, demo, ns in INFO)
ens = ''.join(f"{q(es)} => {q(en)}, " for es, en, *r in INFO)
LK = [
    (ids[0], 'Bayes para datos binarios', 'Bayes for binary data', 'Beta-binomial, Jeffreys, intervalos y predictiva', 'Beta-binomial, Jeffreys, intervals and the predictive', 'book'),
    (ids[1], 'Ejercicios de datos binarios', 'Binary data exercises', 'Al estilo de las EC, con su fichero de datos', 'Coursework style, with their data file', 'exam'),
    (ids[2], 'Bayes para datos de conteo', 'Bayes for count data', 'Poisson-gamma, Jeffreys y binomial negativa', 'Poisson-gamma, Jeffreys and the negative binomial', 'book'),
    (ids[3], 'Ejercicios de datos de conteo', 'Count data exercises', 'Al estilo de las EC, con su fichero de datos', 'Coursework style, with their data file', 'exam'),
    (ids[4], 'Bayes para datos normales', 'Bayes for normal data', 'La posteriori normal, la t de Student y la predictiva', 'The normal posterior, Student\'s t and the predictive', 'book'),
]
links = ''.join(f"\t\t\tarray( {i}, '', $en ? {q(te)} : {q(ts)}, $en ? {q(se)} : {q(ss)}, {q(ic)} ),\n" for i, ts, te, ss, se, ic in LK if i)
purge = ', '.join(str(i) for i in ids + enids if i) or '0'
PHP = r"""/**
 * SergioLearns — simulador «De la priori a la posteriori» de ME2 (v104, 26 nov 2026, conversación 2 de ME2: temas 3, 4 y 5).
 * Tres modelos conjugados (beta-binomial, gamma-Poisson y normal-normal con sigma conocida). Se mueve la priori (media y fuerza,
 * o media y moda) y los datos, y se ve la priori, la verosimilitud y la posteriori con su intervalo de credibilidad, los
 * estimadores, el peso de los datos y la predictiva (frente a la que saldría con el parámetro fijo), con la orden de R de cada cosa.
 * Motor comprobado contra R (qbeta, qgamma, dnbinom, beta-binomial: 1480 comparaciones). Kit v2 en diseño D: lecciones con
 * «¿Qué crees que pasa?» y «Ponte a prueba» con un nivel por modelo.
 * Fuente: sergiolearns-codigo/herramientas/simuladores/me2/ (engine-pp.js, ui-pp.js, pp.css; motor y tarjeta de ../me1/; montaje: build-104.py).
 * Aquí va minificado. TEMPORAL: fundirlo en el módulo 89 lo hace el cierre de ME2.
 * Necesita «simuladores» (módulo 89: sl6_css, sl6_css7, sl6_link) y se registra en sl6_info() y sl6_mini() (sus ganchos v104).
 * Shortcode [sl_sim_pp]. Mientras SL_V104_PUBLICO sea false, solo lo ve el administrador con ?sl_v104=1
 * (cookie; ?sl_v104=0 la quita). Sin emoticonos.
 */
if ( ! defined( 'SL_V104_PUBLICO' ) ) {
	define( 'SL_V104_PUBLICO', __PUB__ );
}
add_filter( 'litespeed_vary_cookies', function ( $l ) { $l[] = 'sl_v104'; return $l; } );
function sl_v104() {
	static $on = null;
	if ( null !== $on ) {
		return $on;
	}
	if ( ! function_exists( 'sl_v6' ) || ! sl_v6() ) {
		return $on = false;
	}
	if ( SL_V104_PUBLICO ) {
		return $on = true;
	}
	if ( ! is_user_logged_in() || ! current_user_can( 'manage_options' ) ) {
		return $on = false;
	}
	if ( isset( $_GET['sl_v104'] ) ) {
		$v = ( '1' === $_GET['sl_v104'] );
		if ( ! headers_sent() ) {
			setcookie( 'sl_v104', $v ? '1' : '', $v ? time() + 30 * DAY_IN_SECONDS : time() - 3600, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
		}
		return $on = $v;
	}
	return $on = ! empty( $_COOKIE['sl_v104'] );
}
add_action( 'init', 'sl_v104', 1 );
function sl104_ids() {
	return array( 'pp' );
}
/** Registro (por el slug ES de su página), con el formato de sl6_info(). */
function sl104_info() {
	return array(
__INFO__	);
}
function sl104_en_slugs() {
	return array( __ENS__);
}
// Vista previa: el administrador ve las páginas privadas en el htop, el menú y la portada.
add_filter( 'sl4_lab_preview', function ( $v ) {
	return $v || ( sl_v104() && ! SL_V104_PUBLICO && current_user_can( 'edit_pages' ) );
} );
function sl104_links( $id, $en ) {
	$L = array(
		'pp' => array(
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
			if ( false !== strpos( $pg->post_content, '[sl_sim_pp' ) ) {
				do_action( 'litespeed_purge_post', $pg->ID );
			}
		}
	}
}, 10, 3 );
add_shortcode( 'sl_sim_pp', function ( $atts ) {
	$a  = shortcode_atts( array( 'id' => 'pp' ), $atts );
	$id = $a['id'];
	if ( ! sl_v104() || ! in_array( $id, sl104_ids(), true ) || ! function_exists( 'sl6_css' ) ) {
		return '';
	}
	$en = function_exists( 'sl6_en' ) ? sl6_en() : false;
	$ns = array(
__NS__	);
	$GLOBALS['sl104_need'][ $id ] = true;
	$h  = '<div class="sl-sim" data-sim="' . esc_attr( $id ) . '" data-lang="' . ( $en ? 'en' : 'es' ) . '" data-links="' . esc_attr( wp_json_encode( sl104_links( $id, $en ) ) ) . '">';
	$h .= '<noscript><p>' . esc_html( $ns[ $id ][ $en ? 1 : 0 ] ) . '</p></noscript></div>';
	return $h . sl6_css() . ( function_exists( 'sl6_css7' ) ? sl6_css7() : '' ) . sl104_css();
} );
function sl104_css() {
	static $done = false;
	if ( $done ) {
		return '';
	}
	$done = true;
	return '<style id="sl104-css">' . <<<'SL104CSS'
__CSS__
SL104CSS
	. '</style>';
}
add_action( 'wp_footer', function () {
	if ( empty( $GLOBALS['sl104_need'] ) ) {
		return;
	}
	echo '<script id="sl104-js">' . <<<'SL104JS'
__JS__
SL104JS
	. '</script>';
}, 41 );

/* ------------------------------------------------------------------ animación de su tarjeta (la pide sl6_mini) */
function sl104_mini( $slug ) {
	if ( ! sl_v104() || ! function_exists( 'sl19_tl' ) || ! function_exists( 'sl19_tx' ) ) {
		return '';
	}
	if ( 'de-la-priori-a-la-posteriori' !== $slug && 'prior-to-posterior' !== $slug ) {
		return '';
	}
	// La priori (gris, discontinua) se dibuja; llegan los datos (marcas en coral) y la posteriori (violeta) aparece entre las dos, más estrecha.
	$en = function_exists( 'sl19_en' ) && sl19_en();
	$g  = function ( $u, $m, $s ) {
		return exp( -( $u - $m ) * ( $u - $m ) / ( 2 * $s * $s ) );
	};
	$cv = function ( $m, $s, $h ) use ( $g ) {
		$d = '';
		foreach ( range( 0, 48 ) as $j ) {
			$u  = $j / 48;
			$d .= ( $j ? 'L' : 'M' ) . round( 12 + $u * 226, 1 ) . ' ' . round( 80 - $h * $g( $u, $m, $s ), 1 );
		}
		return $d;
	};
	$it   = array( array( 'm' => '<line x1="8" y1="80" x2="240" y2="80" stroke="#3A3554"/>', 'a' => 1, 'b' => 92 ) );
	$it[] = array( 'm' => '<path d="' . $cv( 0.3, 0.17, 26 ) . '" fill="none" stroke="#8E8AA3" stroke-width="1.8" stroke-dasharray="5 4"/>', 'a' => 3, 'b' => 92 );
	foreach ( array( 0.52, 0.58, 0.61, 0.66, 0.7, 0.63, 0.74 ) as $i => $u ) {
		$it[] = array( 'm' => '<line x1="' . round( 12 + $u * 226, 1 ) . '" y1="80" x2="' . round( 12 + $u * 226, 1 ) . '" y2="70" stroke="#FF6B4A" stroke-width="2" stroke-linecap="round"/>', 'a' => 18 + $i * 3, 'b' => 92 );
	}
	$it[] = array( 'm' => '<path d="' . $cv( 0.56, 0.085, 58 ) . '" fill="none" stroke="#A99EF5" stroke-width="2.4" pathLength="100"/>', 'a' => 44, 'b' => 92, 'dr' => 1 );
	$it[] = array( 'm' => sl19_tx( 8, 12, array( array( $en ? 'prior' : 'priori', '#C9C5DC' ) ), 10 ), 'a' => 3, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 150, 12, array( array( $en ? '+ data' : '+ datos', '#FF9B80' ) ), 10 ), 'a' => 18, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 8, 94, array( array( $en ? 'posterior: in between, narrower' : 'posteriori: en medio y más estrecha', '#C9C5DC' ) ), 10 ), 'a' => 44, 'b' => 92 );
	return sl19_tl( 'm104', $it, 250 );
}
"""
PHP = PHP.replace('__PUB__', pub).replace('__INFO__', info).replace('__ENS__', ens).replace('__NS__', nsr).replace('__LINKS__', links).replace('__PURGE__', purge).replace('__CSS__', CSS).replace('__JS__', JS)
open(sys.argv[1], 'w', encoding='utf-8').write(PHP)
print('fragmento', len(PHP), 'JS', len(JS), 'CSS', len(CSS))
