/* ===================== 11 · teclado y accesibilidad =====================
   E20: sin botones a la vista, pero todo se puede hacer con el teclado.
   Tab recorre los objetos (la cámara los mira, brillan y se dice su nombre),
   Intro los coge, E los usa y Esc vuelve. El primer Tab enseña el enlace a la
   web normal. Los lectores de pantalla oyen cada paso (región aria-live). */
// v0.2.1: el recorrido sigue la habitación (la mesa, la ventana, la pared derecha, detrás y la izquierda) y
// solo enseña lo que se puede usar en ese momento (E35): las carpetas, con el cajón abierto; la luz del pasillo,
// con la puerta abierta; el botón de expulsar, con un disco en la torre. El manual va primero.
// v0.2.2: además de los objetos, los sitios del cuarto (Intro va hasta ellos). El recorrido: la mesa, la ventana,
// la cajonera, el rincón de juegos, la puerta y el altillo, la pared del fondo, la cama y el armario (v0.2.7)
const ORDEN = ['manual', 'silla', 'monitor', 'teclado', 'raton', 'encendido', 'expulsar',
  'taza', 'lampara', 'foto', 'microfono', 'cajon-libros', ...LIBROS.filter(b => b.curso === 1).map(b => 'libro-' + b.id), 'cajon-arriba', 'pista', 'calculadora', 'posits', 'cajon-discos', 'estuche', ...SIMULACROS.map(s => 'disco-' + s.id), ...SIMULADORES.map(s => 'usb-' + s.id), 'cajon', ...CARPETAS.map(f => 'carpeta-' + f.id),
  'papelera', 'regleta', 'ventana', 'estor', 'cadena', 'reloj',
  'tele', 'consola', 'mando', 'zapatero-1', 'botas', 'zapatero-2', 'caja-juegos', 'puerta', 'marcas', 'salida', 'altillo-puerta-1', 'altillo-1', 'altillo-puerta-2', 'altillo-2', ...LIBROS.filter(b => b.curso === 2).map(b => 'libro-' + b.id),
  'interruptor', 'trofeos', 'camiseta', 'cuadro-niebla', 'caja-fuerte',
  'cama', 'mochila', 'agenda', 'movil', 'poster', 'interruptor-leds', 'interruptor-techo', 'biblia', 'mesita-cajon-1', 'cables', 'mesita-cajon-2', 'libreta', 'recuerdos',
  'corcho', 'armario-1', 'armario', 'armario-3', 'caja-armario'];   // v0.2.7: el cuarto real (fuera la pizarra, el sillón y la lámpara de pie; dentro lo nuevo, detrás de su contenedor)   // v0.2.6: los contenidos de cada contenedor, detrás de él; fuera la lamparita y la luz de techo
// v0.2.3: los sitios a los que se va están en el orden de los objetos (Intro «va hasta allí» si está lejos)
const EN_TAB = { agenda: () => mochilaEst.abierta, recuerdos: () => mesitaCajones[1].abierto > 0.5, libreta: () => mesitaCajones[1].abierto > 0.5, cables: () => mesitaCajones[0].abierto > 0.5, estuche: () => cajonCablesM.obj > 0.3, 'altillo-1': () => altilloPuertas[0].abierta > 0.5, 'altillo-2': () => altilloPuertas[1].abierta > 0.5, 'caja-fuerte': () => cuadro.abierto, 'caja-armario': () => armarioPuertas[2].abierta > 0.5, 'caja-juegos': () => zapateroPuertas[1].abierta > 0.5, calculadora: () => cajonArribaM.obj > 0.1, posits: () => cajonArribaM.obj > 0.1, expulsar: () => !!torre.disco, salida: () => puertaAbierta, silla: () => !jug.sentado, pista: () => cajonArribaM.obj > 0.1, cables: () => cajonCablesM.obj > 0.2, botas: () => zapateroPuertas[0].abierta > 0.5 };
LIBROS.forEach(b => { EN_TAB['libro-' + b.id] = b.curso === 1 ? () => cajonLibrosM.obj > 0.5 : () => altilloPuertas.every(P => P.abierta > 0.5); });
CARPETAS.forEach(f => { EN_TAB['carpeta-' + f.id] = () => cajonM.obj > 0.15; });
// v0.2.7.1: los discos y los USB, con el cajón de los simulacros abierto (o el que está en la torre)
SIMULACROS.forEach(x => { EN_TAB['disco-' + x.id] = () => cajonCablesM.obj > 0.3 || (torre.disco && torre.disco.clave === 'disco-' + x.id); });
SIMULADORES.forEach(x => { EN_TAB['usb-' + x.id] = () => cajonCablesM.obj > 0.3 || (torre.usb && torre.usb.clave === 'usb-' + x.id); });
const nav = $('#objetos'), etiqueta = $('#etiqueta');
let enfocado = null;
ORDEN.forEach(clave => {
  const o = objetos.get(clave); if (!o) return;
  const b = document.createElement('button'); b.type = 'button'; b.textContent = o.nombre; b.dataset.clave = clave;
  b.addEventListener('focus', () => {
    teclado.activo = true; enfocado = clave; punto.el.classList.add('oculto');
    if (gesto.estado === 'libre') {
      if (gesto.hover) setHover(null);
      resalta(o);                                         // v0.2.6: el mismo contorno que con la mira
      enfoca(centroDe(o), ojos(), 56, { paralaje: 0, rate: 4 });
    }
    const ok = o.activo();
    if (clave.startsWith('disco-')) { tapaEstuche(true); estucheHasta = performance.now() + 2500; }   // como al pasar el ratón: el estuche se abre
    const lejos = ok && !alcanza(o);
    anuncia(o.nombre + (ok ? '. Intro para ' + (lejos ? 'ir hasta allí' : (o.movil || o.tipo === 'libro' ? 'cogerlo' : (o.puntero === 'lupa' ? 'mirarlo de cerca' : 'usarlo'))) + '.' : '.'));
  });
  b.addEventListener('blur', () => {
    if (contorno.o === o && !gesto.hover) resalta(null); if (enfocado === clave) enfocado = null;
    setTimeout(() => { if (!enfocado && gesto.estado === 'libre' && rig.foco && rig.foco.rate === 4) sueltaFoco(); }, 0);
  });
  b.addEventListener('click', e => {
    if (gesto.estado !== 'libre' || !o.activo()) return;
    resalta(null); clicEn(o, null, e);
  });
  nav.appendChild(b);
});
// qué botones están en el recorrido ahora mismo (se mira cuatro veces por segundo)
function actualizaTab() {
  nav.querySelectorAll('button').forEach(b => {
    const f = EN_TAB[b.dataset.clave], fuera = f ? !f() : false;
    if (b.hidden !== fuera) {
      if (fuera && document.activeElement === b) {               // si desaparece el que tiene el foco, el foco pasa a su «padre»
        const padre = b.dataset.clave.startsWith('carpeta') ? 'cajon' : b.dataset.clave === 'salida' ? 'puerta' : 'monitor';
        const pb = nav.querySelector('[data-clave="' + padre + '"]'); b.hidden = true; if (pb) pb.focus({ preventScroll: true });
      }
      b.hidden = fuera;
    }
  });
}
setInterval(actualizaTab, 250); bus.on('estado', actualizaTab);
// al salir de un modo que escribe (taza, teclado), el foco vuelve a su objeto en la lista (si se usaba el teclado) o al lienzo,
// para que el siguiente Tab siga por los objetos y no salte al enlace del principio
function devuelveFoco(clave) {
  const b = teclado.activo && nav.querySelector('[data-clave="' + clave + '"]');
  if (b) b.focus({ preventScroll: true }); else canvas.focus({ preventScroll: true });
}
function centroDe(o) { const caja = new THREE.Box3(); o.mallas.forEach(m => caja.expandByObject(m)); return caja.getCenter(new THREE.Vector3()); }
function aPantalla(p) { const v = p.clone().project(camera); return [(v.x + 1) / 2, (1 - v.y) / 2, v.z]; }
function corrEtiqueta() {
  if (!teclado.activo || !enfocado || gesto.estado !== 'libre') { etiqueta.hidden = true; return; }
  const o = objetos.get(enfocado), [x, y, z] = aPantalla(centroDe(o));
  if (z > 1) { etiqueta.hidden = true; return; }
  etiqueta.textContent = o.nombre; etiqueta.hidden = false;
  etiqueta.style.left = (x * innerWidth) + 'px'; etiqueta.style.top = (y * innerHeight) + 'px';
}

/* ---------- teclas ----------
   v0.2.6 (E63-1 y 2, boceto 01): se juega solo con teclado. WASD camina (sentado, te levanta); ← → giran la cabeza y ↑ ↓ miran
   arriba y abajo (antes ↑ ↓ caminaban); E interactúa con lo que marca la mira (coge, abre, observa; en la mano, lo deja);
   F usa lo que tienes en la mano; C se agacha (alterna, o se mantiene si así está en Ajustes; junto a la cama, mirando abajo, te asomas debajo); Esc, un paso atrás.
   Cada modo puede quedarse una tecla antes (m.tecla): la agenda, el libro, el reloj, el móvil… */
const esTecla = (e, k) => e.key === k || e.key === k.toUpperCase();
addEventListener('keydown', e => {
  if (gesto.estado === 'cargando') return;
  if (gesto.estado === 'escribir' && e.code) pressKey(e.code);     // v0.2.3 (fallo 21): solo en el modo escribir (tras hacer clic en el teclado)
  const enNav = e.target && e.target.dataset && e.target.dataset.clave;
  if (e.key === 'Escape') {
    e.preventDefault(); control.ultimoEsc = performance.now();
    return salDeAlgo();
  }
  if (gesto.estado === 'os') return;                              // dentro del PC, el teclado es del sistema
  if (gesto.estado === 'bot' || gesto.estado === 'escribir' || gesto.estado === 'nota') return;
  if (e.key.startsWith('Arrow')) flechas.add(e.key);
  // v0.2.4: M saca o guarda el móvil desde cualquier sitio (decisión de Sergio); Mayús corre
  if ((e.key === 'm' || e.key === 'M') && !enNav && (gesto.estado === 'libre' || (gesto.estado === 'movil' && movil.app !== 'bot'))) { e.preventDefault(); return alternaMovil(); }   // v0.2.5: en Sergio Bot, la M se escribe
  if (e.key === 'Shift') caminar.correr = true;
  if (enNav && (e.key === 'Enter' || e.key === ' ') && gesto.estado === 'libre') return;   // lo hace el botón
  const m = modos[gesto.estado];
  if (m && m.tecla && m.tecla(e)) { e.preventDefault(); return; }
  // en los modos de señalar, las flechas mueven el punto (corrCursorTeclas) y E es lo mismo que un clic donde está el punto
  if (esCursor(gesto.estado) && e.key.startsWith('Arrow')) { e.preventDefault(); return; }
  if (esCursor(gesto.estado) && esTecla(e, 'e') && m && m.up && !e.repeat) { e.preventDefault(); const v = virtual(); aNdc(v); if (m.down) m.down(v); m.up(v); return; }
  // libre: E interactúa con lo que marca la mira (o con lo que tiene el foco del Tab)
  if (esTecla(e, 'e') && gesto.estado === 'libre' && !e.repeat) {
    const k = enNav ? e.target.dataset.clave : gesto.hover, o = k && objetos.get(k);
    if (o && o.activo()) { e.preventDefault(); return clicEn(o, null, e); }
  }
  // v0.2.6.1: F en libre, sobre algo que se usa sin cogerlo (cerrar el cuadro abierto)
  if (esTecla(e, 'f') && gesto.estado === 'libre' && !e.repeat) {
    const k = enNav ? e.target.dataset.clave : gesto.hover, o = k && objetos.get(k);
    if (o && o.activo() && o.alUsarLibre) { e.preventDefault(); return o.alUsarLibre(); }
  }
  // C: agacharse (alterna; con «mantener», solo mientras la tienes pulsada)
  if (esTecla(e, 'c') && !e.repeat && !enNav) { e.preventDefault(); ponAgachado(agacha.modo === 'mantener' ? true : !agacha.si); return; }
  if (gesto.estado === 'libre') {
    const k = e.key.toLowerCase(), wasd = { w: 'w', a: 'a', s: 's', d: 'd' }[k];
    if (wasd && !enNav) { caminar.teclas.add(wasd); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { rig.teclaGiro = -1; e.preventDefault(); }
    if (e.key === 'ArrowRight') { rig.teclaGiro = 1; e.preventDefault(); }
    if (e.key === 'ArrowUp') { rig.teclaMira = 1; e.preventDefault(); }
    if (e.key === 'ArrowDown') { rig.teclaMira = -1; e.preventDefault(); }
    if (e.key.startsWith('Arrow') && rig.foco && rig.foco.rate !== 30 && !enNav) { sueltaFoco(); teclado.activo = false; }   // mirar con las flechas deja lo que enfocaba el cajón
  }
});
// Esc (o el clic derecho con el ratón capturado, o soltar el ratón con Esc): sale de lo que estés haciendo y nada más
function salDeAlgo() {
  {
    const m = modos[gesto.estado];
    if (m && m.esc) return m.esc();
    if (gesto.estado === 'libre') {
      // v0.2.3 (fallo 22): Esc solo SALE de algo. v0.2.6 (decisión de Sergio): Esc ya no cierra cajones ni puertas (se
      // cierran a mano, con la E). Lo que mira el cajón abierto se suelta; agachado, te levantas; sentado o en el sillón,
      // te levantas. De pie y sin nada: no hace nada (no te lleva a ningún sitio).
      if (rig.foco && rig.foco.rate !== 30) return sueltaFoco();
      if (agacha.si) return ponAgachado(false);
      if (jug.sentado) { cambia('ocupado'); return levantate().then(() => cambia('libre')); }
      if (enSillon.si) { cambia('ocupado'); return levantaDelSillon().then(() => cambia('libre')); }
      if (rig.foco) sueltaFoco();
      if (document.activeElement && document.activeElement !== document.body && !teclado.activo) document.activeElement.blur();
    }
  }
}
addEventListener('keyup', e => {
  const k = e.key.toLowerCase(); if (e.key === 'Shift') caminar.correr = false;
  flechas.delete(e.key);
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') rig.teclaGiro = 0;
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') rig.teclaMira = 0;
  if (k === 'c' && agacha.modo === 'mantener') ponAgachado(false);
  const wasd = { w: 'w', a: 'a', s: 's', d: 'd' }[k]; if (wasd) caminar.teclas.delete(wasd);
});
addEventListener('blur', () => { caminar.teclas.clear(); flechas.clear(); rig.teclaGiro = 0; rig.teclaMira = 0; });
