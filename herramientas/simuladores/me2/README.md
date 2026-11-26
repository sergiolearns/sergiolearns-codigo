# Simuladores de ME2

## Metropolis paso a paso (v107, 26 nov 2026, conversación 5 de ME2)

- `ui-mh.js`: la interfaz (`window.SLMH`). Modelo del tema 9: 12 tiempos de carga (suma 27), priori lognormal(log 0,5; 0,4). Media exacta 0,4666.
- `mh.css`: lo propio, sobre `../me1/me1.css`.
- `build-107.py`: monta el fragmento temporal (kit v2 + motor y tarjeta de ME1 + `ui-mh.js`), con su interruptor `SL_V107_PUBLICO`.

```
python3 build-107.py salida.php --ids 8394,8395,8396 --en 8398,8400,8403 [--publico]
```

Shortcode `[sl_sim_mh]`. Páginas: `/laboratorio/simuladores/metropolis-paso-a-paso/` · `/en/lab/simulators/metropolis-step-by-step/`.
