/* ===================== 03 · habitación =====================
   Lo que no se mueve. v0.2.3 (E56): el cuarto de Sergio, INSPIRADO en el suyo y LIMPIO (decisión de Sergio, 5 nov):
   la distribución de sus fotos (material/v0.2.3/fotos/), los muebles que importan y los colores de la paleta.
   Crece a 3,90 × 4,70 m y gana el pasillo de la entrada (0,95 × 1,10 m) con el altillo encima: la puerta está al fondo
   del pasillo. Al fondo del cuarto, la ventana con la mesa delante y el armario de tres puertas con su espejo; a la
   izquierda, la mesita de dos cajones, el corcho, la cama con el cabecero gris y el cuadro de la calle con la camiseta
   del Mundial 2018; a la derecha, la estantería, la pizarra y el zapatero blanco con la PS5 Pro y la tele; en la pared
   del pasillo, el sillón con su lámpara de pie, el cuadro de la ciudad entre la niebla y la balda de los trofeos.
   Las medidas salen de una sola tabla: material/v0.2.3/scripts/plano.py (y su plano.salida.json).
   Los grupos que no se mueven llevan userData.quieto: al cargar, sus piezas se juntan por material (módulo 14). */
/* v0.2.7 (E69, E63-13; decisión de Sergio del 7 nov): EL CUARTO REAL. Fuera el sillón, la lámpara de pie, la mesita de los
   libros de 2º, la pizarra y la estantería. El cuarto se estrecha hasta que el costado de la cama toca la pared del fondo
   (la del cuadro de la niebla) y la pared de la ventana avanza hasta la mesa: 3,90 × 2,85 m, más el pasillo. La cajonera de
   cuatro cajones va debajo de la mesa, a la derecha; la papelera, a la izquierda; el zapatero, detrás, con la tele encima; la
   balda de los trofeos, en la pared del fondo entre la cama y el pasillo; la caja fuerte, detrás del cuadro, encima de la cama.
   Todas las medidas salen de una sola tabla: material/v0.2.7/scripts/plano.py (y su plano.salida.json). */
const SALA = { x0: -2.65, x1: 1.25, z0: -0.75, z1: 2.10, alto: 2.6 };
const PASILLO = { x0: 0.30, x1: 1.25, z0: 2.10, z1: 3.20, alto: 2.0 };   // la entrada: dos o tres pasos, con el altillo encima
const FONDO = SALA.z1;                         // la pared del fondo: la cama, el cuadro de la niebla, la balda (y la boca del pasillo)
const SALA_CX = (SALA.x0 + SALA.x1) / 2, SALA_CZ = (SALA.z0 + SALA.z1) / 2, SALA_W = SALA.x1 - SALA.x0, SALA_D = SALA.z1 - SALA.z0;
const VENTANA = { x0: -0.8, x1: 0.8, y0: 1.0, y1: 2.1 };
const PUERTA_X = 0.35;                          // bisagra de la puerta, al fondo del pasillo: abre hacia dentro y queda contra el tabique
// Zonas de choque del suelo (de plano.py: mueble + 0,22 m de radio de la persona) y puntos a los que se camina
const RADIO_PERSONA = 0.22;
const OBSTACULOS = [   // [nombre, x0, x1, z0, z1] sin agrandar (el radio se suma al comprobar). La cajonera va dentro de la mesa
  ['mesa', -0.95, 0.95, -0.75, 0.025], ['armario', -2.62, -1.47, -0.75, -0.17], ['mesita', -2.65, -2.2, 0.25, 0.7],
  ['cama', -2.65, -0.7, 0.75, 2.1], ['zapatero', 0.88, 1.25, 0.64, 1.54]
];
// Dónde puede estar el centro de la persona: el cuarto y el pasillo encogidos por su radio (unión de dos rectángulos)
const ZONAS_LIBRES = [
  [SALA.x0 + RADIO_PERSONA, SALA.x1 - RADIO_PERSONA, SALA.z0 + RADIO_PERSONA, SALA.z1 - RADIO_PERSONA],
  [PASILLO.x0 + RADIO_PERSONA, PASILLO.x1 - RADIO_PERSONA, SALA.z1 - 0.5, PASILLO.z1 - RADIO_PERSONA]
];
const PUNTOS = {   // de plano.py (PUNTOS): los ojos y hacia dónde se mira
  silla: { pos: [0, 0.55], mira: [0, 1.0, -0.75], sentado: true, nombre: 'la silla' },
  ventana: { pos: [-0.55, 0.36], mira: [0, 1.5, -1.2], nombre: 'la ventana' },
  cajonera: { pos: [0.30, 0.78], mira: [0.62, 0.40, 0.20], nombre: 'la cajonera' },
  tele: { pos: [-0.15, 1.10], mira: [1.02, 1.45, 1.09], nombre: 'el rincón de juegos' },
  puerta: { pos: [0.85, 2.13], mira: [0.78, 1.2, 3.2], nombre: 'la puerta' },
  cama: { pos: [-0.35, 1.30], mira: [-1.5, 0.6, 1.4], nombre: 'la cama' },
  mesita: { pos: [-1.85, 0.45], mira: [-2.42, 0.62, 0.47], nombre: 'la mesita' },
  armario: { pos: [-1.70, 0.40], mira: [-2.05, 1.1, -0.17], nombre: 'el armario' },
  corcho: { pos: [-1.55, 0.35], mira: [-2.65, 1.48, 0.53], nombre: 'el corcho' },
  camiseta: { pos: [-0.45, 1.70], mira: [-1.05, 1.5, 2.1], nombre: 'la camiseta' },
  trofeos: { pos: [-0.20, 1.55], mira: [-0.2, 1.47, 2.1], nombre: 'la balda de los trofeos' },
  zapatero: { pos: [0.45, 1.10], mira: [0.88, 0.3, 1.09], nombre: 'el zapatero' },
  altillo: { pos: [0.62, 1.82], mira: [0.80, 2.3, 2.1], nombre: 'el altillo' }
};

/* ---------- paredes, suelo y techo ---------- */
const wallM = mat(0x2B2740, { r: 0.9 });
const sueloTex = texFrom(512, 512, (c, w, h) => {
  // tarima: tablas de 12 cm con vetas (como la de la foto, en un tono de la paleta)
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < h; y += 32) {
    let x = -rnd() * 200;
    while (x < w) {
      const l = 160 + rnd() * 180, t = rnd();
      c.fillStyle = `rgb(${84 + t * 14},${70 + t * 10},${72 + t * 8})`; c.fillRect(x, y, l, 31);
      c.fillStyle = 'rgba(30,27,46,.18)'; for (let k = 0; k < 4; k++) c.fillRect(x + rnd() * l, y + 4 + rnd() * 22, 30 + rnd() * 60, 1);
      c.fillStyle = 'rgba(20,18,33,.5)'; c.fillRect(x, y, 2, 31); x += l;
    }
    c.fillStyle = 'rgba(20,18,33,.55)'; c.fillRect(0, y + 31, w, 1);
  }
});
sueloTex.wrapS = sueloTex.wrapT = THREE.RepeatWrapping; sueloTex.repeat.set(SALA_W / 1.6, SALA_D / 1.6);
const floorM = new THREE.MeshLambertMaterial({ map: sueloTex });
plano(SALA_W, SALA_D, floorM, SALA_CX, 0, SALA_CZ, -Math.PI / 2);
{ const t2 = sueloTex.clone(); t2.repeat.set((PASILLO.x1 - PASILLO.x0) / 1.6, (PASILLO.z1 - PASILLO.z0) / 1.6); t2.offset.set(0.3, 0.1);
  plano(PASILLO.x1 - PASILLO.x0, PASILLO.z1 - PASILLO.z0, new THREE.MeshLambertMaterial({ map: t2 }), (PASILLO.x0 + PASILLO.x1) / 2, 0, (PASILLO.z0 + PASILLO.z1) / 2, -Math.PI / 2); }
const techoM = mat(0x26223A, { r: 0.95 });
plano(SALA_W, SALA_D, techoM, SALA_CX, SALA.alto, SALA_CZ, Math.PI / 2);
plano(PASILLO.x1 - PASILLO.x0, PASILLO.z1 - PASILLO.z0, techoM, (PASILLO.x0 + PASILLO.x1) / 2, PASILLO.alto, (PASILLO.z0 + PASILLO.z1) / 2, Math.PI / 2);   // el techo bajo del pasillo (el altillo)
plano(SALA_D, SALA.alto, wallM, SALA.x0, SALA.alto / 2, SALA_CZ, 0, Math.PI / 2);                                   // izquierda
plano(PASILLO.z1 - SALA.z0, SALA.alto, wallM, SALA.x1, SALA.alto / 2, (SALA.z0 + PASILLO.z1) / 2, 0, -Math.PI / 2);  // derecha (sigue por el pasillo)
// v0.2.5 (E60-4): la pared del fondo tiene un hueco de verdad para la caja fuerte (28 × 28 cm), detrás del cuadro de la niebla
// v0.2.7: la pared del fondo es ahora la de la cama: el cuadro y la caja, encima de ella
const HUECO_CAJA = { x: -1.75, y: 1.6, m: 0.28 };
{
  const W = PASILLO.x0 - SALA.x0, cx = (SALA.x0 + PASILLO.x0) / 2, H = SALA.alto;
  const forma = new THREE.Shape(); forma.moveTo(-W / 2, -H / 2); forma.lineTo(W / 2, -H / 2); forma.lineTo(W / 2, H / 2); forma.lineTo(-W / 2, H / 2); forma.closePath();
  // la pared mira hacia -z (girada π en y): en su sistema, x local = −(x del mundo − cx)
  const hx0 = -(HUECO_CAJA.x + HUECO_CAJA.m / 2 - cx), hx1 = -(HUECO_CAJA.x - HUECO_CAJA.m / 2 - cx), hy0 = HUECO_CAJA.y - HUECO_CAJA.m / 2 - H / 2, hy1 = hy0 + HUECO_CAJA.m;
  const hueco = new THREE.Path(); hueco.moveTo(hx0, hy0); hueco.lineTo(hx0, hy1); hueco.lineTo(hx1, hy1); hueco.lineTo(hx1, hy0); hueco.closePath(); forma.holes.push(hueco);
  const pared = new THREE.Mesh(new THREE.ShapeGeometry(forma), wallM); pared.position.set(cx, H / 2, FONDO); pared.rotation.y = Math.PI; scene.add(pared);
}
plano(PASILLO.z1 - PASILLO.z0, PASILLO.alto, wallM, PASILLO.x0, PASILLO.alto / 2, (PASILLO.z0 + PASILLO.z1) / 2, 0, Math.PI / 2);   // el tabique del pasillo
function paredConHueco(z, giro, hx0, hx1, hy0, hy1, x0 = SALA.x0, x1 = SALA.x1, alto = SALA.alto) {
  const r = giro ? Math.PI : 0;
  if (hx0 - x0 > 0.001) plano(hx0 - x0, alto, wallM, (x0 + hx0) / 2, alto / 2, z, 0, r);
  if (x1 - hx1 > 0.001) plano(x1 - hx1, alto, wallM, (hx1 + x1) / 2, alto / 2, z, 0, r);
  if (hy0 > 0) plano(hx1 - hx0, hy0, wallM, (hx0 + hx1) / 2, hy0 / 2, z, 0, r);
  if (alto - hy1 > 0.001) plano(hx1 - hx0, alto - hy1, wallM, (hx0 + hx1) / 2, (hy1 + alto) / 2, z, 0, r);
}
paredConHueco(SALA.z0, false, VENTANA.x0, VENTANA.x1, VENTANA.y0, VENTANA.y1);
paredConHueco(PASILLO.z1, true, PUERTA_X, PUERTA_X + 0.85, 0, 2.0, PASILLO.x0, PASILLO.x1, PASILLO.alto + 0.001);
const rodapieM = mat(0x1E1B2E);
box(SALA_W, 0.08, 0.012, rodapieM, SALA_CX, 0.04, SALA.z0 + 0.006);
box(PASILLO.x0 - SALA.x0, 0.08, 0.012, rodapieM, (SALA.x0 + PASILLO.x0) / 2, 0.04, FONDO - 0.006);
box(0.012, 0.08, PASILLO.z1 - SALA.z0, rodapieM, SALA.x1 - 0.006, 0.04, (SALA.z0 + PASILLO.z1) / 2); box(0.012, 0.08, SALA_D, rodapieM, SALA.x0 + 0.006, 0.04, SALA_CZ);
box(0.012, 0.08, PASILLO.z1 - PASILLO.z0, rodapieM, PASILLO.x0 + 0.006, 0.04, (PASILLO.z0 + PASILLO.z1) / 2);

/* ---------- la ventana: marco, alféizar, parteluz, cristal y el estor (lo de fuera está en el módulo 11) ---------- */
const marcoM = mat(0x2E2A42, { r: 0.55 });
{
  const { x0, x1, y0, y1 } = VENTANA, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, z = SALA.z0;
  plano(w, 0.12, wallM, cx, y0, z - 0.06, -Math.PI / 2, 0); plano(w, 0.12, mat(0x1A1729), cx, y1, z - 0.06, Math.PI / 2, 0);
  plano(0.12, h, wallM, x0, cy, z - 0.06, 0, Math.PI / 2); plano(0.12, h, wallM, x1, cy, z - 0.06, 0, -Math.PI / 2);
  box(w + 0.08, 0.05, 0.05, marcoM, cx, y1 - 0.025, z - 0.1); box(w + 0.08, 0.05, 0.05, marcoM, cx, y0 + 0.025, z - 0.1);
  box(0.05, h, 0.05, marcoM, x0 + 0.025, cy, z - 0.1); box(0.05, h, 0.05, marcoM, x1 - 0.025, cy, z - 0.1);
  box(0.04, h - 0.05, 0.04, marcoM, cx, cy, z - 0.1);
  box(w + 0.14, 0.03, 0.1, mat(0x3A3552, { r: 0.5 }), cx, y0 - 0.012, z - 0.005);   // v0.2.7: 7 cm menos, la mesa está pegada
}
const cristal = plano(VENTANA.x1 - VENTANA.x0, VENTANA.y1 - VENTANA.y0, new THREE.MeshBasicMaterial({ color: 0xC9C5DC, transparent: true, opacity: 0.05, depthWrite: false }), 0, (VENTANA.y0 + VENTANA.y1) / 2, SALA.z0 - 0.1);
// el estor (como el de la foto): un cajón arriba y una tela que baja; oscurece el cuarto de día (E49)
const estorCaja = rbox(VENTANA.x1 - VENTANA.x0 + 0.16, 0.09, 0.1, 0.02, mat(0x5A566E, { r: 0.6 }), 0, VENTANA.y1 + 0.08, SALA.z0 + 0.06);
const estorTex = texFrom(256, 256, (c, w, h) => { c.fillStyle = '#4A4660'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.04)'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2); });
const estorTela = new THREE.Mesh(new THREE.PlaneGeometry(VENTANA.x1 - VENTANA.x0 + 0.1, 1), new THREE.MeshStandardMaterial({ map: estorTex, roughness: 0.95, side: THREE.DoubleSide }));
estorTela.geometry.translate(0, -0.5, 0); estorTela.position.set(0, VENTANA.y1 + 0.04, SALA.z0 + 0.05); estorTela.scale.y = 0.06; scene.add(estorTela);
const estorBarra = box(VENTANA.x1 - VENTANA.x0 + 0.12, 0.02, 0.02, mat(0x2E2A42), 0, VENTANA.y1 + 0.04 - 0.06, SALA.z0 + 0.05);
/* v0.2.7 (foco 6.1, boceto 04): la cadena de bolitas del estor, a la derecha: se coge y se tira (módulo 12). Un lazo cerrado:
   las dos ramas bajan hasta 1,05 m y, al tirar, las bolitas corren (la textura se desplaza) */
const cadenaTex = texFrom(16, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#C9C5DC'; c.beginPath(); c.arc(8, 16, 6, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(6, 13, 2, 0, Math.PI * 2); c.fill(); c.fillStyle = '#8E8AA3'; c.fillRect(7, 22, 2, 30); });
cadenaTex.wrapT = THREE.RepeatWrapping; cadenaTex.repeat.set(1, 30);
const CADENA = { x: VENTANA.x1 + 0.065, y0: 1.05, y1: VENTANA.y1 + 0.06, z: SALA.z0 + 0.05 };
const cadenaM = new THREE.MeshBasicMaterial({ map: cadenaTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
const cadenaRamas = [-0.0045, 0.0045].map(dx => plano(0.012, CADENA.y1 - CADENA.y0, cadenaM, CADENA.x + dx, (CADENA.y0 + CADENA.y1) / 2, CADENA.z));
cadenaRamas.forEach(m => { m.userData.noJuntar = true; });
const cadenaPeso = cyl(0.008, 0.008, 0.03, mat(0xC9C5DC, { m: 0.6, r: 0.3 }), CADENA.x, CADENA.y0 - 0.012, CADENA.z, scene, 10); cadenaPeso.userData.noJuntar = true;

/* ---------- la mesa elevable (como la de la foto: tablero gris, patas en T) y la cajonera (E45) ---------- */
const deskM = mat(0x5A566E, { r: 0.6 }), pataM = mat(0xE8E6F5, { r: 0.45, m: 0.2 });
const tablero = rbox(1.9, 0.035, 0.75, 0.01, deskM, 0, 0.7225, -0.35);
[-0.88, 0.88].forEach(x => {
  rbox(0.06, 0.68, 0.06, 0.01, pataM, x, 0.36, -0.35);                 // columna
  rbox(0.07, 0.03, 0.7, 0.012, pataM, x, 0.015, -0.35);                // pie
  rbox(0.05, 0.04, 0.66, 0.01, pataM, x, 0.68, -0.35);                 // travesaño bajo el tablero
});
rbox(1.7, 0.05, 0.05, 0.01, pataM, 0, 0.68, -0.62);
const MANDO_MESA = rbox(0.09, 0.025, 0.035, 0.008, mat(0x2E2A42, { r: 0.4 }), 0.78, 0.69, 0.018);   // los botones de subir y bajar
/* v0.2.7 (E69, foto 07, boceto 03): la cajonera blanca de CUATRO cajones, debajo de la mesa a la derecha (antes, dos, a la
   izquierda). Tres cajones de 12 cm y uno de archivo de 27 cm, con guías de extensión total:
   1 · los libros de 1º (antes en la estantería), tumbados en dos filas (sale 0,60 m: así quedan fuera del tablero);
   2 · la calculadora, los pósits y la tarjeta (el cajón de arriba de antes, con sus nombres);
   3 · los cables y cargadores;
   4 · las carpetas de apuntes, de pie (el cajón de archivo de antes, «drawer»). */
const CAJONERA = { x: 0.61, z0: -0.65, z1: 0.0, w: 0.44, alto: 0.64, base: 0.01 };
const cajoneraM = mat(0xEEECF7, { r: 0.55 }), frenteM = mat(0xFAFAF7, { r: 0.5 }), cajonDentroM = mat(0xD8D5E6, { r: 0.8 });
{ const { x, z0, z1, w, alto, base } = CAJONERA, d = z1 - z0, cz = (z0 + z1) / 2, cuerpo = new THREE.Group(); cuerpo.userData.quieto = true; scene.add(cuerpo);
  box(w, 0.018, d, cajoneraM, x, base + alto - 0.009, cz, cuerpo); box(w, 0.03, d, cajoneraM, x, base + 0.015, cz, cuerpo);       // tapa y zócalo
  [-1, 1].forEach(k => box(0.018, alto, d, cajoneraM, x + k * (w / 2 - 0.009), base + alto / 2, cz, cuerpo)); box(w, alto, 0.012, cajoneraM, x, base + alto / 2, z0 + 0.006, cuerpo);
  [[-0.18, -0.03], [0.18, -0.03], [-0.18, -0.62], [0.18, -0.62]].forEach(([dx, dz]) => cyl(0.016, 0.016, 0.012, mat(0x1E1B2E), x + dx, 0.006, dz, cuerpo)); }
// un cajón: el frente con su tirador y la caja de dentro (fondo, costados y trasera), en un grupo que sale hacia +z
function cajonDe(yc, alto, fondo, tirador = 0x8E8AA3) {
  const g = new THREE.Group(); g.position.set(CAJONERA.x, yc, 0); scene.add(g);
  const w = CAJONERA.w - 0.008, a = alto - 0.008;
  const frente = rbox(w, a, 0.018, 0.004, frenteM, 0, 0, -0.009, g);
  const asa = rbox(0.14, 0.012, 0.018, 0.005, mat(tirador, { m: 0.5, r: 0.35, e: tirador === 0xFF6B4A ? 0xFF6B4A : 0, ei: tirador === 0xFF6B4A ? 0.2 : 0 }), 0, a / 2 - 0.03, 0.009, g);
  const iw = CAJONERA.w - 0.06, ia = a - 0.03, f0 = -0.018;
  box(iw, 0.006, fondo, cajonDentroM, 0, -a / 2 + 0.012, f0 - fondo / 2, g);
  [-1, 1].forEach(k => box(0.006, ia, fondo, cajonDentroM, k * iw / 2, -a / 2 + 0.012 + ia / 2, f0 - fondo / 2, g));
  box(iw, ia, 0.006, cajonDentroM, 0, -a / 2 + 0.012 + ia / 2, f0 - fondo, g);
  return { g, frente, asa, suelo: -a / 2 + 0.015, alto: a };
}
const CAJ_Y = [0.59, 0.47, 0.35, 0.155], CAJ_ALTO = [0.12, 0.12, 0.12, 0.27];   // centros y altos de los cuatro frentes (de arriba abajo)
const cajonLibrosC = cajonDe(CAJ_Y[0], CAJ_ALTO[0], 0.6), cajonLibros = cajonLibrosC.g;
const cajonArribaC = cajonDe(CAJ_Y[1], CAJ_ALTO[1], 0.5), cajonArriba = cajonArribaC.g, cajonArribaFrente = cajonArribaC.frente, cajonArribaTirador = cajonArribaC.asa;
const cajonCablesC = cajonDe(CAJ_Y[2], CAJ_ALTO[2], 0.5), cajonCables = cajonCablesC.g;
const drawerC = cajonDe(CAJ_Y[3], CAJ_ALTO[3], 0.6, 0xFF6B4A), drawer = drawerC.g, drawerFront = drawerC.frente, drawerHandle = drawerC.asa;
// v0.2.3 (E56-16, decisión de Sergio): la calculadora de los exámenes, dos pósits y la tarjeta de la pista (que ahora se lee: módulo 12)
// v0.2.5 (E60-2, regla 3): dos tacos de 76 × 76 mm de 20 hojas de 0,2 mm; cada pósit que coges es la hoja de arriba
// y el taco baja (el alto se pone con escala: hojas × 0,2 mm). El número de hojas lo lleva el módulo 12b
const TACO = { hoja: 0.0004, base: cajonArribaC.suelo, max: 20 };
const tacosPosit = [[0xF5C06B, -0.12, -0.32], [0xA99EF5, -0.085, -0.4]].map(([c, x, z]) => { const m = box(0.076, 1, 0.076, mat(c, { r: 0.9 }), x, TACO.base, z, cajonArriba); m.userData.color = c; return m; });
function altoTaco(m, n) { const h = Math.max(1e-4, n * TACO.hoja); m.scale.y = h; m.position.y = TACO.base + h / 2; m.visible = n > 0; }
const calculadora = new THREE.Group(); calculadora.position.set(0.09, cajonArribaC.suelo + 0.008, -0.16); calculadora.rotation.y = 0.12; cajonArriba.add(calculadora);
rbox(0.08, 0.016, 0.155, 0.008, mat(0x2E2A42, { r: 0.45 }), 0, 0, 0, calculadora);
box(0.06, 0.002, 0.03, mat(0x9CB89A, { r: 0.3, e: 0x9CB89A, ei: 0.15 }), 0, 0.009, -0.05, calculadora);                         // la pantalla
for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) box(0.012, 0.003, 0.01, mat(i === 3 && j > 2 ? 0xFF6B4A : 0x5A566E, { r: 0.5 }), -0.025 + i * 0.0167, 0.009, -0.012 + j * 0.017, calculadora);
const pistaTex = texFrom(512, 320, (c, w, h) => {
  c.fillStyle = '#FBF8EF'; c.fillRect(0, 0, w, h); c.fillStyle = '#C93F22'; c.fillRect(0, 0, w, 14);
  c.fillStyle = '#2E2A42'; c.font = '700 64px ' + MANO; c.fillText('Pista', 34, 92);
  c.font = '600 46px ' + MANO; c.fillText('Lo que no se ve también está.', 34, 180); c.fillText('Busca en el PC.', 34, 240);   // v0.2.5: biblia, sin «v0.3»
});
const pistaCarta = plano(0.15, 0.094, new THREE.MeshLambertMaterial({ map: pistaTex }), -0.02, cajonArribaC.suelo + 0.004, -0.27, -Math.PI / 2, 0, cajonArriba);
pistaCarta.rotation.z = 0.08;
// v0.2.7.1 (Sergio): los cables y los cargadores ya no van en la cajonera, sino en el cajón de arriba de la mesita, junto a
// la cama (se montan con la mesita, más abajo). El tercer cajón de la cajonera guarda los simulacros y los simuladores (módulo 04)
const cablesCosas = [];
// el cajón de archivo (el que se usa desde la v0.1): las carpetas van de pie (módulo 04), colgadas de sus raíles
[-1, 1].forEach(s => box(0.006, 0.006, 0.58, mat(0x8E8AA3, { m: 0.6 }), s * (CAJONERA.w - 0.08) / 2, 0.1, -0.31, drawer));
/* v0.2.7 (E69, boceto 04): debajo de la mesa, la papelera (a la izquierda) y la regleta (a la derecha, junto a la cajonera).
   Se ven agachado (C). La papelera es de malla, vacía (lo de dentro llega con la historia); la regleta (5 enchufes y su
   interruptor rojo con luz) corta la corriente del PC, el flexo y la tele (módulo 12, «usar» con F). */
const PAPELERA = v3(-0.62, 0, -0.42);
const papeleraG = new THREE.Group(); papeleraG.position.copy(PAPELERA); scene.add(papeleraG);
{ const malla = texFrom(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#1E1B2E'; c.lineWidth = 3; for (let x = -h; x < w + h; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.stroke(); c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.stroke(); } });
  malla.wrapS = malla.wrapT = THREE.RepeatWrapping; malla.repeat.set(5, 2);
  const pared = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.3, 32, 1, true), new THREE.MeshLambertMaterial({ map: malla, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, color: 0x2E2A42 }));
  pared.position.y = 0.15; papeleraG.add(pared); papeleraG.userData.pared = pared;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.005, 6, 40), mat(0x1E1B2E, { r: 0.5 })); aro.rotation.x = Math.PI / 2; aro.position.y = 0.3; papeleraG.add(aro); papeleraG.userData.aro = aro;
  papeleraG.userData.fondo = cyl(0.1, 0.1, 0.008, mat(0x1E1B2E), 0, 0.004, 0, papeleraG, 28); }
const REGLETA = v3(0.27, 0, -0.68);
const regletaG = new THREE.Group(); regletaG.position.copy(REGLETA); scene.add(regletaG);
const regletaCuerpo = rbox(0.3, 0.04, 0.06, 0.012, mat(0xFAFAF7, { r: 0.45 }), 0, 0.02, 0, regletaG);
const regletaTecla = rbox(0.026, 0.012, 0.03, 0.004, mat(0xC2362B, { r: 0.4, e: 0xFF3B2A, ei: 0.9 }), 0.125, 0.044, 0, regletaG);
for (let i = 0; i < 4; i++) { const e = cyl(0.016, 0.016, 0.004, mat(0xEEECF7, { r: 0.6 }), -0.11 + i * 0.065, 0.041, 0, regletaG, 20); [-1, 1].forEach(k => cyl(0.0025, 0.0025, 0.005, mat(0x1E1B2E), -0.11 + i * 0.065 + k * 0.007, 0.043, 0, regletaG, 6)); }
// los cables que bajan de la mesa (el del monitor, el de la torre y el del flexo) hasta tres enchufes
const cablesRegleta = (() => { const g = new THREE.Group(); g.userData.noJuntar = true; scene.add(g); const M = mat(0x141221, { r: 0.6 });
  [[-0.11, v3(0.0, 0.74, -0.66)], [-0.045, v3(0.8, 0.74, -0.6)], [0.02, v3(-0.66, 0.74, -0.66)]].forEach(([dx, arriba]) => {
    const a = v3(REGLETA.x + dx, 0.045, REGLETA.z), c = new THREE.CatmullRomCurve3([a, v3(a.x, 0.06, a.z - 0.03), v3((a.x + arriba.x) / 2, 0.05, -0.72), v3(arriba.x, 0.3, -0.72), arriba]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.003, 5, false), M)); });
  return g; })();

/* ---------- monitor moderno (E46): marco fino, pie en columna; apagado al entrar (E51) ---------- */
const screenTex = texFrom(1024, 592);
const bezel = rbox(0.66, 0.39, 0.022, 0.008, mat(0x141221, { r: 0.35, m: 0.2 }), 0, 1.06, -0.597);
rbox(0.3, 0.2, 0.03, 0.02, mat(0x1E1B2E, { r: 0.4 }), 0, 1.06, -0.615);       // la caja de atrás
const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.37), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
screen.position.set(0, 1.065, -0.5855); scene.add(screen);
rbox(0.045, 0.27, 0.025, 0.01, mat(0x8E8AA3, { r: 0.35, m: 0.5 }), 0, 0.87, -0.635);
const pieMonitor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.012, 40), mat(0x8E8AA3, { r: 0.35, m: 0.5 })); pieMonitor.scale.z = 0.65; pieMonitor.position.set(0, 0.746, -0.6); scene.add(pieMonitor);
const screenLight = new THREE.PointLight(0xA99EF5, 0, 0, 2); screenLight.position.set(0, 1.06, -0.4); scene.add(screenLight);

/* ---------- teclado español (fallo 7): cada tecla con su letra; la que pulsas se hunde ----------
   Una sola malla: las teclas se juntan en una geometría (mergeGeometries) y cada vértice lleva el número
   de su tecla (aTecla). El sombreador baja la tecla i según uPres[i] (0 arriba, 1 hundida). Las letras
   van en un atlas: cada fila del teclado es una fila del lienzo, y cada tecla, su trozo (ancho = sus unidades). */
const TECLADO = [
  [['º', 1, 'Backquote'], ['1', 1, 'Digit1'], ['2', 1, 'Digit2'], ['3', 1, 'Digit3'], ['4', 1, 'Digit4'], ['5', 1, 'Digit5'], ['6', 1, 'Digit6'], ['7', 1, 'Digit7'], ['8', 1, 'Digit8'], ['9', 1, 'Digit9'], ['0', 1, 'Digit0'], ["'", 1, 'Minus'], ['¡', 1, 'Equal'], ['⌫', 2, 'Backspace']],
  [['⇥', 1.5, 'Tab'], ['Q', 1, 'KeyQ'], ['W', 1, 'KeyW'], ['E', 1, 'KeyE'], ['R', 1, 'KeyR'], ['T', 1, 'KeyT'], ['Y', 1, 'KeyY'], ['U', 1, 'KeyU'], ['I', 1, 'KeyI'], ['O', 1, 'KeyO'], ['P', 1, 'KeyP'], ['`', 1, 'BracketLeft'], ['+', 1, 'BracketRight'], ['↵', 1.5, 'Enter']],
  [['Bloq', 1.75, 'CapsLock'], ['A', 1, 'KeyA'], ['S', 1, 'KeyS'], ['D', 1, 'KeyD'], ['F', 1, 'KeyF'], ['G', 1, 'KeyG'], ['H', 1, 'KeyH'], ['J', 1, 'KeyJ'], ['K', 1, 'KeyK'], ['L', 1, 'KeyL'], ['Ñ', 1, 'Semicolon'], ['´', 1, 'Quote'], ['Ç', 1, 'Backslash'], ['', 1.25, 'Enter']],
  [['⇧', 1.25, 'ShiftLeft'], ['<', 1, 'IntlBackslash'], ['Z', 1, 'KeyZ'], ['X', 1, 'KeyX'], ['C', 1, 'KeyC'], ['V', 1, 'KeyV'], ['B', 1, 'KeyB'], ['N', 1, 'KeyN'], ['M', 1, 'KeyM'], [',', 1, 'Comma'], ['.', 1, 'Period'], ['-', 1, 'Slash'], ['⇧', 2.75, 'ShiftRight']],
  [['Ctrl', 1.25, 'ControlLeft'], ['', 1.25, 'MetaLeft'], ['Alt', 1.25, 'AltLeft'], ['', 6.25, 'Space'], ['AltGr', 1.25, 'AltRight'], ['Fn', 1.25, 'ContextMenu'], ['Ctrl', 1.25, 'ControlRight'], ['Esc', 1.25, 'Escape']]
];
const teclado3d = new THREE.Group(); teclado3d.position.set(0, 0.749, -0.2); scene.add(teclado3d);
const TECLADO_Z = -0.2;                        // se aparta hacia el monitor al abrir una carpeta (fallo 5)
const tecladoBase = rbox(0.47, 0.016, 0.16, 0.006, mat(0x1E1B2E, { r: 0.5 }), 0, 0, 0, teclado3d);
const KU = 0.0303, TECLA_POR_CODIGO = {}, TECLAS = [];
const atlasTeclas = texFrom(1024, 384, (c, w, h) => {
  c.fillStyle = '#3A3552'; c.fillRect(0, 0, w, h);
  TECLADO.forEach((fila, f) => { let u = 0; fila.forEach(([et, an, cod]) => {
    const x = u * 64, y = f * 64, cw = an * 64;
    c.fillStyle = cod === 'Space' ? '#5B4BDB' : '#3A3552'; c.fillRect(x, y, cw, 64);
    c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x + 4, y + 4, cw - 8, 3);
    if (et) { c.fillStyle = cod === 'Escape' ? '#FF9B80' : '#E8E6F5'; c.font = (et.length > 1 && et.length < 4 || et === 'Bloq' || et === 'AltGr' ? '600 20px ' : '600 32px ') + MONO; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(et, x + cw / 2, y + 34); }
    u += an;
  }); });
});
const teclasMesh = (() => {
  const geos = []; let idx = 0;
  TECLADO.forEach((fila, f) => { let u = -7.5; fila.forEach(([et, an, cod]) => {
    const w = an * KU - 0.004, g = new THREE.BoxGeometry(w, 0.009, KU - 0.004);
    const uv = g.attributes.uv, x0 = (u + 7.5) * 64 / 1024, x1 = (u + 7.5 + an) * 64 / 1024, y0 = 1 - (f + 1) * 64 / 384, y1 = 1 - f * 64 / 384;
    for (let k = 0; k < uv.count; k++) {
      if (k >= 8 && k < 12) { const a = uv.getX(k), b = uv.getY(k); uv.setXY(k, x0 + a * (x1 - x0), y0 + b * (y1 - y0)); }   // la cara de arriba: su trozo del atlas
      else uv.setXY(k, 1015 / 1024, 375 / 384);                                                                                  // los lados: el color de la tecla
    }
    g.translate((u + an / 2) * KU, 0.0125, -0.061 + f * KU);
    g.setAttribute('aTecla', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(idx), 1));
    geos.push(g); (TECLA_POR_CODIGO[cod] = TECLA_POR_CODIGO[cod] || []).push(idx); TECLAS.push(cod); idx++; u += an;
  }); });
  const m = new THREE.MeshStandardMaterial({ map: atlasTeclas, roughness: 0.55 });
  const uni = { uPres: { value: new Array(72).fill(0) } };
  m.onBeforeCompile = sh => {
    sh.uniforms.uPres = uni.uPres;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTecla;\nuniform float uPres[72];')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y -= uPres[int(aTecla + 0.5)] * 0.0055;');
  };
  const mesh = new THREE.Mesh(mergeGeometries(geos), m); mesh.userData.uni = uni; teclado3d.add(mesh); return mesh;
})();
const space = tecladoBase;   // nombre de la v0.2 (lo usa el registro del teclado)
const kbHit = box(0.47, 0.04, 0.16, new THREE.MeshBasicMaterial({ visible: false }), 0, 0.012, 0, teclado3d);
const keyPress = {};
// pressKey('KeyA'): hunde esa tecla (y las dos de la Intro ISO). Con un número, una tecla cualquiera (compatibilidad)
function pressKey(cod) {
  const lista = typeof cod === 'number' ? [((cod % TECLAS.length) + TECLAS.length) % TECLAS.length] : (TECLA_POR_CODIGO[cod] || []);
  lista.forEach(i => { keyPress[i] = performance.now(); });
}
function updateKeys(now) {
  const p = teclasMesh.userData.uni.uPres.value;
  for (const k in keyPress) {
    const dt = now - keyPress[k];
    p[k] = dt < 70 ? 1 : (dt < 170 ? 1 - (dt - 70) / 100 : 0);
    if (dt >= 170) delete keyPress[k];
  }
}
/* el ratón de la mesa: con la rueda encima se ajusta la sensibilidad (E37) */
const raton = new THREE.Group(); raton.position.set(0.34, 0.75, -0.2); scene.add(raton);
const ratonCuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.04, 6, 16), mat(0x1E1B2E, { r: 0.4 })); ratonCuerpo.rotation.x = Math.PI / 2; ratonCuerpo.scale.set(1, 1, 0.5); raton.add(ratonCuerpo);
const ratonRueda = cyl(0.007, 0.007, 0.006, mat(0x5A566E, { r: 0.4 }), 0, 0.014, -0.022, raton, 16); ratonRueda.rotation.z = Math.PI / 2;
const ratonLeds = [0, 1, 2, 3, 4].map(i => box(0.004, 0.003, 0.006, mat(0x3A3552, { e: 0xFF6B4A, ei: 0 }), -0.012 + i * 0.006, 0.013, 0.02, raton));
// v0.2.6 (E63-14): fuera la alfombrilla (uno de los dos rectángulos «sin sentido» que vio Sergio en la mesa)

/* ---------- flexo clásico de brazo articulado (cambio de Sergio, 4 nov: «menos futurista») ---------- */
const metalM = () => mat(0x2E2A42, { m: 0.45, r: 0.4 });
const lampBase = cyl(0.075, 0.08, 0.025, metalM(), -0.66, 0.7525, -0.6, scene, 36);
const flexo = (() => {
  // dos brazos: de la base (A) al codo (B) y del codo a la cabeza (C). Cada brazo es un cilindro que va de un punto a otro
  const A = v3(-0.66, 0.765, -0.6), B = v3(-0.6, 1.08, -0.62), C = v3(-0.44, 1.2, -0.59);
  const brazo = (p, q, r = 0.009) => { const d = q.clone().sub(p), m = cyl(r, r, d.length(), metalM(), 0, 0, 0, scene, 12); m.position.copy(p).add(q).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); return m; };
  brazo(A, B); brazo(B, C);
  const muelle = (p, q) => { const d = q.clone().sub(p), m = cyl(0.004, 0.004, d.length() * 0.7, mat(0x8E8AA3, { m: 0.7, r: 0.3 }), 0, 0, 0, scene, 8); m.position.copy(p).lerp(q, 0.5).add(v3(0.018, 0, 0)); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); };
  muelle(A, B); muelle(B, C);
  [A, B, C].forEach(p => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.015, 14, 10), mat(0x5A566E, { m: 0.5, r: 0.35 })); s.position.copy(p); scene.add(s); });
  return { A, B, C };
})();
const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.085, 0.11, 32, 1, true), mat(0x1E1B2E, { r: 0.45, m: 0.3, side: THREE.DoubleSide }));
shade.position.set(-0.42, 1.15, -0.58); shade.rotation.z = -0.25; scene.add(shade);
const shadeInterior = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.083, 0.108, 32, 1, true), mat(0xF7F1D9, { r: 0.8, side: THREE.BackSide })); shadeInterior.position.copy(shade.position); shadeInterior.rotation.copy(shade.rotation); scene.add(shadeInterior);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.024, 20, 12), mat(0xF5C06B, { e: 0xF5C06B, ei: 2.2 })); bulb.position.set(-0.425, 1.12, -0.58); scene.add(bulb);
const lampLight = new THREE.PointLight(0xF5C06B, 2.4, 0, 2); lampLight.position.set(-0.42, 1.06, -0.55); scene.add(lampLight);
const hemi = new THREE.HemisphereLight(0xA99EF5, 0x1E1B2E, 0.75); scene.add(hemi);
// interruptor de balancín en la base del flexo
const switchBox = box(0.034, 0.012, 0.022, mat(0x1E1B2E, { r: 0.5 }), -0.66, 0.768, -0.545);
const rocker = new THREE.Group(); rocker.position.set(-0.66, 0.775, -0.545); scene.add(rocker);
const rockerMesh = box(0.022, 0.006, 0.016, mat(0xFAFAF7, { r: 0.4 }), 0, 0, 0, rocker); rocker.rotation.x = -0.28;
// polvo: puntos que flotan en el haz del flexo
const polvo = (() => {
  const N = 90, pos = new Float32Array(N * 3), sem = [];
  for (let i = 0; i < N; i++) { sem.push([Math.random(), Math.random(), Math.random(), 0.3 + Math.random()]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tex = texFrom(32, 32, (c, w, h) => { const gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const m = new THREE.PointsMaterial({ size: 0.006, map: tex, transparent: true, depthWrite: false, opacity: 0.55, blending: THREE.AdditiveBlending });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p);
  return { p, pos, sem, N };
})();
function corrPolvo(t, encendida) {
  polvo.p.visible = encendida; if (!encendida) return;
  const { pos, sem, N } = polvo, s = reduced ? 0 : t / 1000;
  for (let i = 0; i < N; i++) {
    const [a, b, c, v] = sem[i];
    const y = 0.78 + ((b + s * 0.012 * v) % 1) * 0.3, r = 0.03 + (1.1 - y) * 0.4 * a, ang = c * Math.PI * 2 + s * 0.15 * v;
    pos[i * 3] = -0.42 + Math.cos(ang) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = -0.58 + Math.sin(ang) * r;
  }
  polvo.p.geometry.attributes.position.needsUpdate = true;
}

/* ---------- v0.2.7 (foco 6.1, boceto 04): la foto de la mesa ----------
   De su novia (Sergio, 7 nov), pero nunca una persona reconocible (biblia, sección 9): una silueta a contraluz, sin cara, en un
   atardecer. Un marco de pie, en la esquina de la izquierda junto al flexo, mirando a la silla. Se coge (módulo 12) */
const fotoTex = texFrom(300, 400, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#FF9B80'); g.addColorStop(0.55, '#F5C06B'); g.addColorStop(1, '#D9651C'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,241,201,.85)'; c.beginPath(); c.arc(w * 0.72, h * 0.6, 34, 0, Math.PI * 2); c.fill();   // el sol, bajo
  c.fillStyle = '#2E2A42'; c.fillRect(0, h * 0.86, w, h);                                                        // el horizonte
  // la silueta, de espaldas y a contraluz (sin cara): los hombros y el pelo rizo-ondulado (Sergio, 7 nov). El pelo es UNA forma:
  // arriba, la curva de la cabeza; a los lados se abre y cae por debajo de los hombros; todo el borde va ondulado (dos ondas
  // sumadas, una ancha y otra de rizo pequeño), y las puntas de abajo, en mechones
  c.fillStyle = '#1E1B2E'; const cx = w * 0.44, cy = h * 0.42;
  c.beginPath(); c.moveTo(cx - 100, h); c.quadraticCurveTo(cx - 92, h * 0.72, cx, h * 0.7); c.quadraticCurveTo(cx + 92, h * 0.72, cx + 100, h); c.fill();   // los hombros
  const borde = []; const N = 220;
  for (let k = 0; k <= N; k++) {
    const t = k / N; let x, y;
    if (t < 0.5) { const a = Math.PI + t * 2 * Math.PI; x = cx + Math.cos(a) * 60; y = cy - 6 + Math.sin(a) * 66; }               // la curva de arriba
    else if (t < 0.7) { const u = (t - 0.5) / 0.2; x = cx + 60 + 24 * Math.sin(u * Math.PI / 2); y = cy - 6 + u * 136; }            // el lado derecho, que se abre
    else if (t < 0.8) { const u = (t - 0.7) / 0.1; x = cx + 84 - u * 168; y = cy + 130 + 14 * Math.abs(Math.sin(u * Math.PI * 5)); }   // las puntas, en mechones
    else { const u = (t - 0.8) / 0.2; x = cx - 84 + 24 * (1 - Math.cos(u * Math.PI / 2)) * 0 - 24 * Math.sin((1 - u) * Math.PI / 2) + 24; y = cy + 130 - u * 136; }   // el lado izquierdo
    const onda = t >= 0.7 && t < 0.8 ? 0 : 4.5 * Math.sin(t * 2 * Math.PI * 9) + 2.5 * Math.sin(t * 2 * Math.PI * 23 + 1);
    const dx = x - cx, dy = y - (cy + 40), d = Math.hypot(dx, dy) || 1; borde.push([x + dx / d * onda, y + dy / d * onda]);
  }
  c.beginPath(); borde.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,215,160,.28)'; c.lineWidth = 2.5; c.beginPath(); borde.slice(18, 95).forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();   // el contraluz, en el borde de arriba
});
const fotoG = new THREE.Group(); fotoG.position.set(-0.86, MESA_Y, -0.63); fotoG.rotation.y = 0.45; scene.add(fotoG);
const fotoMarco = rbox(0.13, 0.17, 0.012, 0.004, mat(0x2E2A42, { r: 0.4 }), 0, 0.085, 0, fotoG);
const fotoCara = plano(0.11, 0.15, new THREE.MeshLambertMaterial({ map: fotoTex }), 0, 0.085, 0.0065, 0, 0, fotoG);
const fotoPie = box(0.03, 0.12, 0.006, mat(0x2E2A42, { r: 0.5 }), 0, 0.06, -0.035, fotoG); fotoPie.rotation.x = -0.35;
fotoG.rotation.x = -0.12;

/* ---------- la luz de techo: colgante con pantalla de tela (cambio de Sergio, 4 nov) ---------- */
const LUZ_TECHO = { x: -0.7, z: 0.65, y: 2.12 };   // v0.2.7: en el centro del cuarto nuevo
const techoG = new THREE.Group(); techoG.userData.quieto = true; techoG.position.set(LUZ_TECHO.x, 0, LUZ_TECHO.z); scene.add(techoG);
cyl(0.06, 0.06, 0.02, mat(0xEEECF7, { r: 0.6 }), 0, SALA.alto - 0.01, 0, techoG);
cyl(0.003, 0.003, SALA.alto - LUZ_TECHO.y - 0.12, mat(0x1E1B2E), 0, (SALA.alto + LUZ_TECHO.y + 0.12) / 2, 0, techoG);
const telaTecho = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.26, 40, 1, true), mat(0xEEECF7, { r: 0.95, side: THREE.DoubleSide, e: 0xFFE2B8, ei: 0.0 }));
telaTecho.position.y = LUZ_TECHO.y; techoG.add(telaTecho);
[[0.21, 0.13], [0.25, -0.13]].forEach(([r, dy]) => { const a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.005, 6, 48), mat(0x1E1B2E)); a.rotation.x = Math.PI / 2; a.position.y = LUZ_TECHO.y + dy; techoG.add(a); });
const bombillaTecho = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 10), mat(0xFFE2B8, { e: 0xFFE2B8, ei: 2 })); bombillaTecho.position.y = LUZ_TECHO.y - 0.02; techoG.add(bombillaTecho);
const techo = new THREE.PointLight(0xFFEBD2, 1.3, 0, 1.6); techo.position.set(LUZ_TECHO.x, LUZ_TECHO.y - 0.08, LUZ_TECHO.z); scene.add(techo);
const techoAtras = new THREE.PointLight(0xC9C5DC, 0.45, 0, 2); techoAtras.position.set(-0.6, 2.3, 1.7); scene.add(techoAtras);
// el interruptor de la pared, junto a la puerta

/* ---------- torre moderna (E46): cantos redondeados, frente con ventiladores, lateral de cristal ---------- */
// v0.2.4 (E59-14, la mesa redistribuida, boceto 01): una torre compacta (17 × 40 × 42 cm, de formato pequeño) en el rincón;
// los discos y los USB pasan a la izquierda de la mesa y la taza a la derecha. El frente sigue en z = −0,218
const TORRE = { x: 0.835, w: 0.17, h: 0.4, y: MESA_Y + 0.2 };
const tower = rbox(TORRE.w, TORRE.h, 0.42, 0.018, mat(0x1E1B2E, { r: 0.4, m: 0.25 }), TORRE.x, TORRE.y, -0.429);
// dos ventiladores en el frente de malla, con un anillo violeta que gira despacio (corrTorre en el módulo 12)
const ventiladores = [0.83, 0.93].map(y => {
  const g = new THREE.Group(); g.position.set(TORRE.x, y, -0.2172); scene.add(g);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.004, 8, 40), mat(0x5B4BDB, { e: 0xA99EF5, ei: 0.9 })));
  for (let k = 0; k < 3; k++) { const p = box(0.04, 0.012, 0.002, mat(0x2E2A42), 0, 0, 0, g); p.geometry.translate(0.02, 0, 0); p.rotation.z = k * Math.PI * 2 / 3; }
  return g;
});
const cristalLateral = plano(0.36, 0.32, new THREE.MeshStandardMaterial({ color: 0x0E0C16, roughness: 0.1, metalness: 0.4, transparent: true, opacity: 0.85 }), TORRE.x - TORRE.w / 2 - 0.001, TORRE.y, -0.43, 0, -Math.PI / 2);
// v0.2.3: sin luz propia dentro de la torre (una luz más que calcular en cada píxel del cuarto): el brillo es de los ventiladores
const slot = box(0.155, 0.012, 0.003, mat(0x141221, { e: 0xFF6B4A, ei: 0 }), TORRE.x, 1.08, -0.2185);
const led = new THREE.Mesh(new THREE.SphereGeometry(0.005, 12, 8), mat(0xFF6B4A, { e: 0xFF6B4A, ei: 1.2 })); led.position.set(TORRE.x + 0.06, 1.118, -0.218); scene.add(led);
const ejectBtn = rbox(0.022, 0.008, 0.006, 0.002, mat(0x5A566E, { r: 0.4 }), TORRE.x + 0.06, 1.062, -0.218);
const powerBtn = cyl(0.012, 0.012, 0.006, mat(0x3A3552, { r: 0.4, e: 0x5B4BDB, ei: 0.3 }), TORRE.x - 0.055, 1.118, -0.218); powerBtn.rotation.x = Math.PI / 2;
const usbPort = box(0.03, 0.012, 0.004, mat(0x0E0C16, { e: 0xFF6B4A, ei: 0 }), TORRE.x + 0.045, 1.02, -0.2185);
   // el puerto, arriba a la derecha del frente
const tray = new THREE.Group(); tray.position.set(TORRE.x, 1.08, -0.287); scene.add(tray);
const trayMesh = box(0.15, 0.008, 0.13, mat(0x2E2A42, { r: 0.5, e: 0xFF6B4A, ei: 0 }), 0, 0, 0, tray);
const TRAY_CERRADA = -0.287, TRAY_ABIERTA = -0.152;

/* v0.2.7 (E69): la estantería de la pared derecha, fuera (el cuarto real no la tiene). Los libros de 1º, a la cajonera; el manual, a la mesa */

/* ---------- el cuadro de la calle (pared izquierda, sobre el cabecero) y la camiseta del Mundial 2018 (E56-8) ----------
   v0.2.7: la camiseta pasa a la pared del fondo, encima de los pies de la cama (en la de la cama ya no cabe) */
const POSTER = { x: SALA.x0 + 0.012, y: 1.52, z: 1.63, w: 0.78, h: 0.59 };   // v0.2.7.1 (Sergio: «el corcho y el cuadro, casi superpuestos»): más pequeño, 22 cm entre los marcos   // v0.2.7: encima del cabecero, entre el corcho y la pared del fondo
const posterTex = texFrom(880, 656, (c, w, h) => {
  // una calle de ciudad en blanco y negro con un autobús rojo de dos pisos (inventada, sin marcas)
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#D8D6DE'); g.addColorStop(1, '#8E8AA3'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let x = -20; x < w; x += 70 + rnd() * 40) {         // fachadas
    const top = 40 + rnd() * 160, ancho = 90 + rnd() * 70, gris = 90 + rnd() * 80;
    c.fillStyle = `rgb(${gris},${gris},${gris + 6})`; c.fillRect(x, top, ancho, h);
    c.fillStyle = 'rgba(30,27,46,.35)'; for (let yy = top + 20; yy < h - 200; yy += 38) for (let xx = x + 10; xx < x + ancho - 20; xx += 26) c.fillRect(xx, yy, 14, 22);
  }
  c.fillStyle = '#5A566E'; c.fillRect(0, h - 170, w, 170); c.fillStyle = '#C9C5DC'; for (let x = 0; x < w; x += 80) c.fillRect(x, h - 90, 44, 6);
  const bx = 150, by = h - 360;
  c.fillStyle = '#C2362B'; rr(c, bx, by, 260, 250, 18); c.fill();
  c.fillStyle = '#1E1B2E'; for (let k = 0; k < 4; k++) { c.fillRect(bx + 18 + k * 60, by + 24, 48, 52); c.fillRect(bx + 18 + k * 60, by + 120, 48, 52); }
  c.fillStyle = '#FAFAF7'; c.fillRect(bx, by + 92, 260, 8); c.fillStyle = '#1E1B2E'; c.beginPath(); c.arc(bx + 55, by + 250, 26, 0, Math.PI * 2); c.arc(bx + 205, by + 250, 26, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#F5C06B'; c.fillRect(bx + 236, by + 210, 18, 12);
  // v0.2.4: el número de la línea en el cartel del autobús (una de las dos pistas de la caja fuerte, E59-11)
  c.fillStyle = '#1E1B2E'; c.fillRect(bx + 18, by + 182, 70, 46); c.fillStyle = '#F5C06B'; c.font = '700 38px ' + MONO; c.fillText('20', bx + 30, by + 218);
  c.strokeStyle = '#2E2A42'; c.lineWidth = 3; c.beginPath(); c.moveTo(560, h - 170); c.lineTo(560, 120); c.stroke();
  c.fillStyle = '#2E2A42'; c.fillRect(540, 110, 40, 14);
  c.strokeStyle = 'rgba(250,250,247,.8)'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16);
});
const posterMesh = plano(POSTER.w, POSTER.h, new THREE.MeshLambertMaterial({ map: posterTex }), POSTER.x, POSTER.y, POSTER.z, 0, Math.PI / 2);
const marcoPoster = box(0.015, POSTER.h + 0.04, POSTER.w + 0.04, mat(0x8E8AA3, { m: 0.5, r: 0.4 }), SALA.x0 + 0.004, POSTER.y, POSTER.z);
const CAMISETA = { x: -1.05, y: 1.52, z: FONDO - 0.05 };
const camiseta = (() => {
  // de la foto 06: amarilla, cuello redondo azul marino y, a cada lado del pecho, tres cuñas en diagonal (rayitas rojas,
  // azul marino, rayitas rojas), como unas alas. Sin escudos, logotipos, marcas ni textos (boceto 05)
  // v0.2.4 (E59-5): antes colgaba delante del cuadro y lo tapaba; ahora, en su percha, a la derecha del cuadro (z 2,40)
  const g = new THREE.Group(); g.position.set(CAMISETA.x, CAMISETA.y, CAMISETA.z); g.rotation.y = Math.PI; scene.add(g);
  const s = new THREE.Shape();
  s.moveTo(-0.11, 0.21); s.quadraticCurveTo(0, 0.165, 0.11, 0.21); s.lineTo(0.15, 0.2); s.lineTo(0.235, 0.1); s.lineTo(0.185, 0.045); s.lineTo(0.13, 0.085);
  s.lineTo(0.125, -0.27); s.quadraticCurveTo(0, -0.285, -0.125, -0.27); s.lineTo(-0.13, 0.085); s.lineTo(-0.185, 0.045); s.lineTo(-0.235, 0.1); s.lineTo(-0.15, 0.2); s.closePath();
  const X0 = -0.235, Y0 = -0.285, W = 0.47, Hh = 0.5;
  const tex = texFrom(512, 544, (c, w, h) => {
    const X = x => (x - X0) / W * w, Y = y => h - (y - Y0) / Hh * h;
    c.fillStyle = '#F5D02A'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.05)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);            // el tejido
    c.strokeStyle = '#1E2A5A'; c.lineWidth = 18; c.beginPath(); c.moveTo(X(-0.11), Y(0.21)); c.quadraticCurveTo(X(0), Y(0.15), X(0.11), Y(0.21)); c.stroke();   // el cuello
    [-1, 1].forEach(lado => {
      const borde = X(lado * 0.13);
      ['raya', '#1E2A5A', 'raya'].forEach((col, k) => {
        const y0 = Y(0.06 - k * 0.055), alto = 0.042 / Hh * h, punta = X(lado * 0.02);
        c.save(); c.beginPath(); c.moveTo(borde, y0); c.lineTo(punta, y0 + alto * 0.85); c.lineTo(borde, y0 + alto); c.closePath(); c.clip();
        if (col === 'raya') { c.fillStyle = '#C2362B'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1E2A5A'; c.lineWidth = 2.4; for (let i = -40; i < 80; i++) { c.beginPath(); c.moveTo(i * 9, y0 - 40); c.lineTo(i * 9 - 18, y0 + 80); c.stroke(); } }
        else { c.fillStyle = col; c.fillRect(0, 0, w, h); }
        c.restore();
      });
    });
  });
  const geo = new THREE.ShapeGeometry(s, 10); const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); uv.setXY(i, (x - X0) / W, (y - Y0) / Hh); pos.setZ(i, Math.cos(x * 9) * 0.008 + (y < -0.1 ? 0.01 * (-0.1 - y) * 6 : 0)); }   // un poco de caída
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.FrontSide })); g.add(m);
  // v0.2.4 (E59-4): la espalda, con su propio dibujo (el cuello y el dorsal 18, sin nombre ni marcas). Se pinta al revés
  // en x porque la cara de atrás de un plano se ve en espejo
  const texEsp = texFrom(512, 544, (c, w, h) => {
    const X = x => w - (x - X0) / W * w, Y = y => h - (y - Y0) / Hh * h;
    c.fillStyle = '#F5D02A'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.05)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
    c.strokeStyle = '#1E2A5A'; c.lineWidth = 12; c.beginPath(); c.moveTo(X(-0.11), Y(0.21)); c.quadraticCurveTo(X(0), Y(0.19), X(0.11), Y(0.21)); c.stroke();
    c.fillStyle = '#1E2A5A'; c.font = '700 190px ' + DISP; c.textAlign = 'center'; c.fillText('18', X(0), Y(-0.12)); c.textAlign = 'left';
  });
  const espalda = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: texEsp, side: THREE.BackSide })); g.add(espalda);
  const percha = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.003, 6, 16, Math.PI * 1.4), mat(0x8E8AA3, { m: 0.6 })); percha.position.y = 0.25; g.add(percha);
  const barra = cyl(0.003, 0.003, 0.3, mat(0x8E8AA3, { m: 0.6 }), 0, 0.205, -0.003, g, 8); barra.rotation.z = Math.PI / 2;
  return { g, m, espalda, percha, barra };
})();

/* v0.2.7 (E69): la pizarra, fuera. Lo que contaba (el calendario de exámenes y la pregunta del día) pasa a la agenda (módulo 12).
   El módulo 09 se queda (su lienzo y sus rotuladores existen, pero no se ven ni se tocan): PIZ es donde estaba, fuera de la vista */
const PIZ = { x: SALA.x1 - 0.022, z: 1.15, y: -5, w: 1.3, h: 0.853 };
const boardFrame = box(0.01, 0.01, 0.01, mat(0x8E8AA3), SALA.x1, -5, 0), boardTray = box(0.01, 0.01, 0.01, mat(0x8E8AA3), SALA.x1, -5, 0);
cyl(0.006, 0.006, 0.05, mat(0x8E8AA3, { m: 0.6 }), CAMISETA.x, 1.8, FONDO - 0.025, scene, 8).rotation.x = Math.PI / 2;   // el gancho de la pared

/* ---------- el pasillo de la entrada (E56-9): la puerta al fondo, el altillo encima y el perchero ---------- */
const door = new THREE.Group(); door.position.set(PUERTA_X, 0, PASILLO.z1 - 0.01); scene.add(door);
const doorSlab = rbox(0.85, 2.0, 0.04, 0.008, mat(0xE8E6F5, { r: 0.6 }), 0.425, 1.0, 0, door);
const doorPanelM = mat(0xD8D5E6, { r: 0.7 });
// la puerta de cuarterones de la foto 01: uno alto arriba, uno estrecho en medio y uno abajo
box(0.6, 0.86, 0.006, doorPanelM, 0.425, 1.47, -0.022, door); box(0.6, 0.16, 0.006, doorPanelM, 0.425, 0.86, -0.022, door); box(0.6, 0.56, 0.006, doorPanelM, 0.425, 0.4, -0.022, door);
const doorKnob = new THREE.Group(); doorKnob.position.set(0.77, 1.0, -0.04); door.add(doorKnob);
const knobMesh = rbox(0.11, 0.018, 0.018, 0.008, mat(0x5A566E, { m: 0.7, r: 0.3 }), -0.04, 0, 0, doorKnob);
cyl(0.024, 0.024, 0.012, mat(0x5A566E, { m: 0.7, r: 0.3 }), 0, 0, 0.012, doorKnob).rotation.x = Math.PI / 2;
const notaTex = texFrom(256, 200, (c, w, h) => {
  c.fillStyle = '#F7F1D9'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2E2A42'; c.font = '700 46px ' + MANO; c.fillText('Volver', 30, 80); c.fillText('a la web', 30, 132);
  c.strokeStyle = '#C93F22'; c.lineWidth = 5; c.beginPath(); c.moveTo(150, 170); c.lineTo(220, 170); c.lineTo(205, 158); c.moveTo(220, 170); c.lineTo(205, 182); c.stroke();
});
const nota = plano(0.16, 0.125, new THREE.MeshLambertMaterial({ map: notaTex }), 0.425, 1.62, -0.027, 0, Math.PI, door); nota.rotation.z = 0.04;
{ const frameM = mat(0xD8D5E6, { r: 0.6 }), z = PASILLO.z1;
  box(0.04, 2.0, 0.06, frameM, PUERTA_X - 0.02, 1.0, z); box(0.04, 2.0, 0.06, frameM, PUERTA_X + 0.87, 1.0, z); }
const pasillo = plano(0.85, 2.0, new THREE.MeshBasicMaterial({ color: 0xFFE9C9 }), PUERTA_X + 0.425, 1.0, PASILLO.z1 + 0.22, 0, Math.PI);
const pasilloLuz = new THREE.PointLight(0xFFE2B8, 0, 0, 2); pasilloLuz.position.set(PUERTA_X + 0.42, 1.3, PASILLO.z1 - 0.15); scene.add(pasilloLuz);
box(0.02, 2.0, 0.22, mat(0x221E33), PUERTA_X, 1.0, PASILLO.z1 + 0.11); box(0.02, 2.0, 0.22, mat(0x221E33), PUERTA_X + 0.85, 1.0, PASILLO.z1 + 0.11);
// el altillo: un armario blanco de dos puertas encima del pasillo (foto 01), con sus pomos
const altilloG = new THREE.Group(); altilloG.userData.quieto = true; scene.add(altilloG);
{ const blanco = mat(0xEEECF7, { r: 0.55 }), w = PASILLO.x1 - PASILLO.x0, cx = (PASILLO.x0 + PASILLO.x1) / 2;
  box(w, 0.04, 1.1, blanco, cx, PASILLO.alto + 0.02, (PASILLO.z0 + PASILLO.z1) / 2, altilloG);               // el fondo, que es el techo del pasillo
  // v0.2.4 (E59-8): por dentro, blanco, con su fondo y sus costados (antes no tenía interior)
  const dentro = mat(0xD8D5E6, { r: 0.8 }), hy = (PASILLO.alto + SALA.alto) / 2;
  box(w, SALA.alto - PASILLO.alto, 0.02, dentro, cx, hy, PASILLO.z0 + 0.6, altilloG);
  box(0.02, SALA.alto - PASILLO.alto, 0.6, dentro, PASILLO.x0 + 0.01, hy, PASILLO.z0 + 0.3, altilloG); box(0.02, SALA.alto - PASILLO.alto, 0.6, dentro, PASILLO.x1 - 0.01, hy, PASILLO.z0 + 0.3, altilloG);
  box(w, 0.02, 0.6, dentro, cx, SALA.alto - 0.01, PASILLO.z0 + 0.3, altilloG);
  box(w + 0.04, 0.03, 0.06, blanco, cx, PASILLO.alto + 0.01, PASILLO.z0 - 0.01, altilloG);                   // el canto de abajo
}
const ALTILLO = { y: (PASILLO.alto + SALA.alto) / 2 + 0.01, h: SALA.alto - PASILLO.alto - 0.05 };
const altilloPuertas = [0, 1].map(i => {
  const w = PASILLO.x1 - PASILLO.x0, p = new THREE.Group(); p.position.set(i ? PASILLO.x1 - 0.004 : PASILLO.x0 + 0.004, 0, PASILLO.z0 - 0.012); scene.add(p);
  const s = i ? -1 : 1, hoja = rbox(w / 2 - 0.008, ALTILLO.h, 0.02, 0.004, mat(0xFAFAF7, { r: 0.5 }), s * (w / 4 - 0.004), ALTILLO.y, 0, p);
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), mat(0xC9C5DC, { m: 0.6, r: 0.3 })); pomo.position.set(s * (w / 2 - 0.07), PASILLO.alto + 0.2, -0.018); p.add(pomo);
  return { p, hoja, pomo, s, abierta: 0 };
});
// la caja de «Cómo era mi cuarto» (cartón, abierta por arriba con su tapa) y la cápsula del tiempo (una lata con tapa), dentro.
// v0.2.5 (E60-3): son grupos que se sacan enteros por la puerta del altillo; lo que se lee sale de dentro, por arriba
const cajaVersiones = new THREE.Group(); cajaVersiones.position.set(PASILLO.x0 + 0.2, PASILLO.alto + 0.12, PASILLO.z0 + 0.25); scene.add(cajaVersiones);   // v0.2.7: algo a la izquierda, para la pila de los libros de 2º
const tapaVersiones = new THREE.Group(); tapaVersiones.position.set(0, 0.1, 0.15); cajaVersiones.add(tapaVersiones);
{
  const carton = mat(0xC9A67A, { r: 0.85 }), dentro = mat(0xA9885E, { r: 0.9 });
  box(0.34, 0.008, 0.3, carton, 0, -0.096, 0, cajaVersiones);
  [-1, 1].forEach(k => { box(0.34, 0.192, 0.008, k > 0 ? carton : carton, 0, 0, k * 0.146, cajaVersiones); box(0.008, 0.192, 0.3, carton, k * 0.166, 0, 0, cajaVersiones); });
  box(0.32, 0.004, 0.28, dentro, 0, -0.09, 0, cajaVersiones);
  for (let k = 0; k < 5; k++) box(0.3, 0.0025, 0.25, mat(0xFBF8EF, { r: 0.9 }), 0, -0.086 + k * 0.004, 0, cajaVersiones);       // los planos, apilados
  box(0.35, 0.008, 0.31, carton, 0, 0, -0.155, tapaVersiones);                                                              // la tapa (bisagra atrás)
  const tc = texFrom(256, 128, (c, w, h) => { c.fillStyle = '#C9A67A'; c.fillRect(0, 0, w, h); c.fillStyle = '#2E2A42'; c.font = '700 44px ' + MANO; c.fillText('Cómo era', 22, 60); c.font = '600 34px ' + MANO; c.fillText('mi cuarto', 22, 102); });
  plano(0.2, 0.1, new THREE.MeshLambertMaterial({ map: tc }), 0, 0, -0.151, 0, Math.PI, cajaVersiones);
}
const capsulaLata = new THREE.Group(); capsulaLata.position.set(PASILLO.x1 - 0.13, PASILLO.alto + 0.12, PASILLO.z0 + 0.25); scene.add(capsulaLata);
const tapaLata = new THREE.Group(); tapaLata.position.set(0, 0.1, 0); capsulaLata.add(tapaLata);
{
  const lata = mat(0x8E8AA3, { m: 0.7, r: 0.35 });
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 28, 1, true), lata); cuerpo.material.side = THREE.DoubleSide; capsulaLata.add(cuerpo);
  cyl(0.1, 0.1, 0.004, lata, 0, -0.098, 0, capsulaLata, 28);
  cyl(0.104, 0.104, 0.02, mat(0x5A566E, { m: 0.7, r: 0.3 }), 0, 0.008, 0, tapaLata, 28);
  const rollo = cyl(0.03, 0.03, 0.17, mat(0xFBF8EF, { r: 0.9 }), 0, -0.01, 0, capsulaLata, 16); rollo.rotation.z = 0.1; capsulaLata.userData.rollo = rollo;   // la nota, enrollada
}
/* v0.2.7 (foco 6.1, boceto 04): las marcas de la puerta, como las alturas de un niño, pero con hitos de la web (Sergio, 7 nov).
   v0.2.7.1 (Sergio: «ni se ven»): estaban en el canto de dentro del marco, de lado, en 6 cm. Ahora, como se hace en las casas:
   la raya, a lápiz y gruesa, cruza el FRENTE del marco (el que da al cuarto) y sigue por la pared de al lado, donde va la fecha
   con letra grande. El pasillo mide lo que la puerta, así que del marco solo se ven 4 cm: lo que se lee va en la pared, que se
   ve desde la cama y al entrar */
const MARCAS = [[1.30, 'mar 2026', 'nace'], [1.47, 'sep 2026', 'rediseño'], [1.64, 'nov 2026', '332 entradas']];
const MARCAS_Y = [1.15, 1.80], MARCAS_W = 0.27;
const marcasTex = texFrom(512, 1232, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  MARCAS.forEach(([y, f, t]) => {
    const py = h - (y - MARCAS_Y[0]) / (MARCAS_Y[1] - MARCAS_Y[0]) * h;
    // la pared es oscura: el lápiz, claro (como una tiza o un lápiz blanco), para que se lea desde la cama
    c.strokeStyle = 'rgba(232,230,245,.88)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(w, py); c.lineTo(w * 0.42, py + 4); c.stroke();
    c.fillStyle = 'rgba(232,230,245,.9)'; c.font = '700 74px ' + MANO; c.fillText(f, 24, py - 14); c.font = '600 62px ' + MANO; c.fillText(t, 24, py + 64);
  });
});
const marcasMesh = plano(MARCAS_W, MARCAS_Y[1] - MARCAS_Y[0], new THREE.MeshLambertMaterial({ map: marcasTex, transparent: true }), PASILLO.x1 - 0.003, (MARCAS_Y[0] + MARCAS_Y[1]) / 2, PASILLO.z1 - 0.03 - MARCAS_W / 2, 0, -Math.PI / 2);
marcasMesh.userData.noJuntar = true;
// las rayas, también en el frente del marco
const marcasMarcoTex = texFrom(64, 512, (c, w, h) => { c.clearRect(0, 0, w, h); MARCAS.forEach(([y]) => { const py = h - (y - MARCAS_Y[0]) / (MARCAS_Y[1] - MARCAS_Y[0]) * h; c.fillStyle = 'rgba(46,42,66,.9)'; c.fillRect(0, py - 3, w, 6); }); });
const marcasMarco = plano(0.04, MARCAS_Y[1] - MARCAS_Y[0], new THREE.MeshLambertMaterial({ map: marcasMarcoTex, transparent: true }), PUERTA_X + 0.87, (MARCAS_Y[0] + MARCAS_Y[1]) / 2, PASILLO.z1 - 0.031, 0, Math.PI);
marcasMarco.userData.noJuntar = true;
// el perchero de la pared del pasillo, con una sola chaqueta (la foto tenía mucha ropa: sobra)
const percheroG = new THREE.Group(); percheroG.userData.quieto = true; scene.add(percheroG);
// v0.2.7.1: 20 cm más hacia el cuarto, para que la chaqueta no tape las marcas de la puerta
{ rbox(0.02, 0.06, 0.42, 0.006, mat(0x8E7A62, { r: 0.7 }), SALA.x1 - 0.012, 1.66, 2.4, percheroG);
  [-0.15, 0, 0.15].forEach(dz => { const p = cyl(0.008, 0.008, 0.06, mat(0x8E8AA3, { m: 0.6 }), SALA.x1 - 0.045, 1.66, 2.4 + dz, percheroG, 8); p.rotation.z = Math.PI / 2; });
  const chaqueta = rbox(0.1, 0.62, 0.36, 0.05, mat(0x2E2A42, { r: 0.95 }), SALA.x1 - 0.08, 1.33, 2.5, percheroG); chaqueta.rotation.z = 0.04; }

/* ---------- alfombra ---------- */
const alfombraTex = texFrom(256, 330, (c, w, h) => { c.fillStyle = '#2E2A60'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(169,158,245,.35)'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = 'rgba(255,107,74,.25)'; for (let y = 40; y < h - 30; y += 26) c.fillRect(30, y, w - 60, 3); });
plano(1.3, 1.15, new THREE.MeshLambertMaterial({ map: alfombraTex }), 0.1, 0.004, 1.42, -Math.PI / 2);   // v0.2.7: entre la cama y el zapatero

/* ---------- la cama (cabecero en la pared izquierda): colores de la paleta (E56-5) ---------- */
const CAMA = { x0: -2.65, x1: -0.7, z0: 0.75, z1: 2.1, alto: 0.55 };
const camaG = new THREE.Group(); camaG.userData.quieto = true; scene.add(camaG);
{
  const cx = (CAMA.x0 + CAMA.x1) / 2, cz = (CAMA.z0 + CAMA.z1) / 2, l = CAMA.x1 - CAMA.x0, w = CAMA.z1 - CAMA.z0;
  // v0.2.7 (boceto 04): ya no es un canapé macizo: un somier blanco con patas, con 12 cm de hueco debajo (se ve agachado)
  rbox(l - 0.06, 0.2, w, 0.02, mat(0xEEECF7, { r: 0.6 }), cx + 0.03, 0.22, cz, camaG);
  box(l - 0.1, 0.004, w - 0.04, mat(0x26223A, { r: 0.9 }), cx + 0.03, 0.118, cz, camaG);                          // la tela de debajo, oscura
  [[CAMA.x0 + 0.12, CAMA.z0 + 0.06], [CAMA.x1 - 0.06, CAMA.z0 + 0.06], [CAMA.x0 + 0.12, CAMA.z1 - 0.06], [CAMA.x1 - 0.06, CAMA.z1 - 0.06]].forEach(([x, z]) => box(0.045, 0.12, 0.045, mat(0x8E8AA3, { m: 0.4, r: 0.4 }), x, 0.06, z, camaG));
  rbox(l - 0.1, 0.18, w - 0.06, 0.05, mat(0xFAFAF7, { r: 0.95 }), cx + 0.03, 0.41, cz, camaG);                // colchón con su funda crema
  const manta = rbox(l - 0.5, 0.04, w + 0.03, 0.02, mat(0x5A566E, { r: 0.95 }), cx + 0.26, 0.51, cz, camaG);  // manta gris…
  box(0.05, 0.042, w + 0.035, mat(0xFF6B4A, { r: 0.95 }), CAMA.x0 + 0.27 + 0.03, 0.512, cz, camaG);            // …con una franja coral en el embozo
  box(0.12, 0.03, w - 0.02, mat(0xFAFAF7, { r: 0.95 }), CAMA.x0 + 0.42, 0.515, cz, camaG);                     // la sábana doblada sobre la manta
  [cz - 0.3, cz + 0.3].forEach(z => rbox(0.32, 0.11, 0.5, 0.05, mat(0xA99EF5, { r: 0.95 }), CAMA.x0 + 0.24, 0.54, z, camaG));   // cojines violeta claro
  rbox(0.06, 1.05, w + 0.04, 0.02, mat(0x8E8AA3, { r: 0.9 }), CAMA.x0 + 0.03, 0.525, cz, camaG);           // cabecero gris (como el real)
  camaG.userData.manta = manta;
}
// debajo de la cama, por ahora, una caja plana de ordenar (lo de la historia, en la v0.4)
const cajaBajoCama = rbox(0.62, 0.08, 0.42, 0.01, mat(0xC9C5DC, { r: 0.4, m: 0.05 }), -1.55, 0.042, 1.3); cajaBajoCama.userData.noJuntar = true;

/* ---------- la mesita blanca de dos cajones (E56-13, E56-14): balda perforada, lamparita, móvil e interruptores ---------- */
const MESITA = { x0: -2.65, x1: -2.2, z0: 0.25, z1: 0.7, alto: 0.55 };
const mesitaG = new THREE.Group(); mesitaG.userData.quieto = true; scene.add(mesitaG);
const mesitaCajones = [];   // los dos cajones (grupos que salen hacia el cuarto, +x)
{
  const cx = (MESITA.x0 + MESITA.x1) / 2, cz = (MESITA.z0 + MESITA.z1) / 2, w = MESITA.x1 - MESITA.x0, d = MESITA.z1 - MESITA.z0, blanco = mat(0xEEECF7, { r: 0.55 });
  // el cuerpo, abierto por delante (+x): arriba, abajo, fondo, laterales y la balda entre los cajones
  box(w, 0.02, d, blanco, cx, MESITA.alto - 0.01, cz, mesitaG); box(w, 0.03, d, blanco, cx, 0.035, cz, mesitaG); box(0.012, MESITA.alto, d, blanco, MESITA.x0 + 0.006, MESITA.alto / 2, cz, mesitaG);
  box(w, MESITA.alto, 0.012, blanco, cx, MESITA.alto / 2, MESITA.z0 + 0.006, mesitaG); box(w, MESITA.alto, 0.012, blanco, cx, MESITA.alto / 2, MESITA.z1 - 0.006, mesitaG);
  box(w - 0.02, 0.012, d - 0.024, blanco, cx, 0.29, cz, mesitaG);
  [[0.415, 0.235], [0.165, 0.235]].forEach(([y, alto], i) => {
    const g = new THREE.Group(); g.position.set(MESITA.x1, y, cz); scene.add(g);
    const frente = rbox(0.02, alto - 0.012, d - 0.03, 0.006, mat(0xFAFAF7, { r: 0.5 }), -0.01, 0, 0, g);
    const tirador = rbox(0.012, 0.012, 0.12, 0.004, mat(0x8E8AA3, { m: 0.5, r: 0.35 }), 0.002, alto / 2 - 0.04, 0, g);
    const fondoM = mat(0xE8E6F5, { r: 0.7 });
    box(w - 0.06, 0.008, d - 0.06, fondoM, -(w - 0.06) / 2 - 0.02, -alto / 2 + 0.03, 0, g);                          // el fondo del cajón
    box(w - 0.06, alto - 0.06, 0.008, fondoM, -(w - 0.06) / 2 - 0.02, 0, -(d - 0.06) / 2, g); box(w - 0.06, alto - 0.06, 0.008, fondoM, -(w - 0.06) / 2 - 0.02, 0, (d - 0.06) / 2, g);
    box(0.008, alto - 0.06, d - 0.06, fondoM, -(w - 0.06) - 0.02, 0, 0, g);
    mesitaCajones.push({ g, frente, tirador, alto, abierto: 0, x0: MESITA.x1, cont: new THREE.Group(), sale: i ? 0.4 : 0.27 });   // v0.2.7.1: el de abajo sale 40 cm (lleva dos cosas)
    g.add(mesitaCajones[i].cont); mesitaCajones[i].cont.position.set(-(w - 0.06) / 2 - 0.02, -alto / 2 + 0.035, 0);
  });
  // v0.2.7.1: en el de arriba, los cables enrollados, el cargador y la funda de los auriculares (lo de la cama, junto a la cama)
  const cont = mesitaCajones[0].cont, M = mat(0x1E1B2E, { r: 0.6 }), B = mat(0xFAFAF7, { r: 0.5 });
  [[-0.08, -0.08, 0.05, M], [0.06, -0.1, 0.04, B], [-0.06, 0.09, 0.035, M]].forEach(([x, z, r, m]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.004, 6, 28), m); t.rotation.x = Math.PI / 2; t.position.set(x, 0.006, z); cont.add(t); cablesCosas.push(t);
    const t2 = t.clone(); t2.scale.setScalar(0.82); t2.position.y += 0.006; cont.add(t2); cablesCosas.push(t2); });
  cablesCosas.push(rbox(0.05, 0.026, 0.05, 0.008, B, 0.09, 0.013, 0.07, cont), rbox(0.06, 0.026, 0.07, 0.012, mat(0xFAFAF7, { r: 0.35 }), 0.15, 0.013, -0.12, cont));   // la funda de los auriculares
  // encima: la balda perforada contra la pared, con el cargador del reloj (foto 04; la funda de los auriculares, dentro del cajón de arriba)
  const perforadaTex = texFrom(256, 96, (c, w2, h2) => { c.fillStyle = '#FAFAF7'; c.fillRect(0, 0, w2, h2); c.fillStyle = '#C9C5DC'; for (let x = 10; x < w2; x += 14) for (let y = 10; y < h2; y += 14) { c.beginPath(); c.arc(x + ((y / 14) % 2) * 7, y, 3, 0, Math.PI * 2); c.fill(); } });
  const bx = MESITA.x0 + 0.08, bz = MESITA.z0 + 0.3, by = MESITA.alto + 0.13;
  box(0.13, 0.012, 0.28, [blanco, blanco, new THREE.MeshLambertMaterial({ map: perforadaTex }), blanco, blanco, blanco], bx, by, bz, mesitaG);
  [-0.13, 0.13].forEach(dz => box(0.12, 0.13, 0.012, blanco, bx, MESITA.alto + 0.065, bz + dz, mesitaG));
  rbox(0.05, 0.012, 0.05, 0.01, mat(0xFAFAF7, { r: 0.4 }), bx, by + 0.012, bz - 0.07, mesitaG);                                  // el cargador del reloj
  rbox(0.038, 0.01, 0.044, 0.008, mat(0x1E1B2E, { r: 0.35 }), bx, by + 0.023, bz - 0.07, mesitaG);                              // el reloj encima
  // v0.2.7.1: la funda de los auriculares, al cajón de arriba
}
// la lamparita (antes un tubo que no se entendía, E56-4): base de cerámica tinta, pantalla de tela crema y su bombilla
const LAMPARITA = v3(MESITA.x1 - 0.12, MESITA.alto, MESITA.z0 + 0.1);
const lamparitaG = new THREE.Group(); lamparitaG.position.copy(LAMPARITA); scene.add(lamparitaG);
const lamparitaBase = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.045, 0], [0.05, 0.03], [0.042, 0.08], [0.02, 0.13], [0.012, 0.16], [0, 0.16]].map(([x, y]) => new THREE.Vector2(x, y)), 24), mat(0x2E2A42, { r: 0.35, m: 0.1 }));
lamparitaG.add(lamparitaBase);
const lamparitaPantalla = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.11, 28, 1, true), mat(0xFAFAF7, { r: 0.95, side: THREE.DoubleSide, e: 0xF5C06B, ei: 0 }));
lamparitaPantalla.position.y = 0.2; lamparitaG.add(lamparitaPantalla);
const lamparitaBombilla = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), mat(0xF5C06B, { e: 0xF5C06B, ei: 0 })); lamparitaBombilla.position.y = 0.18; lamparitaG.add(lamparitaBombilla);
const luzMesita = new THREE.PointLight(0xF5C06B, 0, 0, 2); luzMesita.position.set(LAMPARITA.x + 0.05, LAMPARITA.y + 0.2, LAMPARITA.z + 0.05); scene.add(luzMesita);
// los dos interruptores de la pared junto a la cama (foto 04): el de la izquierda, la lamparita; el de la derecha, la luz de techo
const interruptoresCama = rbox(0.012, 0.08, 0.13, 0.006, mat(0xEEECF7, { r: 0.5 }), SALA.x0 + 0.006, 0.98, MESITA.z1 - 0.12);
const teclasCama = [-1, 1].map(s => rbox(0.008, 0.05, 0.05, 0.004, mat(0xFAFAF7, { r: 0.4 }), SALA.x0 + 0.014, 0.98, MESITA.z1 - 0.12 + s * 0.031));
// el móvil (E49, y la puerta de la versión móvil, E53): pantalla de lienzo; se dibuja en el módulo 12
const movilTex = texFrom(540, 1080);   // v0.2.5 (E60-5): el doble de píxeles; se dibuja en 360 × 720 con escala 1,5
const MOVIL_CASA = { pos: v3(MESITA.x1 - 0.1, MESITA.alto + 0.006, MESITA.z1 - 0.1), rot: new THREE.Euler(-Math.PI / 2, 0, 0.5) };
// v0.2.5 (biblia, sección 5): el móvil es del visitante: va en tu bolsillo (escondido) y sale con M o al tumbarte.
// En la mesita queda el cargador, donde antes estaba el móvil
const movilG = new THREE.Group(); movilG.position.copy(MOVIL_CASA.pos); movilG.rotation.copy(MOVIL_CASA.rot); movilG.visible = false; scene.add(movilG);
const cargador = (() => {
  const g = new THREE.Group(); g.userData.noJuntar = true; scene.add(g);
  const blanco = mat(0xFAFAF7, { r: 0.5 });
  const curva = new THREE.CatmullRomCurve3([v3(MESITA.x0 + 0.02, MESITA.alto + 0.01, MESITA.z1 - 0.05), v3(MESITA.x0 + 0.12, MESITA.alto + 0.004, MESITA.z1 - 0.08), v3(MESITA.x1 - 0.2, MESITA.alto + 0.004, MESITA.z1 - 0.05), v3(MESITA.x1 - 0.1, MESITA.alto + 0.004, MESITA.z1 - 0.1)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 30, 0.0022, 6, false), blanco));
  const punta = rbox(0.012, 0.006, 0.026, 0.002, blanco, MESITA.x1 - 0.1, MESITA.alto + 0.004, MESITA.z1 - 0.112, g); punta.rotation.y = 0.5;
  return g;
})();
// la Biblia (decisión de Sergio: «algo discreto»), cerrada, junto a la lamparita
const bibliaG = new THREE.Group(); bibliaG.position.set(MESITA.x1 - 0.15, MESITA.alto + 0.018, MESITA.z0 + 0.26); bibliaG.rotation.y = 0.18; scene.add(bibliaG);
const bibliaTapa = rbox(0.135, 0.036, 0.195, 0.004, mat(0x3A2A24, { r: 0.75 }), 0, 0, 0, bibliaG);
box(0.128, 0.03, 0.188, mat(0xE8D9A8, { r: 0.6, m: 0.2 }), 0.004, 0, 0, bibliaG);                       // el canto de las hojas
box(0.004, 0.002, 0.08, mat(0xC2362B, { r: 0.6 }), 0.02, 0.019, 0.12, bibliaG);                          // la cinta
// el micrófono de «Siéntate y hablemos» (decisión de Sergio: «sobre un trípode pequeño, como el BOYA Magic que uso»):
// el cuerpo cilíndrico negro sobre un trípode de mesa con rótula. v0.2.7 (ronda del 7 nov): en la mesa, a la izquierda del
// monitor y mirando a la silla (la mesita del sillón ya no está).
// Medidas aproximadas de las fotos de reseñas (cuerpo unos 11 cm, trípode unos 12 cm): digitalcameraworld.com, boyamic.com
const microG = new THREE.Group(); microG.position.set(-0.46, MESA_Y, -0.52); microG.rotation.y = -Math.PI / 2 + 0.35; scene.add(microG);   // la rótula lo inclina hacia la silla
{
  const negro = mat(0x1E1B2E, { r: 0.45, m: 0.3 });
  for (let k = 0; k < 3; k++) { const a = k * 2 * Math.PI / 3 + 0.3, pata = cyl(0.003, 0.003, 0.085, negro, Math.cos(a) * 0.02, 0.038, Math.sin(a) * 0.02, microG, 8); pata.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); }
  cyl(0.006, 0.006, 0.03, negro, 0, 0.085, 0, microG, 10);
  const rotula = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), mat(0x5A566E, { m: 0.6, r: 0.3 })); rotula.position.y = 0.104; microG.add(rotula);
  const cuerpo = new THREE.Group(); cuerpo.position.y = 0.106; cuerpo.rotation.set(0, 0, 0.62); microG.add(cuerpo);   // la rótula lo inclina hacia el sillón (−x)
  const tubo = cyl(0.013, 0.013, 0.11, negro, 0, 0.052, 0, cuerpo, 18); tubo.rotation.x = 0;
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.013, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), negro); cab.position.y = 0.107; cuerpo.add(cab);
  const luz = new THREE.Mesh(new THREE.SphereGeometry(0.0018, 8, 6), mat(0x5BD39A, { e: 0x5BD39A, ei: 1.2 })); luz.position.set(-0.012, 0.1, 0); cuerpo.add(luz);
  microG.userData.cuerpo = cuerpo;
}
const movilCuerpo = rbox(0.075, 0.155, 0.009, 0.008, mat(0x141221, { r: 0.3, m: 0.4 }), 0, 0, 0, movilG);
const movilPantalla = plano(0.068, 0.145, new THREE.MeshBasicMaterial({ map: movilTex, toneMapped: false }), 0, 0, 0.0047, 0, 0, movilG);
// la mochila negra, a los pies de la cama
const mochilaG = new THREE.Group(); mochilaG.position.set(-1.12, CAMA.alto + 0.02, 1.35); mochilaG.rotation.set(0, 0.5, 0); scene.add(mochilaG);
const mochilaM = mat(0x16141F, { r: 0.85 });
const mochila = rbox(0.32, 0.12, 0.44, 0.05, mochilaM, 0, 0.06, 0, mochilaG);
const mochilaTapa = new THREE.Group(); mochilaTapa.position.set(0, 0.12, -0.2); mochilaG.add(mochilaTapa);
const mochilaSolapa = rbox(0.3, 0.025, 0.2, 0.02, mat(0x1E1B2E, { r: 0.85 }), 0, 0.01, 0.1, mochilaTapa);
rbox(0.06, 0.02, 0.36, 0.008, mat(0x2E2A42), -0.1, 0.125, 0.0, mochilaG); rbox(0.06, 0.02, 0.36, 0.008, mat(0x2E2A42), 0.1, 0.125, 0.0, mochilaG);
box(0.2, 0.004, 0.008, mat(0xFF6B4A, { e: 0xFF6B4A, ei: 0.1 }), 0, 0.122, 0.17, mochilaG);
// v0.2.4 (E59-3): la agenda es un objeto de verdad, dentro de la mochila, asomando bajo la solapa: sale por la abertura
const agendaG = new THREE.Group(); agendaG.position.set(0, 0.07, -0.06); mochilaG.add(agendaG);
const AGENDA_DENTRO = agendaG.position.clone();
rbox(0.15, 0.022, 0.21, 0.004, mat(0x4638B8, { r: 0.7 }), 0, 0, 0, agendaG);                        // las tapas
box(0.138, 0.016, 0.2, mat(0xFBF8EF, { r: 0.9 }), 0.006, 0, 0, agendaG);                             // las hojas
box(0.004, 0.024, 0.04, mat(0xFF6B4A, { r: 0.6 }), 0.0, 0.0, 0.11, agendaG);                         // el marcapáginas

/* ---------- el corcho (pared izquierda, sobre la mesita) ---------- */
const imgCorcho = {};   // v0.2.7: las fotos de las postales, cuando se han cargado (dibujaPostal, más abajo)
const CORCHO_POS = { x: SALA.x0 + 0.02, y: 1.48, z: 0.53, w: 0.9, h: 0.558 };   // v0.2.7.1: 0,9 m (la misma proporción), a 22 cm del cuadro   // v0.2.7: encima de la mesita, sin pasar al armario
const CORCHO_RECT = []; let corchoQuita = -1;   // v0.2.5: dónde está cada tarjeta y cuál se ha quitado (deja su chincheta)
const corchoTex = texFrom(1024, 666, (c, w, h) => dibujaCorcho(c, w, h));
const corchoMarco = box(0.02, CORCHO_POS.h + 0.04, CORCHO_POS.w + 0.04, mat(0x5A566E, { r: 0.6 }), SALA.x0 + 0.01, CORCHO_POS.y, CORCHO_POS.z);
const corchoMesh = plano(CORCHO_POS.w, CORCHO_POS.h, new THREE.MeshLambertMaterial({ map: corchoTex }), SALA.x0 + 0.021, CORCHO_POS.y, CORCHO_POS.z, 0, Math.PI / 2);
/* v0.2.7 (decisión de Sergio, boceto 08): UNA sola postal. dibujaPostal dibuja una tarjeta del corcho (foto tipo polaroid,
   entrada tipo tique o nota tipo pósit) en un lienzo de 220 × 190 unidades, a la escala que le pidan: en el corcho, a su
   tamaño; en la mano (módulo 12b), la misma, más grande. Antes, al cogerla salía otra plantilla con la palabra «Foto». Las
   fotos son capturas de la web (FOTOS_CORCHO): se cargan una vez y, al llegar, se repinta lo que las enseña */
Object.entries(FOTOS_CORCHO).forEach(([k, url]) => { const im = new Image(); im.onload = () => { imgCorcho[k] = im; if (typeof corchoTex !== 'undefined') redibuja(corchoTex, dibujaCorcho); if (typeof papel !== 'undefined' && papel.clave === 'corcho' && gesto.estado === 'papel') rePapel(); }; im.src = url; });
function fotoEn(c, k, x, y, w, h) {   // la foto, recortada para llenar el hueco (como object-fit: cover)
  const im = imgCorcho[k];
  if (!im) { c.fillStyle = '#C9C5DC'; c.fillRect(x, y, w, h); return; }
  const r = Math.max(w / im.width, h / im.height), sw = w / r, sh = h / r;
  c.drawImage(im, (im.width - sw) / 2, 0, sw, sh, x, y, w, h);
}
function dibujaPostal(c, it, { sombra = true, agujero = false } = {}) {
  const ancho = 220, alto = 190;
  if (sombra) { c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 3; }
  if (it.tipo === 'foto') {
    c.fillStyle = '#FBF8EF'; c.fillRect(0, 0, ancho, alto); c.shadowColor = 'transparent';
    const fotos = it.foto || [];
    if (fotos.length === 2) { fotoEn(c, fotos[0], 12, 12, 96, 100); fotoEn(c, fotos[1], 112, 12, 96, 100); c.fillStyle = '#FBF8EF'; c.fillRect(108, 12, 4, 100); }
    else if (fotos.length === 1) fotoEn(c, fotos[0], 12, 12, ancho - 24, 100);
    else { c.fillStyle = it.color; c.fillRect(12, 12, ancho - 24, 100); }
    c.strokeStyle = 'rgba(30,27,46,.18)'; c.lineWidth = 1; c.strokeRect(12.5, 12.5, ancho - 25, 99);
    c.fillStyle = '#2E2A42'; cabe(c, it.t, 14, 140, ancho - 28, 28, '700', MANO);
    c.font = '600 19px ' + MANO; wrap(c, it.s, 14, 162, ancho - 24, 18);   // v0.2.7: el pie, en dos renglones (antes el segundo se salía de la cartulina)
  } else if (it.tipo === 'entrada') {
    c.fillStyle = it.color; c.fillRect(0, 30, ancho, 120); c.shadowColor = 'transparent';
    c.fillStyle = '#FBF8EF'; c.fillRect(ancho - 52, 30, 52, 120);
    c.fillStyle = '#B98A55'; for (let yy = 36; yy < 150; yy += 14) { c.beginPath(); c.arc(ancho - 52, yy, 3, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#FAFAF7'; cabe(c, it.t, 14, 66, ancho - 76, 24, '600', DISP);
    c.font = '500 17px ' + BODY; wrap(c, it.s, 14, 94, ancho - 76, 21);
    c.save(); c.translate(ancho - 20, 138); c.rotate(-Math.PI / 2); c.fillStyle = '#2E2A42'; c.font = '600 15px ' + BODY; c.fillText('ADMITE 1', 0, 0); c.restore();
  } else {
    c.fillStyle = it.color; c.fillRect(20, 10, ancho - 40, ancho - 40); c.shadowColor = 'transparent';
    c.fillStyle = '#2E2A42'; cabe(c, it.t, 34, 52, ancho - 72, 30, '700', MANO);
    c.font = '600 24px ' + MANO; wrap(c, it.s, 34, 86, ancho - 72, 25);
  }
  c.shadowColor = 'transparent';
  if (agujero) { const y = it.tipo === 'entrada' ? 38 : it.tipo === 'nota' ? 18 : 8; c.fillStyle = 'rgba(30,27,46,.55)'; c.beginPath(); c.arc(ancho / 2, y, 2.2, 0, Math.PI * 2); c.fill(); }   // el agujero de la chincheta
}
function dibujaCorcho(c, w, h) {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#B98A55'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(90,55,25,.18)' : 'rgba(255,230,190,.14)'; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 3); }
  const ancho = 220, alto = 190, cols = 4;
  CORCHO.forEach((it, i) => {
    const col = i % cols, fila = Math.floor(i / cols);
    const x = 30 + col * 246 + (fila % 2) * 18 + (rnd() - 0.5) * 16, y = 26 + fila * 212 + (rnd() - 0.5) * 12, giro = (rnd() - 0.5) * 0.12;
    CORCHO_RECT[i] = { x, y, ancho, alto, giro };
    if (i === corchoQuita) { c.fillStyle = '#FF6B4A'; c.beginPath(); c.arc(x + ancho / 2, y + 8, 7, 0, Math.PI * 2); c.fill(); return; }   // solo la chincheta
    c.save(); c.translate(x + ancho / 2, y + alto / 2); c.rotate(giro); c.translate(-ancho / 2, -alto / 2);
    dibujaPostal(c, it);
    c.restore();
    c.fillStyle = '#FF6B4A'; c.beginPath(); c.arc(x + ancho / 2, y + 8, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x + ancho / 2 - 2, y + 6, 2.5, 0, Math.PI * 2); c.fill();
  });
  const lx = 30 + 1 * 246 + 18, ly = 26 + 2 * 212;
  c.strokeStyle = 'rgba(30,27,46,.55)'; c.setLineDash([10, 8]); c.lineWidth = 3; c.strokeRect(lx, ly, 470, 170); c.setLineDash([]);
  c.fillStyle = 'rgba(30,27,46,.75)'; c.font = '700 38px ' + MANO; c.fillText('Este hueco es tuyo:', lx + 30, ly + 74); c.font = '600 30px ' + MANO; c.fillText('lo que vayas encontrando por el cuarto', lx + 30, ly + 114); c.fillText('acabará aquí.', lx + 30, ly + 148);
}

const cajaArmario = { mallas: [], punto: null };   // v0.2.6: la caja de las cosas para cambiar el cuarto se observa (su nota)
/* ---------- el armario de tres puertas con marco y espejo (E56-1, 7, 11, 12) ----------
   Foto 05, limpia: sin cajas encima. Dentro, a la izquierda (detrás de dos puertas), la barra con la ropa colgada y la
   doblada debajo; a la derecha, baldas con ropa, dos cosas y la caja «Personalización» (E28, v0.3: boceto 07).
   Cada puerta se abre sola (antes, las tres a la vez). El espejo de la del centro refleja de verdad (Reflector). */
const ARMARIO = { x0: -2.62, x1: -1.47, z0: -0.75, z1: -0.17, alto: 2.0 };   // v0.2.7: avanza con la pared de la ventana
const armarioG = new THREE.Group(); armarioG.userData.quieto = true; scene.add(armarioG);
const armarioPuertas = [];
let espejo = null;
{
  const { x0, x1, z0, z1, alto } = ARMARIO, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, blanco = mat(0xEEECF7, { r: 0.55 });
  box(w, alto, 0.02, blanco, cx, alto / 2, z0 + 0.01, armarioG); box(0.02, alto, d, blanco, x0 + 0.01, alto / 2, cz, armarioG); box(0.02, alto, d, blanco, x1 - 0.01, alto / 2, cz, armarioG);
  box(w, 0.02, d, blanco, cx, alto - 0.01, cz, armarioG); box(w, 0.06, d, blanco, cx, 0.03, cz, armarioG);
  box(w - 0.04, alto - 0.08, 0.01, mat(0xD8D5E6, { r: 0.9 }), cx, alto / 2, z0 + 0.025, armarioG);       // el fondo por dentro, claro
  const pw = w / 3, xd = x0 + 2 * pw;                                                                  // la división: dos puertas a la izquierda, una a la derecha
  box(0.018, alto - 0.08, d - 0.04, blanco, xd, alto / 2, cz, armarioG);
  // izquierda: la barra, las perchas y la ropa de colores (foto 05; en la v0.3, los «conjuntos» del cuarto)
  cyl(0.01, 0.01, 2 * pw - 0.06, mat(0x8E8AA3, { m: 0.7, r: 0.3 }), (x0 + xd) / 2, 1.72, cz, armarioG).rotation.z = Math.PI / 2;
  [0x2E2A42, 0xFAFAF7, 0xFAFAF7, 0x3A3552, 0x5A566E, 0x16794B, 0xFF9B80, 0xF5D02A, 0xC2362B, 0xC2362B, 0x4638B8].forEach((c, i) => {
    const largo = 0.56 + (i % 3) * 0.07, x = x0 + 0.08 + i * ((2 * pw - 0.14) / 10);
    const r = rbox(0.045, largo, 0.4, 0.02, mat(c, { r: 0.95 }), x, 1.7 - largo / 2, cz + 0.01, armarioG); r.rotation.y = (i % 2 ? 0.06 : -0.05);
    const p = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.002, 4, 10, Math.PI), mat(0x8E8AA3, { m: 0.6 })); p.position.set(x, 1.735, cz); p.rotation.y = Math.PI / 2; armarioG.add(p);
  });
  box(2 * pw - 0.04, 0.02, d - 0.04, blanco, (x0 + xd) / 2, 0.6, cz, armarioG);                       // la balda de abajo, con la ropa doblada
  [[0x1E1B2E, 0.12], [0x5A566E, 0.35], [0x2F5FD0, 0.58]].forEach(([c, dx]) => rbox(0.2, 0.09, 0.3, 0.015, mat(c, { r: 0.95 }), x0 + dx, 0.655, cz + 0.02, armarioG));
  // derecha: tres baldas
  [0.5, 0.98, 1.46].forEach(y => box(pw - 0.04, 0.02, d - 0.04, blanco, xd + pw / 2, y, cz, armarioG));
  [[0xFAFAF7, -0.07, 0.07], [0x2E2A42, 0.08, 0.07]].forEach(([c, dx, alto2]) => rbox(0.13, alto2, 0.28, 0.012, mat(c, { r: 0.95 }), xd + pw / 2 + dx, 0.99 + alto2 / 2 + 0.01, cz + 0.02, armarioG));
  rbox(0.08, 0.12, 0.08, 0.01, mat(0xA99EF5, { r: 0.6 }), xd + pw / 2 - 0.08, 1.53, cz + 0.05, armarioG); rbox(0.07, 0.1, 0.07, 0.01, mat(0xF5C06B, { r: 0.6 }), xd + pw / 2 + 0.05, 1.52, cz + 0.05, armarioG);
  const cajaPersonal = rbox(0.3, 0.2, 0.3, 0.01, mat(0xF7F1D9, { r: 0.8 }), xd + pw / 2, 0.61, cz, armarioG);
  // v0.2.6 (E63-3): lo que ponía la etiqueta («Para cambiar el cuarto · todavía nada que estrenar») está en su nota; en su
  // lugar, una carta de colores pegada (las muestras de la paleta, como las de una tienda de pintura): cuenta lo mismo sin letras
  const etiq = texFrom(256, 128, (c, w2, h2) => {
    c.fillStyle = '#F7F1D9'; c.fillRect(0, 0, w2, h2); c.fillStyle = '#FBF8EF'; rr(c, 12, 12, w2 - 24, h2 - 24, 6); c.fill(); c.strokeStyle = 'rgba(46,42,66,.25)'; c.lineWidth = 2; c.stroke();
    ['#5B4BDB', '#A99EF5', '#FF6B4A', '#FF9B80', '#16794B', '#F5A524', '#2F5FD0', '#1E1B2E'].forEach((col, k) => { const x = 24 + (k % 4) * 54, y = 24 + Math.floor(k / 4) * 44; c.fillStyle = col; rr(c, x, y, 46, 34, 4); c.fill(); });
  });
  const etiqMesh = plano(0.26, 0.13, new THREE.MeshLambertMaterial({ map: etiq }), xd + pw / 2, 0.61, cz + 0.151, 0, 0, armarioG);
  cajaArmario.mallas = [cajaPersonal, etiqMesh]; cajaArmario.punto = v3(xd + pw / 2, 0.61, cz + 0.16);
  // las tres puertas, con su marco en relieve: la de la izquierda y la del centro giran sobre su lado izquierdo; la de la derecha, sobre el derecho
  // v0.2.4 (E59-7): la del espejo gira ahora sobre su lado DERECHO (se abre hacia la derecha, como pidió Sergio): las dos
  // de la izquierda abren desde el centro de su hueco, como unas puertas dobles
  [[x0, 1], [x0 + 2 * pw, -1], [x1, -1]].forEach(([bx, lado], i) => {
    const p = new THREE.Group(); p.position.set(bx, 0, z1 + 0.012); armarioG.add(p);
    const hoja = rbox(pw - 0.006, alto - 0.04, 0.022, 0.006, blanco, lado * pw / 2, alto / 2, 0, p);
    const marcoM = mat(0xE2E0EC, { r: 0.6 });
    if (i !== 1) [[0.0, 0.62], [0.0, -0.62]].forEach(() => {});
    if (i === 1) {
      // el espejo: refleja de verdad, a baja resolución y solo cuando se mira (módulo 12)
      espejo = new Reflector(new THREE.PlaneGeometry(pw - 0.1, alto - 0.5), { clipBias: 0.003, textureWidth: 256, textureHeight: 512, color: 0xB8B4C8 });
      espejo.position.set(lado * pw / 2, alto / 2, 0.0125); p.add(espejo);
    } else {
      // el marco en relieve de la foto: un rectángulo de listones
      const mw = pw - 0.1, mh = alto - 0.3, lx = lado * pw / 2;
      box(mw, 0.02, 0.008, marcoM, lx, alto / 2 + mh / 2, 0.014, p); box(mw, 0.02, 0.008, marcoM, lx, alto / 2 - mh / 2, 0.014, p);
      box(0.02, mh, 0.008, marcoM, lx - mw / 2, alto / 2, 0.014, p); box(0.02, mh, 0.008, marcoM, lx + mw / 2, alto / 2, 0.014, p);
    }
    const tirador = rbox(0.012, 0.16, 0.02, 0.004, mat(0x8E8AA3, { m: 0.6 }), lado * (pw - 0.04), 1.05, 0.02, p);
    armarioPuertas.push({ p, hoja, tirador, lado, abierta: 0 });
  });
}

/* ---------- la pared del fondo: el cuadro de la niebla con la caja fuerte (encima de la cama), la camiseta y la balda ----------
   v0.2.7 (E69): fuera el sillón, su lámpara de pie y la mesita de los libros de 2º (los libros, al altillo; el micrófono, a la mesa) */
// el cuadro de la ciudad entre la niebla (foto 03): un rascacielos con aguja entre la bruma (dibujo propio)
const CUADRO_NIEBLA = { x: -1.75, y: 1.6, z: FONDO - 0.02, w: 0.6, h: 0.6 };   // v0.2.7: encima de la cama
const nieblaTex = texFrom(512, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#D6CFBF'); g.addColorStop(0.55, '#C9C1B1'); g.addColorStop(1, '#A69E90'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let capa = 0; capa < 3; capa++) {                       // tres capas de edificios, más claras cuanto más lejos
    c.fillStyle = ['rgba(120,112,100,.35)', 'rgba(95,88,80,.55)', 'rgba(70,64,58,.8)'][capa];
    for (let x = -10; x < w;) { const an = 18 + rnd() * 40, al = 60 + rnd() * (90 + capa * 40); c.fillRect(x, h - 120 - al + capa * 40, an, al + 200); x += an + rnd() * 6; }
  }
  // el rascacielos con su aguja, en el centro
  c.fillStyle = 'rgba(62,57,52,.9)'; c.fillRect(236, 170, 40, 260); c.fillRect(244, 130, 24, 50); c.fillRect(251, 90, 10, 50); c.fillRect(255, 40, 2, 60);
  const bruma = c.createLinearGradient(0, h * 0.45, 0, h); bruma.addColorStop(0, 'rgba(214,207,191,0)'); bruma.addColorStop(1, 'rgba(214,207,191,.75)'); c.fillStyle = bruma; c.fillRect(0, 0, w, h);
});
// v0.2.4 (E59-11, la actividad secreta): el cuadro cuelga de un grupo con su bisagra en el canto izquierdo (visto desde el
// cuarto) y está torcido (4°) hasta que lo endereces; detrás, en la pared, una caja fuerte
// v0.2.5 (regla 2): la bisagra pasa al otro canto (x − w/2): abierto hacia la balda, el cuadro se cruzaba en el camino del
// trofeo (una tira de 8 fotogramas lo enseñó); ahora se abre hacia el lado del cabecero (v0.2.7: sobre la cama)
const nieblaBisagra = new THREE.Group(); nieblaBisagra.position.set(CUADRO_NIEBLA.x - CUADRO_NIEBLA.w / 2, CUADRO_NIEBLA.y, FONDO); scene.add(nieblaBisagra);
const nieblaG = new THREE.Group(); nieblaG.position.set(CUADRO_NIEBLA.w / 2, 0, 0); nieblaBisagra.add(nieblaG);
const cuadroNiebla = plano(CUADRO_NIEBLA.w, CUADRO_NIEBLA.h, new THREE.MeshLambertMaterial({ map: nieblaTex }), 0, 0, -0.02, 0, Math.PI, nieblaG);
const cuadroNieblaCanto = box(CUADRO_NIEBLA.w, CUADRO_NIEBLA.h, 0.03, mat(0xC9C1B4, { r: 0.8 }), 0, 0, -0.004, nieblaG);
const cajaFuerteTex = texFrom(256, 256);
/* v0.2.5 (E60-4, boceto 01): la caja fuerte es un hueco de verdad en la pared (28 × 28 cm y 20 de fondo) con su puerta
   de acero y su teclado. La puerta gira sobre su canto derecho (visto desde el cuarto) hacia fuera, 100°; dentro, una
   balda con el trofeo detrás y las cuatro figuras delante. */
const cajaFuerteG = new THREE.Group(); cajaFuerteG.position.set(HUECO_CAJA.x, HUECO_CAJA.y, FONDO); scene.add(cajaFuerteG);
{
  const dentro = mat(0x26223A, { r: 0.75 }), M = HUECO_CAJA.m, F = 0.2;
  box(M, M, 0.01, dentro, 0, 0, F, cajaFuerteG);                                                            // el fondo (dentro de la pared, +z)
  [-1, 1].forEach(k => { box(M, 0.01, F, dentro, 0, k * (M / 2 - 0.005), F / 2, cajaFuerteG); box(0.01, M, F, dentro, k * (M / 2 - 0.005), 0, F / 2, cajaFuerteG); });
  box(M - 0.02, 0.008, F - 0.02, mat(0x3A3552, { m: 0.4, r: 0.5 }), 0, -0.03, F / 2, cajaFuerteG);         // la balda
  const marco = mat(0x5A566E, { m: 0.5, r: 0.4 });                                                          // el marco, a ras de la pared
  [-1, 1].forEach(k => { box(M + 0.03, 0.015, 0.006, marco, 0, k * (M / 2 + 0.0075), -0.003, cajaFuerteG); box(0.015, M, 0.006, marco, k * (M / 2 + 0.0075), 0, -0.003, cajaFuerteG); });
}
const cajaPuerta = new THREE.Group(); cajaPuerta.position.set(-HUECO_CAJA.m / 2, 0, -0.001); cajaFuerteG.add(cajaPuerta);   // bisagra: canto −x (a la derecha de quien mira la pared)
box(HUECO_CAJA.m - 0.004, HUECO_CAJA.m - 0.004, 0.014, mat(0x3A3552, { m: 0.55, r: 0.4 }), HUECO_CAJA.m / 2, 0, 0.007, cajaPuerta);
const cajaFuerteFrente = plano(0.24, 0.24, new THREE.MeshLambertMaterial({ map: cajaFuerteTex }), HUECO_CAJA.m / 2, 0, -0.0008, 0, Math.PI, cajaPuerta);
rbox(0.012, 0.06, 0.016, 0.004, mat(0xC9C5DC, { m: 0.7, r: 0.3 }), HUECO_CAJA.m - 0.03, 0, -0.008, cajaPuerta);   // el tirador
// lo de dentro: las cuatro figuras de la carrera (decisión de Sergio, 5 nov) y la nota; el trofeo lo pone el módulo 12b
const FIGURA_Y = -0.026;
const figuras = (() => {
  const L = (c, o = {}) => mat(c, Object.assign({ r: 0.55 }, o));
  const g = [];
  // el patito de goma: cuerpo y cabeza (esferas), pico y cola
  { const f = new THREE.Group(); const am = L(0xF5C06B, { r: 0.35 }); const cu = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), am); cu.scale.set(1.15, 0.8, 0.95); cu.position.y = 0.016; f.add(cu);
    const ca = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 10), am); ca.position.set(0.0, 0.036, -0.008); f.add(ca);
    const pico = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.012, 10), L(0xFF6B4A)); pico.rotation.x = -Math.PI / 2; pico.position.set(0, 0.034, -0.022); f.add(pico);
    [-1, 1].forEach(k => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 8, 6), L(0x1E1B2E)); o.position.set(k * 0.005, 0.04, -0.018); f.add(o); });
    g.push(['patito', 'Patito de goma', f]); }
  // Tux: cuerpo negro, barriga blanca, pico y pies naranjas
  { const f = new THREE.Group(); const cu = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), L(0x1E1B2E, { r: 0.4 })); cu.scale.set(1, 1.35, 0.9); cu.position.y = 0.024; f.add(cu);
    const ba = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 10), L(0xFAFAF7, { r: 0.5 })); ba.scale.set(0.9, 1.25, 0.6); ba.position.set(0, 0.021, -0.008); f.add(ba);
    const pico = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.009, 8), L(0xF5A524)); pico.rotation.x = -Math.PI / 2; pico.position.set(0, 0.04, -0.016); f.add(pico);
    [-1, 1].forEach(k => { const p = box(0.011, 0.004, 0.014, L(0xF5A524), k * 0.007, 0.002, -0.006, f); });
    [-1, 1].forEach(k => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.003, 8, 6), L(0xFAFAF7)); o.position.set(k * 0.005, 0.044, -0.013); f.add(o); });
    g.push(['tux', 'Tux, el pingüino de Linux', f]); }
  // el chip MIPS: una placa de pie en su peana, con sus patas y su rótulo
  { const f = new THREE.Group(); rbox(0.04, 0.006, 0.024, 0.002, L(0x2E2A42), 0, 0.003, 0, f);
    const t = texFrom(128, 128, (c, w, h) => { c.fillStyle = '#16794B'; c.fillRect(0, 0, w, h); c.fillStyle = '#1E1B2E'; c.fillRect(22, 22, 84, 84); c.fillStyle = '#C9C5DC'; c.font = '700 26px ' + MONO; c.textAlign = 'center'; c.fillText('MIPS', 64, 72); });
    plano(0.036, 0.036, new THREE.MeshLambertMaterial({ map: t }), 0, 0.026, -0.0021, 0, Math.PI, f); box(0.036, 0.036, 0.004, L(0x16794B), 0, 0.026, 0, f);
    for (let k = 0; k < 5; k++) [-1, 1].forEach(sx => box(0.004, 0.0015, 0.002, L(0xC9C5DC, { m: 0.7, r: 0.3 }), sx * 0.02, 0.012 + k * 0.006, 0, f));
    g.push(['mips', 'Un chip MIPS', f]); }
  // la serpiente de Python: enroscada (un toro) con la cabeza levantada
  { const f = new THREE.Group(); const az = L(0x2F5FD0, { r: 0.4 }), am = L(0xF5C06B, { r: 0.4 });
    const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.005, 10, 24), az); t1.rotation.x = Math.PI / 2; t1.position.y = 0.005; f.add(t1);
    const t2 = new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.0045, 10, 20), am); t2.rotation.x = Math.PI / 2; t2.position.y = 0.013; f.add(t2);
    const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0045, 0.022, 10), az); cuello.position.set(0, 0.026, 0); f.add(cuello);
    const ca = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 12, 8), az); ca.scale.set(1, 0.8, 1.3); ca.position.set(0, 0.039, -0.004); f.add(ca);
    g.push(['python', 'Una serpiente de Python', f]); }
  g.forEach(([, , f], i) => { f.position.set(-0.09 + i * 0.06, FIGURA_Y, 0.06); f.rotation.y = (i - 1.5) * 0.18; f.userData.noJuntar = true; cajaFuerteG.add(f); });
  return g;
})();
// la nota de Sergio, doblada, apoyada en el lateral
const notaCaja = (() => { const t = texFrom(256, 160, (c, w, h) => { c.fillStyle = '#FBF8EF'; c.fillRect(0, 0, w, h); c.fillStyle = '#2E2A42'; c.font = '700 40px ' + MANO; c.fillText('Para ti', 26, 70); c.font = '600 28px ' + MANO; c.fillText('—S.', 160, 128); });
  const m = plano(0.07, 0.044, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }), 0.1, FIGURA_Y + 0.023, 0.13, 0, Math.PI - 0.5, cajaFuerteG); return m; })();
// la balda de los trofeos (vacía hasta la v0.3, E26)
const TROFEOS = { x0: -0.62, x1: 0.22, y: 1.45, z: FONDO };   // v0.2.7: entre la cama y el pasillo
const trofeosG = new THREE.Group(); trofeosG.userData.quieto = true; scene.add(trofeosG);
const peanas = [];
rbox(TROFEOS.x1 - TROFEOS.x0, 0.025, 0.18, 0.005, mat(0x3A3552, { r: 0.6 }), (TROFEOS.x0 + TROFEOS.x1) / 2, TROFEOS.y, FONDO - 0.09, trofeosG);
[TROFEOS.x0 + 0.08, TROFEOS.x1 - 0.08].forEach(x => box(0.012, 0.08, 0.14, mat(0x5A566E, { m: 0.3, r: 0.5 }), x, TROFEOS.y - 0.05, FONDO - 0.08, trofeosG));
for (let i = 0; i < 3; i++) peanas.push(rbox(0.08, 0.035, 0.08, 0.01, mat(0x1E1B2E, { r: 0.4 }), TROFEOS.x0 + 0.17 + i * 0.28, TROFEOS.y + 0.03, FONDO - 0.09));
// v0.2.5 (biblia): sin placa «Logros · v0.3»: la balda vacía se entiende sola
// el interruptor de la luz de techo, junto a la boca del pasillo
const interruptorPared = rbox(0.08, 0.08, 0.012, 0.006, mat(0xEEECF7, { r: 0.5 }), 0.15, 1.1, FONDO - 0.006);
const teclaPared = rbox(0.03, 0.045, 0.008, 0.004, mat(0xFAFAF7, { r: 0.4 }), 0.15, 1.1, FONDO - 0.014);

/* ---------- el rincón de juegos (E55, E56-2, E56-3): el zapatero blanco, la PS5 Pro, dos DualSense y la tele en su brazo ---------- */
const MUEBLE_TV = { x0: 0.88, x1: 1.25, z0: 0.64, z1: 1.54, alto: 0.55 };   // v0.2.7: detrás de la cajonera (foto 07)
const rinconG = new THREE.Group(); rinconG.userData.quieto = true; scene.add(rinconG);
{
  const cx = (MUEBLE_TV.x0 + MUEBLE_TV.x1) / 2, cz = (MUEBLE_TV.z0 + MUEBLE_TV.z1) / 2, w = MUEBLE_TV.x1 - MUEBLE_TV.x0, d = MUEBLE_TV.z1 - MUEBLE_TV.z0;
  // v0.2.4 (E59-8): hueco por dentro (antes era un bloque macizo): techo, suelo, costados, fondo y una balda
  const B = mat(0xEEECF7, { r: 0.55 }), dentro = mat(0xD8D5E6, { r: 0.8 }), A = MUEBLE_TV.alto;
  rbox(w, 0.025, d, 0.006, B, cx, A - 0.0125, cz, rinconG); box(w, 0.04, d, B, cx, 0.02, cz, rinconG);
  box(w, A, 0.018, B, cx, A / 2, MUEBLE_TV.z0 + 0.009, rinconG); box(w, A, 0.018, B, cx, A / 2, MUEBLE_TV.z1 - 0.009, rinconG);
  box(0.012, A, d, dentro, MUEBLE_TV.x1 - 0.006, A / 2, cz, rinconG); box(w - 0.03, 0.016, d - 0.04, dentro, cx + 0.01, 0.27, cz, rinconG);
}
// las dos puertas, cada una con su bisagra en el canto de fuera (se abren hacia el cuarto)
const zapateroPuertas = [-1, 1].map(s => {
  const d = MUEBLE_TV.z1 - MUEBLE_TV.z0, p = new THREE.Group(); p.position.set(MUEBLE_TV.x0 - 0.004, 0, s < 0 ? MUEBLE_TV.z0 + 0.012 : MUEBLE_TV.z1 - 0.012); scene.add(p);
  const hoja = rbox(0.012, MUEBLE_TV.alto - 0.06, d / 2 - 0.02, 0.004, mat(0xFAFAF7, { r: 0.5 }), 0, MUEBLE_TV.alto / 2, -s * (d / 4 - 0.01), p);
  const tirador = rbox(0.012, 0.1, 0.012, 0.004, mat(0x8E8AA3, { m: 0.5, r: 0.35 }), -0.01, MUEBLE_TV.alto / 2 + 0.08, -s * (d / 2 - 0.07), p);
  return { p, hoja, tirador, s, abierta: 0 };
});
// dentro: abajo, dos pares de zapatillas; arriba, la caja de los juegos con tres cajas de pie
const zapateroDentro = new THREE.Group(); zapateroDentro.userData.quieto = true; scene.add(zapateroDentro);
[[MUEBLE_TV.z0 + 0.17, 0x2E2A42, 0xA99EF5]].forEach(([z, c, cc]) => [-0.045, 0.045].forEach(dz => {
  rbox(0.26, 0.05, 0.085, 0.025, mat(c, { r: 0.7 }), 1.07, 0.075, z + dz, zapateroDentro); box(0.27, 0.015, 0.09, mat(cc, { r: 0.6 }), 1.07, 0.048, z + dz, zapateroDentro);
}));
/* v0.2.7 (foco 6.1, boceto 04): las botas de baloncesto, en la balda de abajo: de caña alta, negras con detalles en dorado (Sergio), sin marcas.
   El llavero de la pelota, dentro de una, llega con la historia. Se observan agachado */
const BOTAS = { cuerpo: 0x1A1824, suela: 0x141221, detalle: 0xC9A24B };   // Sergio (7 nov): negras, con detalles en dorado
const botasG = new THREE.Group(); botasG.position.set(1.06, 0.04, MUEBLE_TV.z0 + 0.42); scene.add(botasG);
[-0.055, 0.055].forEach(dz => { const b = new THREE.Group(); b.position.z = dz; botasG.add(b);
  // v0.2.7 (Sergio, 7 nov): negras. BOTAS.detalle es el color de los detalles (la suela y el refuerzo del talón)
  rbox(0.27, 0.035, 0.1, 0.012, mat(BOTAS.suela, { r: 0.6 }), 0, 0.018, 0, b);                                    // la suela
  rbox(0.25, 0.06, 0.092, 0.03, mat(BOTAS.cuerpo, { r: 0.5 }), 0.005, 0.064, 0, b);                                // el pie
  rbox(0.11, 0.13, 0.088, 0.03, mat(BOTAS.cuerpo, { r: 0.5 }), 0.075, 0.145, 0, b);                                // la caña, atrás (hacia la pared)
  for (let k = 0; k < 4; k++) box(0.004, 0.003, 0.05, mat(0x3A3552), -0.02 + k * 0.022, 0.096 + k * 0.012, 0, b);   // los cordones
  const oro = mat(BOTAS.detalle, { r: 0.3, m: 0.6 });
  box(0.03, 0.06, 0.094, oro, 0.128, 0.16, 0, b);                                                                // el refuerzo del talón, dorado
  box(0.272, 0.006, 0.102, oro, 0, 0.037, 0, b);                                                                  // el filo dorado de la suela
  box(0.112, 0.008, 0.09, oro, 0.075, 0.212, 0, b); });                                                          // el borde de la caña, dorado
// v0.2.6.1 (Sergio): la caja de los juegos se coge (sale del zapatero a la mano), así que va en su propio grupo, que no se junta
const cajaJuegosG = new THREE.Group(); cajaJuegosG.position.set(1.08, 0.37, MUEBLE_TV.z0 + 0.65); scene.add(cajaJuegosG);
const cajaJuegos = rbox(0.24, 0.18, 0.3, 0.008, mat(0xC9A67A, { r: 0.85 }), 0, 0, 0, cajaJuegosG);
const juegosCajas = [0x5B4BDB, 0x16794B, 0xFF6B4A].map((c, i) => { const m = rbox(0.17, 0.2, 0.015, 0.003, mat(c, { r: 0.5 }), 0, 0.05, -0.08 + i * 0.05, cajaJuegosG); return m; });
/* La PS5 Pro tumbada (boceto 04; medidas aproximadas 388 × 216 × 89 mm): dos tapas blancas curvas, el cuerpo negro
   y la franja central negra con sus tres rayas. Sin logotipos ni marcas. El lado largo va a lo largo de la pared. */
const consola = new THREE.Group(); consola.userData.quieto = true; consola.position.set(1.06, MUEBLE_TV.alto + 0.012, MUEBLE_TV.z0 + 0.6); consola.rotation.y = Math.PI / 2; scene.add(consola);
const PS5 = { L: 0.388, D: 0.216, H: 0.089 };
const consolaCuerpo = rbox(PS5.L - 0.03, PS5.H - 0.03, PS5.D - 0.03, 0.01, mat(0x141221, { r: 0.4 }), 0, PS5.H / 2, 0, consola);
{
  // una tapa: un perfil curvo (más grueso en el centro) extruido a lo ancho
  const perfil = new THREE.Shape(); perfil.moveTo(-PS5.L / 2, 0); perfil.lineTo(PS5.L / 2, 0); perfil.lineTo(PS5.L / 2, 0.008); perfil.quadraticCurveTo(0, 0.026, -PS5.L / 2, 0.008); perfil.closePath();
  const geo = new THREE.ExtrudeGeometry(perfil, { depth: PS5.D, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 12 }); geo.translate(0, 0, -PS5.D / 2);
  const blanco = mat(0xFAFAF7, { r: 0.35 });
  const arriba = new THREE.Mesh(geo, blanco); arriba.position.y = PS5.H - 0.018; consola.add(arriba);
  const abajo = new THREE.Mesh(geo, blanco); abajo.rotation.x = Math.PI; abajo.position.y = 0.018; consola.add(abajo);
  // la franja central negra y sus tres rayas, en las dos tapas
  [PS5.H + 0.008, -0.002].forEach(y => { box(0.052, 0.006, PS5.D + 0.008, mat(0x1E1B2E, { r: 0.4 }), 0, y, 0, consola); [-0.015, 0, 0.015].forEach(x => box(0.006, 0.007, PS5.D + 0.009, mat(0x0E0C16, { r: 0.3 }), x, y, 0, consola)); });
  box(PS5.L - 0.06, 0.01, PS5.D - 0.08, mat(0xEEECF7, { r: 0.5 }), 0, -0.012, 0, consola);                     // la peana
}
const consolaLed = box(0.03, 0.004, 0.004, mat(0x3A3552, { e: 0x9CC3FF, ei: 0 }), PS5.L / 2 - 0.03, PS5.H / 2, PS5.D / 2 - 0.004, consola);
// dos DualSense: uno blanco (centro negro) y otro negro (boceto 04)
function creaMando(cuerpoC, centroC) {
  const g = new THREE.Group(); g.userData.quieto = true;
  const s = new THREE.Shape(), k = 0.001;   // el contorno de arriba, en milímetros (16 cm de ancho)
  s.moveTo(-60 * k, 32 * k); s.quadraticCurveTo(0, 44 * k, 60 * k, 32 * k); s.quadraticCurveTo(80 * k, 28 * k, 78 * k, 4 * k); s.lineTo(70 * k, -50 * k);
  s.quadraticCurveTo(66 * k, -66 * k, 50 * k, -62 * k); s.quadraticCurveTo(36 * k, -34 * k, 0, -30 * k); s.quadraticCurveTo(-36 * k, -34 * k, -50 * k, -62 * k);
  s.quadraticCurveTo(-66 * k, -66 * k, -70 * k, -50 * k); s.lineTo(-78 * k, 4 * k); s.quadraticCurveTo(-80 * k, 28 * k, -60 * k, 32 * k);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 3, curveSegments: 10 }); geo.rotateX(-Math.PI / 2);
  const cuerpo = new THREE.Mesh(geo, mat(cuerpoC, { r: 0.4 })); g.add(cuerpo);
  const centro = rbox(0.07, 0.008, 0.045, 0.006, mat(centroC, { r: 0.35 }), 0, 0.03, -0.01, g);
  rbox(0.05, 0.004, 0.028, 0.004, mat(cuerpoC, { r: 0.3 }), 0, 0.035, -0.016, g);                               // el panel táctil
  [-0.022, 0.022].forEach(x => { cyl(0.009, 0.009, 0.012, mat(0x1E1B2E, { r: 0.5 }), x, 0.034, 0.012, g, 14); });   // las palancas
  [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b]) => { cyl(0.004, 0.004, 0.004, mat(0x5A566E, { r: 0.4 }), 0.055 + a * 0.009, 0.032, -0.005 + b * 0.009, g, 10); box(0.006, 0.004, 0.006, mat(0x5A566E, { r: 0.4 }), -0.055 + a * 0.009, 0.032, -0.005 + b * 0.009, g); });
  return { g, cuerpo };
}
const mandoBlanco = creaMando(0xFAFAF7, 0x1E1B2E), mandoNegro = creaMando(0x2A2738, 0x141221);
const mandoG = mandoBlanco.g; mandoG.position.set(1.0, MUEBLE_TV.alto + 0.012, MUEBLE_TV.z0 + 0.2); mandoG.rotation.y = -Math.PI / 2 + 0.35; scene.add(mandoG);
mandoNegro.g.position.set(1.1, MUEBLE_TV.alto + 0.012, MUEBLE_TV.z0 + 0.12); mandoNegro.g.rotation.y = -Math.PI / 2 - 0.2; scene.add(mandoNegro.g);
const mandoCuerpo = mandoBlanco.cuerpo;
const teleTex = texFrom(960, 544);
const TELE = v3(1.02, 1.5, (MUEBLE_TV.z0 + MUEBLE_TV.z1) / 2);
const teleG = new THREE.Group(); teleG.position.copy(TELE); teleG.rotation.y = -Math.PI / 2; scene.add(teleG);
const teleMarco = rbox(0.98, 0.57, 0.04, 0.01, mat(0x141221, { r: 0.35 }), 0, 0, -0.02, teleG);
const telePantalla = plano(0.95, 0.54, new THREE.MeshBasicMaterial({ map: teleTex, toneMapped: false }), 0, 0, 0.0015, 0, 0, teleG);
box(0.03, 0.18, 0.12, mat(0x1E1B2E, { m: 0.4 }), SALA.x1 - 0.015, 1.5, TELE.z); box(0.2, 0.03, 0.03, mat(0x1E1B2E, { m: 0.4 }), SALA.x1 - 0.12, 1.5, TELE.z);
const teleLuz = new THREE.PointLight(0x9CC3FF, 0, 2.5, 2); teleLuz.position.set(0.8, 1.5, TELE.z); scene.add(teleLuz);


/* ---------- la silla de oficina con ruedas (E44): gira contigo y se aparta al levantarte ---------- */
const silla = new THREE.Group(); silla.position.set(0, 0, 0.45); scene.add(silla);
const sillaGiro = new THREE.Group(); silla.add(sillaGiro);   // la parte de arriba (gira); la estrella de abajo no
{
  const negro = mat(0x16141F, { r: 0.7 }), gris = mat(0x2E2A42, { r: 0.5, m: 0.3 }), cromo = mat(0x8E8AA3, { m: 0.7, r: 0.3 });
  for (let k = 0; k < 5; k++) {
    const a = k * Math.PI * 2 / 5, pata = rbox(0.3, 0.025, 0.04, 0.01, gris, Math.cos(a) * 0.15, 0.065, Math.sin(a) * 0.15, silla); pata.rotation.y = -a;
    const r = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), negro); r.position.set(Math.cos(a) * 0.29, 0.027, Math.sin(a) * 0.29); silla.add(r);
  }
  cyl(0.025, 0.025, 0.36, cromo, 0, 0.26, 0, silla);
  rbox(0.5, 0.08, 0.48, 0.04, negro, 0, 0.47, 0, sillaGiro);                       // asiento
  const respaldo = rbox(0.46, 0.6, 0.07, 0.05, negro, 0, 0.86, 0.24, sillaGiro); respaldo.rotation.x = -0.12;
  rbox(0.08, 0.2, 0.06, 0.02, gris, 0, 0.58, 0.23, sillaGiro);
  [-0.27, 0.27].forEach(x => { rbox(0.03, 0.18, 0.03, 0.01, gris, x, 0.58, 0.02, sillaGiro); rbox(0.06, 0.03, 0.26, 0.012, negro, x, 0.68, 0.0, sillaGiro); });
}

/* ---------- reloj de pared con la hora de Canarias (o la que pongas, E52) ---------- */
const RELOJ = { x: 1.03, y: 1.85, z: SALA.z0 };
const relojG = new THREE.Group(); relojG.position.set(RELOJ.x, RELOJ.y, RELOJ.z + 0.02); scene.add(relojG);
const esferaTex = texFrom(256, 256, (c, w, h) => {
  c.fillStyle = '#FAFAF7'; c.beginPath(); c.arc(128, 128, 126, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#1E1B2E'; c.font = '600 30px ' + DISP; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i), 128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); }
  c.fillStyle = '#8E8AA3'; c.font = '500 15px ' + BODY; c.fillText('Canarias', 128, 168);
});
const relojCaja = cyl(0.12, 0.12, 0.03, mat(0x1E1B2E, { r: 0.4 }), 0, 0, 0, relojG, 40); relojCaja.rotation.x = Math.PI / 2;
const esfera = plano(0.22, 0.22, new THREE.MeshStandardMaterial({ map: esferaTex, roughness: 0.5 }), 0, 0, 0.016, 0, 0, relojG);
const aguja = (l, a, color) => { const g = new THREE.Group(); g.position.z = 0.019 + a; relojG.add(g); box(a > 0.002 ? 0.004 : 0.008, l, 0.002, mat(color), 0, l / 2 - 0.012, 0, g); return g; };
const agujaH = aguja(0.058, 0, 0x1E1B2E), agujaM = aguja(0.085, 0.002, 0x1E1B2E), agujaS = aguja(0.09, 0.004, 0xFF6B4A);
