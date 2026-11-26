"""Monta el fragmento «SergioLearns — simulador Regresión y residuos de ME2» (v105) con el JS y el CSS minificados (esbuild).
Uso: python3 build-105.py salida.php [--publico] [--ico nombre]
Dentro van el kit v2 (../comun/kit2.js), el motor y la tarjeta de ME1 (../me1/engine.js, ../me1/comun.js) y lo propio
(engine-rr.js, ui-rr.js); el CSS es ../me1/me1.css + rr.css. La página del simulador solo carga este fragmento."""
import subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__))
def mini(args, inp):
    return subprocess.run(['npx', '--yes', 'esbuild', '--minify', *args], input=inp, capture_output=True, text=True, check=True).stdout.strip()
rd = lambda p: open(os.path.join(H, p), encoding='utf-8').read()
JS = mini(['--loader=js', '--target=es2020'], '\n'.join(rd(p) for p in ['../comun/kit2.js', '../me1/engine.js', '../me1/comun.js', 'engine-rr.js', 'ui-rr.js']))
CSS = mini(['--loader=css'], rd('../me1/me1.css') + rd('rr.css'))
for v in (JS, CSS):
    for bad in ('SL105JS', 'SL105CSS'):
        assert bad not in v
pub = 'true' if '--publico' in sys.argv else 'false'
ico = sys.argv[sys.argv.index('--ico') + 1] if '--ico' in sys.argv else 'regresion'
q = lambda x: "'" + x.replace('\\', '\\\\').replace("'", "\\'") + "'"
IDS = (8459, 8461, 8462)          # teoría, práctica y ejercicios del tema 6 de ME2 (ES); sl6_link pone el EN
PURGE = IDS + (8471, 8475, 8477)
PHP = r"""/**
 * SergioLearns — simulador «Regresión y residuos» de ME2 (v105, 26 nov 2026, conversación 3 de ME2: tema 6).
 * Pones, mueves y quitas puntos y ves la recta de mínimos cuadrados, los residuos y sus cuadrados, R², los gráficos de
 * diagnóstico (residuos y ajustados, Q-Q normal, apalancamiento con las curvas de Cook) y lo que hace un punto influyente,
 * con la salida de summary(lm()) que cambia en directo y las órdenes de R. Kit v2 en diseño D: lecciones con
 * «¿Qué crees que pasa?» y «Ponte a prueba» por niveles.
 * Fuente: sergiolearns-codigo/herramientas/simuladores/me2/ (engine-rr.js, ui-rr.js, rr.css sobre la base de ../me1;
 * pruebas: test-rr.py contra R y test-rr.js; montaje: build-105.py). Aquí va minificado.
 * Necesita «simuladores» (módulo 89: sl6_css, sl6_css7, sl6_link) y se registra en sl6_info() y sl6_mini() (sus ganchos v105).
 * Shortcode [sl_sim_rr]. Mientras SL_V105_PUBLICO sea false, solo lo ve el administrador con ?sl_v105=1
 * (cookie; ?sl_v105=0 la quita). Sin emoticonos.
 */
if ( ! defined( 'SL_V105_PUBLICO' ) ) {
	define( 'SL_V105_PUBLICO', __PUB__ );
}
add_filter( 'litespeed_vary_cookies', function ( $l ) { $l[] = 'sl_v105'; return $l; } );
function sl_v105() {
	static $on = null;
	if ( null !== $on ) {
		return $on;
	}
	if ( ! function_exists( 'sl_v6' ) || ! sl_v6() ) {
		return $on = false;
	}
	if ( SL_V105_PUBLICO ) {
		return $on = true;
	}
	if ( ! is_user_logged_in() || ! current_user_can( 'manage_options' ) ) {
		return $on = false;
	}
	if ( isset( $_GET['sl_v105'] ) ) {
		$v = ( '1' === $_GET['sl_v105'] );
		if ( ! headers_sent() ) {
			setcookie( 'sl_v105', $v ? '1' : '', $v ? time() + 30 * DAY_IN_SECONDS : time() - 3600, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
		}
		return $on = $v;
	}
	return $on = ! empty( $_COOKIE['sl_v105'] );
}
add_action( 'init', 'sl_v105', 1 );
function sl105_ids() {
	return array( 'rr' );
}
/** Registro (por el slug ES de su página), con el formato de sl6_info(). */
function sl105_info() {
	return array(
		'regresion-y-residuos' => array(
			'cmd'  => array( 'regresion', 'regression' ),
			'eng'  => 'R · lm()',
			'ico'  => __ICO__,
			'd'    => array( 'Regresión y residuos', 'Regression and residuals' ),
			'home' => array( 'Pon, mueve y quita puntos: la recta de mínimos cuadrados, los residuos, R², el diagnóstico y lo que hace un punto influyente, con la salida de summary(lm()) en directo', 'Add, move and remove points: the least-squares line, the residuals, R², the diagnostics and what an influential point does, with the summary(lm()) output live' ),
			'demo' => array( '--datos pisos --cook', '--data flats --cook' ),
			'sc'   => 'rr',
		),
	);
}
function sl105_en_slugs() {
	return array( 'regresion-y-residuos' => 'regression-and-residuals' );
}
// Vista previa: el administrador ve las páginas privadas en el htop, el menú y la portada.
add_filter( 'sl4_lab_preview', function ( $v ) {
	return $v || ( sl_v105() && ! SL_V105_PUBLICO && current_user_can( 'edit_pages' ) );
} );
function sl105_links( $id, $en ) {
	$L = array(
		'rr' => array(
			array( __T__, '', $en ? 'Linear regression' : 'Regresión lineal', $en ? 'Theory: from the line to summary()' : 'Teoría: de la recta a summary()', 'book' ),
			array( __P__, '', $en ? 'Regression, step by step' : 'Regresión paso a paso', $en ? 'Guided practice with R' : 'Práctica guiada con R', 'pen' ),
			array( __E__, '', $en ? 'Regression exercises' : 'Ejercicios de regresión', $en ? 'Exam style, with their solution' : 'Tipo examen, con su solución', 'exam' ),
		),
	);
	$out = array();
	foreach ( isset( $L[ $id ] ) ? $L[ $id ] : array() as $x ) {
		$out[] = function_exists( 'sl6_link' ) ? sl6_link( $x[0], $x[1], $x[2], $x[3], $x[4] ) : null;
	}
	return array_values( array_filter( $out ) );
}
// Cuando se publica un artículo enlazado en «Ponte a prueba», se purgan las páginas del simulador.
add_action( 'transition_post_status', function ( $new, $old, $post ) {
	if ( 'publish' === $new && 'publish' !== $old && in_array( (int) $post->ID, array( __PURGE__ ), true ) ) {
		foreach ( get_pages( array( 'post_status' => 'publish' ) ) as $pg ) {
			if ( false !== strpos( $pg->post_content, '[sl_sim_rr' ) ) {
				do_action( 'litespeed_purge_post', $pg->ID );
			}
		}
	}
}, 10, 3 );
add_shortcode( 'sl_sim_rr', function ( $atts ) {
	$a  = shortcode_atts( array( 'id' => 'rr' ), $atts );
	$id = $a['id'];
	if ( ! sl_v105() || ! in_array( $id, sl105_ids(), true ) || ! function_exists( 'sl6_css' ) ) {
		return '';
	}
	$en = function_exists( 'sl6_en' ) ? sl6_en() : false;
	$ns = array(
		'rr' => array( 'El simulador necesita JavaScript. Ejemplo: con ocho pisos de 40 a 110 m², la recta de mínimos cuadrados es alquiler = 282,5 + 8,25 · metros, con R² = 0,9928.', 'The simulator needs JavaScript. Example: with eight flats from 40 to 110 m², the least-squares line is rent = 282.5 + 8.25 · metres, with R² = 0.9928.' ),
	);
	$GLOBALS['sl105_need'][ $id ] = true;
	$h  = '<div class="sl-sim" data-sim="' . esc_attr( $id ) . '" data-lang="' . ( $en ? 'en' : 'es' ) . '" data-links="' . esc_attr( wp_json_encode( sl105_links( $id, $en ) ) ) . '">';
	$h .= '<noscript><p>' . esc_html( $ns[ $id ][ $en ? 1 : 0 ] ) . '</p></noscript></div>';
	return $h . sl6_css() . ( function_exists( 'sl6_css7' ) ? sl6_css7() : '' ) . sl105_css();
} );
function sl105_css() {
	static $done = false;
	if ( $done ) {
		return '';
	}
	$done = true;
	return '<style id="sl105-css">' . <<<'SL105CSS'
__CSS__
SL105CSS
	. '</style>';
}
add_action( 'wp_footer', function () {
	if ( empty( $GLOBALS['sl105_need'] ) ) {
		return;
	}
	echo '<script id="sl105-js">' . <<<'SL105JS'
__JS__
SL105JS
	. '</script>';
}, 41 );

/* ------------------------------------------------------------------ animación de su tarjeta (la pide sl6_mini) */
function sl105_mini( $slug ) {
	if ( ! sl_v105() || ! function_exists( 'sl19_tl' ) || ! function_exists( 'sl19_tx' ) ) {
		return '';
	}
	if ( 'regresion-y-residuos' !== $slug && 'regression-and-residuals' !== $slug ) {
		return '';
	}
	// Una nube con su recta; llega un punto lejos y abajo (coral) y la recta se tumba hacia él.
	$en = function_exists( 'sl19_en' ) && sl19_en();
	$P  = array( array( 22, 72 ), array( 44, 64 ), array( 62, 52 ), array( 84, 46 ), array( 104, 34 ), array( 126, 28 ) );
	$it = array( array( 'm' => '<line x1="8" y1="84" x2="240" y2="84" stroke="#3A3554"/><line x1="8" y1="6" x2="8" y2="84" stroke="#3A3554"/>', 'a' => 1, 'b' => 92 ) );
	foreach ( $P as $k => $p ) {
		$it[] = array( 'm' => '<circle cx="' . $p[0] . '" cy="' . $p[1] . '" r="4" fill="#A99EF5"/>', 'a' => 3 + $k * 3, 'b' => 92 );
	}
	$it[] = array( 'm' => '<path d="M12 77L150 17" fill="none" stroke="#FF6B4A" stroke-width="2" pathLength="100"/>', 'a' => 24, 'b' => 56, 'dr' => 1 );
	$it[] = array( 'm' => sl19_tx( 150, 14, array( array( 'R² = 0.99', '#C9C5DC' ) ), 10 ), 'a' => 32, 'b' => 56 );
	$it[] = array( 'm' => '<circle cx="214" cy="70" r="5" fill="#FF6B4A"/><circle cx="214" cy="70" r="9" fill="none" stroke="#FF6B4A" stroke-width="1.4"/>', 'a' => 50, 'b' => 92 );
	$it[] = array( 'm' => '<path d="M12 77L150 17" fill="none" stroke="#A99EF5" stroke-width="1.4" stroke-dasharray="4 3"/>', 'a' => 56, 'b' => 92 );
	$it[] = array( 'm' => '<path d="M12 66L232 50" fill="none" stroke="#FF6B4A" stroke-width="2" pathLength="100"/>', 'a' => 58, 'b' => 92, 'dr' => 1 );
	$it[] = array( 'm' => sl19_tx( 150, 14, array( array( $en ? 'Cook D = 3.9' : 'Cook D = 3,9', '#FF9B80' ) ), 10 ), 'a' => 64, 'b' => 92 );
	return sl19_tl( 'm105r', $it, 250 );
}
"""
PHP = PHP.replace('__PUB__', pub).replace('__ICO__', q(ico)).replace('__T__', str(IDS[0])).replace('__P__', str(IDS[1])).replace('__E__', str(IDS[2])).replace('__PURGE__', ', '.join(map(str, PURGE))).replace('__CSS__', CSS).replace('__JS__', JS)
open(sys.argv[1], 'w', encoding='utf-8').write(PHP)
print('fragmento', len(PHP), 'JS', len(JS), 'CSS', len(CSS))
