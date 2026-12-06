# Gofio · v0.1 y v0.1.1 (16 nov 2026)

La primera app, la que se instaló en mi iPhone: una aplicación web instalable (PWA) en JavaScript, sin cuentas ni servidor para tus datos.

- **Semana flexible:** no hay «lunes de pierna»; cada día propone lo que más falta, según el volumen de cada músculo, la frescura y lo que ya hiciste.
- **Un cerebro con pruebas:** la lógica (`js/cerebro/`) va aparte de las pantallas y se comprueba con `node --test`.
- **Tus datos en tu móvil:** IndexedDB, copia de seguridad que exportas tú y funciona sin conexión (service worker).
- La v0.1.1 añade el primer arranque con objetivo y rutina, las animaciones (la cortinilla) y los textos de app.

**Código:** está en el repositorio de la app, en el punto exacto de cada versión:
- v0.1: [commit 3511507](https://github.com/sergiolearns/gofio/tree/3511507)
- v0.1.1: [commit 8d211df](https://github.com/sergiolearns/gofio/tree/8d211df)

Para abrirlo: descarga el commit, abre una terminal en su carpeta y ejecuta `npx serve .` (o cualquier servidor local); las pruebas, con `node --test "pruebas/*.test.js"`.

**Capítulo que lo explica:** [Retomar con Gofio](https://sergiolearns.com/gofio-retomar/) · [English](https://sergiolearns.com/en/gofio-getting-back/)
