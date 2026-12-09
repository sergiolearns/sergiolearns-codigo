/* ===================== 06 · gestos =====================
   El sistema que usan todos los objetos (diagrama: material/v0.2/bocetos/02):
   LIBRE → ENCIMA → PULSADO → (clic) INSPECCIÓN → E: USAR · Esc: vuelve a su sitio
                            → (arrastre) LLEVAR → zona cerca: brilla → soltar: ENCAJA
   Cada modo especial (libro abierto, pizarra, taza…) se registra con modo(). */
const gesto = { estado: 'cargando', pulsado: null, hover: null, obj: null, arrastre: null };
const modos = {};
function modo(nombre, h) { modos[nombre] = h; }
function cambia(estado) { gesto.estado = estado; rig.bordeListo = false; bus.emit('estado', estado); actualizaPunto(); }
const teclado = { activo: false };   // se usa el teclado (Tab) en vez del ratón

/* ---------- el punto (E03, E40) ----------
   Iconos dibujados a mano en SVG con un solo estilo (crema, contorno tinta, acento coral).
   Fuente y hoja de muestra: material/v0.2.1/scripts/iconos.js y bocetos/05-iconos.svg. */
const ICONOS_PUNTO = (() => {
const T = 'stroke="#141221" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"';
const C = 'fill="#FAFAF7" ' + T, K = 'fill="#FF6B4A" ' + T;
return {
  punto: () => `<circle cx="12" cy="12" r="3.2" ${C}/>`,
  mano: () => [
    `<rect x="7" y="4.6" width="2.9" height="9" rx="1.45" ${C}/>`, `<rect x="9.95" y="3" width="2.9" height="10" rx="1.45" ${C}/>`,
    `<rect x="12.9" y="3.6" width="2.9" height="9.6" rx="1.45" ${C}/>`, `<rect x="15.85" y="5.6" width="2.8" height="8" rx="1.4" ${C}/>`,
    `<rect x="3.4" y="10" width="2.9" height="7" rx="1.45" transform="rotate(-38 4.85 13.5)" ${C}/>`,
    `<path d="M6.6 11.4h12.05v4.3a5.6 5.6 0 0 1-5.6 5.6h-1.2a5.6 5.6 0 0 1-4.9-2.9l-1.1-2z" ${C}/>`,
    `<path d="M10 16.2h4.2" stroke="#FF6B4A" stroke-width="1.5" stroke-linecap="round"/>`].join(''),
  agarre: () => [
    `<rect x="6.6" y="7.6" width="3" height="5.4" rx="1.5" ${C}/>`, `<rect x="9.6" y="6.8" width="3" height="6" rx="1.5" ${C}/>`,
    `<rect x="12.6" y="7" width="3" height="6" rx="1.5" ${C}/>`, `<rect x="15.6" y="7.8" width="2.9" height="5.4" rx="1.45" ${C}/>`,
    `<path d="M6 11.2h12.6v3.9a5.6 5.6 0 0 1-5.6 5.6h-1.4A5.6 5.6 0 0 1 6 15.1z" ${C}/>`,
    `<path d="M6.4 12.6c1.6-.4 3.3.2 4 1.5" fill="none" ${T}/>`].join(''),
  girar: () => [
    `<rect x="8.6" y="8.6" width="6.8" height="6.8" rx="1.4" ${K}/>`,
    `<path d="M4.2 12a7.8 7.8 0 0 1 13.3-5.5" fill="none" stroke="#141221" stroke-width="4.2" stroke-linecap="round"/>`,
    `<path d="M4.2 12a7.8 7.8 0 0 1 13.3-5.5" fill="none" stroke="#FAFAF7" stroke-width="1.8" stroke-linecap="round"/>`,
    `<path d="M19.8 12a7.8 7.8 0 0 1-13.3 5.5" fill="none" stroke="#141221" stroke-width="4.2" stroke-linecap="round"/>`,
    `<path d="M19.8 12a7.8 7.8 0 0 1-13.3 5.5" fill="none" stroke="#FAFAF7" stroke-width="1.8" stroke-linecap="round"/>`,
    `<path d="M15.6 3.6l2.6 2.9-3.8.8z" ${C}/>`, `<path d="M8.4 20.4l-2.6-2.9 3.8-.8z" ${C}/>`].join(''),
  rotulador: (color = '#2F5FD0') => [
    `<path d="M3 21l1.4-4.6 2.9 2.9z" fill="${color}" ${T}/>`,
    `<path d="M4.4 16.4l9.8-9.8 3.2 3.2-9.8 9.8z" ${C}/>`,
    `<path d="M14.2 6.6l2.6-2.6a1.6 1.6 0 0 1 2.3 0l.9.9a1.6 1.6 0 0 1 0 2.3l-2.6 2.6z" fill="${color}" ${T}/>`,
    `<path d="M6.8 14l3.2 3.2" stroke="#141221" stroke-width="1.2"/>`].join(''),
  borrador: () => [
    `<g transform="rotate(-40 12 12)"><rect x="4" y="8" width="16" height="8" rx="1.6" fill="#5B4BDB" ${T}/>`,
    `<path d="M4 9.6A1.6 1.6 0 0 1 5.6 8H9.6v8H5.6A1.6 1.6 0 0 1 4 14.4z" ${C}/></g>`,
    `<path d="M12.4 21.4h7.6" stroke="#FF6B4A" stroke-width="1.6" stroke-linecap="round"/>`].join(''),
  pagina: () => [
    `<path d="M5 3.5h9.5l4.5 4.5v12.5H5z" ${C}/>`, `<path d="M14.5 3.5V8H19" fill="#EEECF7" ${T}/>`,
    `<path d="M8 12h7M8 15h5" stroke="#8E8AA3" stroke-width="1.3" stroke-linecap="round"/>`,
    `<path d="M2.6 12.4l3.4-3v6z" ${K}/>`, `<path d="M21.4 12.4l-3.4-3v6z" ${K}/>`].join(''),
  enlace: () => [
    `<path d="M4 7.5a1.5 1.5 0 0 1 1.5-1.5H11v2.6H6.6v8.8h8.8V13H18v5.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5z" ${C}/>`,
    `<path d="M13 3.6h7.4V11l-2.6-2.6-5 5-2.2-2.2 5-5z" ${K}/>`].join(''),
  texto: () => [
    `<path d="M9 4h6M9 20h6M12 4v16" stroke="#141221" stroke-width="4.4" stroke-linecap="round"/>`,
    `<path d="M9 4h6M9 20h6M12 4v16" stroke="#FAFAF7" stroke-width="1.9" stroke-linecap="round"/>`,
    `<circle cx="18.5" cy="12" r="1.6" fill="#FF6B4A" ${T}/>`].join(''),
  rueda: () => [
    `<rect x="7" y="3.6" width="10" height="16.8" rx="5" ${C}/>`, `<path d="M12 3.8v5" stroke="#141221" stroke-width="1.3"/>`,
    `<rect x="10.9" y="6" width="2.2" height="4" rx="1.1" ${K}/>`,
    `<path d="M3.2 9.4l2-2.4 2 2.4M3.2 14.6l2 2.4 2-2.4" fill="none" stroke="#141221" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M3.2 9.4l2-2.4 2 2.4M3.2 14.6l2 2.4 2-2.4" fill="none" stroke="#FAFAF7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`].join(''),
  lupa: () => [
    `<path d="M14.6 14.6l5.6 5.6" stroke="#141221" stroke-width="5" stroke-linecap="round"/>`, `<path d="M14.6 14.6l5.6 5.6" stroke="#FF6B4A" stroke-width="2.4" stroke-linecap="round"/>`,
    `<circle cx="10" cy="10" r="6.4" ${C}/>`, `<path d="M7 8.4a3.6 3.6 0 0 1 3-2" fill="none" stroke="#8E8AA3" stroke-width="1.3" stroke-linecap="round"/>`].join('')
};
})();
// punto caliente de cada icono (dónde «toca» en la rejilla de 24): la punta del rotulador, el fieltro del borrador…
const ICO_PUNTA = { rotulador: [3, 21], borrador: [6, 16.5] };
const ICO_PX = 30;
const punto = { el: $('#punto'), forma: '', nombre: '', color: '', x: -100, y: -100 };
function setPunto(forma, nombre = '', color = '') {
  if (!ICONOS_PUNTO[forma]) forma = 'punto';
  if (forma !== punto.forma || color !== punto.color) {
    const cambio = forma !== punto.forma;
    punto.forma = forma; punto.color = color;
    const ico = punto.el.querySelector('.ico'), [hx, hy] = ICO_PUNTA[forma] || [12, 12];
    ico.style.left = (-hx / 24 * ICO_PX) + 'px'; ico.style.top = (-hy / 24 * ICO_PX) + 'px';
    ico.innerHTML = '<svg viewBox="0 0 24 24" width="' + ICO_PX + '" height="' + ICO_PX + '">' + ICONOS_PUNTO[forma](color || undefined) + '</svg>';
    if (cambio) { ico.style.transform = 'scale(.6)'; requestAnimationFrame(() => { ico.style.transform = ''; }); }
  }
  if (nombre !== punto.nombre) { punto.nombre = nombre; if (nombre) punto.el.querySelector('.nombre').textContent = nombre; }
  punto.el.classList.toggle('con-nombre', !!nombre);
}
function actualizaPunto() {
  const s = gesto.estado, m = modos[s];
  if (m && m.punto) { const r = m.punto(); setPunto(r[0], r[1] || '', r[2] || ''); return; }
  if (s === 'llevar') return setPunto('agarre');
  if (s === 'inspeccion') return setPunto(gesto.arrastre ? 'agarre' : 'girar');
  if (s === 'libre' && gesto.hover) { const o = objetos.get(gesto.hover); return setPunto(o.puntero || 'mano', o.nombre); }
  setPunto('punto');
}

/* ---------- rayo: qué hay debajo del puntero ---------- */
const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
// v0.2.5: lo que no se ve no se coge (el móvil en el bolsillo, la agenda mientras la lees, lo de un cajón vacío)
function seVe(m) { for (let x = m; x; x = x.parent) if (!x.visible) return false; return true; }
function pick(lista = pickables) {
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(lista, false);
  for (const h of hits) { if (!seVe(h.object)) continue; const k = h.object.userData.clave, o = k && objetos.get(k); if (o && o.activo()) return { o, hit: h }; }
  return null;
}
function setHover(clave) {
  if (gesto.hover === clave) return;
  gesto.hover = clave;
  resalta(clave ? objetos.get(clave) : null);       // v0.2.6: el contorno (antes, brillo emisivo con la fuerza de cada uno)
  bus.emit('hover', clave);
  actualizaPunto();
}
/* v0.2.6 (E63-10, boceto 04): UN SOLO RESALTADO. Antes era un brillo emisivo coral sobre las mallas que cada objeto
   apuntaba al registrarse, con su propia fuerza (1, 0,35, 0,5…): unos se encendían enteros y otros solo en parte (la tele,
   la consola, los mandos), y en lo oscuro casi no se veía. Ahora es un CONTORNO coral alrededor de la silueta del objeto
   entero (todas sus piezas), igual en lo claro y en lo oscuro. Se dibuja en 14-bucle.js (dibujaContorno): las piezas, en
   blanco, en una máscara a media resolución; un sombreador mira los ocho vecinos de cada píxel y pinta el borde */
const CAPA_CONTORNO = 5;
const contorno = { mallas: [], o: null, f: 0 };
function mallasDe(o) {
  const set = new Set(); const mete = x => x.traverse(m => { if (m.isMesh && !m.isPoints) set.add(m); });
  o.mallas.forEach(mete); if (o.raiz) mete(o.raiz); (o.resaltaTambien || []).forEach(mete);
  return [...set];
}
function resalta(o) {
  contorno.mallas.forEach(m => m.layers.disable(CAPA_CONTORNO));
  contorno.o = o; contorno.mallas = o ? mallasDe(o) : [];
  contorno.mallas.forEach(m => m.layers.enable(CAPA_CONTORNO));
}

/* ---------- puntero ---------- */
let necesitaPick = false, ultimoPuntero = { x: 0, y: 0 }, ratonVisto = true;   // v0.2.6: la mira está desde el principio (también solo con teclado)
function aNdc(e) { ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); }
function alMover(e) {
  aNdc(e); necesitaPick = true; ratonVisto = true; teclado.activo = false; punto.el.classList.remove('oculto');
  punto.x = e.clientX; punto.y = e.clientY; punto.el.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
  if (e.pointerType === 'mouse' || gesto.pulsado == null) { rig.mx = ndc.x; rig.my = ndc.y; }
  else if (gesto.estado === 'libre' && gesto.pulsado && !gesto.pulsado.o) {      // táctil: arrastrar en vacío mira
    rig.rumbo -= (e.clientX - ultimoPuntero.x) * 0.004; rig.my = clamp(rig.my - (e.clientY - ultimoPuntero.y) * 0.004, -1, 1);
  }
  ultimoPuntero = { x: e.clientX, y: e.clientY };
  const m = modos[gesto.estado]; if (m && m.move) return m.move(e);
  const p = gesto.pulsado;
  // fallo 11 (v0.2.2): un clic SIEMPRE coge e inspecciona, aunque la mano tiemble un poco al pulsar. Para llevar un
  // objeto hay que mantenerlo pulsado (0,3 s, el punto cambia a «agarre») y después arrastrar. Lo que se arrastra
  // sin cogerse (el cajón, el tirador) sigue igual: responde al momento.
  if (p && p.o) {
    const d = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    // v0.2.3 (fallo 26): con un ratón o un panel táctil de verdad, un clic tiembla y a veces dura más de 0,3 s. Ahora
    // llevar pide mantener 0,45 s quieto y DESPUÉS arrastrar más de 10 px; y un clic que se ha movido hasta 40 px sigue
    // siendo un clic si dura menos de 0,35 s
    if (p.o.movil && p.listo && d > 10 && alcanza(p.o)) { gesto.pulsado = null; registroClic(p, 'llevar', d); empiezaLlevar(p.o, p.hit); }
    else if (!p.o.movil && p.o.alArrastrar && d > 6 && alcanza(p.o)) { gesto.pulsado = null; p.o.alArrastrar.empieza(p, e); gesto.arrastre = p.o; }
    else if (d > 40) p.lejos = true;                     // se ha movido mucho: no es un clic (mirar con el ratón)
    p.dMax = Math.max(p.dMax || 0, d);
  }
  if (gesto.arrastre && gesto.arrastre.alArrastrar) gesto.arrastre.alArrastrar.mueve(e);
}
function alPulsar(e) {
  gesto.tactil = true; aNdc(e); if (canvas.setPointerCapture && e.pointerId != null) try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* el puntero virtual no se captura */ }
  ultimoPuntero = { x: e.clientX, y: e.clientY };
  const m = modos[gesto.estado]; if (m && m.down) return m.down(e);
  if (gesto.estado !== 'libre') return;
  const r = pick();
  gesto.pulsado = { x: e.clientX, y: e.clientY, o: r && r.o, hit: r && r.hit, t: performance.now(), listo: false, lejos: false };
}
// mantener pulsado: a los 0,3 s sin moverse, el objeto se puede llevar (y lo dice el punto). En la mano, a los 0,45 s pasa a llevarse
function corrPulsacion(ahora) {
  const p = gesto.pulsado;
  // v0.2.4 (modo juego): con el ratón capturado no se arrastra (el ratón mueve la cabeza): a los 0,45 s pulsado, el objeto
  // se levanta y te sigue la mira; al soltar el botón, se suelta donde brille
  if (!gesto.tactil) return corrPulsacionMira(ahora);           // v0.2.6: con ratón o teclado, la mira (abajo)
  if (p && p.o && p.o.movil && !p.listo && !p.lejos && ahora - p.t > 450 && Math.hypot(ultimoPuntero.x - p.x, ultimoPuntero.y - p.y) < 8) { p.listo = true; setPunto('agarre', p.o.nombre); }
  // v0.2.3 (fallo 26): ya NO se pasa de la mano a llevar por dejar el botón pulsado en la inspección. Era la otra forma
  // de «saltarse» la inspección: pulsar para girar el objeto, pararse un instante y verlo salir de la mano.
}
// registro de los últimos clics (para el panel ?fps y las pruebas): qué se decidió y con qué tiempo y distancia
const clics = [];
function registroClic(p, que, d) { clics.push({ o: p.o ? p.o.clave : null, que, ms: Math.round(performance.now() - p.t), px: Math.round(d ?? p.dMax ?? 0) }); if (clics.length > 12) clics.shift(); }
function pasaDeLaManoALlevar() {
  const o = insp.o; gesto.arrastre = null; giro.arrastrando = false;
  ocultaNota(); ocultaTeclas(); insp.o = null; sueltaFoco(); rig.foco = null;
  cambia('libre'); empiezaLlevar(o, null); llevar.salida = null;
}
function alSoltar(e) {
  aNdc(e);
  const m = modos[gesto.estado]; if (m && m.up) return m.up(e);
  if (gesto.arrastre) { const o = gesto.arrastre; gesto.arrastre = null; o.alArrastrar.suelta(e); return; }
  const p = gesto.pulsado; gesto.pulsado = null;
  if (p && p.o && p.lejos && performance.now() - p.t < 350) p.lejos = false;          // un clic rápido aunque la mano tiemble
  if (p && p.o) registroClic(p, p.lejos ? 'nada (se movió)' : (gesto.estado === 'libre' ? 'clic' : 'nada (' + gesto.estado + ')'));
  if (p && p.o && !p.lejos && gesto.estado === 'libre') clicEn(p.o, p.hit, e);
}
canvas.addEventListener('wheel', e => {
  const m = modos[gesto.estado];
  if (m && m.wheel) { e.preventDefault(); m.wheel(e); return; }
  if (gesto.estado === 'libre' && gesto.hover === 'raton') { e.preventDefault(); cambiaSensibilidad(e.deltaY < 0 ? 1 : -1); }   // E37
}, { passive: false });
// v0.2.2 (E48): ¿se llega desde aquí? Lo de la mesa, solo sentado; lo demás, si estás en su sitio o cerca.
// Si no, se va hasta él (caminando o sentándose, módulo 12) y después se hace lo que se pidió.
// v0.2.3 (E56-17): lo de la mesa también se coge, se lleva y se conecta DE PIE si llegas (a menos de 1,1 m en el suelo
// y delante de la mesa). Solo teclear y entrar en el PC piden la silla (soloSentado). Si no llegas, vas al lado de la
// mesa más cercano al objeto; no te sientas.
function alcanza(o) {
  const lugar = o.lugar || 'mesa';
  if (lugar === 'mesa') {
    if (jug.sentado) return true;
    if (o.soloSentado || enSillon.si || caminar.activo) return false;
    const c = centroDe(o); return jug.pos.z < 1.0 && Math.hypot(jug.pos.x - c.x, jug.pos.z - c.z) < 1.1;
  }
  if (lugar === 'cualquiera') return true;
  if (jug.en === lugar && !caminar.activo) return true;
  return ojos().distanceTo(centroDe(o)) < (o.alcance || 1.5);
}
function clicEn(o, hit, e) {
  if (!alcanza(o)) {
    const lugar = o.lugar || 'mesa';
    const ir = lugar !== 'mesa' ? irA(lugar) : (o.soloSentado ? irA('silla') : irALaMesa(centroDe(o)));
    return ir.then(ok => { if (ok && gesto.estado === 'libre' && alcanza(o)) clicEn(o, hit, e); });
  }
  if (o.alClic) return o.alClic(o, hit, e);
  if (o.movil || o.tipo === 'libro') return inspecciona(o);
}

/* ---------- INSPECCIÓN: el objeto en la mano (E03 · decisión de Sergio del 4 nov) ---------- */
const insp = { o: null, q: new THREE.Quaternion(), dist: 0.4, llegando: false, c: null };
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _e = new THREE.Euler();
function poseInspeccion(o, salidaPos, salidaQuat) {
  // delante de la cámara, a «dist» metros; orientado según su «insp.rot» y lo que lo haya girado la persona
  camera.getWorldDirection(_v);
  salidaPos.copy(camera.position).addScaledVector(_v, insp.dist);
  _q2.setFromEuler(o.insp.rot);
  salidaQuat.copy(camera.quaternion).multiply(insp.q).multiply(_q2);
  // v0.2.7.1 (Sergio: «el zoom de lo de la caja fuerte está descentrado»): lo que queda en el centro de la vista es el centro
  // de su caja, no su origen (las figuras y el trofeo tienen el origen en la base). Se gira con él: así gira sobre sí mismo
  if (insp.c && insp.o === o) salidaPos.sub(_vC.copy(insp.c).multiply(o.raiz.scale).applyQuaternion(salidaQuat));
}
const _vC = new THREE.Vector3();
// el centro de lo que se coge, en sus coordenadas (se mide una vez, al cogerlo)
function centroLocal(o) {
  const caja = new THREE.Box3(); o.raiz.updateMatrixWorld(true); o.mallas.forEach(m => { if (m.visible !== false) caja.expandByObject(m); });
  if (caja.isEmpty()) return null;
  const c = o.raiz.worldToLocal(caja.getCenter(new THREE.Vector3()));
  return c.length() > 0.004 ? c : null;   // si ya está casi en el centro, nada
}
async function inspecciona(o, op = {}) {
  if (gesto.estado !== 'libre') return;
  // v0.2.4 (E59-1): si el disco está en la torre (clic en él o «expulsar»), sale de la bandeja y viene a la mano;
  // antes volaba al estuche sin pasar por la mano y la torre seguía creyendo que lo tenía
  if (o.tipo === 'disco' && torre.disco === o && !op.yaFuera) return expulsaALaMano();
  setHover(null); cambia('ocupado');
  // v0.2.7.1: la vista vuelve a la normal (62°): desde la caja fuerte se cogía con la vista cerrada a 32° y todo salía enorme
  enfoca(camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3())), camera.position.clone(), 62, { paralaje: 0 });
  insp.o = o; insp.q.identity(); reiniciaGiro(); insp.dist = o.insp.dist; gesto.obj = o; insp.c = centroLocal(o);
  bus.emit('coge', o);
  scene.attach(o.raiz);
  if (o.pila) await sacaDePila(o);                     // fallo 27: de una pila no se saca uno de abajo sin mover los de encima
  const p0 = o.raiz.position.clone(), q0 = o.raiz.quaternion.clone(), p1 = new THREE.Vector3(), q1 = new THREE.Quaternion();
  if (o.alCoger) o.alCoger();
  // sale de su sitio (un poco hacia la silla) y vuela a la mano
  // del archivador, la peana y el cajón sale en vertical; de la estantería, tirando del lomo (fallo 4)
  const salida = op.yaFuera ? p0.clone() : o.pila ? p0.clone().add(v3(0, 0.05, 0)) : o.casaArriba ? p0.clone().add(o.casaArriba) : (o.salidaLocal ? p0.clone().add(o.salidaLocal.clone().applyQuaternion(q0)) : p0.clone().add(new THREE.Vector3(0, 0.03, 0.06)));
  // v0.2.5 (E60-8, regla 7): primero sale (la mano levanta), después viene en arco con peso y gira cuando ya está fuera
  if (!op.yaFuera) await anim(o.casaArriba || o.salidaLocal ? 340 : 220, e => o.raiz.position.lerpVectors(p0, salida, e), curva.pesoSin);
  await trayecto(o.raiz, { puntos: [salida], fin: () => (poseInspeccion(o, p1, q1), [p1, q1]), dur: 640, alto: 0.04, giro: [0.15, 0.8] });
  cambia('inspeccion');
  muestraNota(o.notaClave || o.clave, 'Arrastra o usa las flechas para girarlo; F para usarlo; E o Esc para dejarlo.');
}
/* Girar en la mano con inercia y un muelle (E35, v0.2.1).
   Dos ángulos por eje (x: arrastre horizontal, y: vertical):
   · el OBJETIVO θT, que suma lo que arrastras y, al soltar, sigue con la velocidad que llevabas (como mucho 10 rad/s) y frena (fricción 4,5/s);
   · el MOSTRADO θ, que persigue a θT con un muelle amortiguado (k = 260, ζ = 0,8): va detrás de la mano con suavidad y llega sin saltos.
   Cada fotograma se gira el objeto lo que avanzó θ (Δθ), en el espacio de la cámara. Fragmento F2 en material/v0.2.1. */
const GIRO = { k: 260, zeta: 0.8, friccion: 4.5, porPx: 0.012, vMax: 10 };
const giro = { tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0, wx: 0, wy: 0, ult: 0, arrastrando: false };
function corrGiro(dt) {
  const g = giro, c = 2 * GIRO.zeta * Math.sqrt(GIRO.k);
  if (!g.arrastrando && (g.wx || g.wy)) {                         // inercia: el objetivo sigue solo y frena
    g.tx += g.wx * dt; g.ty += g.wy * dt;
    const f = Math.exp(-GIRO.friccion * dt); g.wx *= f; g.wy *= f;
    if (Math.hypot(g.wx, g.wy) < 0.02) g.wx = g.wy = 0;
  }
  const x0 = g.x, y0 = g.y;
  if (reduced) { g.x = g.tx; g.y = g.ty; g.vx = g.vy = 0; }
  else {
    const sub = Math.ceil(dt / 0.008), h = dt / sub;               // pasos pequeños: Euler semiimplícito estable
    for (let i = 0; i < sub; i++) {
      g.vx += (GIRO.k * (g.tx - g.x) - c * g.vx) * h; g.x += g.vx * h;
      g.vy += (GIRO.k * (g.ty - g.y) - c * g.vy) * h; g.y += g.vy * h;
    }
  }
  const dx = g.x - x0, dy = g.y - y0;
  if (dx || dy) giraInspeccion(dx, dy);
}
function empujaGiro(dx, dy) { giro.tx += dx; giro.ty += dy; }
function reiniciaGiro() { Object.assign(giro, { tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0, wx: 0, wy: 0, arrastrando: false }); }
function corrInspeccion(dt) {
  if (gesto.estado !== 'inspeccion' || !insp.o) return;
  corrGiro(dt);
  const p1 = new THREE.Vector3(), q1 = new THREE.Quaternion();
  poseInspeccion(insp.o, p1, q1);
  const k = reduced ? 1 : 1 - Math.exp(-dt * 14);
  insp.o.raiz.position.lerp(p1, k); insp.o.raiz.quaternion.slerp(q1, k);
}
function giraInspeccion(dx, dy) {
  // girar en el espacio de la cámara: arrastrar a la derecha gira sobre el eje vertical de la pantalla
  _q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx); insp.q.premultiply(_q);
  _q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy); insp.q.premultiply(_q);
}
/* v0.2.6 (E63-2, boceto 02): en la mano, arrastrar o las flechas giran; la rueda o + − acercan; E, Intro o un clic sin
   arrastrar lo DEJAN en su sitio (como en los cajones: «dejar el objeto se hace a mano, con la E»); F lo usa; Esc, un paso
   atrás (también lo deja). Antes la E usaba y, con el ratón capturado, el clic también */
modo('inspeccion', {
  down(e) { gesto.arrastre = { x: e.clientX, y: e.clientY, movido: 0, t: e.timeStamp, t0: performance.now() }; giro.arrastrando = true; giro.wx = giro.wy = 0; actualizaPunto(); },
  move(e) {
    const a = gesto.arrastre; if (!a) return;
    const dx = (e.clientX - a.x) * GIRO.porPx, dy = (e.clientY - a.y) * GIRO.porPx, dts = Math.max(0.008, (e.timeStamp - a.t) / 1000);
    empujaGiro(dx, dy);
    // velocidad del arrastre, suavizada: es la que se queda al soltar
    giro.wx = clamp(0.6 * dx / dts + 0.4 * giro.wx, -GIRO.vMax, GIRO.vMax); giro.wy = clamp(0.6 * dy / dts + 0.4 * giro.wy, -GIRO.vMax, GIRO.vMax);
    a.movido += Math.abs(e.clientX - a.x) + Math.abs(e.clientY - a.y); a.x = e.clientX; a.y = e.clientY; a.t = e.timeStamp;
  },
  up(e) {
    const a = gesto.arrastre; gesto.arrastre = null; giro.arrastrando = false;
    if (!a || (e && e.timeStamp - a.t > 90)) giro.wx = giro.wy = 0;   // si te paraste antes de soltar, no hay inercia
    if (a && a.movido < 8 && performance.now() - a.t0 < 450 && !gesto.tactil) { giro.wx = giro.wy = 0; dejaInspeccion(); return; }   // un clic = la E
    actualizaPunto();
  },
  wheel(e) { insp.dist = clamp(insp.dist + Math.sign(e.deltaY) * 0.03, insp.o.insp.dist * 0.55, insp.o.insp.dist * 1.5); },
  tecla(e) {
    const k = e.key;
    if (k === 'ArrowLeft') empujaGiro(-0.35, 0); else if (k === 'ArrowRight') empujaGiro(0.35, 0);
    else if (k === 'ArrowUp') empujaGiro(0, -0.35); else if (k === 'ArrowDown') empujaGiro(0, 0.35);
    else if (k === '+') insp.dist = Math.max(insp.o.insp.dist * 0.55, insp.dist - 0.03);
    else if (k === '-') insp.dist = Math.min(insp.o.insp.dist * 1.5, insp.dist + 0.03);
    else if (k === 'e' || k === 'E' || k === 'Enter') dejaInspeccion();
    else if (k === 'f' || k === 'F') usa(insp.o);
    else return false;
    return true;
  },
  esc() { dejaInspeccion(); }
});
async function dejaInspeccion() {
  const o = insp.o; if (!o) return;
  cambia('ocupado'); ocultaNota(); ocultaTeclas();
  await volverACasa(o);
  insp.o = null; gesto.obj = null; sueltaFoco(); cambia('libre'); bus.emit('vuelve');
}
function usa(o) {
  const fn = o.alUsar || USOS[o.tipo];
  if (!fn) { anuncia(o.nombre + ': no tiene otro uso.'); return; }   // v0.2.6: F sin uso no inventa nada
  ocultaNota(); ocultaTeclas();
  insp.o = null;
  fn(o);
  if (gesto.estado === 'inspeccion' && insp.o) muestraNota(insp.o.notaClave || insp.o.clave);   // lo que se usa sin soltarlo (oler la taza, dar la vuelta a la camiseta)
}
const USOS = {};   // tipo → qué hace E (los rellena el módulo 07)
// B(t) = (1−t)²·P0 + 2(1−t)t·C + t²·P1: la curva de Bézier cuadrática (sale de P0 hacia C y llega a P1)
function bezier2(p0, c, p1, t, salida) {
  const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, d = t * t;
  return salida.set(a * p0.x + b * c.x + d * p1.x, a * p0.y + b * c.y + d * p1.y, a * p0.z + b * c.z + d * p1.z);
}
/* v0.2.5 (E60-3 y 8, boceto 02): un TRAYECTO con peso. Las cosas salen por su abertura y no atraviesan nada:
   · «puntos»: dónde está y los puntos de la abertura, en el mundo (una Catmull-Rom centrípeta los une sin lazos ni picos);
   · «fin()»: la pose final [posición, giro], que se recalcula en cada fotograma (si la cámara se mueve, llega igual);
   · del último punto de la abertura al final, una Bézier cuadrática con el control por encima (la mano levanta).
   El avance sigue curva.peso (arranca despacio, frena y se asienta); el giro empieza tarde (al 20 %) para que primero
   salga y después se vuelva hacia ti (regla 7). «vuelta»: el camino al revés (de donde esté hasta la abertura y dentro),
   girando pronto para entrar ya bien puesto. Fragmento F2 en material/v0.2.5/fragmentos.md. */
const _trP = new THREE.Vector3(), _trC = new THREE.Vector3();
function trayecto(obj, { puntos, fin, qFin = null, dur = 900, vuelta = false, alto = 0.1, giro = null, curvaT = curva.peso }) {
  const pts = puntos.map(p => p.clone());
  const cr = pts.length > 1 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5) : null;
  const L1 = cr ? cr.getLength() : 0, ab = pts[pts.length - 1];
  const p0 = obj.position.clone(), q0 = obj.quaternion.clone();
  const [g0, g1] = giro || (vuelta ? [0.0, 0.62] : [0.2, 0.85]);
  return anim(reduced ? 1 : dur, (_, p) => {
    const f = fin ? fin() : [vuelta ? pts[0] : ab, qFin];
    const pf = f[0], qf = f[1] || qFin;
    const s = curvaT(p);
    if (!vuelta) {
      const L2 = ab.distanceTo(pf) + 1e-4, a = cr ? clamp(L1 / (L1 + L2), 0.22, 0.6) : 0;
      if (cr && s < a) obj.position.copy(cr.getPointAt(clamp(s / a, 0, 1)));
      else { const u = cr ? (s - a) / (1 - a) : s; _trC.copy(ab).lerp(pf, 0.5); _trC.y = Math.max(ab.y, pf.y) + alto; bezier2(ab, _trC, pf, u, obj.position); }
    } else {
      const L2 = p0.distanceTo(ab) + 1e-4, b = cr ? clamp(L2 / (L1 + L2), 0.4, 0.78) : 1;
      if (s < b) { const u = s / b; _trC.copy(p0).lerp(ab, 0.5); _trC.y = Math.max(p0.y, ab.y) + alto; bezier2(p0, _trC, ab, u, obj.position); }
      else obj.position.copy(cr.getPointAt(clamp(1 - (s - b) / (1 - b), 0, 1)));
    }
    if (qf) obj.quaternion.slerpQuaternions(q0, qf, curva.suave(clamp((p - g0) / (g1 - g0), 0, 1)));
  }, curva.lineal);
}
// al posarse: un asiento de 3 mm (baja un poco y vuelve), como algo que tiene peso (regla 6)
function asienta(obj, mm = 3, dur = 280) {
  const y0 = obj.position.y;
  return anim(reduced ? 1 : dur, (_, p) => { obj.position.y = y0 - mm / 1000 * Math.sin(Math.PI * p) * (1 - p * 0.6); }, curva.lineal).then(() => { obj.position.y = y0; });
}
async function volverACasa(o, dur = 620) {
  if (o.pila) ponEnPila(o);                             // fallo 27: vuelve ARRIBA de la pila, como en la vida real
  const c = o.casa, p0 = o.raiz.position.clone(), q0 = o.raiz.quaternion.clone();
  // destino en coordenadas del mundo (el padre puede ser el cajón, que se mueve)
  c.padre.updateMatrixWorld(true);
  const pW = c.pos.clone().applyMatrix4(c.padre.matrixWorld);
  const qW = c.padre.getWorldQuaternion(new THREE.Quaternion()).multiply(c.quat);
  if (o.tipo === 'disco') { tapaEstuche(true); estucheHasta = performance.now() + dur + 1600; }
  // v0.2.7.1: los discos y los USB viven en el tercer cajón de la cajonera: si está cerrado, se abre para guardarlos
  if ((o.tipo === 'disco' || o.tipo === 'usb') && c.padre !== scene && cajonCablesM.obj < 0.3) { abreSoloCajonera(cajonCablesM, CAJON_DISCOS); await espera(reduced ? 0 : 520); c.padre.updateMatrixWorld(true); pW.copy(c.pos).applyMatrix4(c.padre.matrixWorld); }
  if (o.casaArriba) {
    // v0.2.1 (E35): sube por encima de las paredes del estuche o del portalápices y baja en vertical.
    // Curva de Bézier cuadrática P0 → C → arriba, con C a media distancia y por encima de los dos extremos
    const arriba = pW.clone().add(o.casaArriba);
    const C = p0.clone().lerp(arriba, 0.5); C.y = Math.max(p0.y, arriba.y) + 0.06;
    await anim(dur, e => { bezier2(p0, C, arriba, e, o.raiz.position); o.raiz.quaternion.slerpQuaternions(q0, qW, Math.min(1, e * 1.4)); }, curva.pesoSin);
    await anim(300, e => o.raiz.position.lerpVectors(arriba, pW, e), curva.pesoSin); await asienta(o.raiz, 2, 220);   // v0.2.5: baja al final y se asienta
  } else {
    // los libros vuelven tirando del lomo hacia dentro (fallo 4: antes entraban de lado entre los otros)
    // v0.2.7: los libros de la pila del altillo entran por donde salieron (por la puerta, hacia dentro)
    const arriba = o.pila ? pW.clone().add(ALTILLO_PILA.fuera).add(v3(0, 0.006, 0)) : o.salidaLocal ? pW.clone().add(o.salidaLocal.clone().applyQuaternion(qW)) : pW.clone().add(new THREE.Vector3(0, 0.05, 0.05));
    { const C = p0.clone().lerp(arriba, 0.5); C.y = Math.max(p0.y, arriba.y) + 0.04; await anim(dur, e => { bezier2(p0, C, arriba, e, o.raiz.position); o.raiz.quaternion.slerpQuaternions(q0, qW, Math.min(1, e * 1.3)); }, curva.pesoSin); }
    await anim(o.salidaLocal || o.pila ? 340 : 240, e => o.raiz.position.lerpVectors(arriba, pW, e), curva.pesoSin); await asienta(o.raiz, 2, 220);
  }
  c.padre.attach(o.raiz); o.raiz.position.copy(c.pos); o.raiz.quaternion.copy(c.quat);
  bus.emit('deja', o);
}
let teclasVistas = guardado.get('teclas', 0);
// v0.2.6 (E63-11): ya no hay recordatorio de teclas en la pantalla (estaba en las dos primeras inspecciones): solo el manual
function recordatorioTeclas() {}
function ocultaTeclas() { $('#teclas').classList.remove('on'); }

/* ---------- LLEVAR y ZONAS de destino (E05, E24) ---------- */
const zonas = [];
function zona(z) { z.prox = 0; z.activa = false; zonas.push(z); return z; }
const llevar = { o: null, obj: new THREE.Vector3(), prev: new THREE.Vector3(), vel: new THREE.Vector3(), zona: null, q: new THREE.Quaternion() };
const planoTrabajo = new THREE.Plane(new THREE.Vector3(0, 1, 0), -PLANO_Y);
function empiezaLlevar(o, hit) {
  setHover(null); cambia('llevar'); gesto.obj = o; llevar.o = o;
  bus.emit('coge', o);
  scene.attach(o.raiz);
  llevar.obj.copy(o.raiz.position); llevar.prev.copy(o.raiz.position); llevar.vel.set(0, 0, 0);
  llevar.q.copy(o.raiz.quaternion);
  // v0.2.1 (E35): primero sale en vertical de su sitio (el estuche, el portalápices, el cajón) y después te sigue
  llevar.salida = o.casaArriba ? { desde: o.raiz.position.clone(), alto: o.casaArriba.y } : null;
  rig.sensib = 0.45;   // mientras llevas algo, la cámara gira menos con el ratón
  anuncia('Llevas ' + o.nombre + '. Suéltalo donde brille.');
}
const _hitP = new THREE.Vector3();
const QLLEVAR = { disco: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.85, 0, 0)),   // el disco se lleva inclinado hacia ti: se ve su etiqueta
  usb: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, Math.PI, 0)), carpeta: new THREE.Quaternion(), taza: null };
function corrLlevar(dt) {
  const o = llevar.o; if (gesto.estado !== 'llevar' || !o) return;
  raycaster.setFromCamera(ndc, camera);
  let alturaBase = PLANO_Y + (o.tipo === 'taza' ? 0.06 : o.tipo === 'disco' ? 0.08 : 0.04);
  planoTrabajo.constant = -alturaBase;
  if (raycaster.ray.intersectPlane(planoTrabajo, _hitP)) {
    // límites: encima de la mesa y siempre delante de la torre y del monitor (si no, el objeto se esconde detrás)
    _hitP.x = clamp(_hitP.x, -0.85, 0.7); _hitP.z = clamp(_hitP.z, -0.5, 0.0);
    if (_hitP.z < -0.16) _hitP.x = Math.min(_hitP.x, TORRE.x - TORRE.w / 2 - 0.08);   // la torre no se atraviesa
    // por encima del estuche y del portalápices, el objeto vuela más alto para no meterse dentro
    const sobreEst = false, sobreVaso = false;   // v0.2.7.1: el estuche y los USB ya no están en la mesa (van en el cajón)
    // la zona más cercana que acepte este objeto
    let mejor = null;
    for (const z of zonas) {
      if (!z.acepta(o)) { z.prox = 0; continue; }
      if (z.prox_) { z.prox = z.prox_(_hitP); }
      else {
        // cerca = cerca EN LA PANTALLA: se compara dónde apunta el ratón con dónde se ve la zona
        _v.copy(z.punto).project(camera);
        const d = Math.hypot((ndc.x - _v.x) * camera.aspect, ndc.y - _v.y);
        z.prox = _v.z < 1 ? clamp(1 - d / z.radio, 0, 1) : 0;
      }
      if (z.prox > 0 && (!mejor || z.prox > mejor.prox)) mejor = z;
    }
    zonas.forEach(z => {
      const activa = z === mejor;
      if (activa && !z.activa) { z.activa = true; z.alEntrar && z.alEntrar(o); }
      if (!activa && z.activa) { z.activa = false; z.alSalir && z.alSalir(o); }
      brillo(z.mallas, activa ? 1.4 + 2.4 * z.prox + Math.sin(performance.now() / 120) * 0.4 : 0);
    });
    if (sobreEst || sobreVaso) alturaBase = Math.max(alturaBase, MESA_Y + 0.21);
    llevar.zona = mejor;
    // cerca de la zona, el objeto sube hacia ella y se orienta como encajará
    const s = mejor ? curva.suave(mejor.prox) : 0;
    llevar.obj.set(lerp(_hitP.x, mejor ? mejor.punto.x : _hitP.x, s), lerp(alturaBase, mejor ? mejor.punto.y : alturaBase, s), lerp(_hitP.z, mejor ? mejor.punto.z : _hitP.z, s));
  }
  const sal = llevar.salida;
  if (sal) {                                   // fase de salida: sube recto hasta pasar las paredes
    llevar.obj.set(sal.desde.x, sal.desde.y + sal.alto, sal.desde.z);
    if (o.raiz.position.y > sal.desde.y + sal.alto * 0.85) llevar.salida = null;
  }
  const k = reduced ? 1 : 1 - Math.exp(-dt * 16);
  o.raiz.position.lerp(llevar.obj, k);
  // inclinación según la velocidad: el objeto «cuelga» un poco al moverlo
  llevar.vel.subVectors(o.raiz.position, llevar.prev).divideScalar(Math.max(dt, 1e-3)); llevar.prev.copy(o.raiz.position);
  const qBase = QLLEVAR[o.tipo] || llevar.q;
  const qZona = llevar.zona && llevar.zona.quat ? llevar.zona.quat : qBase;
  _q.copy(qBase).slerp(qZona, llevar.zona ? curva.suave(llevar.zona.prox) : 0);
  _e.set(clamp(llevar.vel.z * 0.35, -0.35, 0.35), 0, clamp(-llevar.vel.x * 0.35, -0.35, 0.35));
  _q2.setFromEuler(_e); _q2.multiply(_q);
  o.raiz.quaternion.slerp(_q2, k);
}
modo('llevar', {
  up() { sueltaLlevar(); },
  esc() { sueltaLlevar(true); }
});
async function sueltaLlevar(cancelar = false) {
  const o = llevar.o; if (!o) return;
  const z = cancelar ? null : llevar.zona;
  zonas.forEach(zz => { brillo(zz.mallas, 0); if (zz.activa && zz !== z) { zz.activa = false; zz.alSalir && zz.alSalir(o); } zz.activa = false; });
  llevar.o = null; llevar.zona = null; rig.sensib = 1; cambia('ocupado');
  if (z && z.prox > 0.12) { await z.encaja(o); return; }
  if (o.dejaDondeSea && !cancelar) {           // la taza se queda donde la sueltes
    const destino = o.raiz.position.clone(); destino.y = o.casa.pos.y;
    const p0 = o.raiz.position.clone(), q0 = o.raiz.quaternion.clone(), q1 = o.casa.quat.clone();
    await anim(260, e => { o.raiz.position.lerpVectors(p0, destino, e); o.raiz.quaternion.slerpQuaternions(q0, q1, e); }, curva.rebote);
    o.casa.pos.copy(destino); scene.attach(o.raiz); gesto.obj = null; cambia('libre'); bus.emit('deja', o); return;
  }
  await volverACasa(o, 520);
  gesto.obj = null; cambia('libre'); bus.emit('vuelve');
}
function anuncia(t) { const a = $('#anuncio'); a.textContent = ''; setTimeout(() => { a.textContent = t; }, 30); }
/* v0.2.6 (E63-3, boceto 03): la nota y el viñeteado. Se enseñan cuando lo que inspeccionas ya ha llegado a la mano (o la
   vista ya ha llegado a lo que observas) y se van al dejarlo. El texto es también lo que oye un lector de pantalla */
const notaEl = $('#nota'), notaVis = { clave: null, t: 0 };
// v0.2.6.1 (Sergio): si ya hay una nota y llega otra (una postal del corcho), la de antes se va y la nueva entra con su
// animación, en vez de cambiar el texto de golpe
function muestraNota(clave, extra = '') {
  const n = notaDe(clave); $('#velo').classList.add('on');
  if (!n) { ocultaNota(true); return; }
  const pon = () => { notaEl.querySelector('.t').textContent = n.t; notaEl.querySelector('.x').textContent = n.x; notaEl.classList.add('on'); };
  const cambiaDeNota = notaEl.classList.contains('on') && notaEl.querySelector('.x').textContent !== n.x;
  clearTimeout(notaVis.t); notaVis.clave = clave;
  if (cambiaDeNota && !reduced) { notaEl.classList.remove('on'); notaVis.t = setTimeout(pon, 240); } else pon();
  anuncia(n.t + '. ' + n.x + (extra ? ' ' + extra : ''));
}
// en libre nunca queda una nota (ni su viñeteado); mientras algo viaja (ocupado), la nota se va y vuelve al llegar
bus.on('estado', est => { if (est === 'libre' && notaVis.clave) ocultaNota(); else if (est === 'ocupado' && notaVis.clave) ocultaNota(true); });
// y si vuelves a tener algo en la mano después de usarlo (oler la taza, dar la vuelta a la camiseta), su nota vuelve
bus.on('estado', est => { if (est === 'inspeccion') setTimeout(() => { if (gesto.estado === 'inspeccion' && insp.o && !notaVis.clave) muestraNota(insp.o.notaClave || insp.o.clave); }, 0); });
function ocultaNota(conVelo = false) { clearTimeout(notaVis.t); notaVis.clave = null; notaEl.classList.remove('on'); if (!conVelo) $('#velo').classList.remove('on'); }




/* ---------- v0.2.6 (E63-1, decisión de Sergio): un solo modo, sin capturar el ratón (boceto 01) ----------
   Se juega SOLO con teclado: WASD camina, las flechas mueven la cámara (← → giran, ↑ ↓ miran arriba y abajo), E interactúa
   (coge, abre, observa, deja), F usa lo que tienes en la mano, C agacha (alterna) y Esc va un paso atrás. El ratón hace lo
   mismo: moverlo mueve la cámara como las flechas y el clic es la E. Fuera Pointer Lock y el modo clásico («solo complica
   las cosas»). La mira está siempre en el centro (el clic y la E apuntan a lo mismo); el cursor del sistema no se ve sobre el
   cuarto. Sin captura, el cursor se para en el borde de la ventana y deja de mandar movimiento: en el borde (el 4 % de cada
   lado) la cámara sigue girando hacia ese lado, como si mantuvieras la flecha (05-camara.js).
   Los modos que necesitan señalar algo (el corcho, la caja fuerte, la hoja, el reloj, el móvil, el libro, la pizarra…)
   enseñan el punto donde está el ratón; con el teclado, las flechas lo mueven (bucle, corrCursorTeclas).
   control.mira = true siempre: el resto del código (la cámara, el pósit) lee de ahí que la mira manda. */
const control = { mira: true, cursor: { x: innerWidth / 2, y: innerHeight / 2 }, ultimoEsc: 0, dentro: false, bx: 0.5, by: 0.5, ult: null };
const MODOS_CAMARA = new Set(['libre', 'llevar', 'ocupado', 'cargando']);   // en estos, el ratón mueve la cabeza y manda la mira del centro
const SENS_RATON = 0.0022;                                                  // radianes por píxel de ratón (× la sensibilidad)
function colocaPunto(x, y) { punto.x = x; punto.y = y; punto.el.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
function cursorReal(e) { control.cursor = { x: clamp(e.clientX, 0, innerWidth), y: clamp(e.clientY, 0, innerHeight) }; colocaPunto(control.cursor.x, control.cursor.y); }
// un evento «de mentira» con la posición del cursor (para los modos que leen clientX y clientY; con el teclado, la del punto)
function virtual(e = {}) {
  return { clientX: control.cursor.x, clientY: control.cursor.y, timeStamp: e.timeStamp ?? performance.now(), button: e.button ?? 0, buttons: e.buttons ?? 0, pointerType: 'mouse', pointerId: null,
    shiftKey: !!e.shiftKey, ctrlKey: !!e.ctrlKey, altKey: !!e.altKey, detail: e.detail ?? 1, preventDefault() {}, stopPropagation() {}, target: canvas };
}
const esCursor = est => !MODOS_CAMARA.has(est) && est !== 'inspeccion' && est !== 'os';
function entradaMover(e) {
  if (e.pointerType === 'touch') return alMover(e);
  const ult = control.ult; control.ult = { x: e.clientX, y: e.clientY };
  let mx = e.movementX, my = e.movementY;
  if (mx == null || (!mx && !my && ult)) { mx = ult ? e.clientX - ult.x : 0; my = ult ? e.clientY - ult.y : 0; }   // sin movementX (o un evento sintético): de la posición
  control.dentro = true; control.bx = e.clientX / innerWidth; control.by = e.clientY / innerHeight;
  ratonVisto = true; teclado.activo = false; punto.el.classList.remove('oculto');
  if (Math.abs(mx) > 400 || Math.abs(my) > 400) return;          // un salto enorme (el ratón entra en la ventana): no es un gesto
  const est = gesto.estado;
  if (gesto.arrastre && gesto.arrastre.alArrastrar) { cursorReal(e); gesto.arrastre.alArrastrar.mueve(virtual(e)); return; }   // un cajón o un tirador
  if (est === 'inspeccion') { if (gesto.arrastre) modos.inspeccion.move(e); return; }                                         // en la mano, se gira arrastrando
  if (MODOS_CAMARA.has(est)) {
    const f = SENS_RATON * sensF() * (est === 'llevar' ? 0.7 : 1);
    if (rig.foco && est === 'libre' && rig.foco.rate !== 30) { sueltaFoco(); teclado.activo = false; }   // mirar con el ratón deja lo que enfocaba el Tab o el cajón
    if (!rig.foco || est === 'llevar') { rig.rumbo -= mx * f; rig.pj = clamp((rig.pj ?? cam.pitch) - my * f, -1.35, 1.3); }
    if (gesto.pulsado) { gesto.pulsado.dMax = (gesto.pulsado.dMax || 0) + Math.abs(mx) + Math.abs(my); if (gesto.pulsado.dMax > 60) gesto.pulsado.lejos = true; }
    ndc.set(0, 0); necesitaPick = true; colocaPunto(innerWidth / 2, innerHeight / 2); return;
  }
  if (!esCursor(est)) return;
  cursorReal(e);                                                  // el resto: el punto va donde está el ratón
  const v = virtual(e); aNdc(v); rig.mx = ndc.x; rig.my = ndc.y;
  const m = modos[est]; if (m && m.move) m.move(v);
}
function entradaPulsar(e) {
  if (e.pointerType === 'touch') return alPulsar(e);
  if (e.button === 2) { e.preventDefault(); if (gesto.estado !== 'cargando') salDeAlgo(); return; }   // clic derecho: un paso atrás, como Esc
  if (e.button !== 0) return;
  canvas.focus({ preventScroll: true });
  const est = gesto.estado;
  if (est === 'inspeccion') { modos.inspeccion.down(e); return; }
  if (MODOS_CAMARA.has(est)) {
    if (est !== 'libre') return;
    ndc.set(0, 0); const r = pick();
    gesto.pulsado = { x: 0, y: 0, o: r && r.o, hit: r && r.hit, t: performance.now(), listo: false, lejos: false, dMax: 0 };
    if (r && r.o && !r.o.movil && r.o.alArrastrar && alcanza(r.o)) {    // un cajón: se agarra y se mueve con el ratón
      cursorReal(e); const v = virtual(e); gesto.pulsado = null; r.o.alArrastrar.empieza({ x: v.clientX, y: v.clientY, o: r.o, hit: r.hit, t: performance.now() }, v); gesto.arrastre = r.o;
    }
    return;
  }
  if (!esCursor(est)) return;
  cursorReal(e); const v = virtual(e); aNdc(v); const m = modos[est]; if (m && m.down) m.down(v);
}
function entradaSoltar(e) {
  if (e.pointerType === 'touch') return alSoltar(e);
  if (e.button !== 0) return;
  const est = gesto.estado;
  if (gesto.arrastre && gesto.arrastre.alArrastrar) { const o = gesto.arrastre; gesto.arrastre = null; o.alArrastrar.suelta(virtual(e)); return; }
  if (est === 'inspeccion') { modos.inspeccion.up(e); return; }
  if (est === 'llevar') { sueltaLlevar(); return; }
  if (est === 'pegar') { modos.pegar.up(); return; }
  if (MODOS_CAMARA.has(est)) {
    const p = gesto.pulsado; gesto.pulsado = null;
    if (p && p.o) registroClic(p, p.lejos ? 'nada (se giró)' : 'clic (mira)', p.dMax);
    if (p && p.o && !p.lejos && est === 'libre') clicEn(p.o, p.hit, e);     // el clic = la E sobre lo que marca la mira
    return;
  }
  if (!esCursor(est)) return;
  cursorReal(e); const v = virtual(e); aNdc(v); const m = modos[est]; if (m && m.up) m.up(v);
}
canvas.addEventListener('pointermove', entradaMover);
canvas.addEventListener('pointerdown', entradaPulsar);
canvas.addEventListener('pointerup', entradaSoltar);
canvas.addEventListener('pointerleave', () => { control.dentro = false; });   // fuera de la ventana, el borde no gira
canvas.addEventListener('contextmenu', e => e.preventDefault());
// v0.2.4: mantener pulsado 0,45 s con la mira encima levanta el objeto (llevar); se suelta donde brille
function corrPulsacionMira(ahora) {
  const p = gesto.pulsado;
  if (p && p.o && p.o.movil && !p.lejos && ahora - p.t > 450 && gesto.estado === 'libre' && alcanza(p.o)) { gesto.pulsado = null; registroClic(p, 'llevar', p.dMax); empiezaLlevar(p.o, p.hit); }
}
// al cambiar de estado: en los modos de cámara y en la mano, la mira vuelve al centro; en los de señalar, el punto empieza
// donde está el ratón (o en el centro, si se juega con el teclado). Entrar en el PC enseña el cursor del sistema (su escritorio)
bus.on('estado', est => {
  if (est === 'os') return;
  if (MODOS_CAMARA.has(est) || est === 'inspeccion') { ndc.set(0, 0); rig.mx = rig.my = 0; colocaPunto(innerWidth / 2, innerHeight / 2); }
  else { if (!control.dentro || teclado.activo) control.cursor = { x: innerWidth / 2, y: innerHeight / 2 }; colocaPunto(control.cursor.x, control.cursor.y); aNdc(virtual()); }
});
// v0.2.6 (E63-11): sin pastillas con teclas en la pantalla (las teclas, en el manual y en los Ajustes del móvil)
function avisoCaptura() {}

/* ---------- v0.2.6: las flechas mueven el punto en los modos de señalar (jugar solo con teclado) ----------
   Mientras mantienes una flecha, el punto avanza a 0,55 pantallas por segundo (el modo puede quedarse las flechas para
   otra cosa: la agenda pasa de semana, el reloj cambia la hora, el libro pasa de página). */
const flechas = new Set();
function corrCursorTeclas(dt) {
  const est = gesto.estado; if (!flechas.size || !esCursor(est)) return;
  const v = 0.55 * Math.min(innerWidth, innerHeight) * dt;
  const dx = (flechas.has('ArrowRight') ? 1 : 0) - (flechas.has('ArrowLeft') ? 1 : 0), dy = (flechas.has('ArrowDown') ? 1 : 0) - (flechas.has('ArrowUp') ? 1 : 0);
  if (!dx && !dy) return;
  control.cursor = { x: clamp(control.cursor.x + dx * v, 0, innerWidth), y: clamp(control.cursor.y + dy * v, 0, innerHeight) };
  colocaPunto(control.cursor.x, control.cursor.y); punto.el.classList.remove('oculto');
  const ve = virtual(); aNdc(ve); rig.mx = ndc.x; rig.my = ndc.y; const m = modos[est]; if (m && m.move) m.move(ve); else actualizaPunto();
}
