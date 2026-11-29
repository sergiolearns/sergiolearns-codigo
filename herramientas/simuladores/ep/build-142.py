"""Monta el fragmento «SergioLearns — simulador Monta el balance de EP» (v142) con el JS y el CSS minificados (esbuild).
Uso: python3 build-142.py salida.php [--publico] [--ico nombre]
Dentro van el kit v2 (../comun/kit2.js), la tarjeta D de EP (card-ep.js, copia de la de ME1 sin el motor estadístico),
el motor (engine-mb.js) y la interfaz (ui-mb.js); el CSS es ../me1/me1.css + mb.css. La página del simulador solo carga este fragmento."""
import subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__))
def mini(args, inp):
    return subprocess.run(['npx', '--yes', 'esbuild', '--minify', *args], input=inp, capture_output=True, text=True, check=True).stdout.strip()
rd = lambda p: open(os.path.join(H, p), encoding='utf-8').read()
JS = mini(['--loader=js', '--target=es2020'], '\n'.join(rd(p) for p in ['../comun/kit2.js', 'card-ep.js', 'engine-mb.js', 'ui-mb.js']))
CSS = mini(['--loader=css'], rd('../me1/me1.css') + rd('mb.css'))
for v in (JS, CSS):
    for bad in ('SL142JS', 'SL142CSS'):
        assert bad not in v
pub = 'true' if '--publico' in sys.argv else 'false'
ico = sys.argv[sys.argv.index('--ico') + 1] if '--ico' in sys.argv else 'tbalance'
q = lambda x: "'" + x.replace('\\', '\\\\').replace("'", "\\'") + "'"
PHP = r"""/**
 * SergioLearns — simulador «Monta el balance» de EP (v142, 29 nov 2026, conversación 2 de EP: tema 3).
 * Arrastras (o tocas, en el móvil) cada elemento de un inventario a su masa: activo no corriente o corriente, patrimonio
 * neto, pasivo no corriente o corriente, o fuera del balance. Si fallas, dice por qué va en otro sitio; las sumas, el fondo
 * de maniobra y los ratios (liquidez, solvencia, endeudamiento y calidad de la deuda) se recalculan con cada pieza.
 * Inventarios del tema 3 (Pantallazo, el día que abrió, Ruedas del Barranco, Tablero, Academia Repasa) y uno al azar.
 * Kit v2 en diseño D: lecciones con «¿Qué crees que pasa?», «Explícamelo con calma» y «Ponte a prueba» por niveles.
 * Fuente: sergiolearns-codigo/herramientas/simuladores/ep/ (engine-mb.js, ui-mb.js, card-ep.js, mb.css; pruebas:
 * test-mb.js y test-page.py; montaje: build-142.py). Aquí va minificado.
 * Necesita «simuladores» (módulo 89: sl6_css, sl6_css7, sl6_link) y se registra en sl6_info() y sl6_mini() (sus ganchos v142).
 * Shortcode [sl_sim_mb]. Mientras SL_V142_PUBLICO sea false, solo lo ve el administrador con ?sl_v142=1
 * (cookie; ?sl_v142=0 la quita). Sin emoticonos.
 */
if ( ! defined( 'SL_V142_PUBLICO' ) ) {
	define( 'SL_V142_PUBLICO', __PUB__ );
}
add_filter( 'litespeed_vary_cookies', function ( $l ) { $l[] = 'sl_v142'; return $l; } );
function sl_v142() {
	static $on = null;
	if ( null !== $on ) {
		return $on;
	}
	if ( ! function_exists( 'sl_v6' ) || ! sl_v6() ) {
		return $on = false;
	}
	if ( SL_V142_PUBLICO ) {
		return $on = true;
	}
	if ( ! is_user_logged_in() || ! current_user_can( 'manage_options' ) ) {
		return $on = false;
	}
	if ( isset( $_GET['sl_v142'] ) ) {
		$v = ( '1' === $_GET['sl_v142'] );
		if ( ! headers_sent() ) {
			setcookie( 'sl_v142', $v ? '1' : '', $v ? time() + 30 * DAY_IN_SECONDS : time() - 3600, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
		}
		return $on = $v;
	}
	return $on = ! empty( $_COOKIE['sl_v142'] );
}
add_action( 'init', 'sl_v142', 1 );
/** Registro (por el slug ES de su página), con el formato de sl6_info(). */
function sl142_info() {
	return array(
		'monta-el-balance' => array(
			'cmd'  => array( 'balance', 'balance-sheet' ),
			'eng'  => 'PGC · ratios',
			'ico'  => __ICO__,
			'd'    => array( 'Monta el balance', 'Build the balance sheet' ),
			'home' => array( 'Arrastra cada elemento de un inventario a su masa y mira cómo cuadra el balance, el fondo de maniobra y los ratios; si fallas, te dice por qué', 'Drag each item of an inventory to its group and watch the balance sheet balance, the working capital and the ratios; if you get one wrong, it tells you why' ),
			'demo' => array( '--inventario pantallazo', '--inventory pantallazo' ),
			'sc'   => 'mb',
		),
	);
}
function sl142_en_slugs() {
	return array( 'monta-el-balance' => 'build-the-balance-sheet' );
}
// Vista previa: el administrador ve las páginas privadas en el htop, el menú y la portada.
add_filter( 'sl4_lab_preview', function ( $v ) {
	return $v || ( sl_v142() && ! SL_V142_PUBLICO && current_user_can( 'edit_pages' ) );
} );
// «Ponte a prueba»: el tema 3 de EP, buscado por su slug (sale el 20 ene 2027; sl6_link no enseña lo que no está publicado).
function sl142_slugs() {
	return array( 'diagnostico-economico-financiero', 'diagnostico-economico-financiero-practica', 'diagnostico-economico-financiero-ejercicios' );
}
function sl142_links( $id, $en ) {
	static $ID = null;
	if ( null === $ID ) {
		$ID = array();
		foreach ( sl142_slugs() as $s ) {
			$r    = get_posts( array( 'name' => $s, 'post_type' => 'post', 'post_status' => array( 'publish', 'future', 'draft', 'private' ), 'numberposts' => 1, 'fields' => 'ids', 'lang' => '' ) );
			$ID[] = $r ? (int) $r[0] : 0;
		}
	}
	$L = array(
		'mb' => array(
			array( $ID[0], '', $en ? 'Financial statement analysis' : 'Diagnóstico económico-financiero', $en ? 'Theory: balance sheet, income statement and ratios' : 'Teoría: balance, PyG y ratios', 'book' ),
			array( $ID[1], '', $en ? 'Balance sheet and income statement, solved' : 'Balance y PyG resueltos', $en ? 'Guided practice, like the graded assignment' : 'Práctica guiada, como la que vale nota', 'pen' ),
			array( $ID[2], '', $en ? 'Balance sheet and ratio exercises' : 'Ejercicios de balance y ratios', $en ? 'Exam style, with their solution' : 'Tipo examen, con su solución', 'exam' ),
		),
	);
	$out = array();
	foreach ( isset( $L[ $id ] ) ? $L[ $id ] : array() as $x ) {
		$out[] = ( $x[0] && function_exists( 'sl6_link' ) ) ? sl6_link( $x[0], $x[1], $x[2], $x[3], $x[4] ) : null;
	}
	return array_values( array_filter( $out ) );
}
// Cuando se publica un artículo enlazado en «Ponte a prueba», se purgan las páginas del simulador.
add_action( 'transition_post_status', function ( $new, $old, $post ) {
	if ( 'publish' === $new && 'publish' !== $old && 'post' === $post->post_type ) {
		$es = function_exists( 'pll_get_post' ) ? pll_get_post( $post->ID, 'es' ) : $post->ID;
		$p  = $es ? get_post( $es ) : $post;
		if ( $p && in_array( $p->post_name, sl142_slugs(), true ) ) {
			foreach ( get_pages( array( 'post_status' => 'publish' ) ) as $pg ) {
				if ( false !== strpos( $pg->post_content, '[sl_sim_mb' ) ) {
					do_action( 'litespeed_purge_post', $pg->ID );
				}
			}
		}
	}
}, 10, 3 );
add_shortcode( 'sl_sim_mb', function ( $atts ) {
	if ( ! sl_v142() || ! function_exists( 'sl6_css' ) ) {
		return '';
	}
	$en = function_exists( 'sl6_en' ) ? sl6_en() : false;
	$ns = array( 'El simulador necesita JavaScript. Ejemplo: Pantallazo, una tienda de móviles, tiene 17.300 € de activo no corriente y 18.035 € de activo corriente (35.335 € en total), financiados con 21.280 € de patrimonio neto, 3.000 € de pasivo no corriente y 11.055 € de pasivo corriente: fondo de maniobra de 6.980 € y liquidez de 1,63.', 'The simulator needs JavaScript. Example: Pantallazo, a phone repair shop, has €17,300 of non-current assets and €18,035 of current assets (€35,335 in total), financed with €21,280 of equity, €3,000 of non-current liabilities and €11,055 of current liabilities: working capital of €6,980 and liquidity of 1.63.' );
	$GLOBALS['sl142_need'] = true;
	$h  = '<div class="sl-sim" data-sim="mb" data-lang="' . ( $en ? 'en' : 'es' ) . '" data-links="' . esc_attr( wp_json_encode( sl142_links( 'mb', $en ) ) ) . '">';
	$h .= '<noscript><p>' . esc_html( $ns[ $en ? 1 : 0 ] ) . '</p></noscript></div>';
	return $h . sl6_css() . ( function_exists( 'sl6_css7' ) ? sl6_css7() : '' ) . sl142_css();
} );
function sl142_css() {
	static $done = false;
	if ( $done ) {
		return '';
	}
	$done = true;
	return '<style id="sl142-css">' . <<<'SL142CSS'
__CSS__
SL142CSS
	. '</style>';
}
add_action( 'wp_footer', function () {
	if ( empty( $GLOBALS['sl142_need'] ) ) {
		return;
	}
	echo '<script id="sl142-js">' . <<<'SL142JS'
__JS__
SL142JS
	. '</script>';
}, 41 );

/* ------------------------------------------------------------------ animación de su tarjeta (la pide sl6_mini) */
function sl142_mini( $slug ) {
	if ( ! sl_v142() || ! function_exists( 'sl19_tl' ) || ! function_exists( 'sl19_tx' ) ) {
		return '';
	}
	if ( 'monta-el-balance' !== $slug && 'build-the-balance-sheet' !== $slug ) {
		return '';
	}
	// Un balance en T: caen las piezas a su lado (el activo en verde, el pasivo en coral) y al final las dos sumas coinciden.
	$en = function_exists( 'sl19_en' ) && sl19_en();
	$it = array( array( 'm' => '<path d="M14 14H236M125 14V80" stroke="#788A7B" stroke-width="1.6" fill="none"/>', 'a' => 1, 'b' => 92 ) );
	$it[] = array( 'm' => sl19_tx( 70, 10, array( array( $en ? 'ASSETS' : 'ACTIVO', '#9CC6A3' ) ), 9 ), 'a' => 1, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 148, 10, array( array( $en ? 'EQUITY + LIAB.' : 'PN + PASIVO', '#9CC6A3' ) ), 9 ), 'a' => 1, 'b' => 92 );
	$B = array(   // x, y, ancho, alto, color, entra en
		array( 22, 20, 92, 22, '#9CC6A3', 6 ), array( 22, 46, 92, 24, '#9CC6A3', 14 ),
		array( 136, 20, 92, 28, '#9CC6A3', 22 ), array( 136, 52, 92, 6, '#FF9B80', 30 ), array( 136, 62, 92, 14, '#FF6B4A', 38 ),
	);
	foreach ( $B as $b ) {
		$it[] = array( 'm' => '<rect x="' . $b[0] . '" y="' . $b[1] . '" width="' . $b[2] . '" height="' . $b[3] . '" rx="3" fill="' . $b[4] . '" fill-opacity=".85"/>', 'a' => $b[5], 'b' => 92, 'gy' => 1 );
	}
	$it[] = array( 'm' => '<rect x="22" y="46" width="92" height="24" rx="3" fill="none" stroke="#FF6B4A" stroke-width="1.6" stroke-dasharray="3 3"/>', 'a' => 46, 'b' => 92 );
	$it[] = array( 'm' => '<rect x="136" y="62" width="92" height="14" rx="3" fill="none" stroke="#FF6B4A" stroke-width="1.6" stroke-dasharray="3 3"/>', 'a' => 46, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 22, 94, array( array( $en ? 'working capital = CA − CL' : 'fondo de maniobra = AC − PC', '#FF9B80' ) ), 10 ), 'a' => 46, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 152, 94, array( array( $en ? '35,335 = 35,335' : '35.335 = 35.335', '#C9C5DC' ) ), 10 ), 'a' => 60, 'b' => 92 );
	return sl19_tl( 'm142', $it, 250 );
}
"""
PHP = PHP.replace('__PUB__', pub).replace('__ICO__', q(ico)).replace('__CSS__', CSS).replace('__JS__', JS)
open(sys.argv[1], 'w', encoding='utf-8').write(PHP)
print('fragmento', len(PHP), 'JS', len(JS), 'CSS', len(CSS))
