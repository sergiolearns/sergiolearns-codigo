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
  return dentroZonas(x, z);   // v0.2.7.1: lo último, dentro del cuarto (si empezabas dentro de un mueble, el empujón podía sacarte por la pared)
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
  const izq = Math.hypot(c.x - PUNTOS.ventana.pos[0], c.z - PUNTOS.ventana.pos[1]), der = Math.hypot(c.x - PUNTOS.cajonera.pos[0], c.z - PUNTOS.cajonera.pos[1]);
  const n = izq < der ? 'ventana' : 'cajonera';   // v0.2.7: el lado derecho de la mesa es el de la cajonera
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
  jug.pos.x = x; jug.pos.z = z; jug.pos.y = DE_PIE; jug.en = null;   // v0.2.7.1: caminando, siempre de pie (red de seguridad)
  if (rig.foco && rig.foco.rate === 4) sueltaFoco();
}
function corrSilla() { if (jug.sentado) sillaGiro.rotation.y = cam.yaw; }

/* ---------- v0.2.7 (E69): el sillón ya no está. «enSillon» se queda siempre en falso para quien lo pregunta ---------- */
const enSillon = { si: false };
async function levantaDelSillon() {}

/* ---------- las luces (v0.2.7: fuera la lámpara de pie, con el sillón) ---------- */
const lamparas = { pie: { on: false } };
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
/* v0.2.7 (E63-5, boceto 05): CON CUERPO. Lo que se saca de la mochila y de la mesita ya no es una hoja con los cantos de un
   color: la agenda y la libreta llevan sus tapas (3 mm más grandes que las hojas), el bloque de hojas con sus rayitas, el lomo,
   la goma (la agenda) o la espiral (la libreta) y la contracubierta con su diseño (sin textos); la cartulina de los recuerdos,
   su grosor y su dorso. Va en un grupo aparte (hojaCuerpo) que copia en cada fotograma la pose de la hoja: así el trayecto, el
   giro en la mano y la vuelta siguen siendo los de siempre */
const hojaCuerpo = new THREE.Group(); hojaCuerpo.visible = false; hojaCuerpo.userData.noJuntar = true; scene.add(hojaCuerpo);
const hojasTex = texFrom(64, 64, (c, w, h) => { c.fillStyle = '#F2EEDF'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(142,138,163,.45)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1); });
hojasTex.wrapS = hojasTex.wrapT = THREE.RepeatWrapping;
const dorsoTex = { agenda: texFrom(256, 360, (c, w, h) => { c.fillStyle = '#4638B8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.06)'; for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 2, h); c.strokeStyle = 'rgba(30,27,46,.35)'; c.lineWidth = 3; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#FF6B4A'; c.fillRect(w / 2 - 34, h - 70, 68, 8); }),
  libreta: texFrom(256, 360, (c, w, h) => { c.fillStyle = '#2E2A42'; c.fillRect(0, 0, w, h); c.fillStyle = '#5B4BDB'; c.fillRect(0, h * 0.62, w, 22); c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 1); }),
  cartulina: texFrom(256, 360, (c, w, h) => { c.fillStyle = '#F7F1D9'; c.fillRect(0, 0, w, h); ['#5B4BDB', '#4638B8', '#FF6B4A', '#16794B'].forEach((col, i) => { c.fillStyle = col; c.fillRect(30 + i * 52, h - 60, 40, 10); }); c.strokeStyle = 'rgba(46,42,66,.2)'; c.lineWidth = 2; c.strokeRect(16, 16, w - 32, h - 32); }) };
function enPos(m, x, y, z) { m.position.set(x, y, z); return m; }
function montaCuerpo(tipo, w, h, g) {
  while (hojaCuerpo.children.length) hojaCuerpo.remove(hojaCuerpo.children[0]);
  hojaCuerpo.userData.tipo = tipo; if (!tipo) { hojaCuerpo.visible = false; return; }
  if (tipo === 'cartulina') {
    const t = 0.0012; hojaCuerpo.add(enPos(new THREE.Mesh(new THREE.BoxGeometry(w, h, t), [hojaCanto, hojaCanto, hojaCanto, hojaCanto, hojaCanto, new THREE.MeshLambertMaterial({ map: dorsoTex.cartulina })]), 0, 0, -g / 2 - t / 2));
  } else {
    const col = tipo === 'agenda' ? 0x4638B8 : 0x2E2A42, tapaM = new THREE.MeshLambertMaterial({ color: col }), m = 0.003, tt = 0.0022;
    const bloque = hojasTex.clone(); bloque.needsUpdate = true; bloque.repeat.set(1, Math.max(1, g / 0.0025));
    const lados = new THREE.MeshLambertMaterial({ map: bloque });
    // el bloque de hojas: la propia hoja (hojaPlano) lleva su cara; aquí, sus cantos con rayitas, un pelín por fuera
    hojaCuerpo.add(enPos(new THREE.Mesh(new THREE.BoxGeometry(w + 0.0004, h + 0.0004, g * 0.96), [lados, lados, lados, lados, new THREE.MeshBasicMaterial({ visible: false }), lados]), 0, 0, 0));
    // la tapa de atrás y el lomo (v0.2.7.1: la de delante es la que se abre con F, en montaCierre)
    hojaCuerpo.add(enPos(new THREE.Mesh(new THREE.BoxGeometry(w + 2 * m, h + 2 * m, tt), [tapaM, tapaM, tapaM, tapaM, tapaM, new THREE.MeshLambertMaterial({ map: dorsoTex[tipo] })]), 0, 0, -g / 2 - tt / 2));
    if (tipo === 'agenda') {
      hojaCuerpo.add(enPos(new THREE.Mesh(new THREE.BoxGeometry(0.004, h + 2 * m, g + 2 * tt + 0.0006), tapaM), -w / 2 - m, 0, -tt));
      { const gd = enPos(new THREE.Mesh(new THREE.BoxGeometry(0.007, h + 2 * m + 0.002, 0.0012), new THREE.MeshLambertMaterial({ color: 0xFF6B4A })), w / 2 - 0.022, 0, -g / 2 - tt - 0.0008); gd.userData.gomaDetras = true; hojaCuerpo.add(gd); }   // la goma, por detrás
      hojaCuerpo.add(enPos(new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.05, 0.0008), new THREE.MeshLambertMaterial({ color: 0xFF6B4A })), 0.02, -h / 2 - 0.022, 0));                 // el marcapáginas, asomando
    } else {
      const aroM = mat(0x8E8AA3, { m: 0.7, r: 0.3 });
      for (let x = -w / 2 + 0.012; x < w / 2 - 0.006; x += 0.0105) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.0045, 0.0007, 5, 12), aroM); a.rotation.y = Math.PI / 2; a.position.set(x, h / 2 + 0.002, -tt * 0.5); hojaCuerpo.add(a); }
    }
  }
  hojaCuerpo.visible = true; corrCuerpo();
}
/* v0.2.7.1 (Sergio: «su fase de inspección es con el objeto ya abierto, lo que entorpece la vista; deberían estar cerradas, así
   se inspeccionan bien, y con F se abren con su animación, y así la nota ya no está y se puede ver bien»). Los papeles con
   tapa o doblados llegan a la mano CERRADOS: la agenda con su tapa y su goma, la libreta con la suya, la cartulina de 1º y la
   nota de la caja fuerte dobladas por la mitad. F los abre (la tapa gira 180° sobre el lomo, o la mitad de arriba se
   desdobla sobre el pliegue) y la nota se va; Esc los vuelve a cerrar (un paso atrás) y E los cierra y los devuelve.
   · tapa-izq (la agenda): la tapa gira sobre el lomo, a la izquierda, y queda abierta a su lado.
   · tapa-arriba (la libreta): gira sobre la espiral, arriba.
   · pliegue (la cartulina, la nota): cerrada, la hoja se ve a media altura (solo su mitad de abajo, con la de arriba doblada
     encima enseñando su cara de fuera); al abrirla, la mitad de arriba gira 180° sobre el pliegue y la hoja queda entera. */
const FUERA = {
  agenda: (c, w, h) => { c.fillStyle = '#4638B8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.06)'; for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 2, h);
    c.fillStyle = '#FBF8EF'; rr(c, w * 0.18, h * 0.16, w * 0.64, h * 0.17, 10); c.fill(); c.fillStyle = '#2E2A42'; c.textAlign = 'center'; c.font = '700 ' + Math.round(w * 0.13) + 'px ' + MANO; c.fillText('Agenda', w / 2, h * 0.27); c.font = '600 ' + Math.round(w * 0.06) + 'px ' + MANO; c.fillText('2026 · 2027', w / 2, h * 0.315); c.textAlign = 'left'; },
  libreta: (c, w, h) => { c.fillStyle = '#2E2A42'; c.fillRect(0, 0, w, h); c.fillStyle = '#5B4BDB'; c.fillRect(0, h * 0.62, w, h * 0.06); c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 1);
    c.fillStyle = '#FBF8EF'; rr(c, w * 0.2, h * 0.22, w * 0.6, h * 0.13, 8); c.fill(); c.fillStyle = '#2E2A42'; c.textAlign = 'center'; c.font = '700 ' + Math.round(w * 0.12) + 'px ' + MANO; c.fillText('Ideas', w / 2, h * 0.31); c.textAlign = 'left'; },
  cartulina: (c, w, h) => { c.fillStyle = '#F7F1D9'; c.fillRect(0, 0, w, h); c.fillStyle = '#C2362B'; c.fillRect(w * 0.1, h * 0.2, w * 0.14, h * 0.03);
    c.fillStyle = '#1E1B2E'; c.font = '600 ' + Math.round(w * 0.085) + 'px ' + DISP; c.fillText('Primero de GCID', w * 0.1, h * 0.42); c.fillStyle = '#5A566E'; c.font = '500 ' + Math.round(w * 0.045) + 'px ' + BODY; c.fillText('lo publicado en la web', w * 0.1, h * 0.56);
    ['#5B4BDB', '#4638B8', '#FF6B4A', '#16794B'].forEach((col, i) => { c.fillStyle = col; c.fillRect(w * 0.1 + i * w * 0.12, h * 0.78, w * 0.09, h * 0.035); }); },
  nota: (c, w, h) => { c.fillStyle = '#FBF8EF'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(46,42,66,.06)'; c.fillRect(0, 0, w, h * 0.06);
    c.fillStyle = '#2E2A42'; c.font = '700 ' + Math.round(w * 0.16) + 'px ' + MANO; c.fillText('Para ti', w * 0.12, h * 0.52); c.font = '600 ' + Math.round(w * 0.1) + 'px ' + MANO; c.fillText('—S.', w * 0.62, h * 0.8); }
};
const fueraTex = {};
function texFuera(k, w, h) { if (!fueraTex[k]) { const r = w / h; fueraTex[k] = texFrom(Math.round(512 * Math.min(1, r)), Math.round(512 * Math.min(1, 1 / r)), FUERA[k]); } return fueraTex[k]; }
const cierre = { tipo: null, pivote: null, abierto: false, animando: false, w: 0, h: 0, g: 0, cuerpo: null, goma: null, tex: null };
function montaCierre(c, w, h, g, cuerpo) {
  Object.assign(cierre, { tipo: c.tipo, abierto: false, animando: false, w, h, g, cuerpo });
  const p = new THREE.Group(); cierre.pivote = p; hojaCuerpo.add(p); hojaCuerpo.visible = true;
  if (c.tipo === 'pliegue') {
    // cerrada: la hoja, a media altura y enseñando su mitad de abajo; la de arriba, doblada encima
    hojaPlano.scale.y = h / 2; hojaTex.repeat.set(1, 0.5); hojaTex.offset.set(0, 0);
    if (cuerpo) { montaCuerpo(cuerpo, w, h / 2, g); hojaCuerpo.add(p); }
    p.position.set(0, h / 4, g / 2 + 0.0004);
    const fuera = plano(w, h / 2, new THREE.MeshLambertMaterial({ map: texFuera(c.fuera, w, h / 2) }), 0, -h / 4, 0.0003, 0, 0, p);
    cierre.tex = hojaTex.clone(); cierre.tex.repeat.set(1, 0.5); cierre.tex.offset.set(0, 0.5); cierre.tex.needsUpdate = true;
    plano(w, h / 2, new THREE.MeshBasicMaterial({ map: cierre.tex, toneMapped: false }), 0, -h / 4, -0.0003, Math.PI, 0, p);   // por dentro, la mitad de arriba
    fuera.userData.noJuntar = true;
  } else {
    const m = 0.003, tt = 0.0022, col = cuerpo === 'agenda' ? 0x4638B8 : 0x2E2A42, tapa = new THREE.Group(); p.add(tapa);
    const W = w + 2 * m, H = h + 2 * m, izq = c.tipo === 'tapa-izq';
    if (izq) { p.position.set(-w / 2 - m, 0, g / 2 + tt / 2 + 0.0004); tapa.position.x = W / 2; } else { p.position.set(0, h / 2 + m, g / 2 + tt / 2 + 0.0004); tapa.position.y = -H / 2; }
    tapa.add(new THREE.Mesh(new THREE.BoxGeometry(W, H, tt), new THREE.MeshLambertMaterial({ color: col })));
    plano(W, H, new THREE.MeshLambertMaterial({ map: texFuera(c.fuera, W, H) }), 0, 0, tt / 2 + 0.0002, 0, 0, tapa);
    plano(W - 0.004, H - 0.004, new THREE.MeshLambertMaterial({ color: cuerpo === 'agenda' ? 0xD8D5E6 : 0xC9C5DC }), 0, 0, -tt / 2 - 0.0002, izq ? 0 : Math.PI, izq ? Math.PI : 0, tapa);
    if (cuerpo === 'agenda') {   // la goma, por delante (la de detrás se esconde mientras está cerrada)
      cierre.goma = new THREE.Mesh(new THREE.BoxGeometry(0.007, H + 0.002, 0.0012), new THREE.MeshLambertMaterial({ color: 0xFF6B4A }));
      cierre.goma.position.set(W / 2 - 0.022, 0, tt / 2 + 0.0009); tapa.add(cierre.goma);
      hojaCuerpo.children.forEach(k => { if (k.userData.gomaDetras) k.visible = false; });
    }
  }
  corrCuerpo();
}
async function abreCierre() {
  if (!cierre.pivote || cierre.abierto || cierre.animando) return;
  cierre.animando = true; ocultaNota(); const p = cierre.pivote, dur = reduced ? 1 : 700;
  if (cierre.goma) { const g = cierre.goma, x0 = g.position.x; await anim(reduced ? 1 : 200, e => { g.position.x = x0 + 0.03 * e; g.scale.y = 1 - 0.6 * e; }, curva.sale); g.visible = false; hojaCuerpo.children.forEach(k => { if (k.userData.gomaDetras) k.visible = true; }); }
  if (cierre.tipo === 'pliegue') {
    await anim(dur, e => { p.rotation.x = -Math.PI * e; }, curva.peso);
    // la hoja, entera: lo que estaba doblado ya es parte de ella (sin salto: el centro sube lo mismo que crece)
    const { w, h, g } = cierre; p.visible = false;
    hojaPlano.scale.y = h; hojaTex.repeat.set(1, 1); hojaTex.offset.set(0, 0);
    hojaPlano.position.add(v3(0, h / 4, 0).applyQuaternion(hojaPlano.quaternion));
    if (cierre.cuerpo) { const pv = p; montaCuerpo(cierre.cuerpo, w, h, g); hojaCuerpo.add(pv); }
    corrCuerpo();
  } else if (cierre.tipo === 'tapa-izq') await anim(dur, e => { p.rotation.y = -Math.PI * e; }, curva.peso);
  else await anim(dur, e => { p.rotation.x = -Math.PI * e; }, curva.peso);
  cierre.abierto = true; cierre.animando = false;
  anuncia('Abierta.' + (papel.dibuja === dibujaAgenda ? ' ' : '')); if (papel.dibuja === dibujaAgenda) anunciaPagina();
}
async function cierraCierre() {
  if (!cierre.pivote || !cierre.abierto || cierre.animando) return;
  cierre.animando = true; papel.escribiendo = false; const p = cierre.pivote, dur = reduced ? 1 : 560;
  if (cierre.tipo === 'pliegue') {
    const { w, h, g } = cierre;
    hojaPlano.position.add(v3(0, -h / 4, 0).applyQuaternion(hojaPlano.quaternion));
    hojaPlano.scale.y = h / 2; hojaTex.repeat.set(1, 0.5); hojaTex.offset.set(0, 0);
    if (cierre.cuerpo) { montaCuerpo(cierre.cuerpo, w, h / 2, g); hojaCuerpo.add(p); }
    if (cierre.tex) cierre.tex.needsUpdate = true; p.visible = true; corrCuerpo();
    await anim(dur, e => { p.rotation.x = -Math.PI * (1 - e); }, curva.pesoSin);
  } else if (cierre.tipo === 'tapa-izq') await anim(dur, e => { p.rotation.y = -Math.PI * (1 - e); }, curva.pesoSin);
  else await anim(dur, e => { p.rotation.x = -Math.PI * (1 - e); }, curva.pesoSin);
  if (cierre.goma) { hojaCuerpo.children.forEach(k => { if (k.userData.gomaDetras) k.visible = false; }); const g = cierre.goma; g.visible = true; g.scale.y = 1; g.position.x -= 0.03; }
  cierre.abierto = false; cierre.animando = false;
}
function limpiaCierre() {
  if (cierre.pivote && cierre.pivote.parent) cierre.pivote.parent.remove(cierre.pivote);
  Object.assign(cierre, { tipo: null, pivote: null, abierto: false, animando: false, goma: null });
  if (cierre.tex) { cierre.tex.dispose(); cierre.tex = null; }
  hojaTex.repeat.set(1, 1); hojaTex.offset.set(0, 0);
}
const papelCerrado = () => !!cierre.pivote && (!cierre.abierto || cierre.animando);
function corrCuerpo() { if (!hojaCuerpo.visible) return; hojaCuerpo.position.copy(hojaPlano.position); hojaCuerpo.quaternion.copy(hojaPlano.quaternion); hojaCuerpo.visible = hojaPlano.visible; }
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
async function abrePapel({ dibuja, desde, tam = [0.21, 0.28], extra = null, alVolver = null, clave = null, texto = '', dist = null, grosor = 0.003, canto = 0xFBF8EF, ayuda = '', nota = null, cuerpo = null, cerrado = null }) {
  cambia('ocupado'); setHover(null);
  const [w, h] = tam, c = hojaTex.userData.canvas; c.width = Math.round(720 * (w > h ? w / h : 1)); c.height = Math.round(720 * (w > h ? 1 : h / w));
  hojaTex.userData.g = c.getContext('2d'); hojaTex.dispose();
  redibuja(hojaTex, dibuja);
  dist = dist || clamp(h * 1.6, 0.25, 0.42);
  Object.assign(papel, { desde, extra, alVolver, clave, tam, dibuja, dist, escribiendo: false });
  hojaCanto.color.setHex(canto);
  const p0 = desde.pos(), q0 = desde.quat();
  hojaPlano.position.copy(p0); hojaPlano.quaternion.copy(q0); hojaPlano.scale.set(w, h, grosor); hojaPlano.visible = true;
  limpiaCierre(); montaCuerpo(cuerpo, w, h, grosor);   // v0.2.7: con cuerpo (boceto 05)
  if (cerrado) montaCierre(cerrado, w, h, grosor, cuerpo);   // v0.2.7.1: llega cerrada; F la abre
  papel.nota = nota || clave; papel.texto = texto;
  (desde.ocultar || []).forEach(m => { m.visible = false; });
  if (desde.alSalir) desde.alSalir();
  rig.fovLee = FOV_LEER; insp.q.identity(); reiniciaGiro();
  await trayecto(hojaPlano, { puntos: [p0, ...(desde.salida ? desde.salida() : [])], fin: () => poseLectura(dist), dur: desde.dur || 950, alto: desde.alto ?? 0.08, giro: desde.giro });
  cambia('papel'); muestraNota(nota || clave, texto); if (cerrado) anuncia('Cerrada. F para abrirla; E para dejarla.');   // v0.2.6: sin el aviso de teclas (E63-11); la nota y el viñeteado (E63-3)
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
  if (cierre.pivote && cierre.abierto) await cierraCierre();   // v0.2.7.1: vuelve cerrada a su sitio
  const d = papel.desde, [w, h] = papel.tam;
  const p0 = d.pos(), q0 = d.quat();
  rig.fovLee = null;
  await trayecto(hojaPlano, { puntos: [p0, ...(d.salida ? d.salida() : [])], qFin: q0, vuelta: true, dur: d.durVuelta || 800, alto: d.alto ?? 0.08 });
  hojaPlano.visible = false; hojaCuerpo.visible = false; limpiaCierre(); (d.ocultar || []).forEach(m => { m.visible = true; });
  if (d.alVolver) d.alVolver();
}
/* v0.2.6 (E63-2, boceto 02): el papel en la mano es una inspección. Arrastrar lo gira; un clic en una parte que hace algo
   (un enlace de la agenda, la esquina para pasar de semana) la hace, y un clic en el resto es la E: lo devuelve a su sitio.
   F usa (la agenda abre lo publicado; la libreta y la cápsula, a escribir; el pósit, a pegarlo). Esc, un paso atrás */
const papelArr = { a: null };
modo('papel', {
  punto: () => (papelArr.a && papelArr.a.movido > 6 ? ['agarre'] : !papelCerrado() && papel.extra && papel.extra.punto ? papel.extra.punto(papelBajo()) : ['punto']),
  down(e) { papelArr.a = { x: e.clientX, y: e.clientY, movido: 0, t: e.timeStamp }; giro.arrastrando = true; giro.wx = giro.wy = 0; },
  move(e) {
    const a = papelArr.a;
    if (a) { const dx = (e.clientX - a.x) * GIRO.porPx, dy = (e.clientY - a.y) * GIRO.porPx; a.movido += Math.abs(e.clientX - a.x) + Math.abs(e.clientY - a.y); a.x = e.clientX; a.y = e.clientY; if (a.movido > 6) empujaGiro(dx, dy); }
    actualizaPunto();
  },
  up() {
    const a = papelArr.a; papelArr.a = null; giro.arrastrando = false; giro.wx = giro.wy = 0;
    if (a && a.movido > 6) { actualizaPunto(); return; }
    if (!papelCerrado() && papel.extra && papel.extra.clic && papel.extra.clic(papelBajo()) !== false) return;   // un clic en algo de la hoja
    devuelvePapel();                                                                      // un clic en el resto = E: lo devuelves
  },
  wheel(e) { if (!papelCerrado() && papel.extra && papel.extra.rueda) papel.extra.rueda(e); },
  tecla(e) {
    // v0.2.7.1: cerrada, F la abre; las flechas la giran; E la devuelve
    if (papelCerrado()) {
      const k = e.key;
      if ((k === 'f' || k === 'F') && !e.repeat) abreCierre();
      else if (k === 'ArrowLeft') empujaGiro(-0.35, 0); else if (k === 'ArrowRight') empujaGiro(0.35, 0);
      else if (k === 'ArrowUp') empujaGiro(0, -0.35); else if (k === 'ArrowDown') empujaGiro(0, 0.35);
      else if ((k === 'e' || k === 'E') && !e.repeat) devuelvePapel();
      else return false;
      return true;
    }
    const x = papel.extra, escribe = x && (typeof x.escribe === 'function' ? x.escribe() : x.escribe);
    // los papeles en los que se escribe (la libreta, la cápsula, el pósit): F empieza a escribir y, mientras, las teclas son
    // letras (también la E y la F); Esc deja de escribir. Así E y F no se pierden en el texto
    if (escribe && papel.escribiendo) return !!(x.tecla && x.tecla(e));
    if (escribe && (e.key === 'f' || e.key === 'F') && !e.repeat) { papel.escribiendo = true; rePapel(); anuncia('Escribe. Intro para terminar; Esc para dejar de escribir.'); return true; }
    if (x && x.teclaSiempre && x.teclaSiempre(e)) return true;   // v0.2.7: la agenda pasa de página aunque se pueda escribir en ella
    if (x && !escribe && x.tecla && x.tecla(e)) return true;
    const k = e.key;
    if (k === 'ArrowLeft') empujaGiro(-0.35, 0); else if (k === 'ArrowRight') empujaGiro(0.35, 0);
    else if (k === 'ArrowUp') empujaGiro(0, -0.35); else if (k === 'ArrowDown') empujaGiro(0, 0.35);
    else if ((k === 'e' || k === 'E') && !e.repeat) devuelvePapel();
    else if ((k === 'f' || k === 'F') && !e.repeat) { if (papel.extra && papel.extra.usar) papel.extra.usar(); else anuncia('No tiene otro uso: es para leerlo.'); }
    else return false;
    return true;
  },
  async esc() {
    if (papel.escribiendo) { papel.escribiendo = false; rePapel(); anuncia('Dejas de escribir.'); return; }   // un paso atrás
    if (cierre.animando) return;
    if (cierre.pivote && cierre.abierto) { await cierraCierre(); muestraNota(papel.nota, papel.texto); anuncia('Cerrada.'); return; }   // v0.2.7.1: abierta, Esc la cierra
    return devuelvePapel(true);
  }
});
// E (o un clic): la deja en su sitio (si estaba abierta, se cierra por el camino). Esc desde cerrada hace lo mismo
async function devuelvePapel(desdeEsc = false) {
  if (gesto.estado !== 'papel' || cierre.animando) return;
  if (papel.escribiendo) { papel.escribiendo = false; rePapel(); }
  cambia('ocupado');
  await guardaPapel();
  if (papel.alVolver) await papel.alVolver();
  sueltaFoco(); cambia('libre'); if (papel.clave) devuelveFoco(papel.clave);
}

/* ---------- la agenda de la mochila ----------
   v0.2.7.1 (Sergio, al probar la v0.2.7): la agenda es SOLO para escribir: lo que apunto yo (con mis respuestas, en violeta)
   y lo que deja quien entra (en coral, la tinta del visitante). Fuera el calendario de exámenes y la lista de lo que sale en la
   web («parece un copia y pega de la web»: eso ya está en la web). La pregunta del día va en su propia página, al final, escrita
   a mano como lo demás (antes era un recuadro de la web pegado abajo).
   Una página por día: los míos (ENTRADAS_SERGIO), los tuyos (guardado 'agenda') y el de hoy, en orden; después, la pregunta.
   Se abre por la de hoy; ← → (o la rueda, o un clic en las esquinas) pasan de página. En la de hoy, F escribe e Intro lo deja
   apuntado; en la de la pregunta, F, V o F e Intro la responde. */
const DIA = 86400000;
function lunesDe(f) { const d = new Date(f.getFullYear(), f.getMonth(), f.getDate()); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; }
function isoDe(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], DIAS_L = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DIAS_LARGO = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const agenda = { pagina: 0, letra: '', texto: '' };
function hoyCanarias() { const t = horaReal(); return new Date(t.y, t.m - 1, t.d); }
const preguntaHoy = () => { const g = guardado.get('pregunta', null); return g && g.d === isoDe(hoyCanarias()) ? g.r : ''; };
const misEntradas = () => guardado.get('agenda', []);   // [{ d: 'aaaa-mm-dd', t: texto, r?: respuesta de Sergio }]
// las páginas: un día por página (los míos, los tuyos y hoy) y, al final, la pregunta
function paginasAgenda() {
  const hoy = isoDe(hoyCanarias()), dias = new Set([...ENTRADAS_SERGIO.map(e => e.d), ...misEntradas().map(e => e.d), hoy]);
  return [...[...dias].sort().map(d => ({ tipo: 'dia', d })), { tipo: 'pregunta', d: hoy }];
}
function paginaHoy() { const ps = paginasAgenda(), hoy = isoDe(hoyCanarias()); return ps.findIndex(p => p.tipo === 'dia' && p.d === hoy); }
function fechaLarga(iso) { const [y, m, d] = iso.split('-').map(Number), f = new Date(y, m - 1, d); return DIAS_LARGO[f.getDay()] + ' ' + d + ' ' + MESES[m - 1]; }
// el papel de la agenda: rayas, el margen rojo y lo escrito a mano; devuelve dónde acaba
function hojaAgenda(c, w, h) {
  c.fillStyle = '#FBF8EF'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(47,95,208,.14)'; for (let y = 170; y < h - 40; y += 64) c.fillRect(40, y, w - 80, 2);
  c.fillStyle = '#C2362B'; c.fillRect(92, 0, 3, h);
}
function escribeMano(c, texto, x, y, maxW, color, tam = 44) { c.fillStyle = color; c.font = '700 ' + tam + 'px ' + MANO; return wrap(c, texto, x, y, maxW, 64) + 64; }
function dibujaAgenda(c, w, h) {
  const ps = paginasAgenda(); agenda.pagina = clamp(agenda.pagina, 0, ps.length - 1);
  const p = ps[agenda.pagina], hoy = isoDe(hoyCanarias()), esHoy = p.tipo === 'dia' && p.d === hoy;
  hojaAgenda(c, w, h);
  if (p.tipo === 'pregunta') dibujaPaginaPregunta(c, w, h);
  else {
    c.fillStyle = '#2E2A42'; c.font = '700 58px ' + MANO; c.fillText(fechaLarga(p.d) + (esHoy ? ' · hoy' : ''), 120, 112);
    let y = 230;
    ENTRADAS_SERGIO.filter(e => e.d === p.d).forEach(e => { y = escribeMano(c, e.t, 120, y, w - 170, '#2E2A42'); });
    misEntradas().filter(e => e.d === p.d).forEach(e => {
      y = escribeMano(c, e.t, 120, y, w - 170, '#E0542F');
      if (e.r) y = escribeMano(c, e.r, 150, y, w - 200, '#4638B8', 40);   // mi respuesta, debajo de la tuya (v0.3)
    });
    if (esHoy && (papel.escribiendo || agenda.texto)) {
      const cursor = papel.escribiendo && Math.floor(performance.now() / 500) % 2 ? '|' : '';
      escribeMano(c, (agenda.texto || '') + cursor || ' ', 120, y, w - 170, '#E0542F');
    }
  }
  c.fillStyle = '#8E8AA3'; c.font = '500 22px ' + BODY; c.textAlign = 'center';
  c.fillText((agenda.pagina > 0 ? '‹   ' : '') + (agenda.pagina + 1) + ' / ' + ps.length + (agenda.pagina < ps.length - 1 ? '   ›' : ''), w / 2, h - 22); c.textAlign = 'left';
}
// la pregunta del día, en su página y a mano: la pregunta con mi letra, tu respuesta en coral y la mía en violeta
function dibujaPaginaPregunta(c, w, h) {
  c.fillStyle = '#2E2A42'; c.font = '700 58px ' + MANO; c.fillText('La pregunta de hoy', 120, 112);
  let y = escribeMano(c, PREGUNTA.texto.join(' '), 120, 230, w - 170, '#2E2A42', 50);
  c.fillStyle = '#5A566E'; c.font = '700 44px ' + MANO; c.fillText('¿Verdadero o falso?', 120, y); y += 80;
  const r = preguntaHoy(), letra = r || agenda.letra;
  c.fillStyle = 'rgba(46,42,66,.5)'; c.fillRect(120, y + 12, 120, 3);
  if (letra) { c.fillStyle = '#E0542F'; c.font = '700 60px ' + MANO; c.fillText(letra, 150, y); }
  if (papel.escribiendo && !r && Math.floor(performance.now() / 500) % 2) { c.fillStyle = '#E0542F'; c.fillRect(150 + (letra ? 44 : 0), y - 44, 4, 52); }
  y += 96;
  if (r) {
    const bien = r === PREGUNTA.correcta;
    y = escribeMano(c, (bien ? '¡Bien! Es falso.' : 'Casi: es falso.') + ' ' + PREGUNTA.explica.join(' '), 120, y, w - 170, '#4638B8');
    c.fillStyle = '#4638B8'; c.font = '700 38px ' + MANO; c.fillText('—S.', w - 170, y);
  }
}
function agendaPasa(d) {
  const ps = paginasAgenda(), s = clamp(agenda.pagina + d, 0, ps.length - 1); if (s === agenda.pagina) return;
  agenda.pagina = s; papel.escribiendo = false; rePapel();
  const q0 = hojaPlano.quaternion.clone(); if (!reduced) anim(260, e => { hojaPlano.quaternion.copy(q0).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.sin(Math.PI * e) * 0.25 * -d, 0))); }, curva.suave);
  anunciaPagina();
}
function anunciaPagina() {
  const p = paginasAgenda()[agenda.pagina]; if (!p) return;
  if (p.tipo === 'pregunta') return anuncia('La pregunta de hoy: ' + PREGUNTA.texto.join(' ') + '. ' + (preguntaHoy() ? 'Ya la has respondido.' : 'F para responder, V o F e Intro.'));
  const lo = [...ENTRADAS_SERGIO.filter(e => e.d === p.d).map(e => 'Sergio: ' + e.t), ...misEntradas().filter(e => e.d === p.d).map(e => 'Tú: ' + e.t + (e.r ? ' Sergio: ' + e.r : ''))];
  anuncia(fechaLarga(p.d) + '. ' + (lo.join(' ') || (p.d === isoDe(hoyCanarias()) ? 'En blanco: F para escribir.' : 'En blanco.')));
}
function respondePregunta() {
  const r = agenda.letra; if (!r) return anuncia('Escribe V o F.');
  guardado.set('pregunta', { d: isoDe(hoyCanarias()), r }); papel.escribiendo = false; agenda.letra = ''; rePapel();
  anuncia((r === PREGUNTA.correcta ? 'Correcto. ' : 'No es correcto. ') + PREGUNTA.explica.join(' '));
}
function apuntaEntrada() {
  const t = agenda.texto.trim(); if (!t) return anuncia('Escribe algo antes.');
  const l = misEntradas(); l.push({ d: isoDe(hoyCanarias()), t }); guardado.set('agenda', l.slice(-60));
  agenda.texto = ''; papel.escribiendo = false; rePapel(); anuncia('Apuntado en la agenda: ' + t + '.');
}
const agendaPagina = () => paginasAgenda()[agenda.pagina] || {};
const agendaExtra = {
  punto: uv => (uv && (uv.x < 0.18 || uv.x > 0.82) && (uv.y < 0.14 || uv.y > 0.92) ? ['pagina', 'Otra página'] : ['punto']),
  clic: uv => { if (uv && (uv.x < 0.18 || uv.x > 0.82) && (uv.y < 0.14 || uv.y > 0.92)) { agendaPasa(uv.x < 0.5 ? -1 : 1); return true; } return false; },
  rueda: e => agendaPasa(e.deltaY > 0 ? 1 : -1),
  // se escribe en la página de hoy y en la de la pregunta (si aún no está respondida)
  escribe: () => { const p = agendaPagina(); return (p.tipo === 'dia' && p.d === isoDe(hoyCanarias())) || (p.tipo === 'pregunta' && !preguntaHoy()); },
  tecla: e => {
    if (!papel.escribiendo) return false;
    const p = agendaPagina(), k = e.key.toLowerCase();
    if (p.tipo === 'pregunta') {
      if (k === 'v' || k === 'f') { agenda.letra = k.toUpperCase(); rePapel(); return true; }
      if (k === 'backspace') { agenda.letra = ''; rePapel(); return true; }
      if (k === 'enter') { respondePregunta(); return true; }
      return true;
    }
    if (k === 'enter') { apuntaEntrada(); return true; }
    const r = teclea(e, agenda.texto, 200); if (r.ok) { agenda.texto = r.t; rePapel(); } return true;
  },
  teclaSiempre: e => { if (papel.escribiendo) return false; if (e.key === 'ArrowRight' || e.key === 'PageDown') { agendaPasa(1); return true; } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { agendaPasa(-1); return true; } return false; },
  usar: () => anuncia('Esta página ya está escrita: para escribir, ve a la de hoy.')
};
// mientras escribes en la agenda, el cursor parpadea
setInterval(() => { if (gesto.estado === 'papel' && papel.dibuja === dibujaAgenda && papel.escribiendo) rePapel(); }, 500);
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
  agenda.pagina = paginaHoy(); agenda.letra = ''; agenda.texto = '';
  await abrePapel({ dibuja: dibujaAgenda, extra: agendaExtra, clave: 'agenda', nota: 'mochila', tam: [0.15, 0.21], grosor: 0.016, canto: 0xF2EEDF, cuerpo: 'agenda',
    desde: { pos: () => agendaG.getWorldPosition(new THREE.Vector3()), quat: () => giroConTapa(agendaG), ocultar: [agendaG],
             // v0.2.6 (boceto 06): sube recta por la abertura hasta que la agenda ENTERA está fuera de la tela (su media diagonal,
             // 13 cm, por encima del borde de 12 cm, y 3 cm más) y solo entonces gira y viene (giro desde el 35 % del camino)
             salida: () => [mochilaG.localToWorld(v3(0, 0.15, -0.06)), mochilaG.localToWorld(AGENDA_FUERA.clone())], dur: 1250, giro: [0.38, 0.88] },
    texto: 'F para abrirla.', cerrado: { tipo: 'tapa-izq', fuera: 'agenda' } });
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
  ['3 nov', 'Un bot que conteste leyendo mis artículos'], ['3 nov', 'Un simulacro de examen por asignatura'], ['5 nov', 'En el PC hay un archivo que no se ve a simple vista']];
function dibujaLibreta(c, w, h) {
  c.fillStyle = '#FBF8EF'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(47,95,208,.14)'; for (let y = 200; y < h - 40; y += 86) c.fillRect(40, y + 22, w - 80, 2);
  c.fillStyle = '#C2362B'; c.fillRect(150, 0, 3, h);
  c.fillStyle = '#1E1B2E'; c.font = '600 50px ' + DISP; c.fillText('Libreta de ideas', 60, 100);
  c.fillStyle = '#5A566E'; c.font = '500 24px ' + BODY; c.fillText('lo que se me ocurre para la web, con su fecha', 60, 142);
  IDEAS.forEach(([f, t], i) => { const y = 214 + i * 86; c.fillStyle = '#C2362B'; c.font = '700 34px ' + MANO; c.fillText(f, 58, y); c.fillStyle = '#2E2A42'; cabe(c, t, 172, y, w - 210, 36, '700', MANO); });
}
// v0.2.7.1 (Sergio): los recuerdos de 1º y la libreta de ideas, juntos en el cajón de abajo (el de arriba es el de los cables).
// Cada papel lleva su cajón (cajon), lo que se ve en el cajón (cosa) y su tamaño en la mano
// v0.2.7.2: la cartulina va delante, ya fuera del cuerpo con el cajón abierto: no se desliza hacia el frente (con 3 cm, su canto
// tocaba la cara de dentro del frente al subir: __slAtraviesa, 108 choques). La libreta, detrás, sí (sale de debajo de la balda)
const papelesMesita = [{ cajon: 1, x: 0.095, desliza: 0 }, { cajon: 1, x: -0.095, desliza: 0.03 }];
{
  const cont = mesitaCajones[1].cont, [p1, p2] = papelesMesita;
  rbox(0.16, 0.05, 0.22, 0.006, mat(0xF7F1D9, { r: 0.8 }), p1.x, 0.025, 0, cont);
  // la cartulina, doblada por la mitad (como llega a la mano), con su portada; la libreta, la misma que en la mano
  p1.cosa = [box(0.14, 0.005, 0.1, mat(0xF7F1D9, { r: 0.9 }), p1.x, 0.0525, 0, cont)];                       // la cartulina de arriba (la que sale)
  p1.cosa.push(plano(0.14, 0.1, new THREE.MeshLambertMaterial({ map: texFuera('cartulina', 0.14, 0.1) }), p1.x, 0.0552, 0, -Math.PI / 2, 0, cont));
  p2.cosa = [rbox(0.15, 0.016, 0.21, 0.004, mat(0x2E2A42, { r: 0.6 }), p2.x, 0.008, 0, cont)];
  p2.cosa.push(plano(0.152, 0.212, new THREE.MeshLambertMaterial({ map: texFuera('libreta', 0.156, 0.216) }), p2.x, 0.0163, 0, -Math.PI / 2, 0, cont));
  p1.tam = [0.14, 0.2]; p1.grosor = 0.004; p1.canto = 0xFBF8EF; p2.tam = [0.15, 0.21]; p2.grosor = 0.016; p2.canto = 0x4638B8;
}
const cajonMesita = [{ titulo: 'Recuerdos de 1º', dibuja: dibujaRecuerdos, texto: 'Recuerdos de 1º: FP1, FP2 e IC2, completas en la web; IC1, en curso.' },
                     { titulo: 'La libreta de ideas', dibuja: dibujaLibreta, texto: 'La libreta de ideas: ' + IDEAS.map(i => i[0] + ', ' + i[1]).join('. ') + '.' }];
function cajonMesitaMueve(i, abrir) { const C = mesitaCajones[i], a0 = C.abierto; C.abierto = abrir ? 1 : 0; return anim(reduced ? 1 : (abrir ? 560 : 480), e => { C.g.position.x = C.x0 + C.sale * lerp(a0, C.abierto, e); }, curva.peso); }
/* v0.2.6 (E63-2 y 16, boceto 06): cada cajón de la mesita es un CONTENEDOR con cuatro fases. E lo abre (y se queda abierto);
   E en lo de dentro (la cartulina de los recuerdos, la libreta) lo saca; E o Esc lo devuelven; E en el cajón lo cierra.
   Y ya no atraviesa: antes salía en horizontal a 2 cm del fondo y cruzaba el FRENTE del propio cajón (su canto de arriba
   está a 11 cm del centro del cajón). Ahora: se desliza 3 cm hacia el frente (para salir de debajo del tablero), sube recto
   hasta 3,5 cm por encima del canto del frente (con 2 cm, la curva bajaba al doblar y el canto de la libreta lo rozaba), sale por encima de él y solo entonces sube y gira hacia ti.
   Comprobado con __slAtraviesa (162 puntos del papel contra las cajas del mueble en 121 instantes) y con su tira. */
function salidaMesita(i, ref, desliza = 0.03) {
  const C = mesitaCajones[i], p = ref.getWorldPosition(new THREE.Vector3());
  const canto = C.g.position.y + (C.alto - 0.012) / 2, frente = C.g.position.x;
  const a = p.clone().add(v3(desliza, 0.004, 0)), b = v3(a.x, canto + 0.035, a.z), c = v3(frente + 0.11, canto + 0.045, a.z);
  return [a, b, c, v3(c.x + 0.03, MESITA.alto + 0.12, c.z)];
}
function sacaDeMesita(i) {
  const C = papelesMesita[i], ref = C.cosa[0];
  return abrePapel({ dibuja: cajonMesita[i].dibuja, extra: cajonMesita[i].extra || null, clave: 'mesita-cajon-' + (C.cajon + 1), nota: 'mesita-cajon-' + (i + 1), tam: C.tam, grosor: i ? 0.012 : 0.0026, canto: i ? 0xF2EEDF : C.canto, cuerpo: i ? 'libreta' : 'cartulina', cerrado: i ? { tipo: 'tapa-arriba', fuera: 'libreta' } : { tipo: 'pliegue', fuera: 'cartulina' },
    desde: { pos: () => ref.getWorldPosition(new THREE.Vector3()), quat: () => giroTumbado(ref), ocultar: C.cosa,   // v0.2.7.1: cerrada, la tapa arriba (como está en el cajón)
             salida: () => salidaMesita(C.cajon, ref, C.desliza), dur: 1300, durVuelta: 1100, giro: [0.62, 0.92] },
    texto: cajonMesita[i].texto });
}
mesitaCajones.forEach((C, i) => {
  registrar('mesita-cajon-' + (i + 1), { nombre: i ? 'Cajón de abajo' : 'Cajón de arriba', mallas: [C.frente, C.tirador], puntero: 'mano', lugar: 'mesita', alcance: 1.6,
    alClic: async () => { cambia('ocupado'); await cajonMesitaMueve(i, !C.abierto); cambia('libre'); anuncia(C.abierto ? (i ? 'Dentro, la libreta de ideas y la cajita de los recuerdos de 1º.' : 'Dentro, los cables, el cargador y la funda de los auriculares.') : 'Cierras el cajón.'); } });
});
papelesMesita.forEach((P, i) => {
  const C = mesitaCajones[P.cajon];
  registrar(i ? 'libreta' : 'recuerdos', { nombre: i ? 'La libreta de ideas' : 'Recuerdos de 1º', mallas: P.cosa.filter(m => m.isMesh), lugar: 'mesita', alcance: 1.6,
    activo: () => gesto.estado === 'libre' && C.abierto > 0.5 && P.cosa[0].visible, alClic: () => sacaDeMesita(i) });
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
const SECCION = [{ mira: v3(-2.3, 1.25, -0.5), nombre: 'la barra con la ropa colgada' }, { mira: v3(-2.0, 1.25, -0.5), nombre: 'la ropa colgada y la doblada' }, { mira: v3(-1.66, 1.0, -0.5), nombre: 'las baldas y la caja de personalización' }];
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
registraMirarCerca('caja-armario', 'Caja del armario', cajaArmario.mallas, cajaArmario.punto, v3(0, 0, 1), 0.5, '',
  { lugar: 'armario', alcance: 1.9, activo: () => gesto.estado === 'libre' && armarioPuertas[2].abierta > 0.5 });

// el espejo: un Reflector dibuja el cuarto otra vez desde el otro lado del cristal (365 llamadas más). Para que no
// cueste: a 256 × 512, solo si estás de pie a menos de 2,8 m y uno de cada dos fotogramas; si no, se queda con el
// último dibujo (al cargar se hace uno desde delante del armario, para que nunca salga negro)
const espejoEst = { n: 0, render: espejo.onBeforeRender, veces: 0, ref: 0, obj: 0, u: 0.5, v: 0.8, firma: '' };
espejo.onBeforeRender = function (r, s, c) {
  if (c !== camera || !$('#os').hidden || jug.sentado || espejoEst.ref < 0.02) return;   // v0.2.7: apagado, no dibuja nada
  if (camera.position.distanceTo(espejo.getWorldPosition(_vEsp)) > 2.8 || (espejoEst.n++ % 2) !== 0) return;
  espejoEst.render.call(this, r, s, c); espejoEst.veces++;
};
/* v0.2.7 (E63-4, boceto 05): el espejo ya no enseña desde lejos un dibujo viejo. O refleja de verdad (de pie, a menos de
   1,6 m y de frente: el coseno entre su normal y tus ojos, más de 0,5), o es un cristal oscuro con un brillo suave. Entre
   1,6 y 1,9 m se funde en 0,4 s. Delante del reflejo, tu silueta empañada (el visitante no tiene cara): donde cae tu
   reflejo en el cristal, que es justo delante de ti (tu x y la altura de tus ojos), y a la mitad de tu tamaño (te ves a 2d,
   el cristal está a d). Se dibuja en un lienzo encima del cristal, solo cuando cambia */
const ESPEJO = { w: espejo.geometry.parameters.width, h: espejo.geometry.parameters.height };
const espejoVelo = (() => {
  const t = texFrom(128, 512), m = new THREE.Mesh(new THREE.PlaneGeometry(ESPEJO.w, ESPEJO.h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
  m.position.copy(espejo.position); m.position.z += 0.0012; espejo.parent.add(m); m.userData.noJuntar = true; m.userData.tex = t; return m;
})();
function pintaEspejo() {
  const t = espejoVelo.userData.tex, c = t.userData.g, W = 128, H = 512, r = espejoEst.ref;
  c.clearRect(0, 0, W, H);
  // el cristal oscuro (apagado): un degradado con un brillo en diagonal; se va cuando refleja
  if (r < 0.999) {
    c.globalAlpha = 1 - r; const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3A3552'); g.addColorStop(0.55, '#24203A'); g.addColorStop(1, '#2E2A42'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(10, 40); c.lineTo(80, 20); c.lineTo(28, 300); c.closePath(); c.fill(); c.globalAlpha = 1;
  }
  // la silueta empañada: la cabeza y los hombros, borrosos, sin cara
  if (r > 0.01) {
    const x = espejoEst.u * W, y = (1 - espejoEst.v) * H, k = H / ESPEJO.h;   // píxeles por metro del cristal
    c.save(); c.filter = 'blur(' + Math.round(0.018 * k) + 'px)'; c.globalAlpha = 0.6 * r; c.fillStyle = '#F4F2FA';
    c.beginPath(); c.ellipse(x, y, 0.045 * k, 0.058 * k, 0, 0, Math.PI * 2); c.fill();                                       // la cabeza (en el cristal, la mitad)
    c.beginPath(); c.moveTo(x - 0.11 * k, y + 0.5 * k); c.quadraticCurveTo(x - 0.105 * k, y + 0.12 * k, x, y + 0.1 * k); c.quadraticCurveTo(x + 0.105 * k, y + 0.12 * k, x + 0.11 * k, y + 0.5 * k); c.closePath(); c.fill();
    c.globalAlpha = 0.14 * r; c.fillRect(x - 0.16 * k, y - 0.12 * k, 0.32 * k, 0.7 * k);                                  // el vaho alrededor
    c.restore();
  }
  t.needsUpdate = true;
}
const _vEsp2 = new THREE.Vector3();
function corrEspejo(dt) {
  espejo.updateMatrixWorld(); const q = espejo.worldToLocal(_vEsp2.copy(camera.position)), d = q.length(), cos = q.z / Math.max(d, 1e-6);
  const de = !jug.sentado && gesto.estado !== 'cinematica';
  espejoEst.obj = de && cos > 0.5 ? clamp((1.9 - d) / 0.3, 0, 1) : 0;
  const k = reduced ? 1 : 1 - Math.exp(-dt / 0.13); espejoEst.ref += (espejoEst.obj - espejoEst.ref) * k; if (Math.abs(espejoEst.ref - espejoEst.obj) < 0.004) espejoEst.ref = espejoEst.obj;
  espejoEst.u = clamp(0.5 + q.x / ESPEJO.w, 0, 1); espejoEst.v = clamp(0.5 + (q.y + 0.03) / ESPEJO.h, 0, 1);
  const firma = espejoEst.ref.toFixed(2) + (espejoEst.ref > 0.01 ? '|' + espejoEst.u.toFixed(2) + '|' + espejoEst.v.toFixed(2) : '');
  if (firma !== espejoEst.firma) { espejoEst.firma = firma; pintaEspejo(); }
}
window.__slCorriente = () => ({ on: corriente.on, flexo: lamparaOn, tele: tele.on, pc: pantalla.estado });
window.__slEspejoEst = () => ({ ref: +espejoEst.ref.toFixed(2), u: +espejoEst.u.toFixed(2), v: +espejoEst.v.toFixed(2), veces: espejoEst.veces });
function espejoInicial() {
  const p = camera.position.clone(), q = camera.quaternion.clone();
  camera.position.set(-1.9, 1.62, 0.55); camera.lookAt(-2.05, 1.2, -0.17); camera.updateMatrixWorld();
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
  const lejos = ojos().distanceTo(TELE.clone()) > 2.8;
  if (lejos || jug.sentado) { await irA('tele'); cambia('ocupado'); }
  enfoca(TELE.clone().setY(1.42), ojos(), 50, { paralaje: 0.03, rate: 3.5 });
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

/* ---------- el estor (E49, E56-18): baja y sube; de día oscurece el cuarto ----------
   v0.2.7 (foco 6.1, boceto 04): se regula con su cadena, hasta donde lo dejes (antes, todo o nada). E en la cadena (o en el
   estor) la coges: ↑ ↓ (o W S), o arrastrar arriba y abajo, tiran de ella; el estor baja o sube con un poco de retraso (la
   tela tiene peso) y las bolitas corren. E, un clic o Esc la sueltan. La altura es una fracción: 0 arriba, 1 abajo del todo */
const ESTOR = { min: 0.06, max: VENTANA.y1 - VENTANA.y0 + 0.12 };
const estorEst = { f: 0, obj: 0, cogida: false, tira: 0, rueda: 0 };
function ponEstor(f) {
  estorEst.f = clamp(f, 0, 1); estorTela.scale.y = lerp(ESTOR.min, ESTOR.max, estorEst.f); estorBarra.position.y = VENTANA.y1 + 0.04 - estorTela.scale.y;
  ventanaEstado.estor = estorEst.f; ventanaEstado.minuto = -1;
}
function corrEstor(dt) {
  if (estorEst.cogida && estorEst.tira) estorEst.obj = clamp(estorEst.obj + estorEst.tira * 0.42 * dt, 0, 1);
  const d = estorEst.obj - estorEst.f; if (Math.abs(d) < 1e-4) return;
  const k = reduced ? 1 : 1 - Math.exp(-dt * 6); ponEstor(estorEst.f + d * k);
  cadenaTex.offset.y = (cadenaTex.offset.y + d * k * 6) % 1;                        // las bolitas corren con el estor
}
// para quien llame como antes (y para las pruebas): bajar o subir del todo
function estor(bajar) { estorEst.obj = bajar ? 1 : 0; return espera(reduced ? 0 : 1400); }
estorBarra.userData.noJuntar = true;
const estorExtra = {
  punto: () => ['agarre', estorEst.f < 0.02 ? 'Estor arriba' : estorEst.f > 0.98 ? 'Estor abajo' : 'Estor al ' + Math.round(estorEst.f * 100) + ' %'],
  down(e) { estorEst.arr = e.clientY; },
  move(e) { if (estorEst.arr == null) return; estorEst.obj = clamp(estorEst.obj + (e.clientY - estorEst.arr) * 0.004, 0, 1); estorEst.arr = e.clientY; estorEst.movido = true; },
  up() { const movido = estorEst.movido; estorEst.arr = null; estorEst.movido = false; return movido ? true : false; },
  tecla(e) {
    const k = e.key.toLowerCase(), baja = k === 'arrowdown' || k === 's', sube = k === 'arrowup' || k === 'w';
    if (baja || sube) { estorEst.tira = baja ? 1 : -1; const suelta = ev => { if (ev.key === e.key) { estorEst.tira = 0; removeEventListener('keyup', suelta); } }; addEventListener('keyup', suelta); return true; }
    if (k === 'e' || k === 'enter') { modos.mirar.esc(); return true; }
    return false;
  },
  alSalir: () => { estorEst.cogida = false; estorEst.tira = 0; anuncia(estorEst.f < 0.02 ? 'El estor, arriba.' : estorEst.f > 0.98 ? 'El estor, abajo del todo.' : 'Dejas el estor a media altura.'); }
};
async function cogeCadena() {
  await miraCosa({ clave: 'cadena', punto: v3(CADENA.x, 1.45, CADENA.z), normal: v3(0, 0, 1), tam: 1.3, extra: estorExtra });
  estorEst.cogida = true; estorEst.obj = estorEst.f;
}
registrar('cadena', { nombre: 'Cadena del estor', mallas: [...cadenaRamas, cadenaPeso], puntero: 'mano', lugar: 'cualquiera', alClic: () => cogeCadena() });
registrar('estor', { nombre: 'Estor', mallas: [estorCaja, estorTela, estorBarra], lugar: 'cualquiera', alClic: () => cogeCadena() });

/* ---------- v0.2.7 (E69, foco 6.1, boceto 04): lo nuevo, con su nota ---------- */
// la papelera y la regleta, debajo de la mesa (se ven agachado); los cables del tercer cajón
/* v0.2.7.1 (Sergio: «lo que en la vida real se puede agarrar, se agarra; los cuadros no, esos son medios»): la papelera,
   las botas, el micrófono, la Biblia y el trofeo ya no solo se observan: se cogen (inspeccionar, con su nota) y vuelven a su
   sitio por el mismo camino. Cada uno sale primero por donde puede (casaArriba, en el mundo) y solo entonces viene a la mano */
registrar('papelera', { nombre: 'Papelera', mallas: mallasDeGrupo(papeleraG), raiz: papeleraG, movil: true, tipo: 'cosa', lugar: 'cualquiera', alcance: 1.6,
  casaArriba: v3(0, 0.02, 0.6), insp: { dist: 0.62, rot: new THREE.Euler(0.45, 0, 0) } });   // sale de debajo de la mesa hacia ti y luego sube
// v0.2.7.1: los cables, en el cajón de arriba de la mesita (se observan con el cajón abierto)
registraMirarCerca('cables', 'Los cables', cablesCosas, v3(MESITA.x1 + mesitaCajones[0].sale - 0.215, 0.33, (MESITA.z0 + MESITA.z1) / 2), v3(0.5, 1, 0).normalize(), 0.42, '',
  { lugar: 'mesita', alcance: 1.6, activo: () => gesto.estado === 'libre' && mesitaCajones[0].abierto > 0.5, mirarExtra: null });
// la regleta: F corta la corriente del PC, el monitor, el flexo y la tele (y la vuelve a dar)
// v0.2.7.1 (Sergio: «debería conservar el estado previo de las luces»): al cortar se apunta cómo estaba cada cosa y, al
// volver la corriente, vuelve a estar igual (el flexo encendido si lo estaba, la tele, el monitor en reposo si estaba en uso)
const corriente = { on: true, antes: null };
function regletaUsar() {
  corriente.on = !corriente.on; const on = corriente.on;
  anim(160, e => { regletaTecla.rotation.x = (on ? -1 : 1) * 0.25 * Math.sin(Math.PI * e); });
  regletaTecla.material.emissiveIntensity = on ? 0.9 : 0;
  if (!on) {
    corriente.antes = { flexo: lamparaOn, tele: tele.on, pc: pantalla.estado !== 'apagado' };
    if (lamparaOn) interruptor();
    if (tele.on) enciendeTele(false);
    pantalla.pon('apagado'); ventiladores.forEach(v => v.children[0].material.emissiveIntensity = 0); led.material.emissiveIntensity = 0;
  } else {
    ventiladores.forEach(v => v.children[0].material.emissiveIntensity = 0.9); led.material.emissiveIntensity = 1.2;
    const a = corriente.antes || {}; corriente.antes = null;
    if (a.flexo && !lamparaOn) interruptor();
    if (a.tele && !tele.on) enciendeTele(true);
    if (a.pc && pantalla.estado === 'apagado') pantalla.pon('reposo');
  }
  anuncia(on ? 'Vuelve la corriente: el PC, el flexo y la tele, enchufados.' : 'La regleta, apagada: el PC, el flexo y la tele se quedan sin corriente.');
}
registraMirarCerca('regleta', 'Regleta', [regletaCuerpo, regletaTecla], REGLETA.clone().setY(0.05), v3(0, 1, 0.5).normalize(), 0.4, '',
  { lugar: 'cualquiera', mirarExtra: { usar: regletaUsar } });
// lo que necesita corriente avisa (y no hace nada) con la regleta apagada
function sinCorriente() { if (corriente.on) return false; anuncia('No hay corriente: la regleta de debajo de la mesa está apagada.'); return true; }
['monitor', 'teclado', 'encendido', 'lampara', 'tele', 'mando', 'consola'].forEach(k => { const o = objetos.get(k); if (!o || !o.alClic) return; const f = o.alClic; o.alClic = (...a) => (sinCorriente() ? undefined : f(...a)); });
// las botas, en la balda de abajo del zapatero (con la puerta de la izquierda abierta)
registrar('botas', { nombre: 'Botas de baloncesto', mallas: mallasDeGrupo(botasG), raiz: botasG, movil: true, tipo: 'cosa', lugar: 'zapatero', alcance: 1.8,
  activo: () => gesto.estado === 'libre' && zapateroPuertas[0].abierta > 0.5, casaArriba: v3(-0.34, 0.03, 0), insp: { dist: 0.5, rot: new THREE.Euler(0.1, 0, 0) } });   // por la puerta del zapatero
// la foto de la mesa: se coge (como un libro: sube y viene a la mano) y se gira; por detrás, su pie
registrar('foto', { nombre: 'Una foto', mallas: [fotoMarco, fotoCara, fotoPie], raiz: fotoG, movil: true, tipo: 'foto', lugar: 'mesa', casaArriba: v3(0, 0.06, 0.04),
  insp: { dist: 0.34, rot: new THREE.Euler(0, 0, 0) } });
// las marcas del marco de la puerta
registraMirarCerca('marcas', 'Marcas de la puerta', [marcasMesh, marcasMarco], v3(PASILLO.x1, 1.47, PASILLO.z1 - 0.03 - MARCAS_W * 0.62), v3(-1, 0, 0), 0.7, '', { lugar: 'puerta', alcance: 2.2 });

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
  'La ventana. Fuera, el barrio: el edificio de enfrente, palomas, nubes, ropa tendida, la montaña con sus coches. Esc para volver.');
registraMirarCerca('corcho', 'Corcho', [corchoMesh, corchoMarco], v3(SALA.x0, CORCHO_POS.y, CORCHO_POS.z), v3(1, 0, 0), 0.92,
  'El corcho: la historia de la web, en fotos y notas: ' + CORCHO.map(c => c.t + ', ' + c.s).join('. ') + '. Y un hueco para lo que encuentres por el cuarto. Esc para volver.');
registraMirarCerca('poster', 'Cuadro de Londres', [posterMesh, marcoPoster], v3(SALA.x0, POSTER.y, POSTER.z), v3(1, 0, 0), 0.85,
  'Londres: el autobús rojo lleva el 20. De los sitios que más me gustaron cuando fui. Esc para volver.');
// v0.2.4 (E59-4): la camiseta se coge y se inspecciona como cualquier objeto (arrastra para girarla: por detrás, el 18)
camiseta.g.userData.noJuntar = true;
registrar('camiseta', { nombre: 'Camiseta de Colombia', mallas: [camiseta.m, camiseta.espalda], raiz: camiseta.g, movil: true, tipo: 'ropa', lugar: 'camiseta', alcance: 1.9,
  insp: { dist: 0.62, rot: new THREE.Euler(0, 0, 0) },
  alUsar: o => { anuncia('Colombia, Mundial 2018, con el 18. Me la dieron antes de mi último viaje allí, en 2025, para que la distancia pesara menos.'); empujaGiro(Math.PI, 0); $('#velo').classList.add('on'); insp.o = o; } });
registraMirarCerca('cuadro-niebla', 'Cuadro', [cuadroNiebla, cuadroNieblaCanto], v3(CUADRO_NIEBLA.x, CUADRO_NIEBLA.y, FONDO), v3(0, 0, -1), 0.6, '');   // E lo abre (12-usos.js)
// v0.2.6 (E63-3): el micrófono y la Biblia también se observan (con su nota)
registrar('microfono', { nombre: 'Micrófono', mallas: mallasDeGrupo(microG), raiz: microG, movil: true, tipo: 'cosa', lugar: 'mesa', alcance: 1.6,
  casaArriba: v3(0, 0.05, 0.05), insp: { dist: 0.42, rot: new THREE.Euler(0.05, 0.6, 0) } });
registrar('biblia', { nombre: 'Biblia', mallas: mallasDeGrupo(bibliaG), raiz: bibliaG, movil: true, tipo: 'cosa', lugar: 'mesita', alcance: 1.6,
  casaArriba: v3(0, 0.05, 0), insp: { dist: 0.36, rot: new THREE.Euler(Math.PI / 2, 0, 0) } });   // tumbada: viene con la tapa hacia ti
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
function sumaMinutos(m) { ponHora(ahoraCanarias().h + m / 60); anuncia('Las ' + horaTexto() + ' (' + momentoDelDia(ahoraCanarias().h) + '). Doble clic en el reloj o R: vuelve a su hora.'); }
const relojExtra = {
  punto: () => ['girar', HORA_FORZADA !== null ? 'Hora puesta · doble clic: real' : 'Arrastra las agujas'],
  down() {
    const t = performance.now();
    if (t - relojMano.ultClic < 380) { ponHora(null); anuncia('El reloj vuelve a su hora: las ' + horaTexto() + '.'); relojMano.ultClic = 0; return; }
    relojMano.ultClic = t; relojMano.activo = true; relojMano.ang = anguloEnReloj();
  },
  move() {
    if (!relojMano.activo) return;
    const a = anguloEnReloj(); let d = a - relojMano.ang; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
    if (Math.abs(d) > 0.002) { ponHora(ahoraCanarias().h + d / (2 * Math.PI)); relojMano.ang = a; }
  },
  up() { if (relojMano.activo && HORA_FORZADA !== null) anuncia('Las ' + horaTexto() + '. Doble clic: vuelve a su hora.'); relojMano.activo = false; },
  wheel(e) { sumaMinutos(e.deltaY < 0 ? 15 : -15); },
  tecla(e) {
    if (e.key === 'ArrowRight' || e.key === '+') { sumaMinutos(15); return true; }
    if (e.key === 'ArrowLeft' || e.key === '-') { sumaMinutos(-15); return true; }
    if (e.key === 'r' || e.key === 'R') { ponHora(null); anuncia('El reloj vuelve a su hora: las ' + horaTexto() + '.'); return true; }
    return false;
  }
};
registrar('reloj', { nombre: 'Reloj', mallas: [esfera, relojCaja], puntero: 'lupa', brilloK: 0.35, lugar: 'cualquiera',
  alClic: () => miraCosa({ clave: 'reloj', punto: v3(RELOJ.x, RELOJ.y, RELOJ.z), normal: v3(0, 0, 1), tam: 0.5, extra: relojExtra,
    texto: 'El reloj marca las ' + horaTexto() + (HORA_FORZADA !== null ? ' (hora puesta por ti)' : '') + '. Arrastra alrededor para mover las agujas, rueda: 15 minutos, doble clic o R: la hora real. Esc para volver.' }) });

/* ---------- la torre: los ventiladores giran despacio ---------- */
function corrTorre(dt) { if (!reduced && corriente.on) ventiladores.forEach((v, i) => { v.rotation.z += dt * (1.2 + i * 0.3); }); }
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
window.__slSemana = d => { if (d) agendaPasa(d); const p = paginasAgenda()[agenda.pagina]; return { pagina: agenda.pagina, de: paginasAgenda().length, tipo: p && p.tipo, d: p && p.d }; };

/* ---------- v0.2.7 (decisión de Sergio del 7 nov, boceto 07): LA CINEMÁTICA DE ENTRADA ----------
   No se empieza sentado: se empieza en el pasillo de la casa, delante de la puerta. Se abre (1,5 s), entras dos pasos (1,5 s),
   te paras en la boca del pasillo y miras alrededor, la ventana, la cama y la mesa (2,5 s), vas a la silla (2,5 s) y te
   sientas (1 s): 9 s. Todo es UNA función del tiempo (posCine), que se evalúa en cada fotograma con el reloj de la página:
   así se puede saltar en cualquier momento (Esc: te deja sentado al instante) y grabarla con grabar.js. Los movimientos usan
   la curva «peso» (arrancan despacio, frenan y se asientan). Con «reducir movimiento», la puerta abierta un instante, un
   fundido a negro y apareces sentado. ?entrada=0 la quita (para las pruebas). La parte de la historia (la nota de la mesa,
   el prólogo) llega en la v0.4 */
const ENTRADA = !(PARAMS.get('entrada') === '0');
const CINE = { dur: 9000, t0: 0, activo: false, salta: false,
  p: [v3(0.78, DE_PIE, 3.42), v3(0.76, DE_PIE, 2.62), v3(0.70, DE_PIE, 2.02), v3(0.45, DE_PIE, 1.30), v3(0.0, DE_PIE, 0.95)],
  ventana: v3(0.0, 1.45, -0.75), cama: v3(-1.6, 0.75, 1.35), mesa: v3(0.0, 0.95, -0.45) };
const fundidoEl = (() => { const d = document.createElement('div'); d.id = 'fundido'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:fixed;inset:0;background:#0E0C16;opacity:0;pointer-events:none;z-index:25'; document.body.appendChild(d); return d; })();
const _cp = new THREE.Vector3();
function anguloA(desde, a) { const d = a.clone().sub(desde); return [Math.atan2(-d.x, -d.z), Math.asin(d.y / d.length())]; }
// la pose de la cámara (posición, rumbo, inclinación) y lo demás que se mueve, en el instante t (ms) de la cinemática
function posCine(t) {
  const P = CINE.p, w = curva.peso, s = curva.suave;
  const puerta = w(tramo(t, 250, 1500)), pomo = Math.sin(Math.PI * tramo(t, 0, 520));
  door.rotation.y = 1.45 * puerta; doorKnob.rotation.z = 0.6 * pomo; pasilloLuz.intensity = 0;
  let pos, yaw, pitch;
  const bob = (k, n) => (reduced ? 0 : Math.sin(k * Math.PI * n) * 0.01);
  if (t < 1500) { pos = P[0].clone(); yaw = 0; pitch = -0.04 + 0.03 * s(tramo(t, 600, 1500)); }
  else if (t < 3000) { const k = w(tramo(t, 1500, 3000)); bezier2(P[0], P[1], P[2], k, _cp); pos = _cp.clone(); pos.y += bob(k, 4); yaw = 0; pitch = lerp(-0.01, -0.06, k); }
  else if (t < 5500) {
    pos = P[2].clone();
    const [yv, pv] = anguloA(P[2], CINE.ventana), [yc, pc] = anguloA(P[2], CINE.cama), [ym, pm] = anguloA(P[2], CINE.mesa);
    const a = w(tramo(t, 3000, 3900)), b = w(tramo(t, 4100, 4900)), c = w(tramo(t, 5000, 5500));
    yaw = lerp(lerp(lerp(0, yv, a), yc, b), ym, c); pitch = lerp(lerp(lerp(-0.06, pv, a), pc, b), pm, c);
  } else if (t < 8000) {
    const k = w(tramo(t, 5500, 8000)); bezier2(P[2], P[3], P[4], k, _cp); pos = _cp.clone(); pos.y += bob(k, 5) * (1 - tramo(k, 0.8, 1));
    const [ym, pm] = anguloA(P[2], CINE.mesa), [y2, p2] = anguloA(pos, CINE.mesa); yaw = lerp(ym, y2, s(tramo(k, 0, 0.5))); pitch = lerp(pm, -0.2, s(k));
  } else {
    // sentarse: el mismo gesto que sientate() (sacas la silla, la giras hacia ti y te sientas mientras la acercas)
    const e = tramo(t, 8000, 9000);
    silla.position.z = e < 0.4 ? lerp(sillaTapada.z, 0.7, s(tramo(e, 0, 0.4))) : lerp(0.7, 0.45, s(tramo(e, 0.45, 1)));
    pos = P[4].clone().lerp(BASE, s(tramo(e, 0.2, 1))); yaw = 0; pitch = lerp(-0.2, -0.12, s(e));
  }
  return { pos, yaw, pitch };
}
function empiezaEntrada() {
  CINE.activo = true; CINE.salta = false; CINE.t0 = performance.now() + 900;   // después de que se vaya la pantalla de carga
  cambia('cinematica'); jug.sentado = false; jug.en = null; silla.position.z = sillaTapada.z; sillaGiro.rotation.y = 0;
  punto.el.style.visibility = 'hidden';
  const p = posCine(0); jug.pos.copy(p.pos); rig.foco = { yaw: p.yaw, pitch: p.pitch, pos: p.pos.clone(), fov: 62, rate: 60, paralaje: 0 }; cam.yaw = p.yaw; cam.pitch = p.pitch; cam.pos.copy(p.pos);
  anuncia('Abres la puerta del cuarto de Sergio. Esc para saltar la entrada.');
}
function terminaEntrada() {
  CINE.activo = false; door.rotation.y = 1.45; doorKnob.rotation.z = 0; puertaAbierta = true;
  silla.position.z = 0.45; sillaGiro.rotation.y = 0; jug.sentado = true; jug.en = 'silla'; jug.pos.copy(BASE);
  rig.foco = null; rig.rumbo = 0; rig.pj = -0.12; cam.yaw = 0; cam.pitch = -0.12; cam.pos.copy(BASE);
  fundidoEl.style.opacity = 0; punto.el.style.visibility = modoFoto ? 'hidden' : ''; cambia('libre');
  anuncia('Sentado a la mesa del cuarto de Sergio. El manual está a tu derecha.');
}
function corrCinematica(ahora) {
  if (!CINE.activo) return;
  const t = Math.max(0, ahora - CINE.t0);
  if (CINE.salta) return terminaEntrada();
  if (reduced) {   // un fundido: la puerta abierta, a negro (0,4 s), sentado y vuelve la luz (0,4 s)
    const f = t < 600 ? 0 : t < 1000 ? (t - 600) / 400 : t < 1400 ? 1 - (t - 1000) / 400 : 0;
    fundidoEl.style.opacity = f.toFixed(3);
    if (t < 1000) { const p = posCine(1500); rig.foco.pos.copy(p.pos); rig.foco.yaw = p.yaw; rig.foco.pitch = p.pitch; }
    else if (t < 1400) { if (!jug.sentado) { door.rotation.y = 1.45; jug.sentado = true; rig.foco.pos.copy(BASE); rig.foco.yaw = 0; rig.foco.pitch = -0.12; silla.position.z = 0.45; } }
    else terminaEntrada();
    return;
  }
  if (t >= CINE.dur) return terminaEntrada();
  const p = posCine(t); jug.pos.copy(p.pos); rig.foco.pos.copy(p.pos); rig.foco.yaw = p.yaw; rig.foco.pitch = p.pitch;
}
modo('cinematica', { esc() { CINE.salta = true; }, tecla() { return true; }, move() {}, down() {}, up() {}, wheel() {}, punto: () => ['punto'] });
window.__slCine = () => ({ activo: CINE.activo, t: CINE.activo ? Math.round(performance.now() - CINE.t0) : null, puerta: +door.rotation.y.toFixed(2), sentado: jug.sentado, ojos: cam.pos.toArray().map(v => +v.toFixed(2)) });
window.__slEntrada = () => { if (!CINE.activo) empiezaEntrada(); CINE.t0 = performance.now(); return true; };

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
    mesitaCajones.forEach(K => { K.abierto = 0; K.g.position.x = K.x0; });
    const P = papelesMesita[i], CJ = mesitaCajones[P.cajon]; CJ.abierto = 1; CJ.g.position.x = CJ.x0 + CJ.sale;
    const C = P;   // (para la comparación con la v0.2.5, que usa lo que se ve en el cajón)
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
    corrAnims(a.t0 + (k / 120) * a.dur); corrCuerpo(); scene.updateMatrixWorld(true);
    // v0.2.7: además de la hoja, las esquinas y los centros de las caras de cada pieza del cuerpo (tapas, lomo, goma, espiral)
    const extra = []; if (hojaCuerpo.visible) { hojaCuerpo.updateMatrixWorld(true); hojaCuerpo.traverse(m => { if (!m.isMesh || !m.visible) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox;
      for (const x of [b.min.x, (b.min.x + b.max.x) / 2, b.max.x]) for (const y of [b.min.y, (b.min.y + b.max.y) / 2, b.max.y]) for (const z of [b.min.z, b.max.z]) extra.push(v3(x, y, z).multiplyScalar(0.98).applyMatrix4(m.matrixWorld)); }); }
    for (const q of extra) for (const s2 of solidos) { const l = s2.obj ? s2.obj.worldToLocal(q.clone()) : q, e = 0.001;
      if (l.x > s2.min.x + e && l.x < s2.max.x - e && l.y > s2.min.y + e && l.y < s2.max.y - e && l.z > s2.min.z + e && l.z < s2.max.z - e) choques.push({ t: k, contra: s2.n + ' (cuerpo)', p: q.toArray().map(v => +v.toFixed(3)) }); }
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
  await devuelvePapel();
  return { caso, salida: antes ? 'v0.2.5' : 'v0.2.7', cuerpo: hojaCuerpo.userData.tipo || null, instantes: 121, puntos: 162, choques: choques.length, enInstantes: instantes.length ? [instantes[0], instantes[instantes.length - 1]] : [], contra: resumen, ejemplo: choques[0] || null };
};
