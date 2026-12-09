/* ===================== 04 · objetos =====================
   El registro de objetos (qué se puede tocar, cómo se llama, qué hace) y los
   objetos que se cogen: discos en su estuche, USB en el portalápices, carpetas
   en el cajón, libros en la cajonera y el altillo, el manual en la mesa, y la taza con su vapor. */
const objetos = new Map(), pickables = [];
function mats(m) { return Array.isArray(m.material) ? m.material : [m.material]; }
/* registrar(clave, {nombre, mallas, raiz, movil, alClic, alUsar, alArrastrar, insp, activo}) */
function registrar(clave, o) {
  o.clave = clave;
  o.activo = o.activo || (() => gesto.estado === 'libre');
  objetos.set(clave, o);
  o.mallas.forEach(m => {
    m.userData.clave = clave; pickables.push(m);
    m.material = Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone();
    mats(m).forEach(x => { if (x.emissive) { x.userData.e0 = x.emissive.getHex(); x.userData.ei0 = x.emissiveIntensity; } });
  });
  if (o.raiz) guardaCasa(o);
  return o;
}
function guardaCasa(o) { const r = o.raiz; o.casa = { padre: r.parent, pos: r.position.clone(), quat: r.quaternion.clone() }; }
// Brillo coral al pasar por encima (k = 0 apaga, 1 = resaltado normal, más = zona de destino)
function brillo(mallas, k, color = 0xFF6B4A) {
  mallas.forEach(m => mats(m).forEach(x => {
    if (!x.emissive) return;
    if (k <= 0) { x.emissive.setHex(x.userData.e0 ?? 0); x.emissiveIntensity = x.userData.ei0 ?? 0; }
    else { x.emissive.setHex(color); x.emissiveIntensity = Math.max(0.22 * k, x.userData.ei0 ?? 0); }
  }));
}

/* ---------- discos (simulacros) en su archivador de metacrilato (E43) ----------
   Antes, una caja morada con tapa opaca que no se entendía. Ahora: paredes transparentes, frente opaco con su
   rótulo y la tapa transparente con bisagra atrás. Boceto: material/v0.2.2/bocetos/03-caja-cd-y-usb.svg */
/* v0.2.7.1 (Sergio: «los discos y los simuladores iban a estar dentro de un cajón»): fuera de la mesa. Van en el tercer cajón
   de la cajonera (12 cm de alto), así que el archivador alto con tapa ya no cabe: ahora es una bandeja baja de cuatro huecos
   redondos, con el rótulo en el canto de delante, y los discos tumbados con la etiqueta hacia arriba (el cajón hace de tapa).
   Los USB, al lado, tumbados en su bandeja de cuatro ranuras. Al cogerlos suben en vertical por delante de la mesa (el cajón
   abierto deja la bandeja a 9 cm del canto del tablero) y vuelven por el mismo camino; si el cajón está cerrado, se abre. */
const ESTUCHE = v3(-0.07, 0, -0.17);   // en el cajón (coordenadas del cajón)
const estuche = new THREE.Group(); estuche.position.set(ESTUCHE.x, cajonCablesC.suelo, ESTUCHE.z); cajonCables.add(estuche);
const acriM = new THREE.MeshStandardMaterial({ color: 0xC9E3F5, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false });
const estM = mat(0x2E2A42, { r: 0.6 });
const rotuloTex = texFrom(256, 40, (c, w, h) => { c.fillStyle = '#2E2A42'; c.fillRect(0, 0, w, h); c.fillStyle = '#FAFAF7'; c.font = '600 24px ' + DISP; c.textAlign = 'center'; c.fillText('SIMULACROS', w / 2, 28); });
const estBase = box(0.27, 0.01, 0.27, estM, 0, 0.005, 0, estuche);
[-1, 1].forEach(k => { box(0.27, 0.022, 0.006, estM, 0, 0.011, -k * 0.132, estuche); box(0.006, 0.022, 0.27, estM, k * 0.132, 0.011, 0, estuche); });
box(0.258, 0.012, 0.004, estM, 0, 0.016, 0, estuche); box(0.004, 0.012, 0.258, estM, 0, 0.016, 0, estuche);   // los separadores
const estFrente = plano(0.27, 0.022, new THREE.MeshLambertMaterial({ map: rotuloTex }), 0, 0.011, 0.1355, 0, 0, estuche);   // el rótulo, en el canto de delante
const tapaEst = new THREE.Group(); estuche.add(tapaEst);   // (ya no tiene tapa: el cajón la hace; se queda para no romper tapaEstuche)
const tapaMesh = box(0.001, 0.001, 0.001, acriM.clone(), 0, 0, 0, tapaEst); tapaMesh.visible = false;
const discos = [];
// la tapa de un cilindro pone la «v» de lado: se gira el lienzo 90° para que la franja quede arriba (v0.2.2)
function giraTex(t) { t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; return t; }
// v0.2.3 (fallo 25): la etiqueta es un CÍRCULO (la tapa del cilindro): todo el texto va dentro de un radio de 104 px de
// 128 (con margen), centrado y ajustado a su ancho en esa altura; la franja de color es un casquete del círculo, no una
// banda que se corta en las esquinas
function etiquetaDisco(s) {
  return giraTex(texFrom(256, 256, (c, w, h) => {
    c.fillStyle = '#D8D5E6'; c.fillRect(0, 0, w, h);
    c.save(); c.beginPath(); c.arc(128, 128, 124, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#F7F4EA'; c.fillRect(0, 0, w, h);                                                 // etiqueta de papel
    c.fillStyle = s.color; c.fillRect(0, 0, w, 76);                                                 // franja de color (E41), recortada por el círculo
    c.restore();
    const ancho = y => 2 * Math.sqrt(Math.max(0, 104 * 104 - (y - 128) * (y - 128)));               // el ancho que cabe a la altura y
    dibujaIcono(c, s.icono, 70, 30, 30, '#FAFAF7', 2.4);
    c.fillStyle = '#FAFAF7'; c.textAlign = 'left'; cabe(c, s.code, 108, 56, 80, 28, '600', DISP); c.textAlign = 'center';
    c.fillStyle = '#C9C5DC'; c.beginPath(); c.arc(128, 128, 30, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1E1B2E'; c.beginPath(); c.arc(128, 128, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2E2A42'; cabe(c, 'Simulacro', 128, 98, ancho(98) - 8, 30, '700', MANO);
    s.partes.forEach((p, i) => { const y = 184 + i * 26; cabe(c, p[0] + ' · ' + fechaCorta(p[1]), 128, y, ancho(y) - 10, 24, '600', MANO); });
  }));
}
function reversoDisco(s) {
  // el reverso, girado igual que la cara (antes se leía de lado). v0.2.5: a 512 px y escrito alrededor del agujero (la nota de
  // Sergio es más larga: biblia, sección 4); cada línea usa el ancho que cabe en el círculo a su altura
  const t = texFrom(512, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#C9C5DC'); g.addColorStop(0.45, '#E8E6F5'); g.addColorStop(0.55, '#A99EF5'); g.addColorStop(1, '#C9C5DC');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1E1B2E'; c.beginPath(); c.arc(256, 256, 22, 0, Math.PI * 2); c.fill();
    // v0.2.6 (E63-3): la nota de Sergio ya no va escrita aquí (está en la nota de la inspección, NOTAS en 02-datos.js); el
    // reverso lleva un diseño: los surcos de un disco grabado, en el color de su asignatura, con un tramo «quemado» por sesión
    c.lineCap = 'round';
    for (let r = 60; r <= 218; r += 9) { c.strokeStyle = 'rgba(46,42,66,' + (0.05 + 0.04 * ((r / 9) % 2)) + ')'; c.lineWidth = 1.2; c.beginPath(); c.arc(256, 256, r, 0, Math.PI * 2); c.stroke(); }
    s.partes.forEach((p, i) => { const r = 150 + i * 30, a0 = -Math.PI / 2 + i * 0.9; c.strokeStyle = s.color; c.globalAlpha = 0.85 - i * 0.2; c.lineWidth = 16; c.beginPath(); c.arc(256, 256, r, a0, a0 + Math.PI * (1.15 - i * 0.25)); c.stroke(); });
    c.globalAlpha = 1; c.strokeStyle = '#FAFAF7'; c.lineWidth = 3; c.beginPath(); c.arc(256, 256, 96, -0.4, 0.9); c.stroke();
  });
  return giraTex(t);   // la tapa de abajo del cilindro tiene la u y la v en espejo respecto a la de arriba, y al darle la vuelta
}                     // al disco la vista también se refleja: los dos espejos se anulan y basta el mismo giro que la cara
// líneas dentro de un círculo de radio R, saltando el agujero del centro (radio «hueco»): el ancho de cada línea es la cuerda
function escribeEnCirculo(c, texto, cx, cy, R, lh, hueco) {
  const pal = texto.split(' '); let y = cy - R + lh * 1.6, l = '';
  const cuerda = yy => { const d = Math.max(Math.abs(yy - 10 - cy), Math.abs(yy - cy)); return 2 * Math.sqrt(Math.max(0, R * R - d * d)) - 26; };
  const siguienteY = yy => { yy += lh; if (Math.abs(yy - cy - 10) < hueco) yy = cy + hueco + 22; return yy; };
  for (const p of pal) { const t2 = l ? l + ' ' + p : p; if (c.measureText(t2).width > cuerda(y) && l) { c.fillText(l, cx, y); l = p; y = siguienteY(y); } else l = t2; }
  if (l) c.fillText(l, cx, y);
}
function wrapCentro(c, texto, cx, y, maxW, lh) { const pal = texto.split(' '); let l = ''; for (const p of pal) { const t = l ? l + ' ' + p : p; if (c.measureText(t).width > maxW && l) { c.fillText(l, cx, y); l = p; y += lh; } else l = t; } if (l) c.fillText(l, cx, y); }
SIMULACROS.forEach((s, i) => {
  const borde = mat(0xC9C5DC, { r: 0.3, m: 0.6 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.004, 48),
    [borde, new THREE.MeshStandardMaterial({ map: etiquetaDisco(s), roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: reversoDisco(s), roughness: 0.25, metalness: 0.4 })]);
  // v0.2.7.1: tumbado en su hueco de la bandeja, la etiqueta arriba
  m.position.set((i % 2 ? 1 : -1) * 0.065, 0.014, (i < 2 ? 1 : -1) * 0.065); m.rotation.set(0, 0, 0);
  estuche.add(m);
  const o = registrar('disco-' + s.id, {
    nombre: 'Disco de ' + s.code, mallas: [m], raiz: m, movil: true, tipo: 'disco', datos: s, casaArriba: v3(0, 0.55, 0),   // sube por delante de la mesa hasta por encima del tablero
    activo: () => gesto.estado === 'libre' && (cajonCablesM.obj > 0.3 || torre.disco === objetos.get('disco-' + s.id)),
    insp: { dist: 0.3, rot: new THREE.Euler(Math.PI / 2, 0, 0) }
  });
  discos.push(o);
});

/* ---------- USB (simuladores) en su peana (E43, E45): cuatro ranuras de verdad ---------- */
const peanaG = new THREE.Group(); peanaG.position.set(0.13, cajonCablesC.suelo, -0.17); cajonCables.add(peanaG);   // v0.2.7.1: en el cajón, al lado de los discos
const PEANA = v3(0, 0, 0);
const peanaTex = texFrom(128, 40, (c, w, h) => { c.fillStyle = '#2E2A42'; c.fillRect(0, 0, w, h); c.fillStyle = '#FAFAF7'; c.font = '600 17px ' + DISP; c.textAlign = 'center'; c.fillText('SIMULADORES', w / 2, 27); });
const peanaM = mat(0x2E2A42, { r: 0.5 });
const vaso = box(0.12, 0.012, 0.2, peanaM, 0, 0.006, 0, peanaG);
for (let i = 0; i < 4; i++) box(0.03, 0.002, 0.078, mat(0x0E0C16), (i % 2 ? 1 : -1) * 0.028, 0.0125, (i < 2 ? 1 : -1) * 0.045, peanaG);   // las ranuras
plano(0.12, 0.012, new THREE.MeshLambertMaterial({ map: peanaTex }), 0, 0.006, 0.1005, 0, 0, peanaG);
const usbs = [];
SIMULADORES.forEach((s, i) => {
  const g = new THREE.Group();
  const cuerpo = box(0.024, 0.07, 0.01, mat(new THREE.Color(s.color).getHex(), { r: 0.55 }), 0, 0, 0, g);
  const conector = box(0.013, 0.016, 0.0055, mat(0xC9C5DC, { m: 0.8, r: 0.3 }), 0, -0.04, 0, g);
  const pegTex = texFrom(64, 192, (c, w, h) => { c.fillStyle = '#F7F4EA'; c.fillRect(0, 0, w, h); dibujaIcono(c, s.icono, 14, 8, 36, '#2E2A42', 2.4); c.save(); c.translate(w / 2, h / 2 + 22); c.rotate(-Math.PI / 2); c.fillStyle = '#2E2A42'; c.font = '700 26px ' + BODY; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.corto, 0, 2); c.restore(); });
  const pegatina = plano(0.019, 0.052, new THREE.MeshStandardMaterial({ map: pegTex, roughness: 0.8 }), 0, 0.004, 0.0052, 0, 0, g);
  g.position.set((i % 2 ? 1 : -1) * 0.028, 0.019, (i < 2 ? 1 : -1) * 0.045); g.rotation.x = -Math.PI / 2;   // v0.2.7.1: tumbado en su ranura, la pegatina arriba
  peanaG.add(g);
  usbs.push(registrar('usb-' + s.id, {
    nombre: 'USB · ' + s.nombre, mallas: [cuerpo, conector, pegatina], raiz: g, movil: true, tipo: 'usb', datos: s, casaArriba: v3(0, 0.55, 0),
    activo: () => gesto.estado === 'libre' && (cajonCablesM.obj > 0.3 || torre.usb === objetos.get('usb-' + s.id)),
    insp: { dist: 0.2, rot: new THREE.Euler(0, 0, 0) }
  }));
});

/* ---------- carpetas de pie en el cajón de archivo de la cajonera (E45, fallo 4) ----------
   Tumbadas una encima de otra, al sacar una del medio atravesaba las de arriba. De pie, cada una sale en vertical. */
const Q_CARPETA_PIE = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
const carpetas = [];
function portadaCarpeta(f) {
  return texFrom(512, 380, (c, w, h) => {
    c.fillStyle = f.color; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.07)'; for (let x = 0; x < w; x += 14) c.fillRect(x, 0, 1, h);
    // la etiqueta va en el borde de delante (arriba del lienzo = +z): es lo que asoma en el cajón
    c.fillStyle = '#F7F4EA'; rr(c, 16, 6, w - 32, 46, 8); c.fill();
    c.fillStyle = '#1E1B2E'; c.font = '600 34px ' + DISP; c.fillText(f.nombre, 30, 41);
    c.fillStyle = '#5A566E'; c.font = '700 32px ' + MANO; c.textAlign = 'right'; c.fillText(f.n ? f.n + ' apuntes' : 'sale el ' + f.sale, w - 30, 41); c.textAlign = 'left';
    dibujaIcono(c, f.icono, w - 150, 90, 100, 'rgba(250,250,247,.9)', 2);                                // icono propio (E41)
    c.fillStyle = 'rgba(250,250,247,.9)'; c.font = '600 60px ' + DISP; c.fillText(f.nombre, 40, 250);
    c.fillStyle = 'rgba(250,250,247,.7)'; c.font = '500 26px ' + BODY; c.fillText('Apuntes · Sergio Medina', 40, 300);
  });
}
function hojaCarpeta(f) {
  return texFrom(512, 372, (c, w, h) => {
    c.fillStyle = '#FBFAF4'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(47,95,208,.18)'; for (let y = 70; y < h; y += 30) c.fillRect(24, y, w - 48, 2);
    c.fillStyle = '#C2362B'; c.fillRect(56, 0, 2, h);
    c.fillStyle = '#1E1B2E'; c.font = '600 34px ' + DISP; c.fillText('Apuntes de ' + f.nombre, 72, 52);
    c.fillStyle = '#2E2A42'; c.font = '600 30px ' + MANO;
    const l = f.n ? [f.n + ' artículos en cada idioma', 'teoría, práctica y ejercicios', 'con chuletario y cuestionario'] : ['Ya está escrita y programada.', 'Sale el ' + f.sale + '.'];
    l.forEach((t, i) => c.fillText(t, 72, 116 + i * 30));
    if (f.url) {
      c.fillStyle = '#4638B8'; c.font = '700 28px ' + MANO; c.fillText('Léelos en:', 72, 236);
      c.font = '600 21px ' + BODY; c.fillText(f.dir, 72, 270);
      c.fillRect(72, 276, c.measureText(f.dir).width, 2);
    }
  });
}
CARPETAS.forEach((f, i) => {
  const g = new THREE.Group();
  // de pie, una detrás de otra, con la pestaña arriba (escalonadas a izquierda y derecha para que se lean todas)
  g.position.set(-0.03 + (i % 3) * 0.03, -0.015, -0.08 - i * 0.036); g.quaternion.copy(Q_CARPETA_PIE); drawer.add(g);   // v0.2.7: el cajón de archivo es el de abajo (27 cm)
  const tapaTrasera = box(0.3, 0.003, 0.2, mat(new THREE.Color(f.color).getHex(), { r: 0.75 }), 0, 0.0015, 0, g);
  const hoja = plano(0.28, 0.182, new THREE.MeshStandardMaterial({ map: hojaCarpeta(f), roughness: 0.9 }), 0.004, 0.0034, 0, -Math.PI / 2, 0, g);
  const bisagra = new THREE.Group(); bisagra.position.set(-0.15, 0.0045, 0); g.add(bisagra);
  const fM = mat(new THREE.Color(f.color).getHex(), { r: 0.75 });
  const tapa = box(0.3, 0.003, 0.2, [fM, fM, new THREE.MeshStandardMaterial({ map: portadaCarpeta(f), roughness: 0.75 }), fM, fM, fM], 0.15, 0.0015, 0, bisagra);
  // la pestaña, que asoma por arriba (un plano que en el cajón mira a la silla)
  const pestTex = texFrom(160, 48, (c, w, h) => { c.fillStyle = '#F7F4EA'; rr(c, 2, 2, w - 4, h - 4, 8); c.fill(); c.strokeStyle = f.color; c.lineWidth = 5; c.stroke(); c.fillStyle = '#1E1B2E'; c.font = '600 24px ' + DISP; c.textAlign = 'center'; c.fillText(f.nombre.slice(0, 9), w / 2, 33); });
  const pestana = plano(0.08, 0.024, new THREE.MeshStandardMaterial({ map: pestTex, roughness: 0.8, side: THREE.DoubleSide }), -0.09 + (i % 3) * 0.09, 0, 0.112, Math.PI / 2, 0, g);
  carpetas.push(registrar('carpeta-' + f.id, {
    nombre: 'Carpeta de ' + f.nombre, mallas: [tapa, tapaTrasera, pestana], raiz: g, movil: true, tipo: 'carpeta', datos: f, bisagra, hoja, casaArriba: v3(0, 0.42, 0), lugar: 'mesa',
    insp: { dist: 0.42, rot: new THREE.Euler(Math.PI / 2 - 0.05, 0, 0) },
    activo: () => gesto.estado === 'libre' && cajonAbierto()
  }));
});

/* ---------- libros y manual en la estantería ---------- */
const libros = [];
function lomoTex(b) {
  return texFrom(96, 512, (c, w, h) => {
    const fondo = b.manual ? '#F7F1D9' : (b.curso === 2 ? '#2E2A42' : b.color), claro = b.manual ? '#1E1B2E' : (b.curso === 2 ? b.acento : '#FAFAF7');
    c.fillStyle = fondo; c.fillRect(0, 0, w, h);
    dibujaIcono(c, b.manual ? 'libro' : b.icono, 22, 20, 52, claro, 2.4);
    c.fillStyle = b.manual ? '#C93F22' : claro; c.fillRect(0, h - (b.curso === 2 ? 74 : 66), w, b.curso === 2 ? 16 : 6);
    c.save(); c.translate(w / 2, h / 2 + 10); c.rotate(-Math.PI / 2); c.fillStyle = claro;
    c.font = (b.manual ? '600 40px ' : '600 46px ') + DISP; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.manual ? 'Manual' : b.code, 0, 0); c.restore();
  });
}
function portadaTex(b) {
  // E41: portada propia por asignatura (boceto 04): curso, icono en su círculo, código grande, tema y firma
  return texFrom(512, 720, (c, w, h) => {
    if (b.manual) {
      c.fillStyle = '#F7F1D9'; c.fillRect(0, 0, w, h);
      dibujaIcono(c, 'libro', 44, 90, 120, '#2E2A42', 1.6);
      c.fillStyle = '#1E1B2E'; c.font = '600 64px ' + DISP; c.fillText('Manual', 44, 330); c.fillText('del cuarto', 44, 400);
      c.fillStyle = '#C93F22'; c.fillRect(44, 430, 120, 8);
      c.fillStyle = '#5A566E'; c.font = '500 28px ' + BODY; c.fillText('Cómo se usa todo', 44, 490); c.fillText('lo que hay en mi cuarto', 44, 528);
      c.font = '700 40px ' + MANO; c.fillStyle = '#2E2A42'; c.fillText('Léeme primero', 44, h - 60); return;
    }
    const fondo = b.curso === 2 ? '#2E2A42' : b.color, claro = b.curso === 2 ? b.acento : '#FAFAF7';
    c.fillStyle = fondo; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 1);
    c.fillStyle = claro; c.font = '600 26px ' + BODY; c.fillText(b.curso + 'º · GCID', 44, 74); c.globalAlpha = 0.6; c.fillRect(44, 92, w - 88, 3); c.globalAlpha = 1;
    c.strokeStyle = claro; c.globalAlpha = 0.35; c.lineWidth = 4; c.beginPath(); c.arc(w / 2, 250, 108, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
    dibujaIcono(c, b.icono, w / 2 - 70, 180, 140, claro, 2.2);
    c.fillStyle = claro; c.font = '600 104px ' + DISP; c.fillText(b.code, 44, 490);
    c.font = '500 32px ' + DISP; wrap(c, b.sub, 44, 540, w - 88, 40);
    c.globalAlpha = 0.85; c.font = '500 22px ' + BODY; c.fillText('Sergio Medina · SergioLearns', 44, h - 46); c.globalAlpha = 1;
  });
}
function contraTex(b) {
  return texFrom(512, 720, (c, w, h) => {
    c.fillStyle = b.manual ? '#F2EBCF' : (b.curso === 2 ? '#26223A' : b.color); c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, 0, w, h);
    c.fillStyle = b.manual ? '#2E2A42' : '#FAFAF7'; c.font = '600 30px ' + DISP; c.fillText(b.manual ? 'Antes de empezar' : '¿Sabías que…?', 44, 110);
    c.font = '400 28px ' + BODY; wrap(c, b.manual ? 'Todo se hace con las manos: coger, girar, arrastrar y soltar. Si te pierdes, Esc te devuelve a tu silla.' : b.curiosidad, 44, 170, w - 88, 40);
    c.fillStyle = b.manual ? '#5A566E' : 'rgba(250,250,247,.75)'; c.font = '500 24px ' + BODY; c.fillText('sergiolearns.com', 44, h - 60);
  });
}
/* v0.2.7 (E69, ronda del 7 nov, boceto 03): sin estantería. Los libros de 1º, tumbados en el primer cajón de la cajonera, en dos
   filas de dos (con el cajón fuera del todo, 0,60 m, quedan fuera del tablero y salen hacia arriba); el manual, tumbado en la
   mesa, a la derecha; los de 2º, en pila en el altillo, junto a la caja de las versiones, con el lomo hacia el cuarto. */
const ALTILLO_PILA = { x: PASILLO.x0 + 0.54, z: PASILLO.z0 + 0.3, y: PASILLO.alto + 0.041, fuera: v3(0, 0.004, -0.34) };
const pilaY = { y: ALTILLO_PILA.y }, PILA_X = ALTILLO_PILA.x, PILA_Z = ALTILLO_PILA.z;
const PILA = [];   // los libros de 2º, de abajo arriba (fallo 27)
let librosEnCajon = 0;
function creaLibro(b) {
  const t = b.manual ? 0.034 : 0.045 + (b.code.length % 3) * 0.006, hgt = b.manual ? 0.21 : (b.curso === 2 ? 0.22 + (b.code.length % 2) * 0.02 : 0.25 + (b.code.charCodeAt(2) % 3) * 0.01), d = b.manual ? 0.15 : 0.17;
  const g = new THREE.Group();
  const colorCuerpo = b.manual ? 0xF7F1D9 : (b.curso === 2 ? 0x2E2A42 : new THREE.Color(b.color).getHex());
  const bodyM = mat(colorCuerpo, { r: 0.7 });
  const bloque = box(t - 0.01, hgt - 0.012, d - 0.008, mat(0xF2F0F8, { r: 0.9 }), 0, 0, -0.002, g);
  const trasera = box(0.005, hgt, d, bodyM, -t / 2 + 0.0025, 0, 0, g);
  const contra = plano(d, hgt, new THREE.MeshStandardMaterial({ map: contraTex(b), roughness: 0.7 }), -t / 2 - 0.0002, 0, 0, 0, -Math.PI / 2, g);
  const lomo = plano(t, hgt, new THREE.MeshStandardMaterial({ map: lomoTex(b), roughness: 0.7 }), 0, 0, d / 2 + 0.001, 0, 0, g);
  const lomoCaja = box(t, hgt, 0.004, bodyM, 0, 0, d / 2 - 0.0015, g);
  const delantera = box(0.005, hgt, d, bodyM, t / 2 - 0.0025, 0, 0, g);
  const portada = plano(d, hgt, new THREE.MeshStandardMaterial({ map: portadaTex(b), roughness: 0.7 }), t / 2 + 0.0002, 0, 0, 0, Math.PI / 2, g);
  if (b.curso === 2 && !b.manual) {
    // tumbado en la pila del altillo: la portada hacia arriba y el lomo hacia el cuarto (−z)
    g.position.set(PILA_X, pilaY.y + t / 2, PILA_Z);
    g.quaternion.setFromEuler(new THREE.Euler(0, Math.PI + (b.code.length % 3 - 1) * 0.06, Math.PI / 2, 'YXZ'));
    pilaY.y += t + 0.002; scene.add(g);
  } else if (b.manual) {
    // en la mesa, a la derecha, tumbado: la portada arriba y el lomo hacia la silla
    g.position.set(0.525, MESA_Y + t / 2 + 0.001, -0.475); g.quaternion.setFromEuler(new THREE.Euler(0, 0.06, Math.PI / 2, 'YXZ')); scene.add(g);
  } else {
    // en el primer cajón: dos filas de dos, la portada arriba, a lo largo del cajón, y el lomo hacia la derecha
    const k = librosEnCajon++, col = k % 2, fila = Math.floor(k / 2);
    g.position.set(col ? 0.09 : -0.09, cajonLibrosC.suelo + t / 2 + 0.002, -0.145 - fila * 0.28); g.quaternion.setFromEuler(new THREE.Euler(0, Math.PI / 2 + (k % 3 - 1) * 0.03, Math.PI / 2, 'YXZ'));
    cajonLibros.add(g);
  }
  const o = registrar(b.manual ? 'manual' : 'libro-' + b.id, {
    nombre: b.manual ? 'Manual del cuarto' : 'Libro · ' + b.code + (b.estado === 'Pendiente' ? ' (2º curso)' : ''),
    mallas: [lomo, lomoCaja, trasera, delantera, bloque, portada, contra], raiz: g, movil: false, tipo: 'libro', datos: b,
    // v0.2.7: los de 1º y el manual, de la mesa (de pie o sentado, como lo demás de la mesa); los de 2º, del altillo
    lugar: b.curso === 2 && !b.manual ? 'altillo' : 'mesa', alcance: b.curso === 2 && !b.manual ? 1.9 : 1.5,
    // salen hacia arriba (del cajón y de la mesa); los de la pila, hacia el cuarto (sacaDePila)
    salidaLocal: null, casaArriba: b.curso === 2 && !b.manual ? null : v3(0, b.manual ? 0.1 : 0.17, 0), pila: b.curso === 2 && !b.manual,
    activo: b.manual ? undefined : b.curso === 2 ? () => gesto.estado === 'libre' && altilloPuertas.every(P => P.abierta > 0.5) : () => gesto.estado === 'libre' && cajonLibrosM.obj > 0.5,
    dims: { t, h: hgt, d }, tex: { portada: portada.material.map, contra: contra.material.map, color: colorCuerpo },
    insp: { dist: 0.42, rot: new THREE.Euler(0.05, -Math.PI / 2, 0) }
  });
  if (o.pila) PILA.push(o);
  libros.push(o); return o;
}
/* La pila de los libros de 2º (fallo 27). Hasta la física de la v0.4, nada imposible: para sacar uno de abajo, los de
   encima se levantan un poco, el libro sale de lado y los de encima bajan a ocupar su hueco. Al devolverlo, va arriba. */

function alturasPila() { let y = ALTILLO_PILA.y; return PILA.map(b => { const c = y + b.dims.t / 2; y += b.dims.t + 0.002; return c; }); }
async function sacaDePila(o) {
  const i = PILA.indexOf(o); if (i < 0) return;
  const encima = PILA.slice(i + 1);
  if (!encima.length) { PILA.splice(i, 1); return; }
  const y0 = encima.map(b => b.raiz.position.y), p0 = o.raiz.position.clone(), fuera = p0.clone().add(ALTILLO_PILA.fuera);   // v0.2.7: sale hacia el cuarto, por la puerta del altillo
  await anim(reduced ? 1 : 240, e => encima.forEach((b, k) => { b.raiz.position.y = y0[k] + 0.03 * e; }), curva.sale);      // levantas los de encima…
  await anim(reduced ? 1 : 340, e => o.raiz.position.lerpVectors(p0, fuera, e), curva.suave);                              // …sacas el tuyo de lado…
  PILA.splice(i, 1); const ys = alturasPila();
  const y1 = encima.map(b => b.raiz.position.y);
  await anim(reduced ? 1 : 260, e => encima.forEach((b, k) => { b.raiz.position.y = lerp(y1[k], ys[i + k], e); }), curva.rebote);   // …y bajan a su hueco
  encima.forEach((b, k) => { b.casa.pos.y = ys[i + k]; });
}
function ponEnPila(o) {
  if (PILA.includes(o)) return;
  let y = ALTILLO_PILA.y; PILA.forEach(b => { y += b.dims.t + 0.002; });
  o.casa.pos.set(PILA_X, y + o.dims.t / 2, PILA_Z); PILA.push(o);
}
LIBROS.forEach(creaLibro);
const manualObj = creaLibro({ id: 'manual', code: 'Manual', manual: true, curso: 1, name: 'Manual', sub: '', estado: '', url: '', paginas: MANUAL });
// v0.2.7: fuera los libros de relleno de la estantería

/* ---------- taza con su vapor ---------- */
// el posavasos: el sitio fijo de la taza (E45)
const posavasosTex = texFrom(128, 128, (c, w, h) => { c.fillStyle = '#2E2A42'; c.beginPath(); c.arc(64, 64, 63, 0, Math.PI * 2); c.fill(); c.fillStyle = '#FF6B4A'; c.font = '600 30px ' + DISP; c.textAlign = 'center'; c.fillText('s_', 64, 74); });
const posavasos = cyl(0.055, 0.055, 0.005, [mat(0x2E2A42), new THREE.MeshStandardMaterial({ map: posavasosTex, roughness: 0.8 }), mat(0x2E2A42)], 0.6, MESA_Y + 0.0025, -0.1);   // v0.2.4: a la derecha, junto al ratón
const taza = new THREE.Group(); taza.position.set(0.6, MESA_Y + 0.055, -0.1); scene.add(taza);
const tazaTex = texFrom(512, 128, (c, w, h) => {
  c.fillStyle = '#FF6B4A'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#FAFAF7'; c.font = '600 44px ' + DISP; c.fillText('sergio', 150, 80); c.fillStyle = '#1E1B2E'; c.fillText('learns', 150 + c.measureText('sergio').width, 80);
});
const fondoTazaTex = texFrom(128, 128, (c, w, h) => { c.fillStyle = '#F7F4EA'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(46,42,66,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(64, 64, 44, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#FF6B4A'; c.beginPath(); c.arc(64, 64, 20, 0, Math.PI * 2); c.fill(); c.fillStyle = '#F7F4EA'; c.beginPath(); c.arc(64, 64, 9, 0, Math.PI * 2); c.fill(); });   // v0.2.6: lo que ponía («Hecha en Gran Canaria…»), en su nota
const cafeM = mat(0x3B2418, { r: 0.25 });
const tazaCuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.1, 40), [new THREE.MeshStandardMaterial({ map: tazaTex, roughness: 0.45 }), cafeM, new THREE.MeshStandardMaterial({ map: fondoTazaTex, roughness: 0.8 })]);
taza.add(tazaCuerpo);
const asa = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 12, 24, Math.PI), mat(0xFF6B4A, { r: 0.5 })); asa.position.set(0.04, 0, 0); asa.rotation.z = -Math.PI / 2; taza.add(asa);
taza.rotation.y = 2.2;
const vapor = (() => {
  const N = 46, pos = new Float32Array(N * 3), sem = [];
  for (let i = 0; i < N; i++) sem.push([Math.random(), Math.random(), Math.random()]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tex = texFrom(64, 64, (c, w, h) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(240,238,250,.9)'); gr.addColorStop(1, 'rgba(240,238,250,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const m = new THREE.PointsMaterial({ size: 0.03, map: tex, transparent: true, depthWrite: false, opacity: 0.16 });
  // v0.2.4 (E59-2): el vapor había desaparecido. Desde la v0.2.3 el primer dibujo (el del espejo, al cargar) se hace ANTES
  // de que el vapor se mueva por primera vez: three.js calculaba su esfera de recorte con los 46 puntos en (0, 0, 0) y,
  // desde la silla, el origen no se ve, así que el vapor se recortaba siempre. Se mueve cada fotograma: sin recorte
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p);
  return { p, pos, sem, N, espeso: 0 };
})();
// v0.2.1 (E35): el vapor nace en el borde de la taza, esté donde esté y como esté girada: el centro de la boca
// es el punto (0; 0,05; 0) de la taza pasado al mundo, y el vapor sube por el eje vertical del mundo (el calor sube)
const _boca = new THREE.Vector3(), _ejeTaza = new THREE.Vector3(), _bx = new THREE.Vector3(), _bz = new THREE.Vector3();
function corrVapor(t) {
  const { pos, sem, N } = vapor, s = reduced ? 0.4 : t / 1000;
  tazaCuerpo.updateWorldMatrix(true, false);
  _boca.set(0, 0.05, 0).applyMatrix4(tazaCuerpo.matrixWorld);
  _ejeTaza.set(0, 1, 0).transformDirection(tazaCuerpo.matrixWorld);
  // dos ejes del plano de la boca, para repartir el vapor por el círculo del borde
  _bx.set(1, 0, 0).transformDirection(tazaCuerpo.matrixWorld); _bz.crossVectors(_bx, _ejeTaza).normalize();
  const derecha = _ejeTaza.y > 0.2;            // si la taza está boca abajo o tumbada, apenas sale vapor
  const alto = 0.12 + vapor.espeso * 0.1;
  for (let i = 0; i < N; i++) {
    const [a, b, c] = sem[i], f = (b + s * (0.09 + a * 0.05)) % 1;        // de 0 (sale) a 1 (se deshace)
    const ang = c * Math.PI * 2, r = 0.03 * Math.sqrt(a) * (1 - f * 0.5);  // nace dentro del círculo de la boca
    const ox = Math.cos(ang) * r, oz = Math.sin(ang) * r;
    pos[i * 3] = _boca.x + _bx.x * ox + _bz.x * oz + Math.sin(f * 6 + c * 9 + s) * 0.012 * f * 2;
    pos[i * 3 + 1] = _boca.y + _bx.y * ox + _bz.y * oz + f * alto;
    pos[i * 3 + 2] = _boca.z + _bx.z * ox + _bz.z * oz + Math.cos(f * 5 + a * 7) * 0.01 * f * 2;
  }
  vapor.p.geometry.attributes.position.needsUpdate = true;
  vapor.p.material.opacity = (derecha ? 1 : 0.15) * (0.14 + vapor.espeso * 0.22);
  vapor.p.material.size = 0.03 + vapor.espeso * 0.03;
}
const tazaObj = registrar('taza', {
  nombre: 'Taza', mallas: [tazaCuerpo, asa], raiz: taza, movil: true, tipo: 'taza',
  insp: { dist: 0.3, rot: new THREE.Euler(0.15, 0, 0) }
});
