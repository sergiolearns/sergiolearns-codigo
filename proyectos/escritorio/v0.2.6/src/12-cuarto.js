/* ===================== 12 · el cuarto: caminar y que todo sirva (E48-E52, E55, E56) =====================
   «El cuarto de Sergio» (E57). Se recorre:
   · Clic en un sitio (un mueble): se camina hasta él por el camino más corto (A* en una rejilla de 5 cm, tensado) y,
     en el último tramo, la vista ya va girando hacia el mueble (v0.2.3: antes se paraba y después giraba).
   · WASD: caminar libre. Colisiones: un círculo (la persona, 0,22 m) contra rectángulos (los muebles) y la silla.
     v0.2.3: el suelo es el cuarto MÁS el pasillo de la entrada (una unión de dos rectángulos).
   · Esc solo SALE de algo (v0.2.3, E56-22): de la silla, de la cama, del sillón, de lo que tienes en la mano o de lo que
     miras de cerca. Nunca te lleva a la silla: ir a un sitio es siempre un clic (o WASD).
   · Mirar de cerca (E56-23): si desde donde estás se ve bien, se mira desde ahí; solo se camina si hace falta.
   Fragmentos F1 (colisiones) y F2 (A*) en material/v0.2.2/fragmentos.md; lo nuevo, en material/v0.2.3/fragmentos.md. */

const tramo = (e, a, b) => clamp((e - a) / (b - a), 0, 1);   // la parte de una animación entre a y b, de 0 a 1

/* ---------- colisiones: un círculo contra rectángulos, dentro del cuarto o del pasillo ---------- */
const sillaTapada = { x: 0, z: 0.3, r: 0.28 };            // la silla, metida bajo la mesa, cuando estás de pie
function dentroZonas(x, z) {
  // el punto de las zonas libres más cercano a (x, z): si está dentro de alguna, él mismo
  let mejor = null, dm = Infinity;
  for (const [a, b, c, d] of ZONAS_LIBRES) { const qx = clamp(x, a, b), qz = clamp(z, c, d), dd = (qx - x) ** 2 + (qz - z) ** 2; if (dd < dm) { dm = dd; mejor = [qx, qz]; } }
  return mejor;
}
function empujaFuera(x, z) {
  // Para cada rectángulo: el punto del rectángulo más cercano al centro, q = (clamp(x, x0, x1), clamp(z, z0, z1)).
  // Si |c − q| < R, se empuja el centro a lo largo de (c − q) lo que falta hasta R. Si el centro está dentro
  // (|c − q| = 0), se sale por el lado más cercano. Tres pasadas bastan para las esquinas entre dos muebles.
  const R = RADIO_PERSONA;
  for (let k = 0; k < 3; k++) {
    [x, z] = dentroZonas(x, z);
    for (const [, x0, x1, z0, z1] of OBSTACULOS) {
      const qx = clamp(x, x0, x1), qz = clamp(z, z0, z1), dx = x - qx, dz = z - qz, d = Math.hypot(dx, dz);
      if (d >= R) continue;
      if (d > 1e-6) { x = qx + dx / d * R; z = qz + dz / d * R; }
      else { const o = [[x - x0, -1, 0], [x1 - x, 1, 0], [z - z0, 0, -1], [z1 - z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; x += o[1] * (o[0] + R); z += o[2] * (o[0] + R); }
    }
    const dx = x - sillaTapada.x, dz = z - sillaTapada.z, d = Math.hypot(dx, dz), Rs = R + sillaTapada.r;
    if (d < Rs && d > 1e-6) { x = sillaTapada.x + dx / d * Rs; z = sillaTapada.z + dz / d * Rs; }
  }
  return [x, z];
}
function esLibre(x, z) {
  const R = RADIO_PERSONA;
  if (!ZONAS_LIBRES.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d)) return false;
  for (const [, x0, x1, z0, z1] of OBSTACULOS) if (Math.hypot(x - clamp(x, x0, x1), z - clamp(z, z0, z1)) < R) return false;
  return Math.hypot(x - sillaTapada.x, z - sillaTapada.z) >= R + sillaTapada.r;
}

/* ---------- A* en una rejilla de 5 cm (la misma cuenta que scripts/plano.py), sobre el cuarto y el pasillo ---------- */
const REJ = { h: 0.05, x0: SALA.x0, z0: SALA.z0 };
REJ.nx = Math.round((SALA.x1 - SALA.x0) / REJ.h); REJ.nz = Math.round((PASILLO.z1 - SALA.z0) / REJ.h);
REJ.libre = new Uint8Array(REJ.nx * REJ.nz);
for (let j = 0; j < REJ.nz; j++) for (let i = 0; i < REJ.nx; i++) REJ.libre[j * REJ.nx + i] = esLibre(REJ.x0 + (i + 0.5) * REJ.h, REJ.z0 + (j + 0.5) * REJ.h) ? 1 : 0;
const celda = (x, z) => [clamp(Math.floor((x - REJ.x0) / REJ.h), 0, REJ.nx - 1), clamp(Math.floor((z - REJ.z0) / REJ.h), 0, REJ.nz - 1)];
const centroCelda = (i, j) => [REJ.x0 + (i + 0.5) * REJ.h, REJ.z0 + (j + 0.5) * REJ.h];
function rectaLibre(a, b) { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.02)); for (let k = 0; k <= n; k++) if (!esLibre(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false; return true; }
function camino(a, b) {
  // f(n) = g(n) + h(n): g = lo andado (1 en recto, √2 en diagonal), h = la distancia en línea recta hasta el final.
  const [ai, aj] = celda(...a), [bi, bj] = celda(...b), N = REJ.nx * REJ.nz, A = aj * REJ.nx + ai, B = bj * REJ.nx + bi;
  const g = new Float32Array(N).fill(Infinity), padre = new Int32Array(N).fill(-1), cerrado = new Uint8Array(N), abiertos = [[0, A]];
  g[A] = 0;
  while (abiertos.length) {
    let mi = 0; for (let k = 1; k < abiertos.length; k++) if (abiertos[k][0] < abiertos[mi][0]) mi = k;
    const [, u] = abiertos.splice(mi, 1)[0]; if (cerrado[u]) continue; cerrado[u] = 1; if (u === B) break;
    const ui = u % REJ.nx, uj = (u / REJ.nx) | 0;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue; const vi = ui + di, vj = uj + dj; if (vi < 0 || vj < 0 || vi >= REJ.nx || vj >= REJ.nz) continue;
      const v = vj * REJ.nx + vi; if (!REJ.libre[v] && v !== B) continue;
      const ng = g[u] + (di && dj ? Math.SQRT2 : 1);
      if (ng < g[v]) { g[v] = ng; padre[v] = u; abiertos.push([ng + Math.hypot(vi - bi, vj - bj), v]); }
    }
  }
  if (!cerrado[B]) return [a, b];
  const ruta = []; for (let u = padre[B]; u !== -1 && u !== A; u = padre[u]) ruta.push(centroCelda(u % REJ.nx, (u / REJ.nx) | 0));
  const pts = [a, ...ruta.reverse(), b], tenso = [pts[0]];
  for (let i = 0; i < pts.length - 1;) { let j = pts.length - 1; while (j > i + 1 && !rectaLibre(pts[i], pts[j])) j--; tenso.push(pts[j]); i = j; }
  return tenso;
}
// el punto libre más cercano a (x, z) (para ir a mirar algo de cerca: delante de la cosa, donde se pueda estar)
function libreCerca(x, z) {
  if (esLibre(x, z)) return [x, z];
  for (let r = 0.05; r < 1.5; r += 0.05) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (esLibre(px, pz)) return [px, pz]; }
  return [jug.pos.x, jug.pos.z];
}

/* ---------- caminar hasta un punto (con un clic) ---------- */
const caminar = { activo: false, teclas: new Set(), vel: 1.35, correr: false };
function angulo(a) { return Math.atan2(-a[0], -a[1]); }       // rumbo de la cámara para mirar en la dirección (dx, dz)
function corto(desde, hasta) { let d = hasta - desde; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; return desde + d; }
// v0.2.3 (E56-24): un solo movimiento. Durante el camino la vista sigue la dirección del paso y, en el último 35 %,
// se va girando hacia lo que se quiere mirar (mira = [x, y, z]); antes se paraba y después giraba
async function caminaHasta(dest, mira = null) {
  await ponAgachado(false, true);                       // v0.2.6: para ir a algún sitio, primero te levantas
  const a = [jug.pos.x, jug.pos.z], ruta = camino(a, dest);
  let largo = 0; for (let i = 1; i < ruta.length; i++) largo += Math.hypot(ruta[i][0] - ruta[i - 1][0], ruta[i][1] - ruta[i - 1][1]);
  const final = mira ? anglesTo(v3(dest[0], DE_PIE, dest[1]), v3(...mira)) : null;
  if (largo < 0.03) { if (final) await miraA(mira, 450); return; }
  caminar.activo = true;
  rig.foco = { yaw: cam.yaw, pitch: cam.pitch, pos: jug.pos.clone(), fov: 62, rate: 9, paralaje: 0 };
  const dur = reduced ? 1 : largo / caminar.vel * 1000 + 300;
  const enS = s => { let r = s * largo; for (let i = 1; i < ruta.length; i++) { const l = Math.hypot(ruta[i][0] - ruta[i - 1][0], ruta[i][1] - ruta[i - 1][1]); if (r <= l || i === ruta.length - 1) { const f = l ? clamp(r / l, 0, 1) : 1; return [lerp(ruta[i - 1][0], ruta[i][0], f), lerp(ruta[i - 1][1], ruta[i][1], f)]; } r -= l; } };
  let yPaso = cam.yaw;
  await anim(dur, e => {
    const [x, z] = enS(e), [x2, z2] = enS(Math.min(1, e + 0.06));
    if (!rig.foco) rig.foco = { yaw: cam.yaw, pitch: cam.pitch, pos: jug.pos.clone(), fov: 62, rate: 9, paralaje: 0 };   // v0.2.5: si otra acción lo soltó a mitad
    jug.pos.set(x, DE_PIE + (reduced ? 0 : Math.sin(e * largo * 7) * 0.01 * (1 - tramo(e, 0.85, 1))), z); rig.foco.pos.copy(jug.pos);   // el paso: los ojos suben y bajan un centímetro
    if (Math.hypot(x2 - x, z2 - z) > 1e-3) yPaso = corto(yPaso, angulo([x2 - x, z2 - z]));
    const f = final ? curva.suave(tramo(e, 0.65, 1)) : 0;
    rig.foco.yaw = final ? lerp(yPaso, corto(yPaso, final.yaw), f) : yPaso;
    rig.foco.pitch = final ? lerp(-0.08, final.pitch, f) : -0.08;
  }, curva.suave);
  jug.pos.y = DE_PIE; caminar.activo = false;
  if (final) { cam.yaw = rig.foco.yaw; cam.pitch = rig.foco.pitch; }
}
// girar hacia un punto con una animación por tiempo (no por fotogramas: con pocos fps también llega entera)
function miraA(p, dur = 650) {
  const a = anglesTo(ojos(), v3(...p)), y0 = cam.yaw, p0 = cam.pitch, y1 = corto(cam.yaw, a.yaw);
  rig.foco = { yaw: y0, pitch: p0, pos: ojos(), fov: 62, rate: 40, paralaje: 0 };
  return anim(reduced ? 1 : dur, e => { rig.foco.yaw = lerp(y0, y1, e); rig.foco.pitch = lerp(p0, a.pitch, e); }, curva.suave).then(() => { cam.yaw = y1; cam.pitch = a.pitch; });
}
// irA('cama') → camina hasta allí (levantándose si estabas sentado) y mira hacia el mueble. Devuelve si llegó
async function irA(n) {
  if (n === 'silla') { if (!jug.sentado) await sientate(); return true; }
  const P = PUNTOS[n]; if (!P) return false;
  if (jug.en === n && !caminar.activo) return true;
  if (gesto.estado !== 'libre' && gesto.estado !== 'ocupado') return false;
  cambia('ocupado'); setHover(null);
  if (enSillon.si) await levantaDelSillon();
  if (jug.sentado) await levantate();
  anuncia('Vas hacia ' + P.nombre + '.');
  await caminaHasta(P.pos, P.mira);
  jug.en = n; sueltaFoco(); cambia('libre');
  return true;
}
// lo de la mesa, de pie (E56-17): si no llegas, vas al lado de la mesa más cercano a lo que quieres coger (no te sientas)
async function irALaMesa(c) {
  if (jug.sentado) return true;
  const izq = Math.hypot(c.x - PUNTOS.ventana.pos[0], c.z - PUNTOS.ventana.pos[1]), der = Math.hypot(c.x - PUNTOS.estanteria.pos[0], c.z - PUNTOS.estanteria.pos[1]);
  const n = izq < der ? 'ventana' : 'estanteria';
  cambia('ocupado'); setHover(null);
  if (enSillon.si) await levantaDelSillon();
  anuncia('Vas a la mesa, de pie.');
  await caminaHasta(PUNTOS[n].pos, [c.x, c.y, c.z]);
  jug.en = 'mesa-' + n; sueltaFoco(); cambia('libre'); return true;
}

/* ---------- levantarse de la silla y sentarse: un solo movimiento cada uno (E44, E56-24) ---------- */
async function levantate() {
  if (!jug.sentado) return;
  const p0 = BASE.clone(), p1 = v3(0, DE_PIE, 0.95);
  jug.sentado = false; jug.en = null; jug.pos.copy(p0);
  rig.foco = { yaw: cam.yaw, pitch: cam.pitch, pos: p0.clone(), fov: 62, rate: 10, paralaje: 0 };
  const yaw0 = sillaGiro.rotation.y, pi0 = cam.pitch;
  await anim(reduced ? 1 : 1150, e => {
    // te echas un poco adelante, te levantas y das un paso atrás; la silla rueda hacia atrás y la metes bajo la mesa
    const s = curva.suave(e);
    if (!rig.foco) rig.foco = { yaw: cam.yaw, pitch: cam.pitch, pos: p0.clone(), fov: 62, rate: 10, paralaje: 0 };   // v0.2.5: si otra acción lo soltó
    rig.foco.pos.set(0, lerp(p0.y, p1.y, curva.suave(tramo(e, 0, 0.7))), lerp(p0.z, p1.z, s) - Math.sin(Math.PI * tramo(e, 0, 0.5)) * 0.05); jug.pos.copy(rig.foco.pos);
    silla.position.z = e < 0.5 ? lerp(0.45, 0.72, curva.sale(tramo(e, 0, 0.5))) : lerp(0.72, sillaTapada.z, curva.suave(tramo(e, 0.55, 1)));
    sillaGiro.rotation.y = lerp(yaw0, 0, curva.suave(tramo(e, 0.4, 1)));
    rig.foco.pitch = lerp(pi0, -0.1, s);
  });
  jug.pos.copy(p1); sueltaFoco();
  anuncia('De pie. Camina con W, A, S y D, o haz clic en un mueble. Para sentarte, clic en la silla.');
}
async function sientate() {
  if (jug.sentado) return;
  const vuelta = gesto.estado; cambia('ocupado'); setHover(null);
  if (enSillon.si) await levantaDelSillon();
  await caminaHasta([0, 0.95], [0, 1.0, -1.2]);
  const p0 = jug.pos.clone(), y0 = cam.yaw, yaw1 = corto(cam.yaw, 0), pi0 = cam.pitch;
  rig.foco = { yaw: y0, pitch: pi0, pos: p0.clone(), fov: 62, rate: 10, paralaje: 0 };
  await anim(reduced ? 1 : 1150, e => {
    // sacas la silla, la giras hacia ti y te sientas mientras la acercas a la mesa
    silla.position.z = e < 0.4 ? lerp(sillaTapada.z, 0.7, curva.suave(tramo(e, 0, 0.4))) : lerp(0.7, 0.45, curva.suave(tramo(e, 0.45, 1)));
    rig.foco.yaw = lerp(y0, yaw1, curva.suave(tramo(e, 0, 0.45)));
    rig.foco.pos.lerpVectors(p0, BASE, curva.suave(tramo(e, 0.2, 1)));
    rig.foco.pitch = lerp(pi0, -0.12, curva.suave(e));
  });
  jug.sentado = true; jug.en = 'silla'; jug.pos.copy(BASE); sueltaFoco(); rig.rumbo = yaw1;
  cambia(vuelta === 'ocupado' ? 'ocupado' : 'libre');
}
registrar('silla', { nombre: 'Silla', mallas: sillaGiro.children.slice(0, 2), lugar: 'cualquiera', activo: () => gesto.estado === 'libre' && !jug.sentado,
  alClic: async () => { await sientate(); cambia('libre'); anuncia('Sentado a la mesa. Esc para levantarte.'); } });

/* ---------- caminar libre con WASD ---------- */
function corrMovimiento(dt) {
  const T = caminar.teclas; if (!T.size || gesto.estado !== 'libre' || caminar.activo) return;
  if (jug.sentado) { cambia('ocupado'); levantate().then(() => cambia('libre')); return; }   // v0.2.6: sentado, WASD te levanta (A y D ya no giran: lo hacen las flechas)
  if (enSillon.si) { cambia('ocupado'); levantaDelSillon().then(() => cambia('libre')); return; }
  let f = (T.has('w') ? 1 : 0) - (T.has('s') ? 1 : 0), l = (T.has('d') ? 1 : 0) - (T.has('a') ? 1 : 0); if (!f && !l) return;
  const n = Math.hypot(f, l); f /= n; l /= n;
  const v = caminar.vel * (agacha.si ? 0.45 : caminar.correr ? 1.7 : 1);   // v0.2.4: Mayús corre (2,3 m/s); v0.2.6: agachado, al 45 % (0,6 m/s) y sin correr
  const y = cam.yaw, vx = (-Math.sin(y) * f + Math.cos(y) * l) * v * dt, vz = (-Math.cos(y) * f - Math.sin(y) * l) * v * dt;
  const [x, z] = empujaFuera(jug.pos.x + vx, jug.pos.z + vz);
  jug.pos.x = x; jug.pos.z = z; jug.en = null;
  if (rig.foco && rig.foco.rate === 4) sueltaFoco();
}
function corrSilla() { if (jug.sentado) sillaGiro.rotation.y = cam.yaw; }

/* ---------- el sillón: sentarse a leer los libros de 2º (E49, E50) ---------- */
const enSillon = { si: false };
const OJOS_SILLON = v3(-1.8, 1.02, 3.0);
async function sientateEnSillon() {
  await ponAgachado(false, true);
  cambia('ocupado');
  const p0 = jug.pos.clone(); rig.foco = { yaw: cam.yaw, pitch: cam.pitch, pos: p0.clone(), fov: 62, rate: 9, paralaje: 0 };
  const y0 = cam.yaw, y1 = corto(cam.yaw, 0.2), pi0 = cam.pitch;   // mirando hacia la ventana, un poco hacia la mesita de los libros
  // te das la vuelta y te dejas caer: la curva «retroceso» baja un poco de más y se recoloca (el cojín cede)
  await anim(reduced ? 1 : 1300, e => { rig.foco.pos.lerpVectors(p0, OJOS_SILLON, curva.peso(tramo(e, 0.15, 1))); rig.foco.yaw = lerp(y0, y1, curva.suave(tramo(e, 0, 0.6))); rig.foco.pitch = lerp(pi0, -0.2, curva.suave(e)); });
  enSillon.si = true; jug.pos.copy(OJOS_SILLON); jug.en = 'sillon'; sueltaFoco(); cambia('libre');
  anuncia('En el sillón. A tu izquierda, en la mesita, los libros de 2º con su guía docente; detrás, la lámpara para leer. Esc para levantarte.');
}
async function levantaDelSillon() {
  if (!enSillon.si) return;
  const p0 = jug.pos.clone(), p1 = v3(PUNTOS.sillon.pos[0], DE_PIE, PUNTOS.sillon.pos[1]);
  rig.foco = { yaw: cam.yaw, pitch: cam.pitch, pos: p0.clone(), fov: 62, rate: 9, paralaje: 0 };
  const pi0 = cam.pitch;
  await anim(reduced ? 1 : 800, e => { const s = curva.suave(e); rig.foco.pos.set(lerp(p0.x, p1.x, s), lerp(p0.y, p1.y, curva.suave(tramo(e, 0, 0.75))), lerp(p0.z, p1.z, s)); rig.foco.pitch = lerp(pi0, -0.1, s); });
  enSillon.si = false; jug.pos.copy(p1); jug.en = 'sillon'; sueltaFoco();
}
registrar('sillon', { nombre: 'Sillón', mallas: sillonG.children.slice(0, 3), lugar: 'sillon', alcance: 0, activo: () => gesto.estado === 'libre' && !enSillon.si,
  alClic: () => sientateEnSillon() });

/* ---------- las lámparas: la lamparita de la mesita y la de pie del sillón (E56-14, pared del sillón) ---------- */
const lamparas = { mesita: { on: false, luz: luzMesita, pantalla: lamparitaPantalla, bombilla: lamparitaBombilla, max: 0.9 }, pie: { on: false, luz: luzLectura, pantalla: lamparaPiePantalla, bombilla: lamparaPieBombilla, max: 1.3 } };
function alternaLampara(k) {
  const L = lamparas[k]; L.on = !L.on; const on = L.on, i0 = L.luz.intensity;
  anim(reduced ? 1 : 260, e => { L.luz.intensity = lerp(i0, on ? L.max : 0, e); L.pantalla.material.emissiveIntensity = (on ? e : 1 - e) * 0.55; L.bombilla.material.emissiveIntensity = (on ? e : 1 - e) * 2.2; }, curva.sale);
  anuncia((k === 'mesita' ? 'Lamparita de la mesita ' : 'Lámpara de pie ') + (on ? 'encendida.' : 'apagada.'));
}
/* v0.2.6 (E63-6, decisión de Sergio; boceto 05): como en su cuarto, la luz solo se maneja con los interruptores. La lamparita
   se va; en su lugar, unas luces led detrás del cabecero de la cama. No se añade ninguna luz (cada luz cuesta en cada píxel):
   la de la lamparita se recoloca detrás del cabecero, y se ven una tira emisiva en el canto de arriba y un halo en la pared
   (un plano con un degradado, que se suma a lo que hay detrás). Se encienden en 0,6 s (regla 8).
   [Sergio: el color de tus leds; va un ámbar cálido] */
lamparitaG.visible = false;
const LED = { color: 0xF5B45A, z0: CAMA.z0 + 0.02, z1: CAMA.z1 - 0.02, y: 1.035, max: 0.75 };
luzMesita.color.setHex(LED.color); luzMesita.position.set(CAMA.x0 + 0.1, 1.2, (CAMA.z0 + CAMA.z1) / 2);
const ledTira = box(0.006, 0.008, LED.z1 - LED.z0, new THREE.MeshBasicMaterial({ color: 0x5A4632, toneMapped: false }), CAMA.x0 + 0.012, LED.y + 0.012, (LED.z0 + LED.z1) / 2);
ledTira.userData.noJuntar = true;
const ledHalo = (() => {
  const t = texFrom(256, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h * 1.05, 4, w / 2, h * 1.05, w * 0.62); g.addColorStop(0, 'rgba(255,214,150,1)'); g.addColorStop(0.35, 'rgba(245,165,80,.55)'); g.addColorStop(1, 'rgba(245,165,80,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const m = plano(LED.z1 - LED.z0 + 0.3, 0.62, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), SALA.x0 + 0.004, LED.y + 0.27, (LED.z0 + LED.z1) / 2, 0, Math.PI / 2);
  m.userData.noJuntar = true; return m;
})();
const leds = { on: false };
function alternaLeds() {
  leds.on = !leds.on; const on = leds.on, i0 = luzMesita.intensity, o0 = ledHalo.material.opacity;
  anim(reduced ? 1 : 600, e => { luzMesita.intensity = lerp(i0, on ? LED.max : 0, e); ledHalo.material.opacity = lerp(o0, on ? 0.85 : 0, e); ledTira.material.color.setHex(0x5A4632).lerp(new THREE.Color(0xFFD38A), on ? e : 1 - e); }, curva.pesoSin);
  anuncia(on ? 'Las luces del cabecero, encendidas.' : 'Las luces del cabecero, apagadas.');
}
function pulsaTecla(t) { anim(reduced ? 1 : 180, e => { t.rotation.z = 0.25 * Math.sin(Math.PI * e); }); }
registrar('lampara-pie', { nombre: 'Lámpara de pie', mallas: [lamparaPiePantalla, lamparaPieG.children[1]], lugar: 'sillon', alcance: 1.9, alClic: () => alternaLampara('pie') });
// los dos interruptores de la pared junto a la cama (foto 04): el izquierdo, los leds del cabecero; el derecho, la luz de techo.
// Cada uno es una cosa (antes, uno solo que miraba en qué mitad caía el clic: con la mira en el centro, eso no se entendía)
registrar('interruptor-leds', { nombre: 'Interruptor de los leds', mallas: [teclasCama[0]], lugar: 'mesita', alcance: 1.7, alClic: () => { pulsaTecla(teclasCama[0]); alternaLeds(); } });
registrar('interruptor-techo', { nombre: 'Interruptor de la luz', mallas: [teclasCama[1]], lugar: 'mesita', alcance: 1.7, alClic: () => { pulsaTecla(teclasCama[1]); alternaLuzTecho(); } });

/* ---------- la hoja que viene a la vista: agenda, recuerdos, libreta y la tarjeta de la pista (E56-13, 15, 16) ----------
   Una sola «hoja» para todo lo que se lee de papel: sale de su sitio, vuela a la vista y vuelve con Esc. Sin luz propia
   (se lee igual con la habitación a oscuras). Cada papel puede traer sus gestos (la agenda pasa de semana y abre enlaces). */
const hojaTex = texFrom(720, 960);
/* v0.2.5 (E60-3, boceto 02): la hoja ya no es un plano que crece desde el centro del objeto y vuela en línea recta
   (atravesaba la mochila, la mesita y el cajón). Ahora es el OBJETO a su tamaño real: una caja fina cuya cara de
   delante es lo que se lee y cuyos cantos tienen el color de lo que es (la agenda, violeta; una cartulina, crema).
   Su sitio se queda vacío mientras viaja (regla 3), sale por la abertura (los puntos de «desde.salida») y viene a la
   distancia de leer (regla 5: unos 35 cm; la vista se cierra a 46° como cuando enfocas). Esc: el camino al revés. */
const hojaCanto = new THREE.MeshLambertMaterial({ color: 0xFBF8EF });
const hojaCara = new THREE.MeshBasicMaterial({ map: hojaTex, toneMapped: false });
const hojaPlano = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [hojaCanto, hojaCanto, hojaCanto, hojaCanto, hojaCara, hojaCanto]);
hojaPlano.visible = false; hojaPlano.userData.noJuntar = true; scene.add(hojaPlano);
const papel = { desde: null, extra: null, alVolver: null, clave: null, tam: [0.21, 0.28], dist: 0.35, escribiendo: false };
const FOV_LEER = 46;
const Q_ARRIBA = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));   // la cara de delante (+z), hacia arriba (+y)
// la pose de lectura: delante de los ojos, de cara, a «dist»
function poseLectura(dist) { const d = camera.getWorldDirection(new THREE.Vector3()); return [camera.position.clone().addScaledVector(d, dist), camera.quaternion.clone()]; }
// lo que está tumbado (agenda, cartulina, libreta, tarjeta): su giro en el mundo con la cara de leer hacia arriba
function giroTumbado(obj) { return obj.getWorldQuaternion(new THREE.Quaternion()).multiply(Q_ARRIBA); }
// lo que tiene tapas (la agenda, la libreta): la cara que se lee mira hacia abajo y arriba se ve la tapa; al venir se da la vuelta, como al abrirla
const Q_ABAJO = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, Math.PI));
function giroConTapa(obj) { return obj.getWorldQuaternion(new THREE.Quaternion()).multiply(Q_ABAJO); }
// v0.2.5 (biblia: las teclas, solo en el manual y en Ajustes): los papeles ya no llevan teclas escritas; las primeras tres
// veces, un aviso de 3 s abajo, fuera del mundo, las recuerda («ayuda»)
async function abrePapel({ dibuja, desde, tam = [0.21, 0.28], extra = null, alVolver = null, clave = null, texto = '', dist = null, grosor = 0.003, canto = 0xFBF8EF, ayuda = '', nota = null }) {
  cambia('ocupado'); setHover(null);
  const [w, h] = tam, c = hojaTex.userData.canvas; c.width = Math.round(720 * (w > h ? w / h : 1)); c.height = Math.round(720 * (w > h ? 1 : h / w));
  hojaTex.userData.g = c.getContext('2d'); hojaTex.dispose();
  redibuja(hojaTex, dibuja);
  dist = dist || clamp(h * 1.6, 0.25, 0.42);
  Object.assign(papel, { desde, extra, alVolver, clave, tam, dibuja, dist, escribiendo: false });
  hojaCanto.color.setHex(canto);
  const p0 = desde.pos(), q0 = desde.quat();
  hojaPlano.position.copy(p0); hojaPlano.quaternion.copy(q0); hojaPlano.scale.set(w, h, grosor); hojaPlano.visible = true;
  (desde.ocultar || []).forEach(m => { m.visible = false; });
  if (desde.alSalir) desde.alSalir();
  rig.fovLee = FOV_LEER; insp.q.identity(); reiniciaGiro();
  await trayecto(hojaPlano, { puntos: [p0, ...(desde.salida ? desde.salida() : [])], fin: () => poseLectura(dist), dur: desde.dur || 950, alto: desde.alto ?? 0.08, giro: desde.giro });
  cambia('papel'); muestraNota(nota || clave, texto);   // v0.2.6: sin el aviso de teclas (E63-11); la nota y el viñeteado (E63-3)
}
function rePapel() { redibuja(hojaTex, papel.dibuja); }
// mientras lees, el papel se queda a su distancia aunque la cámara acabe de asentarse (antes podía quedar a 24 cm)
// v0.2.6 (E63-2): el papel en la mano también se gira (arrastrando o con las flechas, si el papel no las usa para otra cosa),
// con el mismo muelle que la inspección (insp.q: en el modo papel no hay nada más en la mano)
function corrPapel(dt) {
  if (gesto.estado !== 'papel' || !hojaPlano.visible) return; corrGiro(dt);
  const [p, q] = poseLectura(papel.dist), k = reduced ? 1 : 1 - Math.exp(-dt * 10);
  hojaPlano.position.lerp(p, k); hojaPlano.quaternion.slerp(q.multiply(insp.q), k);
}
// solo la cara de delante se lee (los cantos no tienen texto)
function papelBajo() { raycaster.setFromCamera(ndc, camera); const h = raycaster.intersectObject(hojaPlano)[0]; return h && h.face && h.face.materialIndex === 4 ? h.uv : null; }
async function guardaPapel() {
  ocultaNota();
  const d = papel.desde, [w, h] = papel.tam;
  const p0 = d.pos(), q0 = d.quat();
  rig.fovLee = null;
  await trayecto(hojaPlano, { puntos: [p0, ...(d.salida ? d.salida() : [])], qFin: q0, vuelta: true, dur: d.durVuelta || 800, alto: d.alto ?? 0.08 });
  hojaPlano.visible = false; (d.ocultar || []).forEach(m => { m.visible = true; });
  if (d.alVolver) d.alVolver();
}
/* v0.2.6 (E63-2, boceto 02): el papel en la mano es una inspección. Arrastrar lo gira; un clic en una parte que hace algo
   (un enlace de la agenda, la esquina para pasar de semana) la hace, y un clic en el resto es la E: lo devuelve a su sitio.
   F usa (la agenda abre lo publicado; la libreta y la cápsula, a escribir; el pósit, a pegarlo). Esc, un paso atrás */
const papelArr = { a: null };
modo('papel', {
  punto: () => (papelArr.a && papelArr.a.movido > 6 ? ['agarre'] : papel.extra && papel.extra.punto ? papel.extra.punto(papelBajo()) : ['punto']),
  down(e) { papelArr.a = { x: e.clientX, y: e.clientY, movido: 0, t: e.timeStamp }; giro.arrastrando = true; giro.wx = giro.wy = 0; },
  move(e) {
    const a = papelArr.a;
    if (a) { const dx = (e.clientX - a.x) * GIRO.porPx, dy = (e.clientY - a.y) * GIRO.porPx; a.movido += Math.abs(e.clientX - a.x) + Math.abs(e.clientY - a.y); a.x = e.clientX; a.y = e.clientY; if (a.movido > 6) empujaGiro(dx, dy); }
    actualizaPunto();
  },
  up() {
    const a = papelArr.a; papelArr.a = null; giro.arrastrando = false; giro.wx = giro.wy = 0;
    if (a && a.movido > 6) { actualizaPunto(); return; }
    if (papel.extra && papel.extra.clic && papel.extra.clic(papelBajo()) !== false) return;   // un clic en algo de la hoja
    modos.papel.esc();                                                                    // un clic en el resto = E: lo devuelves
  },
  wheel(e) { if (papel.extra && papel.extra.rueda) papel.extra.rueda(e); },
  tecla(e) {
    const x = papel.extra, escribe = x && (typeof x.escribe === 'function' ? x.escribe() : x.escribe);
    // los papeles en los que se escribe (la libreta, la cápsula, el pósit): F empieza a escribir y, mientras, las teclas son
    // letras (también la E y la F); Esc deja de escribir. Así E y F no se pierden en el texto
    if (escribe && papel.escribiendo) return !!(x.tecla && x.tecla(e));
    if (escribe && (e.key === 'f' || e.key === 'F') && !e.repeat) { papel.escribiendo = true; rePapel(); anuncia('Escribe. Intro para terminar; Esc para dejar de escribir.'); return true; }
    if (x && !escribe && x.tecla && x.tecla(e)) return true;
    const k = e.key;
    if (k === 'ArrowLeft') empujaGiro(-0.35, 0); else if (k === 'ArrowRight') empujaGiro(0.35, 0);
    else if (k === 'ArrowUp') empujaGiro(0, -0.35); else if (k === 'ArrowDown') empujaGiro(0, 0.35);
    else if ((k === 'e' || k === 'E') && !e.repeat) modos.papel.esc();
    else if ((k === 'f' || k === 'F') && !e.repeat) { if (papel.extra && papel.extra.usar) papel.extra.usar(); else anuncia('No tiene otro uso: es para leerlo.'); }
    else return false;
    return true;
  },
  async esc() {
    if (papel.escribiendo) { papel.escribiendo = false; rePapel(); anuncia('Dejas de escribir.'); return; }   // un paso atrás
    cambia('ocupado');
    await guardaPapel();
    if (papel.alVolver) await papel.alVolver();
    sueltaFoco(); cambia('libre'); if (papel.clave) devuelveFoco(papel.clave);
  }
});

/* ---------- la agenda de la mochila: una semana por página (E56-15, decisión de Sergio) ----------
   Se abre en la semana de hoy; ← → (o la rueda, o un clic en las esquinas) pasan de semana, desde la anterior hasta la
   del examen de FP1. Un clic en una línea con «→» abre ese artículo en la web; solo llevan enlace los que ya han salido
   (lo programado no se enlaza: la regla A3 de la web). */
const DIA = 86400000;
function lunesDe(f) { const d = new Date(f.getFullYear(), f.getMonth(), f.getDate()); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; }
function isoDe(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], DIAS_L = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const agenda = { semana: 0, filas: [] };
function hoyCanarias() { const t = horaReal(); return new Date(t.y, t.m - 1, t.d); }
function semanasAgenda() {
  const ini = new Date(lunesDe(hoyCanarias()).getTime() - 7 * DIA), ult = lunesDe(new Date(2027, 0, 8)), n = Math.round((ult - ini) / (7 * DIA)) + 1;
  return { ini, n };
}
function dibujaAgenda(c, w, h) {
  const { ini, n } = semanasAgenda(), lunes = new Date(ini.getTime() + agenda.semana * 7 * DIA), hoy = isoDe(hoyCanarias());
  c.fillStyle = '#FBF8EF'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#C2362B'; c.fillRect(92, 0, 3, h);
  const dom = new Date(lunes.getTime() + 6 * DIA);
  c.fillStyle = '#1E1B2E'; cabe(c, 'Semana del ' + lunes.getDate() + (lunes.getMonth() !== dom.getMonth() ? ' ' + MESES[lunes.getMonth()] : '') + ' al ' + dom.getDate() + ' ' + MESES[dom.getMonth()], 120, 90, w - 160, 46, '600', DISP);
  c.fillStyle = '#5A566E'; c.font = '500 24px ' + BODY; c.fillText('Lo que sale en la web y los exámenes', 120, 128);
  agenda.filas = [];
  for (let d = 0; d < 7; d++) {
    const f = new Date(lunes.getTime() + d * DIA), iso = isoDe(f), y0 = 170 + d * 104, items = AGENDA.filter(a => a[0] === iso);
    c.fillStyle = 'rgba(47,95,208,.16)'; c.fillRect(40, y0 + 100, w - 80, 2);
    if (iso === hoy) { c.fillStyle = 'rgba(255,107,74,.12)'; c.fillRect(40, y0 + 4, w - 80, 96); }
    c.fillStyle = iso === hoy ? '#C2362B' : '#5A566E'; c.font = '700 40px ' + MANO; c.fillText(DIAS_L[d] + ' ' + f.getDate(), 112, y0 + 60);
    items.slice(0, 2).forEach(([, t, url], k) => {
      const conEnlace = !!url && publicado(iso), y = y0 + (items.length > 1 ? 44 + k * 42 : 62);
      c.fillStyle = conEnlace ? '#4638B8' : (iso < hoy ? '#8E8AA3' : '#1E1B2E');
      cabe(c, t + (conEnlace ? '  →' : ''), 230, y, w - 280, 36, '700', MANO);
      agenda.filas.push({ y0: y - 36, y1: y + 8, url: conEnlace ? url : '', t });
    });
    if (!items.length) { c.fillStyle = 'rgba(142,138,163,.5)'; c.font = '600 30px ' + MANO; c.fillText('—', 230, y0 + 62); }
  }
  c.fillStyle = '#8E8AA3'; c.font = '500 22px ' + BODY; c.textAlign = 'center';
  c.fillText((agenda.semana > 0 ? '‹   ' : '') + 'semana ' + (agenda.semana + 1) + ' de ' + n + (agenda.semana < n - 1 ? '   ›' : ''), w / 2, h - 30); c.textAlign = 'left';
}
function agendaFila(uv) { if (!uv) return null; const y = (1 - uv.y) * hojaTex.userData.canvas.height; return agenda.filas.find(f => y >= f.y0 && y <= f.y1) || null; }
function agendaPasa(d) {
  const { n } = semanasAgenda(), s = clamp(agenda.semana + d, 0, n - 1); if (s === agenda.semana) return;
  agenda.semana = s; rePapel();
  const q0 = hojaPlano.quaternion.clone(); if (!reduced) anim(260, e => { hojaPlano.quaternion.copy(q0).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.sin(Math.PI * e) * 0.25 * -d, 0))); }, curva.suave);
  const { ini } = semanasAgenda(), l = new Date(ini.getTime() + agenda.semana * 7 * DIA);
  anuncia('Semana del ' + l.getDate() + ' de ' + MESES[l.getMonth()] + ': ' + (AGENDA.filter(a => { const f = new Date(a[0] + 'T00:00'); return f >= l && f < new Date(l.getTime() + 7 * DIA); }).map(a => fechaCorta(a[0]) + ', ' + a[1]).join('. ') || 'nada apuntado') + '.');
}
const agendaExtra = {
  punto: uv => { const f = agendaFila(uv); if (f && f.url) return ['enlace', 'Abrir en la web']; if (uv && (uv.x < 0.18 || uv.x > 0.82) && uv.y < 0.14) return ['pagina', 'Otra semana']; return ['punto']; },
  clic: uv => { const f = agendaFila(uv); if (f && f.url) { window.open(f.url, '_blank', 'noopener'); return true; } if (uv && (uv.x < 0.18 || uv.x > 0.82) && uv.y < 0.14) { agendaPasa(uv.x < 0.5 ? -1 : 1); return true; } return false; },
  rueda: e => agendaPasa(e.deltaY > 0 ? 1 : -1),
  tecla: e => { if (e.key === 'ArrowRight' || e.key === 'PageDown') { agendaPasa(1); return true; } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { agendaPasa(-1); return true; } if (e.key === 'Enter') { agendaExtra.usar(); return true; } return false; },
  usar: () => { const f = agenda.filas.find(x => x.url); if (f) window.open(f.url, '_blank', 'noopener'); else anuncia('Esta semana no hay nada publicado todavía.'); }
};
// v0.2.5 (E60-3, boceto 02): la solapa se levanta con su peso; la agenda (la de verdad, a su tamaño) sube 27 cm por la
// abertura, sin tocar la tela, y desde ahí gira y viene hacia ti. Su hueco se ve en la mochila. Esc: el camino al revés
// y la solapa baja al final
const AGENDA_FUERA = v3(0, 0.30, -0.06);   // v0.2.6: 3 cm más arriba (antes 0,27): la agenda sale entera antes de girar
/* v0.2.6 (E63-2, decisión de Sergio, boceto 02): la mochila es un CONTENEDOR con cuatro fases. E la abre (la solapa se
   levanta y se queda); E en la agenda la saca (inspeccionarla: la nota, girarla, F la abre por lo publicado); E o Esc la
   devuelven a la mochila, que sigue abierta; E en la mochila la cierra. Antes un clic hacía todo seguido y Esc lo deshacía */
const mochilaEst = { abierta: false }, AGENDA_ASOMA = 0.115;
// v0.2.6 (E63-16, boceto 06): la BOCA de la mochila. El cuerpo es una caja redondeada maciza: la agenda «salía» cruzando su
// tapa de arriba, que no tenía abertura. Ahora, al levantar la solapa se ve la boca (la tela abierta, oscura por dentro, a la
// medida de la agenda y 2 cm más), y la agenda sale por ella
const bocaMochila = (() => {
  const t = texFrom(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w * 0.62); g.addColorStop(0, '#07060C'); g.addColorStop(0.75, '#141221'); g.addColorStop(1, '#2E2A42'); c.fillStyle = g; rr(c, 4, 4, w - 8, h - 8, 26); c.fill(); });
  const m = plano(0.26, 0.25, new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }), 0, 0.1215, -0.065, -Math.PI / 2, 0, mochilaG);
  m.scale.set(1, 0.001, 1); m.visible = false; m.userData.noJuntar = true; return m;
})();
async function solapaMochila(abrir) {
  if (abrir === mochilaEst.abierta) return; mochilaEst.abierta = abrir;
  const a0 = mochilaTapa.rotation.x, a1 = abrir ? -1.9 : 0, y0 = agendaG.position.y, y1 = abrir ? AGENDA_ASOMA : AGENDA_DENTRO.y; bocaMochila.visible = true;
  // abierta, la agenda asoma 6 mm por la boca (se ve y se puede coger); cerrada, vuelve a hundirse en la mochila
  await anim(reduced ? 1 : (abrir ? 520 : 420), e => { mochilaTapa.rotation.x = lerp(a0, a1, e); bocaMochila.scale.y = Math.max(0.001, -mochilaTapa.rotation.x / 1.9); agendaG.position.y = lerp(y0, y1, curva.suave(e)); }, curva.peso);
  bocaMochila.visible = abrir;
}
async function abreMochila() {
  cambia('ocupado'); setHover(null);
  await miraA([mochilaG.position.x, 0.65, mochilaG.position.z], 450);
  await solapaMochila(true); cambia('libre'); anuncia('La mochila, abierta: dentro, la agenda.');
}
async function sacaAgenda() {
  agenda.semana = 1;
  await abrePapel({ dibuja: dibujaAgenda, extra: agendaExtra, clave: 'agenda', nota: 'mochila', tam: [0.15, 0.21], grosor: 0.022, canto: 0x4638B8,
    desde: { pos: () => agendaG.getWorldPosition(new THREE.Vector3()), quat: () => giroConTapa(agendaG), ocultar: [agendaG],
             // v0.2.6 (boceto 06): sube recta por la abertura hasta que la agenda ENTERA está fuera de la tela (su media diagonal,
             // 13 cm, por encima del borde de 12 cm, y 3 cm más) y solo entonces gira y viene (giro desde el 35 % del camino)
             salida: () => [mochilaG.localToWorld(v3(0, 0.15, -0.06)), mochilaG.localToWorld(AGENDA_FUERA.clone())], dur: 1250, giro: [0.38, 0.88] },
    texto: 'Flechas: otra semana. F o Intro: abre lo que ya ha salido.' });
}
registrar('mochila', { nombre: 'Mochila', mallas: [mochila, mochilaSolapa], lugar: 'cama', alcance: 1.6, alClic: () => (mochilaEst.abierta ? solapaMochila(false) : abreMochila()) });
registrar('agenda', { nombre: 'La agenda', mallas: agendaG.children.filter(m => m.isMesh), lugar: 'cama', alcance: 1.6, activo: () => gesto.estado === 'libre' && mochilaEst.abierta && agendaG.visible, alClic: () => sacaAgenda() });

/* ---------- los cajones de la mesita: recuerdos de 1º y la libreta de ideas (decisión de Sergio, 5 nov) ---------- */
function dibujaRecuerdos(c, w, h) {
  c.fillStyle = '#FBF8EF'; c.fillRect(0, 0, w, h); c.fillStyle = '#C2362B'; c.fillRect(60, 64, 80, 8);
  c.fillStyle = '#1E1B2E'; c.font = '600 54px ' + DISP; c.fillText('Primero de GCID', 60, 140);
  c.fillStyle = '#5A566E'; cabe(c, 'Lo que salió de cada asignatura en la web', 60, 186, w - 120, 28, '500', BODY);
  LIBROS.filter(b => b.curso === 1).forEach((b, i) => {
    const y = 270 + i * 112;
    c.fillStyle = b.color; c.fillRect(60, y - 44, 10, 74);
    c.fillStyle = '#1E1B2E'; c.font = '600 40px ' + DISP; c.fillText(b.code, 92, y);
    c.fillStyle = '#2E2A42'; cabe(c, b.sub, 92, y + 36, w - 340, 28, '500', BODY);
    c.fillStyle = b.estado === 'Completa' ? '#16794B' : '#C2362B'; c.font = '600 28px ' + BODY; c.textAlign = 'right'; c.fillText(b.estado.toLowerCase(), w - 60, y); c.textAlign = 'left';
  });
  c.fillStyle = '#1E1B2E'; c.font = '600 32px ' + DISP; c.fillText('Artículos en la web', 60, 740);
  c.fillStyle = '#2E2A42'; cabe(c, CARPETAS.filter(f => f.n).map(f => f.nombre + ' ' + f.n).join(' · '), 60, 790, w - 120, 28, '500', BODY);
  c.fillStyle = '#4638B8'; c.font = '700 34px ' + MANO; wrap(c, 'No saqué las mejores notas; lo que sí saqué está en la web.', 60, 870, w - 120, 40);
}
// v0.2.5 (biblia): las ideas de la web, con su fecha, sin hablar del desarrollo del cuarto; la pista del archivo oculto vive aquí
const IDEAS = [['mar', 'Empezar la web con Python desde cero'], ['sep', 'Que parezca una terminal, pero cálida'], ['oct', 'Un juez de ejercicios, como el VPL de clase'],
  ['3 nov', 'Mi cuarto en 3D, para enseñar la web sin decirlo'], ['3 nov', 'Los exámenes, en discos; los simuladores, en USB'], ['4 nov', 'Una ventana con la hora de verdad'], ['5 nov', 'En el PC hay un archivo que no se ve a simple vista']];
function dibujaLibreta(c, w, h) {
  c.fillStyle = '#FBF8EF'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(47,95,208,.14)'; for (let y = 200; y < h - 40; y += 86) c.fillRect(40, y + 22, w - 80, 2);
  c.fillStyle = '#C2362B'; c.fillRect(150, 0, 3, h);
  c.fillStyle = '#1E1B2E'; c.font = '600 50px ' + DISP; c.fillText('Libreta de ideas', 60, 100);
  c.fillStyle = '#5A566E'; c.font = '500 24px ' + BODY; c.fillText('lo que se me ocurre para la web, con su fecha', 60, 142);
  IDEAS.forEach(([f, t], i) => { const y = 214 + i * 86; c.fillStyle = '#C2362B'; c.font = '700 34px ' + MANO; c.fillText(f, 58, y); c.fillStyle = '#2E2A42'; cabe(c, t, 172, y, w - 210, 36, '700', MANO); });
}
// el contenido de cada cajón: una cajita de cartulinas (recuerdos) y la libreta
{
  const [c1, c2] = mesitaCajones;
  rbox(0.16, 0.05, 0.22, 0.006, mat(0xF7F1D9, { r: 0.8 }), 0, 0.025, 0, c1.cont);
  c1.cosa = [box(0.14, 0.004, 0.2, mat(0xFBF8EF, { r: 0.9 }), 0, 0.052, 0, c1.cont)];                       // la cartulina de arriba (la que sale)
  c2.cosa = [rbox(0.15, 0.016, 0.21, 0.004, mat(0x4638B8, { r: 0.6 }), 0, 0.008, 0, c2.cont), box(0.14, 0.004, 0.012, mat(0xFF6B4A, { r: 0.6 }), 0, 0.017, 0.07, c2.cont)];
  c1.tam = [0.14, 0.2]; c1.grosor = 0.004; c1.canto = 0xFBF8EF; c2.tam = [0.15, 0.21]; c2.grosor = 0.016; c2.canto = 0x4638B8;
}
const cajonMesita = [{ titulo: 'Recuerdos de 1º', dibuja: dibujaRecuerdos, texto: 'Recuerdos de 1º: FP1, FP2 e IC2, completas en la web; IC1, en curso.' },
                     { titulo: 'La libreta de ideas', dibuja: dibujaLibreta, texto: 'La libreta de ideas: ' + IDEAS.map(i => i[0] + ', ' + i[1]).join('. ') + '.' }];
function cajonMesitaMueve(i, abrir) { const C = mesitaCajones[i], a0 = C.abierto; C.abierto = abrir ? 1 : 0; return anim(reduced ? 1 : (abrir ? 560 : 480), e => { C.g.position.x = C.x0 + 0.27 * lerp(a0, C.abierto, e); }, curva.peso); }
/* v0.2.6 (E63-2 y 16, boceto 06): cada cajón de la mesita es un CONTENEDOR con cuatro fases. E lo abre (y se queda abierto);
   E en lo de dentro (la cartulina de los recuerdos, la libreta) lo saca; E o Esc lo devuelven; E en el cajón lo cierra.
   Y ya no atraviesa: antes salía en horizontal a 2 cm del fondo y cruzaba el FRENTE del propio cajón (su canto de arriba
   está a 11 cm del centro del cajón). Ahora: se desliza 3 cm hacia el frente (para salir de debajo del tablero), sube recto
   hasta 3,5 cm por encima del canto del frente (con 2 cm, la curva bajaba al doblar y el canto de la libreta lo rozaba), sale por encima de él y solo entonces sube y gira hacia ti.
   Comprobado con __slAtraviesa (162 puntos del papel contra las cajas del mueble en 121 instantes) y con su tira. */
function salidaMesita(i, ref) {
  const C = mesitaCajones[i], p = ref.getWorldPosition(new THREE.Vector3());
  const canto = C.g.position.y + (C.alto - 0.012) / 2, frente = C.g.position.x;
  const a = p.clone().add(v3(0.03, 0.004, 0)), b = v3(a.x, canto + 0.035, a.z), c = v3(frente + 0.11, canto + 0.045, a.z);
  return [a, b, c, v3(c.x + 0.03, MESITA.alto + 0.12, c.z)];
}
function sacaDeMesita(i) {
  const C = mesitaCajones[i], ref = C.cosa[0];
  return abrePapel({ dibuja: cajonMesita[i].dibuja, extra: cajonMesita[i].extra || null, clave: 'mesita-cajon-' + (i + 1), tam: C.tam, grosor: C.grosor, canto: C.canto,
    desde: { pos: () => ref.getWorldPosition(new THREE.Vector3()), quat: () => (i ? giroConTapa(ref) : giroTumbado(ref)), ocultar: C.cosa,
             salida: () => salidaMesita(i, ref), dur: 1300, durVuelta: 1100, giro: [0.62, 0.92] },
    texto: cajonMesita[i].texto });
}
mesitaCajones.forEach((C, i) => {
  registrar('mesita-cajon-' + (i + 1), { nombre: i ? 'Cajón de abajo' : 'Cajón de arriba', mallas: [C.frente, C.tirador], puntero: 'mano', lugar: 'mesita', alcance: 1.6,
    alClic: async () => { cambia('ocupado'); await cajonMesitaMueve(i, !C.abierto); cambia('libre'); anuncia(C.abierto ? (i ? 'Dentro, la libreta de ideas.' : 'Dentro, la cajita de los recuerdos de 1º.') : 'Cierras el cajón.'); } });
  registrar(i ? 'libreta' : 'recuerdos', { nombre: i ? 'La libreta de ideas' : 'Recuerdos de 1º', mallas: C.cosa.filter(m => m.isMesh), lugar: 'mesita', alcance: 1.6,
    activo: () => gesto.estado === 'libre' && C.abierto > 0.5 && C.cosa[0].visible, alClic: () => sacaDeMesita(i) });
});

/* ---------- el cajón de arriba de la mesa: la tarjeta de la pista se coge y se lee (E56-16) ---------- */
// v0.2.5: lo que sale del cajón de la mesa sube 1,5 cm, sale hacia ti hasta pasar el canto del tablero (z = 0) y sube
function salidaCajonMesa(p, medio) { const a = p.clone().add(v3(0, 0.015, 0)), b = v3(a.x, a.y, Math.max(a.z, medio + 0.035)); return [a, b, v3(b.x, MESA_Y + 0.1, b.z + 0.03)]; }
function dibujaPista(c, w, h) { const t = pistaTex.userData.canvas; c.drawImage(t, 0, 0, w, h); }
registrar('pista', { nombre: 'Una tarjeta', mallas: [pistaCarta], lugar: 'mesa', activo: () => gesto.estado === 'libre' && cajonArribaM.obj > 0.1,
  alClic: () => abrePapel({ dibuja: dibujaPista, tam: [0.15, 0.094], dist: 0.28, grosor: 0.001, clave: 'cajon-arriba',
    desde: { pos: () => pistaCarta.getWorldPosition(new THREE.Vector3()), quat: () => pistaCarta.getWorldQuaternion(new THREE.Quaternion()), ocultar: [pistaCarta], salida: () => salidaCajonMesa(pistaCarta.getWorldPosition(new THREE.Vector3()), 0.047) },
    texto: 'La tarjeta: «Pista. Lo que no se ve también está. Busca en el PC». Esc para dejarla.' }) });

/* ---------- la cama y el móvil (E49 y la puerta de la versión móvil, E53) ---------- */
const movil = { ult: 0, vibra: 0, abierto: false, app: null, sel: 0, zonas: [], enMano: false };
const OJOS_BORDE = v3(-0.88, 0.98, 1.42), OJOS_TUMBADO = v3(-2.22, 0.8, 1.42), MOVIL_CARA = v3(-2.037, 0.998, 1.443);   // v0.2.5 (regla 5): a 27 cm de los ojos (antes, 35)
// v0.2.4: el dibujo del móvil y sus apps están en 12-usos.js (dibujaMovil, telPunto, telClic, telTecla)
// v0.2.3 (E56-24): tumbarse en UN movimiento: una curva de Bézier de pie → borde de la cama → almohada; el giro y la
// mirada al techo se reparten por tramos que se solapan, y el móvil empieza a subir antes de que acabes de tumbarte
async function acuestate() {
  await ponAgachado(false, true);
  cambia('ocupado'); setHover(null);
  const p0 = jug.pos.clone(), y0 = cam.yaw, pi0 = cam.pitch, yB = corto(y0, -Math.PI / 2);
  rig.foco = { yaw: y0, pitch: pi0, pos: p0.clone(), fov: 62, rate: 10, paralaje: 0 };
  const _p = new THREE.Vector3();
  const subeMovil = (async () => {
    await espera(reduced ? 0 : 1350);
    movil.abierto = true; dibujaMovil(0);
    // v0.2.5: el móvil es tuyo: sale del bolsillo (antes, de la mesita)
    const [m0, q0] = poseBolsillo(); scene.attach(movilG); movilG.position.copy(m0); movilG.quaternion.copy(q0); movilG.visible = true;
    const q1 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(MOVIL_CARA, OJOS_TUMBADO, v3(-1, 0, 0))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0)));
    await anim(reduced ? 1 : 900, e => { movilG.position.lerpVectors(m0, MOVIL_CARA, e); movilG.position.y += Math.sin(e * Math.PI) * 0.04; movilG.quaternion.slerpQuaternions(q0, q1, e); }, curva.peso);
  })();
  await anim(reduced ? 1 : 2100, e => {
    bezier2(p0, OJOS_BORDE, OJOS_TUMBADO, curva.suave(e), _p); rig.foco.pos.copy(_p);
    rig.foco.yaw = lerp(y0, yB, curva.suave(tramo(e, 0, 0.45)));
    rig.foco.pitch = e < 0.4 ? lerp(pi0, -0.15, curva.suave(tramo(e, 0, 0.4))) : lerp(-0.15, 1.15, curva.suave(tramo(e, 0.35, 1)));
  }, curva.lineal);
  await subeMovil; rig.fovLee = 40;
  jug.pos.copy(OJOS_TUMBADO); jug.en = 'cama';
  { const a = anglesTo(OJOS_TUMBADO, MOVIL_CARA), y1 = rig.foco.yaw, p1 = rig.foco.pitch, y2 = corto(y1, a.yaw); rig.foco.rate = 30; await anim(reduced ? 1 : 450, e => { rig.foco.yaw = lerp(y1, y2, e); rig.foco.pitch = lerp(p1, a.pitch, e); }, curva.suave); rig.foco.paralaje = 0.03; }
  cambia('cama');
  movil.app = null; dibujaMovil(0);
  anuncia('Tumbado en la cama, con el móvil: Linterna, Cámara, Estudio, Web, Mapa y Ajustes. Flechas e Intro, o clic. Esc para levantarte.');
}
modo('cama', {
  // v0.2.4: tumbado, el móvil es el de siempre con sus apps (la pausa de 5 minutos ya no está: la sustituye Estudio)
  punto: () => telPunto(), move() { actualizaPunto(); }, up() { telClic(); },
  tecla(e) { return telTecla(e); },
  async esc() {
    // levantarse, también en un movimiento: almohada → borde → de pie, mientras el móvil vuelve a la mesita
    cambia('ocupado'); movil.abierto = false; rig.fovLee = null;
    // v0.2.5: el móvil vuelve a tu bolsillo (antes, a la mesita)
    trayecto(movilG, { puntos: [movilG.position.clone()], fin: poseBolsillo, dur: 600, alto: 0.0, curvaT: curva.pesoSin }).then(() => { movilG.visible = false; dibujaMovil(0); });
    const fin = v3(PUNTOS.cama.pos[0], DE_PIE, PUNTOS.cama.pos[1]), y0 = cam.yaw, pi0 = cam.pitch, _p = new THREE.Vector3();
    rig.foco = { yaw: y0, pitch: pi0, pos: OJOS_TUMBADO.clone(), fov: 62, rate: 10, paralaje: 0 };
    await anim(reduced ? 1 : 1700, e => {
      bezier2(OJOS_TUMBADO, OJOS_BORDE, fin, curva.suave(e), _p); rig.foco.pos.copy(_p);
      rig.foco.pitch = lerp(pi0, -0.1, curva.suave(tramo(e, 0, 0.6)));
      rig.foco.yaw = lerp(y0, corto(y0, -Math.PI / 2), curva.suave(tramo(e, 0.4, 1)));
    }, curva.lineal);
    jug.pos.copy(fin); jug.en = 'cama'; sueltaFoco(); cambia('libre'); devuelveFoco('cama');
  }
});
registrar('cama', { nombre: 'Cama', mallas: [camaG.children[1], camaG.userData.manta], lugar: 'cama', alcance: 0, alClic: () => acuestate() });
registrar('movil', { nombre: 'Móvil', mallas: [movilCuerpo, movilPantalla], lugar: 'cualquiera', activo: () => gesto.estado === 'libre', alClic: () => sacaMovil() });

/* ---------- el armario: se abre la puerta que tocas (E56-12); el espejo refleja (E56-11) ---------- */
const SECCION = [{ mira: v3(-2.3, 1.25, -0.95), nombre: 'la barra con la ropa colgada' }, { mira: v3(-2.0, 1.25, -0.95), nombre: 'la ropa colgada y la doblada' }, { mira: v3(-1.66, 1.0, -0.95), nombre: 'las baldas y la caja de personalización' }];
// v0.2.4 (E59-6): la puerta de la izquierda se abría 100° y atravesaba la pared y el corcho. Ahora cada puerta tiene su
// tope: la de la izquierda, 77° (1,35 rad: su canto queda a 3,4 cm del corcho; cuenta en material/v0.2.4/fragmentos.md, F2);
// las otras dos, 100° (no tienen nada al lado). El retroceso de la curva no pasa del tope
const TOPE_PUERTA = [1.35, 1.75, 1.75];
function puertaArmario(i, abrir) { const P = armarioPuertas[i], a0 = P.abierta; P.abierta = abrir ? 1 : 0; return anim(reduced ? 1 : (abrir ? 850 : 600), e => { P.p.rotation.y = -P.lado * TOPE_PUERTA[i] * Math.min(1, lerp(a0, P.abierta, e)); }, abrir ? curva.peso : curva.suave); }
/* v0.2.6 (E63-2, boceto 02): las puertas del armario se abren y se cierran con la E y se quedan como las dejes (antes, abrir
   entraba en «mirar» y Esc la cerraba). Detrás de la derecha, la caja de las cosas para cambiar el cuarto, que se observa */
armarioPuertas.forEach((P, i) => {
  registrar(i === 1 ? 'armario' : 'armario-' + (i + 1), { nombre: ['Armario', 'Puerta del espejo', 'Armario'][i], mallas: [P.hoja, P.tirador], lugar: 'armario', alcance: 1.7, puntero: 'mano',
    alClic: async () => {
      const abrir = !P.abierta; cambia('ocupado'); setHover(null);
      if (abrir) enfoca(SECCION[i].mira, ojos(), 56, { paralaje: 0.03, rate: 3.5 });
      await puertaArmario(i, abrir); cambia('libre');
      anuncia(abrir ? 'Abres el armario: ' + SECCION[i].nombre + '.' : 'Cierras el armario.');
    } });
});
registraMirarCerca('caja-armario', 'Caja de las cosas para cambiar el cuarto', cajaArmario.mallas, cajaArmario.punto, v3(0, 0, 1), 0.5, '',
  { lugar: 'armario', alcance: 1.9, activo: () => gesto.estado === 'libre' && armarioPuertas[2].abierta > 0.5 });

// el espejo: un Reflector dibuja el cuarto otra vez desde el otro lado del cristal (365 llamadas más). Para que no
// cueste: a 256 × 512, solo si estás de pie a menos de 2,8 m y uno de cada dos fotogramas; si no, se queda con el
// último dibujo (al cargar se hace uno desde delante del armario, para que nunca salga negro)
const espejoEst = { n: 0, render: espejo.onBeforeRender, veces: 0 };
espejo.onBeforeRender = function (r, s, c) {
  if (c !== camera || !$('#os').hidden || jug.sentado) return;
  if (camera.position.distanceTo(espejo.getWorldPosition(_vEsp)) > 2.8 || (espejoEst.n++ % 2) !== 0) return;
  espejoEst.render.call(this, r, s, c); espejoEst.veces++;
};
function espejoInicial() {
  const p = camera.position.clone(), q = camera.quaternion.clone();
  camera.position.set(-2.05, 1.62, 0.3); camera.lookAt(-2.05, 1.2, -0.62); camera.updateMatrixWorld();
  try { espejoEst.render.call(espejo, renderer, scene, camera); } catch (e) { /* sin espejo: no pasa nada */ }
  camera.position.copy(p); camera.quaternion.copy(q); camera.updateMatrixWorld();
}
const _vEsp = new THREE.Vector3();

/* ---------- el rincón de juegos (E55): la tele se enciende con un «próximamente» ---------- */
const tele = { on: false, ult: 0 };
function dibujaTele(t) {
  const c = teleTex.userData.g, w = 960, h = 544;
  if (!tele.on) { c.fillStyle = '#07060C'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(201,197,220,.06)'); g.addColorStop(1, 'rgba(201,197,220,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); teleTex.needsUpdate = true; return; }
  c.fillStyle = '#141221'; c.fillRect(0, 0, w, h);
  const cel = 32, cols = 30, filas = 17, n = reduced ? 0 : Math.floor(t / 140);
  c.fillStyle = 'rgba(169,158,245,.05)'; for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) c.fillRect(i * cel + 1, j * cel + 1, cel - 2, cel - 2);
  const per = 2 * (cols - 4) + 2 * (filas - 4), pos = k => { k = ((k % per) + per) % per; if (k < cols - 4) return [2 + k, 2]; k -= cols - 4; if (k < filas - 4) return [cols - 2, 2 + k]; k -= filas - 4; if (k < cols - 4) return [cols - 2 - k, filas - 2]; k -= cols - 4; return [2, filas - 2 - k]; };
  for (let k = 0; k < 9; k++) { const [i, j] = pos(n - k); c.fillStyle = k ? 'rgba(91,211,154,' + (1 - k / 10) + ')' : '#5BD39A'; c.fillRect(i * cel + 3, j * cel + 3, cel - 6, cel - 6); }
  const [mi, mj] = pos(n + 14); c.fillStyle = '#FF6B4A'; c.fillRect(mi * cel + 8, mj * cel + 8, cel - 16, cel - 16);
  c.fillStyle = 'rgba(20,18,33,.86)'; rr(c, 180, 170, 600, 210, 24); c.fill();
  dibujaIcono(c, 'mando', 210, 200, 70, '#A99EF5', 2);
  c.fillStyle = '#FAFAF7'; c.font = '600 46px ' + DISP; c.fillText('Rincón de juegos', 300, 240);
  c.fillStyle = '#C9C5DC'; c.font = '500 26px ' + BODY; c.fillText('Coge el mando para jugar a', 214, 310); c.fillText('«Caza de bugs».', 214, 346);
  teleTex.needsUpdate = true;
}
dibujaTele(0);
function enciendeTele(on) { tele.on = on; consolaLed.material.emissiveIntensity = on ? 2 : 0; anim(reduced ? 1 : 400, e => { teleLuz.intensity = (on ? e : 1 - e) * 0.9; }); if (!(on && JB.activo)) dibujaTele(performance.now()); }
async function verTele() {
  cambia('ocupado'); setHover(null); mirarDesde = 'tele';
  if (!tele.on) enciendeTele(true);
  const lejos = ojos().distanceTo(v3(1.02, 1.5, 2.8)) > 2.8;
  if (lejos || jug.sentado) { await irA('tele'); cambia('ocupado'); }
  enfoca(v3(1.02, 1.42, 2.8), ojos(), 50, { paralaje: 0.03, rate: 3.5 });
  await espera(reduced ? 0 : 450);
  modos.mirar.extra = { alSalir: () => enciendeTele(false) };
  cambia('mirar'); anuncia('La tele del rincón de juegos. El mando está encima del zapatero. Esc para apagarla.');
}
registrar('tele', { nombre: 'Tele', mallas: [teleMarco, telePantalla], lugar: 'cualquiera', alClic: () => verTele() });
// v0.2.6.1: la consola y los mandos, por separado y enteros (el contorno los rodea completos)
const mallasDeGrupo = g => { const a = []; g.traverse(m => { if (m.isMesh) a.push(m); }); return a; };
registrar('mando', { nombre: 'Los mandos', mallas: [...mallasDeGrupo(mandoBlanco.g), ...mallasDeGrupo(mandoNegro.g)], lugar: 'tele', alcance: 1.8, alClic: () => verTele() });
registrar('consola', { nombre: 'La consola', mallas: mallasDeGrupo(consola), lugar: 'tele', alcance: 1.8, alClic: () => verTele() });
function corrTele(t) { if (tele.on && !JB.activo && t - tele.ult > 70) { tele.ult = t; dibujaTele(t); } }

/* ---------- la luz de techo y sus interruptores (junto al pasillo y junto a la cama) ---------- */
const luzTecho = { on: true };
function alternaLuzTecho() {
  luzTecho.on = !luzTecho.on; const on = luzTecho.on, i0 = techo.intensity;
  anim(160, e => { teclaPared.rotation.x = (on ? -1 : 1) * 0.2 * Math.sin(Math.PI * e); });
  anim(reduced ? 1 : 420, e => { techo.intensity = lerp(i0, on ? 1.3 : 0, e); telaTecho.material.emissiveIntensity = lerp(on ? 0 : 0.35, on ? 0.35 : 0, e); bombillaTecho.material.emissiveIntensity = on ? 2 * e : 2 * (1 - e); }, curva.suave);
  hemi.intensity += on ? 0.25 : -0.25;
  anuncia(on ? 'Luz de techo encendida.' : 'Luz de techo apagada.');
}
telaTecho.material.emissiveIntensity = 0.35;
registrar('interruptor', { nombre: 'Interruptor de la luz', mallas: [interruptorPared, teclaPared], lugar: 'puerta', alcance: 1.8, alClic: () => alternaLuzTecho() });
// v0.2.6 (E63-6): la luz de techo ya no se toca: solo sus interruptores (el del pasillo y el derecho de la cama)

/* ---------- el estor (E49, E56-18): baja y sube; de día oscurece el cuarto ---------- */
function estor(bajar) {
  const s0 = estorTela.scale.y, s1 = bajar ? VENTANA.y1 - VENTANA.y0 + 0.12 : 0.06, e0 = ventanaEstado.estor;
  return anim(reduced ? 1 : 1400, e => { estorTela.scale.y = lerp(s0, s1, e); estorBarra.position.y = VENTANA.y1 + 0.04 - estorTela.scale.y; ventanaEstado.estor = lerp(e0, bajar ? 1 : 0, e); ventanaEstado.minuto = -1; }, curva.suave);
}
estorBarra.userData.noJuntar = true;
registrar('estor', { nombre: 'Estor', mallas: [estorCaja, estorTela, estorBarra], lugar: 'cualquiera',
  alClic: () => { const bajar = ventanaEstado.estor < 0.5; estor(bajar); anuncia(bajar ? 'Bajas el estor: entra menos luz.' : 'Subes el estor.'); } });

/* ---------- mirar de cerca desde donde estés (E56-23) ----------
   ¿Se ve bien desde aquí? (1) a menos de 2,9 m, (2) de frente: el ángulo entre la normal de la cosa y la dirección hacia
   los ojos, menos de 60° (coseno > 0,5), y (3) nada delante: un rayo de los ojos al centro no choca con otra cosa antes.
   Si se cumple, la vista gira y se acerca (el campo de visión se ajusta al tamaño: fov = 2·atan(tamaño·0,75 / distancia)).
   Si no, se camina hasta el punto libre más cercano delante de la cosa y se mira desde allí. */
const _rayo = new THREE.Raycaster();
function seVeDesde(ojo, punto, normal, mallas) {
  const d = ojo.distanceTo(punto); if (d > 2.9) return false;
  const haciaOjo = ojo.clone().sub(punto).normalize(); if (haciaOjo.dot(normal) < 0.5) return false;
  _rayo.set(ojo, punto.clone().sub(ojo).normalize()); _rayo.far = d - 0.05;
  const golpes = _rayo.intersectObjects(scene.children, true).filter(h => h.object.isMesh && h.object.visible && !mallas.includes(h.object) && h.object !== hojaPlano && h.object.name !== 'quietos-ignora');
  return !golpes.some(h => h.distance > 0.15 && h.distance < d - 0.12);
}
async function miraCosa({ clave, punto, normal, tam, texto, extra = null, nota = null }) {
  const o = objetos.get(clave);
  cambia('ocupado'); setHover(null); mirarDesde = clave;
  if (!seVeDesde(ojos(), punto, normal, o.mallas)) {
    const dist = clamp(tam * 1.5, 0.9, 1.6), q = libreCerca(punto.x + normal.x * dist, punto.z + normal.z * dist);
    if (enSillon.si) await levantaDelSillon();
    if (jug.sentado) await levantate();
    await caminaHasta(q, punto.toArray());
    jug.en = null;
  }
  const d = ojos().distanceTo(punto), fov = clamp(2 * Math.atan(tam * 0.75 / d) * 180 / Math.PI, 20, 55);
  enfoca(punto, ojos(), fov, { paralaje: 0.03, rate: 3.6 });
  await espera(reduced ? 0 : 450);
  modos.mirar.extra = extra; cambia('mirar'); muestraNota(nota || clave);   // v0.2.6: la nota y el viñeteado
}
function registraMirarCerca(clave, nombre, mallas, punto, normal, tam, texto, extra = {}) {
  registrar(clave, Object.assign({ nombre, mallas, puntero: 'lupa', brilloK: 0.35, lugar: 'cualquiera',
    alClic: () => miraCosa({ clave, punto, normal, tam, texto, extra: extra.mirarExtra || null }) }, extra));
}
registraMirarCerca('ventana', 'Ventana', [cristal], v3(0, 1.55, SALA.z0), v3(0, 0, 1), 1.4,
  'La ventana. Fuera, el barrio en 3D a la hora de Canarias: el edificio de enfrente, palomas, nubes, ropa tendida, la montaña con sus coches. Esc para volver.');
registraMirarCerca('corcho', 'Corcho', [corchoMesh, corchoMarco], v3(SALA.x0, CORCHO_POS.y, CORCHO_POS.z), v3(1, 0, 0), 1.0,
  'El corcho: la historia de la web, en fotos y notas: ' + CORCHO.map(c => c.t + ', ' + c.s).join('. ') + '. Y un hueco para lo que encuentres por el cuarto. Esc para volver.');
registraMirarCerca('poster', 'Cuadro de Londres', [posterMesh, marcoPoster], v3(SALA.x0, POSTER.y, POSTER.z), v3(1, 0, 0), 1.05,
  'Londres: el autobús rojo lleva el 20. De los sitios que más me gustaron cuando fui. Esc para volver.');
// v0.2.4 (E59-4): la camiseta se coge y se inspecciona como cualquier objeto (arrastra para girarla: por detrás, el 18)
camiseta.g.userData.noJuntar = true;
registrar('camiseta', { nombre: 'Camiseta de Colombia', mallas: [camiseta.m, camiseta.espalda], raiz: camiseta.g, movil: true, tipo: 'ropa', lugar: 'camiseta', alcance: 1.9,
  insp: { dist: 0.62, rot: new THREE.Euler(0, 0, 0) },
  alUsar: o => { anuncia('Colombia, Mundial 2018, con el 18. Me la dieron antes de mi último viaje allí, en 2025, para que la distancia pesara menos.'); empujaGiro(Math.PI, 0); $('#velo').classList.add('on'); insp.o = o; } });
registraMirarCerca('cuadro-niebla', 'Cuadro', [cuadroNiebla, cuadroNieblaCanto], v3(CUADRO_NIEBLA.x, CUADRO_NIEBLA.y, FONDO), v3(0, 0, -1), 0.6, '');   // E lo abre (12-usos.js)
// v0.2.6 (E63-3): el micrófono y la Biblia también se observan (con su nota)
{ const mm = []; microG.traverse(m => { if (m.isMesh) mm.push(m); }); registraMirarCerca('microfono', 'Micrófono', mm, microG.position.clone().add(v3(0, 0.12, 0)), v3(1, 0, 0), 0.35, ''); }
{ const mm = []; bibliaG.traverse(m => { if (m.isMesh) mm.push(m); }); registraMirarCerca('biblia', 'Biblia', mm, bibliaG.position.clone(), v3(1, 0, 0), 0.35, ''); }
registraMirarCerca('trofeos', 'Balda de los trofeos', peanas, v3((TROFEOS.x0 + TROFEOS.x1) / 2, TROFEOS.y + 0.1, FONDO), v3(0, 0, -1), 0.9,
  'La balda de los trofeos. Por ahora, vacía. Esc para volver.');

/* ---------- el reloj: cambiar la hora (E52) ----------
   Arrastrar alrededor del reloj gira la aguja de los minutos (una vuelta = una hora); la rueda, de 15 en 15
   minutos; doble clic, la hora real (las agujas giran hasta ella). Se guarda en el navegador. Teclado: ← → y R. */
const relojMano = { activo: false, ang: 0, ultClic: 0 };
function anguloEnReloj() {
  const c = aPantalla(relojG.getWorldPosition(new THREE.Vector3())), x = (ndc.x + 1) / 2, y = (1 - ndc.y) / 2;
  return Math.atan2((x - c[0]) * camera.aspect, -(y - c[1]));
}
function sumaMinutos(m) { ponHora(ahoraCanarias().h + m / 60); anuncia('Las ' + horaTexto() + ' (' + momentoDelDia(ahoraCanarias().h) + '). Doble clic en el reloj o R: la hora real.'); }
const relojExtra = {
  punto: () => ['girar', HORA_FORZADA !== null ? 'Hora puesta · doble clic: real' : 'Arrastra las agujas'],
  down() {
    const t = performance.now();
    if (t - relojMano.ultClic < 380) { ponHora(null); anuncia('Vuelve la hora real de Canarias: las ' + horaTexto() + '.'); relojMano.ultClic = 0; return; }
    relojMano.ultClic = t; relojMano.activo = true; relojMano.ang = anguloEnReloj();
  },
  move() {
    if (!relojMano.activo) return;
    const a = anguloEnReloj(); let d = a - relojMano.ang; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
    if (Math.abs(d) > 0.002) { ponHora(ahoraCanarias().h + d / (2 * Math.PI)); relojMano.ang = a; }
  },
  up() { if (relojMano.activo && HORA_FORZADA !== null) anuncia('Las ' + horaTexto() + '. Doble clic: la hora real.'); relojMano.activo = false; },
  wheel(e) { sumaMinutos(e.deltaY < 0 ? 15 : -15); },
  tecla(e) {
    if (e.key === 'ArrowRight' || e.key === '+') { sumaMinutos(15); return true; }
    if (e.key === 'ArrowLeft' || e.key === '-') { sumaMinutos(-15); return true; }
    if (e.key === 'r' || e.key === 'R') { ponHora(null); anuncia('La hora real de Canarias: las ' + horaTexto() + '.'); return true; }
    return false;
  }
};
registrar('reloj', { nombre: 'Reloj', mallas: [esfera, relojCaja], puntero: 'lupa', brilloK: 0.35, lugar: 'cualquiera',
  alClic: () => miraCosa({ clave: 'reloj', punto: v3(RELOJ.x, RELOJ.y, RELOJ.z), normal: v3(0, 0, 1), tam: 0.5, extra: relojExtra,
    texto: 'El reloj marca las ' + horaTexto() + (HORA_FORZADA !== null ? ' (hora puesta por ti)' : ' en Canarias') + '. Arrastra alrededor para mover las agujas, rueda: 15 minutos, doble clic o R: la hora real. Esc para volver.' }) });

/* ---------- la torre: los ventiladores giran despacio ---------- */
function corrTorre(dt) { if (!reduced) ventiladores.forEach((v, i) => { v.rotation.z += dt * (1.2 + i * 0.3); }); }
window.__slJug = () => ({ sentado: jug.sentado, en: jug.en, pos: jug.pos.toArray().map(v => +v.toFixed(3)), sillon: enSillon.si, silla: +silla.position.z.toFixed(3) });
window.__slCamino = (a, b) => camino(a, b).map(p => p.map(v => +v.toFixed(2)));
window.__slIrA = n => irA(n);
window.__slLibre = (x, z) => esLibre(x, z);
window.__slEmpuja = (x, z) => empujaFuera(x, z).map(v => +v.toFixed(3));
window.__slEspejo = () => espejoEst.veces;
window.__slArmario = () => armarioPuertas.map(P => +P.p.rotation.y.toFixed(2));
window.__slLamparas = () => ({ leds: leds.on, pie: lamparas.pie.on, techo: luzTecho.on, flexo: lamparaOn, halo: +ledHalo.material.opacity.toFixed(2), luzLeds: +luzMesita.intensity.toFixed(2) });
window.__slMesita = () => mesitaCajones.map(C => +(C.g.position.x - C.x0).toFixed(3));
window.__slPila = () => PILA.map(b => b.clave.replace('libro-', '') + '@' + b.raiz.position.y.toFixed(3));
window.__slClics = () => clics.slice(-4);
window.__slSemana = d => { if (d) agendaPasa(d); return agenda.semana; };

/* ---------- v0.2.6 (E63-16, boceto 06): ¿atraviesa? Una cuenta para la regla 2 ----------
   __slAtraviesa('recuerdos' | 'libreta' | 'agenda'): abre el contenedor al instante, lanza la salida de verdad (la misma
   función que usa el juego) y la avanza a mano en 121 instantes iguales. En cada uno mira 162 puntos del papel (sus dos caras,
   en una rejilla de 9 × 9, cada 1,9-2,6 cm: el frente de un cajón mide 2 cm) contra las cajas sólidas del mueble, cada una en su sistema (el cajón se mueve con su grupo).
   Devuelve cuántos puntos caen dentro de algo, en qué instante y contra qué. Después lo deja todo como estaba. */
window.__slAtraviesa = async (caso, antes = false) => {   // antes = true: la salida de la v0.2.5, para comparar
  const solidos = [];   // { n, obj, min, max }: una caja en las coordenadas locales de obj (null: el mundo)
  const caja = (n, obj, a, b) => solidos.push({ n, obj, min: v3(...a), max: v3(...b) });
  let lanza;
  if (caso === 'recuerdos' || caso === 'libreta') {
    const i = caso === 'libreta' ? 1 : 0, w = MESITA.x1 - MESITA.x0, d = MESITA.z1 - MESITA.z0;
    mesitaCajones.forEach(C => { C.abierto = 0; C.g.position.x = C.x0; });
    const C = mesitaCajones[i]; C.abierto = 1; C.g.position.x = C.x0 + 0.27;
    mesitaCajones.forEach((K, k) => {
      const al = K.alto, iz = -(w - 0.06) - 0.02;
      caja('frente del cajón ' + (k + 1), K.g, [-0.02, -(al - 0.012) / 2, -(d - 0.03) / 2], [0, (al - 0.012) / 2, (d - 0.03) / 2]);
      caja('costado del cajón ' + (k + 1), K.g, [iz, -al / 2 + 0.03, (d - 0.06) / 2 - 0.004], [-0.02, al / 2 - 0.03, (d - 0.06) / 2 + 0.004]);
      caja('costado del cajón ' + (k + 1), K.g, [iz, -al / 2 + 0.03, -(d - 0.06) / 2 - 0.004], [-0.02, al / 2 - 0.03, -(d - 0.06) / 2 + 0.004]);
      caja('fondo del cajón ' + (k + 1), K.g, [iz, -al / 2 + 0.026, -(d - 0.06) / 2], [-0.02, -al / 2 + 0.034, (d - 0.06) / 2]);
      caja('trasera del cajón ' + (k + 1), K.g, [iz - 0.004, -al / 2 + 0.03, -(d - 0.06) / 2], [iz + 0.004, al / 2 - 0.03, (d - 0.06) / 2]);
    });
    caja('tablero de la mesita', null, [MESITA.x0, MESITA.alto - 0.02, MESITA.z0], [MESITA.x1, MESITA.alto, MESITA.z1]);
    caja('balda entre los cajones', null, [MESITA.x0 + 0.01, 0.284, MESITA.z0 + 0.012], [MESITA.x1 - 0.01, 0.296, MESITA.z1 - 0.012]);
    caja('lateral de la mesita', null, [MESITA.x0, 0, MESITA.z0], [MESITA.x1, MESITA.alto, MESITA.z0 + 0.012]);
    caja('lateral de la mesita', null, [MESITA.x0, 0, MESITA.z1 - 0.012], [MESITA.x1, MESITA.alto, MESITA.z1]);
    lanza = !antes ? () => sacaDeMesita(i) : () => { const ref = C.cosa[0]; return abrePapel({ dibuja: cajonMesita[i].dibuja, clave: 'mesita-cajon-' + (i + 1), tam: C.tam, grosor: C.grosor, canto: C.canto,
      desde: { pos: () => ref.getWorldPosition(new THREE.Vector3()), quat: () => (i ? giroConTapa(ref) : giroTumbado(ref)), ocultar: C.cosa,
               salida: () => { const a = ref.getWorldPosition(new THREE.Vector3()).add(v3(0, 0.02, 0)), b = a.clone().add(v3(0.095, 0, 0)); return [a, b, v3(b.x + 0.02, MESITA.alto + 0.1, b.z)]; } } }); };
  } else if (caso === 'agenda') {
    mochilaEst.abierta = true; mochilaTapa.rotation.x = -1.9; bocaMochila.visible = true; bocaMochila.scale.y = 1; agendaG.position.y = AGENDA_ASOMA;
    // la tela: lo que está por debajo del borde (12 cm) y fuera del hueco interior (1 cm de pared) atraviesa
    caja('pared delantera de la mochila', mochilaG, [-0.16, 0, 0.21], [0.16, 0.12, 0.22]); caja('pared trasera de la mochila', mochilaG, [-0.16, 0, -0.22], [0.16, 0.12, -0.21]);
    caja('costado de la mochila', mochilaG, [-0.16, 0, -0.22], [-0.15, 0.12, 0.22]); caja('costado de la mochila', mochilaG, [0.15, 0, -0.22], [0.16, 0.12, 0.22]);
    caja('solapa abierta', mochilaSolapa, [-0.15, -0.0125, -0.1], [0.15, 0.0125, 0.1]);
    lanza = !antes ? () => sacaAgenda() : () => abrePapel({ dibuja: dibujaAgenda, clave: 'agenda', tam: [0.15, 0.21], grosor: 0.022, canto: 0x4638B8,
      desde: { pos: () => agendaG.getWorldPosition(new THREE.Vector3()), quat: () => giroConTapa(agendaG), ocultar: [agendaG], salida: () => [mochilaG.localToWorld(v3(0, 0.15, -0.06)), mochilaG.localToWorld(v3(0, 0.27, -0.06))], dur: 1150 } });
  } else return 'caso desconocido';
  scene.updateMatrixWorld(true);
  cambia('libre'); const n0 = anims.length, prom = lanza(); const a = anims[anims.length - 1];
  if (!a || anims.length <= n0) return 'no empezó';
  const _p = new THREE.Vector3(), choques = [];
  const R = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
  for (let k = 0; k <= 120; k++) {
    corrAnims(a.t0 + (k / 120) * a.dur); scene.updateMatrixWorld(true);
    for (const fx of R) for (const fy of R) for (const fz of [-1, 1]) {
      _p.set(0.5 * fx * 0.98, 0.5 * fy * 0.98, 0.5 * fz).applyMatrix4(hojaPlano.matrixWorld);
      for (const s of solidos) {
        const q = s.obj ? s.obj.worldToLocal(_p.clone()) : _p.clone(), e = 0.001;
        if (q.x > s.min.x + e && q.x < s.max.x - e && q.y > s.min.y + e && q.y < s.max.y - e && q.z > s.min.z + e && q.z < s.max.z - e) choques.push({ t: k, contra: s.n, p: _p.toArray().map(v => +v.toFixed(3)) });
      }
    }
  }
  await prom; const resumen = {}; choques.forEach(c => { resumen[c.contra] = (resumen[c.contra] || 0) + 1; });
  const instantes = [...new Set(choques.map(c => c.t))];
  await modos.papel.esc();
  return { caso, salida: antes ? 'v0.2.5' : 'v0.2.6', instantes: 121, puntos: 162, choques: choques.length, enInstantes: instantes.length ? [instantes[0], instantes[instantes.length - 1]] : [], contra: resumen, ejemplo: choques[0] || null };
};
