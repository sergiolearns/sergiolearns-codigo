"""Monta la parte 145 del módulo 89 (Simuladores): «VAN y TIR paso a paso» de EP (v145, 29 nov 2026, conversación 5 de EP),
con el JS y el CSS minificados (esbuild). Uso: python3 build-145.py salida.txt [--publico] [--ico nombre]
Sale el bloque `$GLOBALS['sl_partes'][145] = [ ... ];` que se añade al final del módulo 89 (sin `<?php`).
El kit v2 (../comun/kit2.js), el motor de formato y la tarjeta de ME1 (../me1/engine.js, ../me1/comun.js) van dentro: la página solo
carga esta parte. La base visual (m1-*) es ../me1/me1.css y lo propio va en vt.css.
Los artículos de «Sigue aprendiendo» se buscan por su slug (get_page_by_path), así que no hace falta conocer sus ids al montar."""
import subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__))
def mini(args, inp):
    return subprocess.run(['npx', '--yes', 'esbuild', '--minify', *args], input=inp, capture_output=True, text=True, check=True).stdout.strip()
rd = lambda p: open(os.path.join(H, p), encoding='utf-8').read()
JS = mini(['--loader=js', '--target=es2020'], '\n'.join(rd(p) for p in ['../comun/kit2.js', '../me1/engine.js', '../me1/comun.js', 'engine-vt.js', 'ui-vt.js']))
CSS = mini(['--loader=css'], rd('../me1/me1.css') + rd('vt.css'))
for v in (JS, CSS):
    for bad in ('SL145JS', 'SL145CSS'):
        assert bad not in v
pub = 'true' if '--publico' in sys.argv else 'false'
ICO = sys.argv[sys.argv.index('--ico') + 1] if '--ico' in sys.argv else 'vantir'
PHP = r"""$GLOBALS['sl_partes'][145] = [ 'front' => false, 'f' => function () {
/**
 * SergioLearns — simulador «VAN y TIR paso a paso» de EP (v145, 29 nov 2026, conversación 5 de EP: tema 7b, inversión).
 * Los flujos de caja de una inversión en una línea de tiempo, cada uno llevado a hoy, la curva del VAN según la tasa con la TIR
 * donde corta el cero, el plazo de recuperación (simple y descontado) y «¿qué precio necesito?» (el precio que deja el VAN en cero).
 * Motor comprobado contra el Python del tema 7b (test-vt.js: 3001 comparaciones). Kit v2 en diseño D (tarjeta de ME1):
 * cuatro lecciones con «¿Qué crees que pasa?» y «Ponte a prueba» con cuatro niveles (VAN, plazo, TIR y precio mínimo).
 * Fuente: sergiolearns-codigo/herramientas/simuladores/ep/ (engine-vt.js, ui-vt.js, vt.css; tarjeta de ../me1/; montaje: build-145.py).
 * Aquí va minificado. Parte nueva del módulo 89; la funde el cierre de EP (quitar el interruptor cuando esté aplicado).
 * Necesita «simuladores» (parte 22: sl6_css, sl6_css7, sl6_link) y se registra en sl6_info() y sl6_mini() (sus ganchos v145).
 * Shortcode [sl_sim_vt]. Mientras SL_V145_PUBLICO sea false, solo lo ve el administrador con ?sl_v145=1
 * (cookie; ?sl_v145=0 la quita). Sin emoticonos.
 */
if ( ! defined( 'SL_V145_PUBLICO' ) ) {
	define( 'SL_V145_PUBLICO', __PUB__ );
}
add_filter( 'litespeed_vary_cookies', function ( $l ) { $l[] = 'sl_v145'; return $l; } );
if ( ! function_exists( 'sl_v145' ) ) {
	function sl_v145() {
		static $on = null;
		if ( null !== $on ) {
			return $on;
		}
		if ( ! function_exists( 'sl_v6' ) || ! sl_v6() ) {
			return $on = false;
		}
		if ( SL_V145_PUBLICO ) {
			return $on = true;
		}
		if ( ! did_action( 'init' ) || ! is_user_logged_in() || ! current_user_can( 'manage_options' ) ) {
			return false;
		}
		if ( isset( $_GET['sl_v145'] ) ) {
			$v = ( '1' === $_GET['sl_v145'] );
			if ( ! headers_sent() ) {
				setcookie( 'sl_v145', $v ? '1' : '', $v ? time() + 30 * DAY_IN_SECONDS : time() - 3600, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
			}
			return $on = $v;
		}
		return $on = ! empty( $_COOKIE['sl_v145'] );
	}
}
add_action( 'init', 'sl_v145', 1 );
function sl145_ids() {
	return array( 'vt' );
}
/** Registro (por el slug ES de su página), con el formato de sl6_info(). */
function sl145_info() {
	return array(
		'van-y-tir-paso-a-paso' => array(
			'cmd'  => array( 'van-y-tir', 'npv-irr' ),
			'eng'  => 'VAN · TIR',
			'ico'  => '__ICO__',
			'd'    => array( 'Lo que vale hoy una inversión', 'What an investment is worth today' ),
			'home' => array( 'Los flujos de caja de una inversión llevados a hoy, la curva del VAN según la tasa con la TIR donde corta el cero, el plazo de recuperación y el precio que hace falta para llegar a una rentabilidad', 'The cash flows of an investment brought to today, the NPV curve against the rate with the IRR where it crosses zero, the payback period and the price needed to reach a return' ),
			'demo' => array( '--flujos "-25000 8000 10000 9000 8500" --tasa 10', '--flows "-25000 8000 10000 9000 8500" --rate 10' ),
			'sc'   => 'vt',
		),
	);
}
function sl145_en_slugs() {
	return array( 'van-y-tir-paso-a-paso' => 'npv-and-irr-step-by-step' );
}
// Vista previa: el administrador ve las páginas privadas en el índice, el menú y la portada.
add_filter( 'sl4_lab_preview', function ( $v ) {
	return $v || ( sl_v145() && ! SL_V145_PUBLICO && current_user_can( 'edit_pages' ) );
} );
/** Id de una entrada (ES) por su slug, en cualquier estado: «Sigue aprendiendo» no necesita ids escritos a mano. */
function sl145_pid( $slug ) {
	static $c = array();
	if ( ! isset( $c[ $slug ] ) ) {
		$p          = get_page_by_path( $slug, OBJECT, 'post' );
		$c[ $slug ] = $p ? (int) $p->ID : 0;
	}
	return $c[ $slug ];
}
function sl145_links( $id, $en ) {
	$L = array(
		'vt' => array(
			array( 'van-y-tir', $en ? 'NPV and IRR' : 'VAN y TIR', $en ? 'Cash flows, NPV, IRR and payback period' : 'Flujos de caja, VAN, TIR y plazo de recuperación', 'book' ),
			array( 'van-y-tir-practica', $en ? 'NPV and IRR practice' : 'Práctica de VAN y TIR', $en ? 'Four problems, like the graded assignment' : 'Cuatro problemas, como la práctica que cuenta', 'code' ),
			array( 'van-y-tir-ejercicios', $en ? 'NPV and IRR exercises' : 'Ejercicios de VAN y TIR', $en ? 'Three levels and the exam-style quiz' : 'Tres niveles y el cuestionario tipo examen', 'exam' ),
			array( 'tin-tae-y-prestamos', $en ? 'Interest rates and loans' : 'TIN, TAE y préstamos', $en ? 'Compounding, APR and the French loan' : 'Capitalización, TAE y el préstamo francés', 'book' ),
		),
	);
	$out = array();
	foreach ( isset( $L[ $id ] ) ? $L[ $id ] : array() as $x ) {
		$pid = sl145_pid( $x[0] );
		if ( $pid && function_exists( 'sl6_link' ) ) {
			$out[] = sl6_link( $pid, '', $x[1], $x[2], $x[3] );
		}
	}
	return array_values( array_filter( $out ) );
}
// Cuando se publica un artículo enlazado en «Sigue aprendiendo», se purgan las páginas del simulador.
add_action( 'transition_post_status', function ( $new, $old, $post ) {
	if ( 'publish' !== $new || 'publish' === $old || 'post' !== $post->post_type ) {
		return;
	}
	$es = function_exists( 'pll_get_post' ) ? (int) pll_get_post( $post->ID, 'es' ) : (int) $post->ID;
	$sl = get_post_field( 'post_name', $es ? $es : $post->ID );
	if ( ! in_array( $sl, array( 'van-y-tir', 'van-y-tir-practica', 'van-y-tir-ejercicios', 'tin-tae-y-prestamos' ), true ) ) {
		return;
	}
	foreach ( get_pages( array( 'post_status' => 'publish' ) ) as $pg ) {
		if ( false !== strpos( $pg->post_content, '[sl_sim_vt' ) ) {
			do_action( 'litespeed_purge_post', $pg->ID );
		}
	}
}, 10, 3 );
add_shortcode( 'sl_sim_vt', function ( $atts ) {
	$a  = shortcode_atts( array( 'id' => 'vt' ), $atts );
	$id = $a['id'];
	if ( ! sl_v145() || ! in_array( $id, sl145_ids(), true ) || ! function_exists( 'sl6_css' ) ) {
		return '';
	}
	$en = function_exists( 'sl6_en' ) ? sl6_en() : false;
	$ns = array(
		'vt' => array( 'El simulador necesita JavaScript. Ejemplo: con un desembolso de 25.000 € y flujos de 8.000, 10.000, 9.000 y 8.500 €, al 10 % el VAN es 3.104,64 €, la TIR es 15,58 % y el plazo de recuperación, 2,78 años.', 'The simulator needs JavaScript. Example: with an outlay of 25,000 € and flows of 8,000, 10,000, 9,000 and 8,500 €, at 10% the NPV is 3,104.64 €, the IRR is 15.58% and the payback period 2.78 years.' ),
	);
	$GLOBALS['sl145_need'][ $id ] = true;
	$h  = '<div class="sl-sim" data-sim="' . esc_attr( $id ) . '" data-lang="' . ( $en ? 'en' : 'es' ) . '" data-links="' . esc_attr( wp_json_encode( sl145_links( $id, $en ) ) ) . '">';
	$h .= '<noscript><p>' . esc_html( $ns[ $id ][ $en ? 1 : 0 ] ) . '</p></noscript></div>';
	return $h . sl6_css() . ( function_exists( 'sl6_css7' ) ? sl6_css7() : '' ) . sl145_css();
} );
function sl145_css() {
	static $done = false;
	if ( $done ) {
		return '';
	}
	$done = true;
	return '<style id="sl145-css">' . <<<'SL145CSS'
__CSS__
SL145CSS
	. '</style>';
}
add_action( 'wp_footer', function () {
	if ( empty( $GLOBALS['sl145_need'] ) ) {
		return;
	}
	echo '<script id="sl145-js">' . <<<'SL145JS'
__JS__
SL145JS
	. '</script>';
}, 41 );

/* ------------------------------------------------------------------ animación de su tarjeta (la pide sl6_mini) */
function sl145_mini( $slug ) {
	if ( ! sl_v145() || ! function_exists( 'sl19_tl' ) || ! function_exists( 'sl19_tx' ) ) {
		return '';
	}
	if ( 'van-y-tir-paso-a-paso' !== $slug && 'npv-and-irr-step-by-step' !== $slug ) {
		return '';
	}
	// Los flujos salen de la línea de tiempo (el desembolso hacia abajo, en coral); cada uno se encoge a su valor de hoy
	// (barra clara al lado) y, a la derecha, la curva del VAN baja y corta el cero en la TIR.
	$en = function_exists( 'sl19_en' ) && sl19_en();
	$f  = array( -25000, 8000, 10000, 9000, 8500 );
	$it = array( array( 'm' => '<line x1="8" y1="44" x2="132" y2="44" stroke="#3A3554"/>', 'a' => 1, 'b' => 92 ) );
	foreach ( $f as $t => $q ) {
		$x  = 14 + $t * 26;
		$h  = abs( $q ) * 0.0016;
		$it[] = array( 'm' => '<rect x="' . $x . '" y="' . ( $q < 0 ? 44 : round( 44 - $h, 1 ) ) . '" width="12" height="' . round( $h, 1 ) . '" rx="2" fill="' . ( $q < 0 ? '#FF6B4A' : '#7FBF8F' ) . '"/>', 'a' => 2 + $t * 4, 'b' => 92 );
		if ( $t ) {
			$hp   = $q / pow( 1.1, $t ) * 0.0016;
			$it[] = array( 'm' => '<rect x="' . ( $x + 13 ) . '" y="' . round( 44 - $hp, 1 ) . '" width="6" height="' . round( $hp, 1 ) . '" rx="1.5" fill="#3E6B4A"/>', 'a' => 26 + $t * 3, 'b' => 92 );
		}
	}
	$d = '';
	foreach ( range( 0, 40 ) as $j ) {
		$r = $j * 0.3 / 40;
		$v = 0;
		foreach ( $f as $t => $q ) {
			$v += $q / pow( 1 + $r, $t );
		}
		$d .= ( $j ? 'L' : 'M' ) . round( 146 + $j * 2.4, 1 ) . ' ' . round( 62 - $v * 0.0028, 1 );
	}
	$it[] = array( 'm' => '<line x1="146" y1="62" x2="244" y2="62" stroke="#3A3554"/>', 'a' => 40, 'b' => 92 );
	$it[] = array( 'm' => '<path d="' . $d . '" fill="none" stroke="#A99EF5" stroke-width="2.4" pathLength="100"/>', 'a' => 42, 'b' => 92, 'dr' => 1 );
	$it[] = array( 'm' => '<circle cx="' . round( 146 + 0.1558 / 0.3 * 96, 1 ) . '" cy="62" r="4" fill="#FF6B4A"/>', 'a' => 58, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 8, 12, array( array( $en ? 'flows' : 'flujos', '#C9C5DC' ) ), 10 ), 'a' => 2, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 146, 12, array( array( $en ? 'NPV(i)' : 'VAN(i)', '#C9C5DC' ) ), 10 ), 'a' => 40, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 8, 94, array( array( $en ? 'IRR: where NPV is zero' : 'TIR: donde el VAN vale cero', '#FF9B80' ) ), 10 ), 'a' => 58, 'b' => 92 );
	return sl19_tl( 'm145', $it, 250 );
}

} ];
"""
PHP = PHP.replace('__PUB__', pub).replace('__ICO__', ICO).replace('__CSS__', CSS).replace('__JS__', JS)
open(sys.argv[1], 'w', encoding='utf-8').write(PHP)
print('parte 145', len(PHP), 'JS', len(JS), 'CSS', len(CSS))
