/* ===================== 12 · bucle y arranque =====================
   Un fotograma: animaciones → muelles → cámara → lo que está en la mano →
   partículas → qué hay bajo el puntero → dibujar. */
function resize() { aplicaRes(); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
let ultimo = performance.now(), diaPizarra = new Date().getDate();
// v0.2.4: la luz de la mano es ahora un foco (SpotLight) que mira hacia donde miras: ilumina lo que inspeccionas, como
// antes, y es también la LINTERNA del móvil. Es la misma luz (no se añade ninguna: cada luz cuesta en cada píxel)
const luzMano = new THREE.SpotLight(0xFFF1DE, 0, 7, 0.62, 0.55, 2); scene.add(luzMano); scene.add(luzMano.target);
let pickPar = 0, veloVal = 0, veloPintado = -1; const veloEl = $('#velo');
function bucle(ahora) {
  const dtReal = (ahora - ultimo) / 1000, dt = Math.min(0.05, dtReal); ultimo = ahora;
  corrRes(Math.min(dtReal, 0.5), ahora);
  corrAnims(ahora); corrCinematica(ahora);
  drawer.position.z = cajonM.paso(dt); cajonArriba.position.z = cajonArribaM.paso(dt); cajonLibros.position.z = Math.min(0.6, cajonLibrosM.paso(dt)); cajonCables.position.z = cajonCablesM.paso(dt);   // v0.2.7: la guía del cajón de los libros para en 0,60
  updateKeys(ahora);
  corrPulsacion(ahora); corrMovimiento(dt); corrCursorTeclas(dt);
  corrAsomo(dt); aplicaCamara(dt); corrSilla();
  corrInspeccion(dt); corrLlevar(dt); corrPizarra(dt);
  corrVapor(ahora); corrPolvo(ahora, lamparaOn); corrBot(ahora); corrEstuche(ahora); corrVentana(ahora, dt);
  corrMovil(ahora); corrTele(ahora); corrTorre(dt); corrEstor(dt); corrEspejo(dt); corrJuego(dt, ahora); corrCalc(dt); corrPegar(); corrPapel(dt); corrCuerpo();
  // v0.2.3: el rayo de «qué hay debajo del puntero», un fotograma de cada dos (con 60 fps sigue siendo 30 veces por segundo)
  if (!modoFoto && ratonVisto && gesto.estado === 'libre' && !teclado.activo && !gesto.pulsado && !gesto.arrastre) { if ((pickPar = 1 - pickPar) || necesitaPick) { necesitaPick = false; const r = pick(); setHover(r ? r.o.clave : null); } }
  else if (gesto.estado !== 'libre' && gesto.hover) setHover(null);
  corrEtiqueta();
  // v0.2.6: el viñeteado sube en 0,45 s y baja algo más deprisa (antes, una transición de CSS de 0,45 s)
  { const quiere = veloEl.classList.contains('on') ? 1 : 0; veloVal = reduced ? quiere : veloVal + (quiere - veloVal) * Math.min(1, dt * (quiere ? 6.5 : 9)); if (Math.abs(veloVal - quiere) < 0.004) veloVal = quiere; if (veloVal !== veloPintado) { veloEl.style.opacity = veloVal.toFixed(3); veloPintado = veloVal; } }
  // luz de la mano: ilumina lo que tienes delante (libro, carpeta, objeto inspeccionado) con luz blanca cálida
  const cerca = ['inspeccion', 'lectura', 'carpeta', 'bot', 'papel'].includes(gesto.estado) || (gesto.estado === 'ocupado' && gesto.obj);
  luzMano.intensity = lerp(luzMano.intensity, linterna.on ? 5 : cerca ? 0.9 : 0, reduced ? 1 : 1 - Math.exp(-dt * 6));
  luzMano.position.copy(camera.position).add(v3(0.08, -0.06, 0.02).applyQuaternion(camera.quaternion));
  luzMano.target.position.copy(camera.position).add(v3(0, 0, -2).applyQuaternion(camera.quaternion)); luzMano.target.updateMatrixWorld();
  if (ahora - pantalla.ult > 40) { pantalla.ult = ahora; dibujaPantalla(ahora); }   // solo sube la textura si cambió algo (módulo 10)
  const leyendo = ahora < ledHasta;
  led.material.emissiveIntensity = reduced ? 1 : (leyendo ? (Math.sin(ahora / 60) > 0 ? 1.8 : 0.1) : 1.0 + Math.sin(ahora / 900) * 0.3);
  screenLight.intensity = $('#os').hidden ? (pantalla.estado === 'apagado' ? 0 : pantalla.estado === 'reposo' ? 1.2 : 2.0) : 0;
  powerBtn.material.emissiveIntensity = pantalla.estado === 'apagado' ? 0.3 : 1.0;
  if (new Date().getDate() !== diaPizarra) { diaPizarra = new Date().getDate(); dibujaBase(); repintaTrazos(); }
  if ($('#os').hidden) { renderer.render(scene, camera); dibujaContorno(dt); }
  fps.cuenta++;
  if (panelFps) corrPanelFps(ahora);
  requestAnimationFrame(bucle);
}
const fps = { cuenta: 0 };

/* ---------- v0.2.6 (E63-10, boceto 04): el contorno de lo que marca la mira ----------
   1) Las piezas del objeto (capa 5) se dibujan en blanco, sin profundidad, en una máscara a la mitad de la resolución.
   2) Un rectángulo que cubre la pantalla mira, en cada píxel, los ocho vecinos a 1,25 píxeles de la máscara: si alguno es
      blanco y él no, es borde y se pinta coral (con el alfa de la diferencia: el borde sale suave). Encima de la imagen.
   Sin objeto, no se hace nada. Entra y sale en 0,12 s (contorno.f). Coste medido en material/v0.2.6/medidas.md */
const CONT = (() => {
  const rt = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false, stencilBuffer: false });
  const blanco = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const mat = new THREE.ShaderMaterial({
    uniforms: { mascara: { value: rt.texture }, px: { value: new THREE.Vector2(1, 1) }, color: { value: new THREE.Vector3(1, 0x6B / 255, 0x4A / 255) }, fuerza: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D mascara; uniform vec2 px; uniform vec3 color; uniform float fuerza; varying vec2 vUv;\n' +
      'void main() { float c = texture2D(mascara, vUv).r; float m = 0.0;\n' +
      '  for (int i = 0; i < 8; i++) { float a = float(i) * 0.7853982; m = max(m, texture2D(mascara, vUv + vec2(cos(a), sin(a)) * px * 1.25).r); }\n' +
      '  float b = clamp(m - c, 0.0, 1.0) * fuerza; if (b < 0.01) discard; gl_FragColor = vec4(color, b); }',
    transparent: true, depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  const escena = new THREE.Scene(); escena.add(quad);
  return { rt, blanco, mat, escena, cam: new THREE.Camera(), color: new THREE.Color(), tam: new THREE.Vector2() };
})();
function dibujaContorno(dt) {
  const quiere = contorno.mallas.length && !modoFoto ? 1 : 0;
  contorno.f = reduced ? quiere : contorno.f + (quiere - contorno.f) * Math.min(1, dt * 14);
  if (contorno.f < 0.02 || !contorno.mallas.length) return;
  renderer.getDrawingBufferSize(CONT.tam); const w = Math.max(2, Math.round(CONT.tam.x / 2)), h = Math.max(2, Math.round(CONT.tam.y / 2));
  if (CONT.rt.width !== w || CONT.rt.height !== h) CONT.rt.setSize(w, h);
  CONT.mat.uniforms.px.value.set(1 / w, 1 / h); CONT.mat.uniforms.fuerza.value = contorno.f;
  const fondo = scene.background, ov = scene.overrideMaterial, capas = camera.layers.mask, ac = renderer.autoClear, cc = renderer.getClearColor(CONT.color).getHex(), ca = renderer.getClearAlpha(), tm = renderer.toneMapping;
  scene.background = null; scene.overrideMaterial = CONT.blanco; camera.layers.set(CAPA_CONTORNO); renderer.toneMapping = THREE.NoToneMapping;
  renderer.setRenderTarget(CONT.rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
  scene.background = fondo; scene.overrideMaterial = ov; camera.layers.mask = capas; renderer.toneMapping = tm;
  renderer.setRenderTarget(null); renderer.setClearColor(cc, ca);
  renderer.autoClear = false; renderer.render(CONT.escena, CONT.cam); renderer.autoClear = ac;
}

/* ---------- ?fps: un panel pequeño con los números, para probar el rendimiento en un portátil (v0.2.3) ---------- */
let panelFps = PARAMS.has('fps') ? creaPanelFps() : null;
function alternaPanelFps() { if (panelFps) { panelFps.d.remove(); panelFps = null; } else panelFps = creaPanelFps(); }
function creaPanelFps() { return (() => { const d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:fixed;right:10px;top:10px;z-index:50;padding:8px 10px;border-radius:8px;background:rgba(20,18,33,.85);color:#E8E6F5;font:500 12px/1.5 "JetBrains Mono",monospace;font-variant-ligatures:none;pointer-events:none;white-space:pre'; document.body.appendChild(d); return { d, t0: 0, n0: 0 }; })(); }
function corrPanelFps(ahora) {
  if (ahora - panelFps.t0 < 500) return;
  const f = (fps.cuenta - panelFps.n0) / ((ahora - panelFps.t0) / 1000); panelFps.t0 = ahora; panelFps.n0 = fps.cuenta;
  const c = renderer.domElement;
  panelFps.d.textContent = f.toFixed(0) + ' fps · ' + (RES.ema * 1000).toFixed(1) + ' ms\n' + c.width + ' × ' + c.height + ' (' + (c.width * c.height / 1e6).toFixed(2) + ' Mpx)\nescala ' + Math.round(RES.escala * 100) + ' %' + (RES.fija ? ' (fija)' : '') + ' · ×' + renderer.getPixelRatio().toFixed(2) + '\n' + renderer.info.render.calls + ' llamadas · ' + (renderer.info.render.triangles / 1000).toFixed(1) + ' k tri' + (clics.length ? '\núltimo clic: ' + clics[clics.length - 1].que + ' (' + clics[clics.length - 1].ms + ' ms, ' + clics[clics.length - 1].px + ' px)' : '');
}

/* ---------- juntar lo quieto (v0.2.3, fallo 19) ----------
   Cada malla es una «llamada de dibujo» (draw call): la CPU prepara y envía cada una por separado. La v0.2.2 hacía
   274 sentado. Lo que nunca se mueve, no se toca y no tiene textura (paredes, patas, marcos, muebles…) se junta por
   material: todas las piezas con el mismo color y acabado pasan a ser UNA malla (mergeGeometries, en coordenadas del
   mundo). Solo entra lo que cuelga de la escena o de un grupo marcado como quieto (userData.quieto). */
function juntaQuietos() {
  scene.updateMatrixWorld(true);
  const grupos = new Map(), quitar = [];
  const quietoArriba = o => { for (let p = o.parent; p; p = p.parent) { if (p === scene) return true; if (!p.userData.quieto) return false; } return false; };
  scene.traverse(m => {
    if (!m.isMesh || m.userData.clave || m.userData.noJuntar || !quietoArriba(m)) return;
    const x = m.material;
    if (Array.isArray(x) || x.map || x.transparent || x.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile || m.geometry.morphAttributes.position) return;
    if (x.emissive && (x.emissive.getHex() !== 0 && x.emissiveIntensity > 0)) return;     // lo que se enciende se queda aparte
    const k = [x.type, x.color.getHexString(), x.roughness, x.metalness, x.side, x.vertexColors].join('|');
    (grupos.get(k) || grupos.set(k, []).get(k)).push(m);
  });
  let antes = 0, despues = 0;
  grupos.forEach(lista => {
    if (lista.length < 2) return;
    const geos = lista.map(m => { let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrixWorld); for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); g.morphAttributes = {}; return g; });
    const g = mergeGeometries(geos); if (!g) return;
    const junta = new THREE.Mesh(g, lista[0].material); junta.name = 'quietos'; junta.userData.junta = lista.length; scene.add(junta);
    lista.forEach(m => { m.parent.remove(m); m.geometry.dispose(); }); antes += lista.length; despues++;
  });
  return { antes, despues };
}
/* ---------- precompilar los sombreadores (v0.2.3, fallo 19: los tirones «al hacer cualquier cosa») ----------
   WebGL compila un programa la primera vez que dibuja una combinación de material nueva (una página con textura, la
   hoja de la agenda, el libro abierto…). Eso congela un fotograma. Al cargar, se enseña todo un instante (también lo
   oculto) y se compila de una vez; el libro abierto y las hojas usan materiales del mismo tipo que se crean aquí. */
function precompila() {
  const ocultos = [];
  scene.traverse(o => { if (!o.visible) { ocultos.push(o); o.visible = true; } });
  const tex = texFrom(4, 4), extra = new THREE.Group(); scene.add(extra);
  [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide].forEach(side => {
    extra.add(new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, side })));
    extra.add(new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), new THREE.MeshBasicMaterial({ map: tex, side, toneMapped: false })));
    extra.add(new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), new THREE.MeshLambertMaterial({ map: tex, side })));
  });
  extra.position.set(0, -5, 0);
  try { renderer.compile(scene, camera); } catch (e) { /* si no se puede, se compilará al usarlo */ }
  ocultos.forEach(o => { o.visible = false; }); scene.remove(extra);
  return renderer.info.programs ? renderer.info.programs.length : 0;
}

/* ---------- para los guiones de grabar.js y las pruebas ---------- */
// __slPantalla(clave) → [x, y] de 0 a 1: dónde cae el centro del objeto en la pantalla
window.__slPantalla = clave => {
  let p = null;
  if (clave === 'disquetera') p = tray.getWorldPosition(new THREE.Vector3()).add(v3(0, 0, 0.05));
  else if (clave === 'puerto-usb') p = PUERTO.clone();
  else if (clave === 'pizarra-v' || clave === 'pizarra-f') { const [x, y, w, h] = clave === 'pizarra-v' ? CAJA_V : CAJA_F; p = enPizarra(x + w / 2, y + h / 2); }
  else if (clave === 'pagina-derecha' && lectura.rig) p = lectura.rig.pagDer.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(lectura.rig.W * 0.3, 0, 0).applyQuaternion(lectura.rig.rig.quaternion));
  else if (clave === 'pagina-izquierda' && lectura.rig) p = lectura.rig.pagIzq.getWorldPosition(new THREE.Vector3());
  else if (clave === 'mesa') p = v3(0.02, PLANO_Y, -0.08);
  else if (clave.startsWith('punto-') && PUNTOS[clave.slice(6)]) { const q = PUNTOS[clave.slice(6)].pos; p = v3(q[0], 0.4, q[1]); }
  else if (clave.startsWith('herr-') && herr[clave.slice(5)]) p = herr[clave.slice(5)].g.getWorldPosition(new THREE.Vector3());
  else if (clave.startsWith('pizarra@')) { const [x, y] = clave.slice(8).split(',').map(Number); p = enPizarra(x, y); }   // un punto del lienzo de la pizarra
  else if (clave === 'delante-bandeja') p = DELANTE_BANDEJA.clone();
  else if (clave.endsWith('-etiqueta') && objetos.get(clave.replace('-etiqueta', ''))) p = objetos.get(clave.replace('-etiqueta', '')).raiz.localToWorld(v3(0, 0.005, 0.088));
  else if (objetos.get(clave)) p = centroDe(objetos.get(clave));
  if (!p) return [0.5, 0.5];
  camera.updateMatrixWorld(); const [x, y, z] = aPantalla(p);
  if (z > 1 || x < 0 || x > 1) {
    // detrás o fuera de la pantalla: el borde por el que se llega antes girando (así «apunta» gira la cámara bien)
    const d = camera.position.clone().sub(p), yaw = Math.atan2(d.x, d.z);
    let dif = yaw - cam.yaw; while (dif > Math.PI) dif -= 2 * Math.PI; while (dif < -Math.PI) dif += 2 * Math.PI;
    return [dif > 0 ? 0.02 : 0.98, clamp(z > 1 ? 0.5 : y, 0.1, 0.9)];
  }
  return [clamp(x, 0, 1), clamp(y, 0, 1)];
};
window.__slEstado = () => gesto.estado;
// para las capturas: sin punto ni resaltado (__slFoto(true)) y la vista fija hacia un punto desde donde estés (__slMira)
let modoFoto = false;
window.__slFoto = (on = true) => { modoFoto = on; punto.el.style.visibility = on ? 'hidden' : ''; if (on) setHover(null); return on; };
window.__slMira = (x, y, z, fov = 62) => { enfoca(v3(x, y, z), ojos(), fov, { paralaje: 0, rate: 30 }); return true; };
window.__slHover = () => gesto.hover;
window.__slObj = k => objetos.get(k);
window.__slPos = clave => { const o = objetos.get(clave); if (!o || !o.raiz) return null; const p = o.raiz.getWorldPosition(new THREE.Vector3()); return [+p.x.toFixed(3), +p.y.toFixed(3), +p.z.toFixed(3), o.raiz.visible]; };
window.__slRumbo = r => { rig.rumbo = r; cam.yaw = r; };
window.__slFps = () => fps.cuenta;
window.__slVersion = VERSION;
window.__slClic = k => { const o = objetos.get(k); if (o) clicEn(o, null, null); return !!o; };
window.__slUsa = () => { if (insp.o) usa(insp.o); };
window.__slEsc = () => { const m = modos[gesto.estado]; if (m && m.esc) m.esc(); };
window.__slCam = () => [+cam.yaw.toFixed(3), +cam.pitch.toFixed(3), +cam.fov.toFixed(1)];
window.__slBloques = () => lectura.rig ? { izq: lectura.rig.bloqueIzq.visible, tIzq: +lectura.rig.bloqueIzq.scale.z.toFixed(4), hoja: lectura.rig.frente.visible } : null;
window.__slPagina = (p) => { if (!lectura.rig) return null; if (!lectura.giro) empiezaGiro(1, 0); lectura.giro.p = p; doblaHoja(p, 0); return __slBloques(); };
window.__slPonte = (x, z, yaw = 0, pitch = -0.08) => { jug.sentado = false; jug.en = null; jug.pos.set(x, DE_PIE, z); silla.position.z = sillaTapada.z; sillaGiro.rotation.y = 0; rig.foco = null; rig.rumbo = yaw; cam.yaw = yaw; cam.pitch = pitch; cam.pos.copy(jug.pos); return true; };
window.__slAnda = (...k) => { caminar.teclas = new Set(k); return k; };
window.__slTeclas = () => Object.keys(keyPress).map(i => TECLAS[i]);
window.__slPizarra = () => ({ nota: piz.nota ? piz.nota.txt : null, ops: pizOps.length, herramienta: piz.herramienta, grosor: piz.grosor, guardado: (guardado.get('pizarra', { ops: [] }).ops || []).length });
window.__slSens = () => SENS.nivel;
window.__slGiro = () => ({ x: +giro.x.toFixed(3), y: +giro.y.toFixed(3), wx: +giro.wx.toFixed(3), q: insp.q.toArray().map(v => +v.toFixed(3)) });
window.__slMonitor = () => pantalla.estado;
window.__slVapor = () => { const a = vapor.pos, n = vapor.N; let x = 0, y = 0, z = 0, ymin = 9; for (let i = 0; i < n; i++) { x += a[i * 3]; y += a[i * 3 + 1]; z += a[i * 3 + 2]; ymin = Math.min(ymin, a[i * 3 + 1]); } const b = tazaCuerpo.localToWorld(v3(0, 0.05, 0)); return { centro: [x / n, y / n, z / n].map(v => +v.toFixed(3)), ymin: +ymin.toFixed(3), boca: b.toArray().map(v => +v.toFixed(3)) }; };
window.__slPagIzq = () => lectura.rig ? { visible: lectura.rig.pagIzq.visible, k: lectura.k, tapa: +lectura.rig.pivote.rotation.y.toFixed(2) } : null;
window.__slTab = () => [...nav.querySelectorAll('button')].filter(b => !b.hidden).map(b => b.dataset.clave);
window.__slRes = () => ({ escala: +RES.escala.toFixed(2), ratio: +renderer.getPixelRatio().toFixed(3), cambios: RES.cambios, fija: RES.fija });
window.__slCuenta = (sinEspejo = true) => {   // las llamadas de un fotograma (sin el espejo, que dibuja el cuarto otra vez) y quién las hace
  const v = espejo.visible; if (sinEspejo) espejo.visible = false; renderer.render(scene, camera); const calls = renderer.info.render.calls; espejo.visible = v;
  const por = {}; scene.children.forEach(c => { let n = 0; c.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isLine) n++; }); if (n) { const k = c.name || (c.isMesh ? 'malla suelta' : c.type); por[k] = (por[k] || 0) + n; } });
  return { calls, por };
};
// v0.2.6: ya no hay captura; se queda para los guiones viejos (no hace nada)
window.__slCaptura = () => true;
// v0.2.6: pone la mira encima de un objeto como si giraras con las flechas (suelta el foco del cajón, coloca la cámara y mira
// qué hay debajo en el acto, para que la prueba no dependa de los fotogramas)
window.__slApunta = (k, p = null) => { const o = objetos.get(k); if (!o) return null; if (gesto.estado === 'libre') sueltaFoco(); const a = anglesTo(ojos(), p ? v3(...p) : centroDe(o)); rig.rumbo = a.yaw; rig.pj = a.pitch; cam.yaw = a.yaw; cam.pitch = a.pitch; cam.pos.copy(jug.sentado ? BASE : ojos()); aplicaCamara(0); camera.updateMatrixWorld(); ndc.set(0, 0); if (gesto.estado === 'libre') { const r = pick(); setHover(r ? r.o.clave : null); } return [+a.yaw.toFixed(3), +a.pitch.toFixed(3), gesto.hover]; };
// v0.2.6 (para los clips): gira la cabeza hasta un objeto a la velocidad de las flechas (1,8 rad/s), como si las mantuvieras
window.__slGira = (k, p = null) => { const o = objetos.get(k); if (!o) return null; if (gesto.estado === 'libre') sueltaFoco(); const a = anglesTo(ojos(), p ? v3(...p) : centroDe(o)), r0 = rig.rumbo, p0 = rig.pj ?? cam.pitch, r1 = corto(r0, a.yaw); const ms = 1000 * Math.max(0.25, Math.hypot(r1 - r0, a.pitch - p0) / VEL_TECLA); anim(ms, e => { rig.rumbo = lerp(r0, r1, e); rig.pj = lerp(p0, a.pitch, e); }, curva.suave); return Math.round(ms); };
window.__slControl = () => ({ agachado: agacha.si, asomo: +asomo.v.toFixed(2), ojos: +alturaOjos().toFixed(3), cursor: [Math.round(control.cursor.x), Math.round(control.cursor.y)], rumbo: +rig.rumbo.toFixed(3), pj: +(rig.pj ?? 0).toFixed(3), hover: gesto.hover, borde: [+control.bx.toFixed(2), +control.by.toFixed(2)] });
window.__slInsp = () => (insp.o ? insp.o.clave : null);
window.__slTorre = () => ({ disco: torre.disco ? torre.disco.clave : null, usb: torre.usb ? torre.usb.clave : null, bandeja: +torre.bandeja.toFixed(2) });
window.__slVaporVe = () => { camera.updateMatrixWorld(); const f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); return { recorte: vapor.p.frustumCulled, enVista: f.containsPoint(tazaCuerpo.getWorldPosition(new THREE.Vector3())), opacidad: +vapor.p.material.opacity.toFixed(3) }; };
window.__slProgramas = () => renderer.info.programs ? renderer.info.programs.length : 0;
window.__slInfo = () => ({ llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles, geometrias: renderer.info.memory.geometries, texturas: renderer.info.memory.textures, objetos: objetos.size });

/* ---------- arranque: espera a las fuentes y redibuja los lienzos con ellas ---------- */
const fuentes = document.fonts && document.fonts.load ? Promise.all(['600 40px "Space Grotesk"', '400 20px "JetBrains Mono"', '600 20px "JetBrains Mono"', '400 20px Inter', '700 40px Caveat', '500 30px Caveat'].map(f => document.fonts.load(f))) : Promise.resolve();
Promise.race([fuentes, new Promise(r => setTimeout(r, 2500))]).then(() => {
  TEXTURAS.forEach(t => redibuja(t));
  ventanaEstado.minuto = -1;                       // la ventana se repinta con las fuentes ya cargadas
  dibujaBase(); repintaTrazos();
  window.__slJuntas = juntaQuietos();
  window.__slProgramas0 = precompila();
  espejoInicial();
  if (ENTRADA) empiezaEntrada(); else cambia('libre');   // v0.2.7: la cinemática de entrada (boceto 07)
  requestAnimationFrame(bucle);
  setTimeout(() => { $('#carga').classList.add('fuera'); setTimeout(() => { $('#carga').hidden = true; }, 650); }, 200);
});

// v0.2.5: para las pruebas, leer cualquier cosa del módulo (p. ej. __slVer('agendaG.visible')). Solo lee lo que se le pasa
window.__slVer = expr => eval(expr);
