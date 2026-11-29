# Simuladores de EP

## Del TIN a la TAE (v144, 29 nov 2026, conversación 4 de EP)

- `engine-tt.js`: el motor (`window.SLTTE`, también módulo de Node), sin DOM: cuota del préstamo francés, cuadro de amortización, el tipo mensual que iguala lo que se recibe (importe − comisión de apertura) con lo que se paga cada mes (cuota + gasto fijo), la TAE con la equivalencia (1 + TAE) = (1 + im)^12 y la comprobación de una TAE anunciada.
- `ui-tt.js`: la interfaz (`window.SLTT`): cuatro lecciones con «¿Qué crees que pasa?» (del TIN a la cuota, la comisión de apertura, «TIN 0 %» no es gratis y comprobar un anuncio), el pendiente y el reparto de cada cuota dibujados, el cuadro que se va llenando mes a mes, la TAE paso a paso, «Explícamelo con calma» con cada cuenta en Python y «Ponte a prueba» en tres niveles. Usa el kit v2 (`../comun/kit2.js`) y la tarjeta de los simuladores de ME1 (`../me1/engine.js`, `../me1/comun.js`).
- `tt.css`: lo propio, sobre `../me1/me1.css` (verde contable de EP).
- `casos-tt.py` genera `casos-tt.json` con Python (scipy `brentq`) y `test-tt.js` los compara con el motor: 2140 comparaciones, 0 fallos. `test-page-tt.py` abre el simulador sin WordPress.
- `build-144.py`: monta el fragmento temporal con su interruptor `SL_V144_PUBLICO`.

```
python3 casos-tt.py && node test-tt.js casos-tt.json
python3 build-144.py salida.php --ids 9952,9955,9957,0 --en 9958,9960,9962      # icono `tae` (opción A)
```

Shortcode `[sl_sim_tt]`. Páginas: `/laboratorio/simuladores/del-tin-a-la-tae/` · `/en/lab/simulators/from-nominal-to-effective-rate/`.

## Monta el balance (v142, 29 nov 2026, conversación 2 de EP)

- `engine-mb.js`: el motor (`window.SLMBE`, también módulo de Node), sin DOM: los inventarios del tema 3 (Pantallazo en 2026 y el día que abrió, Ruedas del Barranco, Tablero y Academia Repasa), un inventario al azar que siempre cuadra (el banco cierra el balance), las masas, el fondo de maniobra, los ratios de liquidez, solvencia, endeudamiento y calidad de la deuda con su lectura (referencias de clase: 1,2, 1 y 0,6) y el porqué de cada sitio (y de cada fallo).
- `ui-mb.js`: la interfaz (`window.SLMB`): arrastrar con el ratón o el dedo (pointer events) o tocar el elemento y luego su caja; seis cajas (las cinco masas y «No va al balance»); tres lecciones con «¿Qué crees que pasa?» (las dos preguntas, el fondo de maniobra del día de la apertura y los ratios de un café en apuros frente a un taller sano), «Explícamelo con calma» con cada cuenta y «Ponte a prueba» en tres niveles (¿dónde va?, fondo de maniobra y un ratio).
- `card-ep.js`: la tarjeta D (copia de `../me1/comun.js` sin el motor estadístico, con la etiqueta de la franja configurable: «cuenta» / «calc»). `mb.css`: lo propio, sobre `../me1/me1.css`.
- `test-mb.js`: los cinco inventarios dan las cifras de los artículos (masas, fondo de maniobra y ratios) y 5000 inventarios al azar cuadran: 10 055 comprobaciones, 0 fallos. `test-page-mb.py` abre el simulador sin WordPress.
- `build-142.py`: monta el fragmento temporal con su interruptor `SL_V142_PUBLICO` (los enlaces de «Ponte a prueba» se buscan por el slug de los artículos del tema 3).

```
node test-mb.js
python3 build-142.py salida.php      # icono `tbalance` (opción A)
```

Shortcode `[sl_sim_mb]`. Páginas: `/laboratorio/simuladores/monta-el-balance/` · `/en/lab/simulators/build-the-balance-sheet/`.

## VAN y TIR paso a paso (v145, 29 nov 2026, conversación 5 de EP)

- `engine-vt.js`: el motor (`window.SLVTE`), sin DOM: `van`, `tir` (bisección), `interp`, `plazo`, `plazoDesc`, `acum`, `flujosPrecio` y `precio` (el precio que deja el VAN en cero).
- `ui-vt.js`: la interfaz (`window.SLVT`): los flujos en una línea de tiempo con su valor de hoy (o el flujo acumulado, simple y descontado), la curva del VAN según la tasa con la TIR, cuatro lecciones con «¿Qué crees que pasa?» y «Ponte a prueba» con cuatro niveles (VAN, plazo, TIR y precio mínimo).
- `vt.css`: lo propio, sobre `../me1/me1.css` (la tarjeta D de ME1).
- `test-vt.js`: el motor contra las cifras del tema 7b (las del Python de los artículos) y 3000 casos al azar: 3001 comparaciones, 0 fallos. `test-page-vt.py` abre el simulador sin WordPress.
- `build-145.py`: monta la parte 145 del módulo 89 (kit v2 + motor y tarjeta de ME1 + lo de arriba), con su interruptor `SL_V145_PUBLICO`. Los artículos de «Sigue aprendiendo» se buscan por su slug.

```
node test-vt.js
python3 build-145.py salida.txt [--publico]
```

Shortcode `[sl_sim_vt]`. Páginas: `/laboratorio/simuladores/van-y-tir-paso-a-paso/` · `/en/lab/simulators/npv-and-irr-step-by-step/`.
