/* ===================== 05 · cámara =====================
   giro = rumbo + mirada. La mirada sigue al ratón como en la v0.1 (±1,05 rad);
   el rumbo crece mientras el ratón está en el borde (o con A/D y las flechas),
   y así se puede dar la vuelta entera y ver la puerta. Un «foco» fija la cámara
   en un sitio (la pizarra, el libro abierto, el monitor). */
const cam = { pos: BASE.clone(), yaw: 0, pitch: -0.12, fov: 62 };
// v0.2.2 (E48): la persona. Sentada, los ojos están en BASE como desde la v0.1; de pie, en (x, DE_PIE, z) y se camina
const jug = { sentado: true, pos: BASE.clone(), en: 'silla' };   // en: el último sitio al que se fue (o null si se caminó libre)
const rig = { fovLee: null, rumbo: 0, mx: 0, my: 0, foco: null, teclaGiro: 0, teclaMira: 0, sensib: 1, bordeListo: false, pj: -0.12 };
/* v0.2.6 (E69, decisión de Sergio): agacharse con C. Los ojos bajan de 1,62 a 0,75 m con la curva «peso» (0,45 s) y suben
   en 0,5 s; agachado se camina al 45 % y no se corre. Alterna (por defecto) o se mantiene (Ajustes del móvil). Desde 0,75 m,
   mirando abajo, se ve debajo de la mesa (tablero a 0,75 m) y de la cama (0,55 m). Boceto 01 */
const AGACHADO = 0.75;
const agacha = { si: false, f: 0, modo: guardado.get('agacharse', 'alterna') };
function ponAgachado(si, forzar = false) {
  if (forzar && !si && agacha.si) { agacha.si = false; const f0 = agacha.f; return anim(reduced ? 1 : 400, e => { agacha.f = lerp(f0, 0, e); }, curva.pesoSin); }
  if (forzar) return Promise.resolve();
  if (jug.sentado || enSillon.si || gesto.estado !== 'libre' && gesto.estado !== 'inspeccion' && gesto.estado !== 'llevar' || si === agacha.si) return false;
  agacha.si = si; const f0 = agacha.f;
  anim(reduced ? 1 : (si ? 450 : 500), e => { agacha.f = lerp(f0, si ? 1 : 0, e); }, si ? curva.peso : curva.pesoSin);
  anuncia(si ? 'Te agachas.' : 'Te levantas.'); return true;
}
/* v0.2.7: asomarse debajo de la cama. Con 12 cm de hueco, desde 0,75 m no se ve lo que hay debajo (haría falta mirar desde
   más de 4 m). Así que, agachado al lado de la cama, de cara a ella y mirando abajo (más de 0,45 rad), te tumbas a mirar:
   los ojos bajan a 0,10 m y la mirada se endereza, como cuando te asomas de verdad. Se deshace al levantar la vista
   (↑), al alejarte o al levantarte (C). Con «reducir movimiento», en un paso */
const asomo = { v: 0 };
function asomoObjetivo() {
  if (jug.sentado || !agacha.si || gesto.estado !== 'libre') return 0;
  const x = jug.pos.x, z = jug.pos.z, fx = -Math.sin(rig.rumbo), fz = -Math.cos(rig.rumbo), p = rig.pj ?? cam.pitch;
  const lado = x > CAMA.x1 && x < CAMA.x1 + 0.75 && z > CAMA.z0 && z < CAMA.z1 && fx < -0.6;             // por el lado largo, mirando hacia −x
  const pies = z < CAMA.z0 && z > CAMA.z0 - 0.75 && x > CAMA.x0 + 0.4 && x < CAMA.x1 && fz > 0.6;        // por los pies, mirando hacia +z
  return (lado || pies) ? agacha.f * clamp((-0.45 - p) / 0.3, 0, 1) : 0;
}
function corrAsomo(dt) {
  const o = asomoObjetivo(), k = reduced ? 1 : 1 - Math.exp(-dt / 0.2), antes = asomo.v > 0.5; asomo.v += (o - asomo.v) * k; if (Math.abs(o - asomo.v) < 0.003) asomo.v = o;
  if ((asomo.v > 0.5) !== antes) anuncia(asomo.v > 0.5 ? 'Te asomas debajo de la cama.' : 'Dejas de mirar debajo de la cama.');
}
function alturaOjos() { return lerp(DE_PIE, AGACHADO, agacha.f) - 0.65 * asomo.v; }
const BORDE = 0.86, VEL_BORDE = 1.6, VEL_TECLA = 1.8;
/* Sensibilidad (E37): cinco niveles; se cambia con la rueda sobre el ratón de la mesa y se guarda.
   El nivel 2 es la v0.2; desde la v0.2.1 se empieza en el 3. El factor f multiplica cuánto gira la
   mirada con el ratón (±1,05·f rad, hasta ±1,6), la velocidad del borde y lo rápido que la cámara alcanza al ratón. */
const SENS = { factores: [0.8, 1.0, 1.25, 1.5, 1.8], nivel: clamp(guardado.get('sensibilidad', 3), 1, 5) };
const sensF = () => SENS.factores[SENS.nivel - 1];
function anglesTo(from, to) { const d = to.clone().sub(from); return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y / d.length()) }; }
function ojos() { return jug.sentado ? BASE.clone() : jug.pos.clone().setY(jug.pos.y - (DE_PIE - alturaOjos())); }   // dónde están los ojos ahora (sentado, de pie o agachado)
function enfoca(punto, desde = ojos(), fov = 50, extra = {}) {
  const a = anglesTo(desde, punto);
  // el giro más corto desde donde mira ahora (evita dar la vuelta entera)
  let yaw = a.yaw; while (yaw - cam.yaw > Math.PI) yaw -= 2 * Math.PI; while (yaw - cam.yaw < -Math.PI) yaw += 2 * Math.PI;
  rig.foco = Object.assign({ yaw, pitch: a.pitch, pos: desde.clone(), fov }, extra);
}
function sueltaFoco() {
  // al soltar el foco, el rumbo pasa a ser el giro actual menos la mirada, para que no haya salto
  if (rig.foco) rig.rumbo = cam.yaw;                    // v0.2.6: la mira manda: el rumbo es hacia donde mira la cámara
  rig.pj = cam.pitch;                                   // v0.2.4: la inclinación del modo juego sigue donde estaba
  rig.foco = null;
}
function rumboACero() {
  // Esc en LIBRE: vuelve a mirar a la mesa por el camino corto
  const n = Math.round(rig.rumbo / (2 * Math.PI)) * 2 * Math.PI;
  rig.rumbo -= n; cam.yaw -= n;
  const r0 = rig.rumbo; anim(600, e => { rig.rumbo = r0 * (1 - e); });
}
const _ojosPie = new THREE.Vector3();
function aplicaCamara(dt) {
  let ty, tp, tpos, tfov;
  const f = rig.foco;
  if (f) { ty = f.yaw - rig.mx * (f.paralaje ?? 0.04); tp = f.pitch + rig.my * (f.paralaje ?? 0.03); tpos = f.pos; tfov = f.fov; }
  else {
    rig.rumbo -= rig.teclaGiro * VEL_TECLA * dt;
    // v0.2.6 (boceto 01): ↑ ↓ miran arriba y abajo; y, sin capturar el ratón, en el borde de la ventana la cámara sigue
    // girando hacia ese lado (el 4 % de cada lado, más deprisa cuanto más al borde), como si mantuvieras la flecha
    if (rig.teclaMira) rig.pj = clamp((rig.pj ?? cam.pitch) + rig.teclaMira * VEL_TECLA * 0.7 * dt, -1.35, 1.3);
    if (control.dentro && gesto.estado === 'libre' && !gesto.pulsado && !gesto.arrastre && !teclado.activo) {
      const bx = control.bx < 0.04 ? -(1 - control.bx / 0.04) : control.bx > 0.96 ? (control.bx - 0.96) / 0.04 : 0;
      const by = control.by < 0.04 ? (1 - control.by / 0.04) : control.by > 0.96 ? -(control.by - 0.96) / 0.04 : 0;
      if (bx) rig.rumbo -= bx * VEL_TECLA * dt;
      if (by) rig.pj = clamp((rig.pj ?? cam.pitch) + by * VEL_TECLA * 0.6 * dt, -1.35, 1.3);
    }
    ty = rig.rumbo; tp = lerp(rig.pj ?? cam.pitch, -0.04, asomo.v);   // v0.2.7: asomado, la mirada se endereza · v0.2.6: un solo modo: la cabeza va donde la llevan el ratón y las flechas
    tpos = jug.sentado ? BASE : _ojosPie.copy(jug.pos).setY(jug.pos.y - (DE_PIE - alturaOjos())); tfov = 62;
  }
  if (rig.fovLee) tfov = rig.fovLee;   // v0.2.5 (regla 5): al leer un papel o mirar el móvil, la vista se cierra (enfocas)
  const rate = f && f.rate ? f.rate : (f ? 5 : 40);   // sin foco: casi sin suavizado, como un juego (v0.2.4, ahora siempre)
  const k = reduced ? 1 : 1 - Math.exp(-dt * rate);      // suavizado exponencial: igual de suave a 30 o a 144 fps
  cam.yaw += (ty - cam.yaw) * k; cam.pitch += (tp - cam.pitch) * k; cam.fov += (tfov - cam.fov) * (reduced ? 1 : 1 - Math.exp(-dt * 7)); cam.pos.lerp(tpos, k);
  const respira = reduced || f ? 0 : Math.sin(performance.now() / 1400) * 0.004;
  camera.position.set(cam.pos.x, cam.pos.y + respira, cam.pos.z);
  const cp = Math.cos(cam.pitch);
  camera.lookAt(cam.pos.x - Math.sin(cam.yaw) * cp, cam.pos.y + respira + Math.sin(cam.pitch), cam.pos.z - Math.cos(cam.yaw) * cp);
  if (Math.abs(camera.fov - cam.fov) > 0.01) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
}
