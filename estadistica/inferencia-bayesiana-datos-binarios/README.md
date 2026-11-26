# Inferencia bayesiana para datos binarios (ME2, tema 3)

Código de los cuatro artículos del tema (se publican el 6 ene 2027):
[teoría](https://sergiolearns.com/inferencia-bayesiana-datos-binarios/) ·
[demostraciones](https://sergiolearns.com/inferencia-bayesiana-datos-binarios-demostraciones/) ·
[práctica](https://sergiolearns.com/inferencia-bayesiana-datos-binarios-practica/) ·
[ejercicios](https://sergiolearns.com/inferencia-bayesiana-datos-binarios-ejercicios/)
(en inglés: `/en/bayesian-inference-binary-data/` y sus `-proofs`, `-practice`, `-exercises`).

- `programas/`: los tres programas de la práctica guiada (`programaN-…R`; en inglés, `programN-…R`).
- `scripts/`: el código de la teoría, las demostraciones y los ejercicios, bloque a bloque (`teoria.R`, `demostraciones.R`, `ejercicios.R`; en inglés, `theory.R`, `proofs.R`, `exercises.R`).
- `datos/`: `penaltis.rdata` (práctica: 50 penaltis con semana, pie y parado) y `tiros.rdata` (ejercicios), con sus versiones en inglés (`penalties.rdata`, `shots.rdata`: los mismos números con los nombres traducidos) y los scripts que los generan (`00-generar-datos*.R`).

Los `.rdata` están guardados en texto (`save(..., ascii = TRUE)`): se cargan igual con `load("penaltis.rdata")` en RStudio y en el entorno de R de la web. Todo el código se ha ejecutado una vez con R (webR) y las salidas de los artículos son las reales. Los datos son inventados.
