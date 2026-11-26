# Simuladores de ME2

## Metropolis paso a paso (v107, 26 nov 2026, conversación 5 de ME2)

- `ui-mh.js`: la interfaz (`window.SLMH`). Modelo del tema 9: 12 tiempos de carga (suma 27), priori lognormal(log 0,5; 0,4). Media exacta 0,4666.
- `mh.css`: lo propio, sobre `../me1/me1.css`.
- `build-107.py`: monta el fragmento temporal (kit v2 + motor y tarjeta de ME1 + `ui-mh.js`), con su interruptor `SL_V107_PUBLICO`.

```
python3 build-107.py salida.php --ids 8394,8395,8396 --en 8398,8400,8403 [--publico]
```

Shortcode `[sl_sim_mh]`. Páginas: `/laboratorio/simuladores/metropolis-paso-a-paso/` · `/en/lab/simulators/metropolis-step-by-step/`.

## De la priori a la posteriori (v104, 26 nov 2026, conversación 2 de ME2)

- `engine-pp.js`: el motor (`window.SLPPE`), sin DOM: priori a partir de media y fuerza o de media y moda, posteriori, estimadores, intervalo de credibilidad y predictivas de los tres modelos conjugados (beta-binomial, gamma-Poisson y normal-normal). Usa las funciones especiales de `../me1/engine.js`.
- `ui-pp.js`: la interfaz (`window.SLPP`): lecciones, controles, gráfica (priori, verosimilitud, posteriori e intervalo; debajo, la predictiva frente a la que saldría con el parámetro fijo), «Explícamelo con calma» con la orden de R de cada paso y «Ponte a prueba» con un nivel por modelo.
- `pp.css`: lo propio, sobre `../me1/me1.css`.
- `test-pp.R` genera `casos-pp.json` con R (qbeta, qgamma, dbeta, pgamma, dnbinom, beta-binomial…) y `test-pp.js` los compara con el motor: 1480 comparaciones, 0 fallos. `test-page-pp.py` abre el simulador sin WordPress.
- `build-104.py`: monta el fragmento temporal (kit v2 + motor y tarjeta de ME1 + lo de arriba), con su interruptor `SL_V104_PUBLICO`.

```
node test-pp.js casos-pp.json
python3 build-104.py salida.php --ids 8339,8342,8510,8513,8455 --en 8343,8349,8514,8520,8463 --publico      # icono `priori` (opción A); publicado el 26 nov 2026 (fragmento 112)
```

Shortcode `[sl_sim_pp]`. Páginas: `/laboratorio/simuladores/de-la-priori-a-la-posteriori/` · `/en/lab/simulators/prior-to-posterior/`.
