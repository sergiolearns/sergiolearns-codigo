"""Monta el fragmento «SergioLearns — simulador Del TIN a la TAE de EP» (v144) con el JS y el CSS minificados (esbuild). Molde: ../me2/build-104.py.
Uso: python3 build-144.py salida.php [--publico] [--ico nombre] [--ids t7at,t7ap,t7ae,t7bt] [--en <los EN>]
El kit v2 (../comun/kit2.js), el motor y la tarjeta de ME1 (../me1/engine.js, ../me1/comun.js) van dentro: la página solo carga este fragmento.
La base visual (m1-*) es ../me1/me1.css y lo propio va en tt.css.
Con --ids, los artículos de T7a (y T7b) de EP (ES) salen en «Sigue aprendiendo» (sl6_link pone el EN y calla los que no están publicados)."""
import subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__))  # ep/
def mini(args, inp):
    return subprocess.run(['npx', '--yes', 'esbuild', '--minify', *args], input=inp, capture_output=True, text=True, check=True).stdout.strip()
rd = lambda p: open(os.path.join(H, p), encoding='utf-8').read()
JS = mini(['--loader=js', '--target=es2020'], '\n'.join(rd(p) for p in ['../comun/kit2.js', '../me1/engine.js', '../me1/comun.js', '../ep/engine-tt.js', '../ep/ui-tt.js']))
CSS = mini(['--loader=css'], rd('../me1/me1.css') + rd('../ep/tt.css'))
for v in (JS, CSS):
    for bad in ('SL144JS', 'SL144CSS'):
        assert bad not in v
pub = 'true' if '--publico' in sys.argv else 'false'
ids, enids = [0] * 4, []
ICO = sys.argv[sys.argv.index('--ico') + 1] if '--ico' in sys.argv else 'tae'
if '--ids' in sys.argv:
    ids = [int(x) for x in sys.argv[sys.argv.index('--ids') + 1].split(',')]
if '--en' in sys.argv:
    enids = [int(x) for x in sys.argv[sys.argv.index("--en") + 1].split(",")]
q = lambda x: "'" + x.replace('\\', '\\\\').replace("'", "\\'") + "'"
INFO = [
    ('del-tin-a-la-tae', 'from-nominal-to-effective-rate', 'tt', ('tae', 'apr'), 'Préstamo · TAE', ICO,
     ('Del TIN a la TAE', 'From nominal to effective rate'),
     ('Importe, plazo, TIN y comisiones: la cuota, el cuadro de amortización llenándose mes a mes y la TAE paso a paso con la equivalencia, y un modo para comprobar la TAE de un anuncio', 'Amount, term, nominal rate and fees: the payment, the amortisation table filling up month by month and the APR step by step with the equivalence, plus a mode to check the APR of an advert'),
     ('--importe 1200 --tin 7,2 --plazo 24', '--amount 1200 --rate 7.2 --term 24'),
     ('El simulador necesita JavaScript. Ejemplo: 1.200 € al 7,2 % de TIN en 24 cuotas mensuales dan una cuota de 53,84 € y una TAE del 7,44 %; con una comisión de apertura del 2 %, la TAE sube al 9,60 %.', 'The simulator needs JavaScript. Example: €1,200 at a 7.2% nominal rate in 24 monthly payments gives a payment of €53.84 and an APR of 7.44%; with a 2% arrangement fee, the APR rises to 9.60%.')),
]
info = ''
for es, en, sc, cmd, eng, ico, d, home, demo, ns in INFO:
    info += f"\t\t{q(es)} => array(\n\t\t\t'cmd'  => array( {q(cmd[0])}, {q(cmd[1])} ),\n\t\t\t'eng'  => {q(eng)},\n\t\t\t'ico'  => {q(ico)},\n\t\t\t'd'    => array( {q(d[0])}, {q(d[1])} ),\n\t\t\t'home' => array( {q(home[0])}, {q(home[1])} ),\n\t\t\t'demo' => array( {q(demo[0])}, {q(demo[1])} ),\n\t\t\t'sc'   => {q(sc)},\n\t\t),\n"
nsr = ''.join(f"\t\t{q(sc)} => array( {q(ns[0])}, {q(ns[1])} ),\n" for es, en, sc, cmd, eng, ico, d, home, demo, ns in INFO)
ens = ''.join(f"{q(es)} => {q(en)}, " for es, en, *r in INFO)
LK = [
    (ids[0], 'TIN, TAE y préstamos', 'Nominal rate, APR and loans', 'Capitalización, TIN, TAE y préstamo francés', 'Compounding, nominal rate, APR and loan payments', 'book'),
    (ids[1], 'Práctica guiada', 'Guided practice', 'Problemas paso a paso y anuncios que comprobar', 'Step-by-step problems and adverts to check', 'pen'),
    (ids[2], 'Ejercicios de TIN y TAE', 'Nominal rate and APR exercises', 'De menos a más, con cuestionario tipo examen', 'Easy to hard, with an exam-style quiz', 'exam'),
    (ids[3], 'VAN y TIR', 'NPV and IRR', 'El mismo factor de actualización, para invertir', 'The same discount factor, for investing', 'book'),
]
links = ''.join(f"\t\t\tarray( {i}, '', $en ? {q(te)} : {q(ts)}, $en ? {q(se)} : {q(ss)}, {q(ic)} ),\n" for i, ts, te, ss, se, ic in LK if i)
purge = ', '.join(str(i) for i in ids + enids if i) or '0'
PHP = r"""/**
 * SergioLearns — simulador «Del TIN a la TAE» de EP (v144, 29 nov 2026, conversación 4 de EP: tema 7a).
 * Préstamo francés: importe, plazo, TIN, comisión de apertura (% o €) y gasto fijo mensual → la cuota, el cuadro de amortización
 * que se va llenando, el total pagado y la TAE paso a paso con la equivalencia (1 + TAE) = (1 + im)^12, con la diferencia con el TIN
 * explicada (intereses de intereses y comisiones). Modo «Comprueba un anuncio». Motor comprobado contra Python (scipy: 2140 comparaciones).
 * Kit v2 en diseño D con la tarjeta de los simuladores de ME1: lecciones con «¿Qué crees que pasa?» y «Ponte a prueba» en tres niveles.
 * Fuente: sergiolearns-codigo/herramientas/simuladores/ep/ (engine-tt.js, ui-tt.js, tt.css; tarjeta de ../me1/; montaje: build-144.py).
 * Aquí va minificado. TEMPORAL: fundirlo en el módulo 89 lo hace el cierre de EP.
 * Necesita «simuladores» (módulo 89: sl6_css, sl6_css7, sl6_link) y se registra en sl6_info() y sl6_mini() (sus ganchos v144).
 * Shortcode [sl_sim_tt]. Mientras SL_V144_PUBLICO sea false, solo lo ve el administrador con ?sl_v144=1
 * (cookie; ?sl_v144=0 la quita). Sin emoticonos.
 */
if ( ! defined( 'SL_V144_PUBLICO' ) ) {
	define( 'SL_V144_PUBLICO', __PUB__ );
}
add_filter( 'litespeed_vary_cookies', function ( $l ) { $l[] = 'sl_v144'; return $l; } );
function sl_v144() {
	static $on = null;
	if ( null !== $on ) {
		return $on;
	}
	if ( ! function_exists( 'sl_v6' ) || ! sl_v6() ) {
		return $on = false;
	}
	if ( SL_V144_PUBLICO ) {
		return $on = true;
	}
	if ( ! is_user_logged_in() || ! current_user_can( 'manage_options' ) ) {
		return $on = false;
	}
	if ( isset( $_GET['sl_v144'] ) ) {
		$v = ( '1' === $_GET['sl_v144'] );
		if ( ! headers_sent() ) {
			setcookie( 'sl_v144', $v ? '1' : '', $v ? time() + 30 * DAY_IN_SECONDS : time() - 3600, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
		}
		return $on = $v;
	}
	return $on = ! empty( $_COOKIE['sl_v144'] );
}
add_action( 'init', 'sl_v144', 1 );
function sl144_ids() {
	return array( 'tt' );
}
/** Registro (por el slug ES de su página), con el formato de sl6_info(). */
function sl144_info() {
	return array(
__INFO__	);
}
function sl144_en_slugs() {
	return array( __ENS__);
}
// Vista previa: el administrador ve las páginas privadas en el htop, el menú y la portada.
add_filter( 'sl4_lab_preview', function ( $v ) {
	return $v || ( sl_v144() && ! SL_V144_PUBLICO && current_user_can( 'edit_pages' ) );
} );
function sl144_links( $id, $en ) {
	$L = array(
		'tt' => array(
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
			if ( false !== strpos( $pg->post_content, '[sl_sim_tt' ) ) {
				do_action( 'litespeed_purge_post', $pg->ID );
			}
		}
	}
}, 10, 3 );
add_shortcode( 'sl_sim_tt', function ( $atts ) {
	$a  = shortcode_atts( array( 'id' => 'tt' ), $atts );
	$id = $a['id'];
	if ( ! sl_v144() || ! in_array( $id, sl144_ids(), true ) || ! function_exists( 'sl6_css' ) ) {
		return '';
	}
	$en = function_exists( 'sl6_en' ) ? sl6_en() : false;
	$ns = array(
__NS__	);
	$GLOBALS['sl144_need'][ $id ] = true;
	$h  = '<div class="sl-sim" data-sim="' . esc_attr( $id ) . '" data-lang="' . ( $en ? 'en' : 'es' ) . '" data-links="' . esc_attr( wp_json_encode( sl144_links( $id, $en ) ) ) . '">';
	$h .= '<noscript><p>' . esc_html( $ns[ $id ][ $en ? 1 : 0 ] ) . '</p></noscript></div>';
	return $h . sl6_css() . ( function_exists( 'sl6_css7' ) ? sl6_css7() : '' ) . sl144_css();
} );
function sl144_css() {
	static $done = false;
	if ( $done ) {
		return '';
	}
	$done = true;
	return '<style id="sl144-css">' . <<<'SL144CSS'
__CSS__
SL144CSS
	. '</style>';
}
add_action( 'wp_footer', function () {
	if ( empty( $GLOBALS['sl144_need'] ) ) {
		return;
	}
	echo '<script id="sl144-js">' . <<<'SL144JS'
__JS__
SL144JS
	. '</script>';
}, 41 );

/* ------------------------------------------------------------------ animación de su tarjeta (la pide sl6_mini) */
function sl144_mini( $slug ) {
	if ( ! sl_v144() || ! function_exists( 'sl19_tl' ) || ! function_exists( 'sl19_tx' ) ) {
		return '';
	}
	if ( 'del-tin-a-la-tae' !== $slug && 'from-nominal-to-effective-rate' !== $slug ) {
		return '';
	}
	// Las cuotas del préstamo aparecen una a una (intereses en coral que menguan, amortización en verde que crece) y al final el TIN se convierte en la TAE.
	$en = function_exists( 'sl19_en' ) && sl19_en();
	$it = array( array( 'm' => '<line x1="8" y1="78" x2="240" y2="78" stroke="#3A3554"/>', 'a' => 1, 'b' => 92 ) );
	$n  = 12;
	for ( $k = 0; $k < $n; $k++ ) {
		$x  = 12 + $k * 18.5;
		$in = 14 - $k * 1.05;
		$it[] = array( 'm' => '<rect x="' . $x . '" y="' . ( 78 - 44 ) . '" width="13" height="' . round( $in, 1 ) . '" rx="1.5" fill="#FF6B4A" fill-opacity=".75"/><rect x="' . $x . '" y="' . round( 34 + $in, 1 ) . '" width="13" height="' . round( 44 - $in, 1 ) . '" rx="1.5" fill="#8FC79A" fill-opacity=".8"/>', 'a' => 4 + $k * 2.6, 'b' => 92 );
	}
	$it[] = array( 'm' => sl19_tx( 8, 14, array( array( $en ? 'payment = interest + principal' : 'cuota = intereses + amortización', '#C9C5DC' ) ), 10 ), 'a' => 3, 'b' => 92 );
	$it[] = array( 'm' => sl19_tx( 8, 94, array( array( $en ? 'nominal 7.2%' : 'TIN 7,2 %', '#C9C5DC' ), array( '  →  ', '#8E8AA3' ), array( $en ? 'APR 7.44%' : 'TAE 7,44 %', '#FF9B80' ) ), 10 ), 'a' => 40, 'b' => 92 );
	return sl19_tl( 'm144', $it, 250 );
}
"""
PHP = PHP.replace('__PUB__', pub).replace('__INFO__', info).replace('__ENS__', ens).replace('__NS__', nsr).replace('__LINKS__', links).replace('__PURGE__', purge).replace('__CSS__', CSS).replace('__JS__', JS)
open(sys.argv[1], 'w', encoding='utf-8').write(PHP)
print('fragmento', len(PHP), 'JS', len(JS), 'CSS', len(CSS))
