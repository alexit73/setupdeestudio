/* Código fuente de js/escena3d.js. No lo carga la web.
   Se compila con: npx esbuild js/src/escena3d.src.js --bundle --format=esm --minify --outfile=js/escena3d.js
   (necesita 'npm i three'). */
/* =========================================================
   Vista 3D del configurador (Three.js).
   1 unidad = 1 cm. La pared del fondo está en z = 0, el suelo en y = 0
   y el centro del hueco en x = 0. La carga main.js cuando hace falta.
   ========================================================= */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Group, Mesh, InstancedMesh, Object3D,
  BoxGeometry, CylinderGeometry, SphereGeometry, PlaneGeometry, CircleGeometry,
  MeshLambertMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, SpotLight,
  CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap, Vector3, MathUtils
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const C = {
  suelo: '#E9DFCF', pared: '#F7F2EA', cinta: '#0F766E', hueco: '#D5ECE8',
  madera: '#D8B48B', metal: '#2B2724', aluminio: '#C9CDD2', claro: '#ECEAE7',
  oscuro: '#1C1917', asiento: '#292524', respaldo: '#115E59', luz: '#FFC66B'
};
const DESK_TOP = 75;           // altura del tablero (cm)

// Lambert: más barato que el material físico y suficiente para estos colores planos
const mat = (color, o = {}) => { const { roughness, metalness, ...rest } = o; return new MeshLambertMaterial({ color, ...rest }); };
const M = {
  suelo: mat(C.suelo, { roughness: 0.95, emissive: C.suelo, emissiveIntensity: 0.15 }),
  pared: mat(C.pared, { roughness: 1, emissive: C.pared, emissiveIntensity: 0.32 }),
  hueco: mat(C.hueco, { roughness: 1, transparent: true, opacity: 0.75 }),
  cinta: mat(C.cinta, { roughness: 0.6 }),
  madera: mat(C.madera, { roughness: 0.55 }),
  metal: mat(C.metal, { roughness: 0.45, metalness: 0.5 }),
  aluminio: mat(C.aluminio, { roughness: 0.35, metalness: 0.6 }),
  claro: mat(C.claro, { roughness: 0.6 }),
  oscuro: mat(C.oscuro, { roughness: 0.5 }),
  asiento: mat(C.asiento, { roughness: 0.8 }),
  respaldo: mat(C.respaldo, { roughness: 0.85 }),
  libroA: mat('#B45309'), libroB: mat('#0F766E'), taza: mat('#FAF7F2', { roughness: 0.3 }),
  luz: new MeshBasicMaterial({ color: '#FFE2A8' })
};

function box(w, h, d, m, r = 0) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 1, r) : new BoxGeometry(w, h, d);
  const mesh = new Mesh(g, m);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
function cyl(rt, rb, h, m, seg = 20) {
  const mesh = new Mesh(new CylinderGeometry(rt, rb, h, seg), m);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
function at(obj, x, y, z) { obj.position.set(x, y, z); return obj; }

// Pantalla con "contenido": apuntes o código, dibujado en un canvas.
// Solo hay dos y se reutilizan en cada cambio.
const TEX = {};
function screenTexture(coding) {
  const k = coding ? 'code' : 'docs';
  if (!TEX[k]) TEX[k] = drawScreen(coding);
  return TEX[k];
}
const SCREEN_MAT = {};
function screenMaterial(coding) {
  const k = coding ? 'code' : 'docs';
  if (!SCREEN_MAT[k]) SCREEN_MAT[k] = new MeshBasicMaterial({ map: screenTexture(coding), toneMapped: false });
  return SCREEN_MAT[k];
}
function drawScreen(coding) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 300;
  const g = cv.getContext('2d');
  g.fillStyle = coding ? '#16202B' : '#F4F1EC';
  g.fillRect(0, 0, 512, 300);
  if (coding) {
    const cols = ['#5EEAD4', '#FBBF24', '#93C5FD', '#F9A8D4', '#E5E7EB'];
    for (let i = 0; i < 14; i++) {
      const indent = [0, 1, 2, 2, 1, 2, 3, 3, 2, 1, 0, 1, 1, 0][i] * 26;
      let x = 22 + indent;
      for (let j = 0; j < 3; j++) {
        const w = 30 + ((i * 7 + j * 13) % 70);
        g.fillStyle = cols[(i + j) % cols.length];
        g.fillRect(x, 18 + i * 19, w, 8);
        x += w + 10;
      }
    }
  } else {
    g.fillStyle = '#1C1917';
    g.fillRect(30, 24, 220, 16);
    g.fillStyle = '#B45309';
    g.fillRect(30, 50, 120, 6);
    g.fillStyle = '#A8A29E';
    for (let i = 0; i < 9; i++) g.fillRect(30, 76 + i * 22, 200 - (i % 3) * 24, 7);
    g.fillStyle = '#D5ECE8';
    g.fillRect(280, 24, 200, 150);
    g.fillStyle = '#0F766E';
    g.fillRect(300, 120, 30, 40); g.fillRect(345, 90, 30, 70); g.fillRect(390, 60, 30, 100); g.fillRect(435, 100, 30, 60);
    g.fillStyle = '#A8A29E';
    for (let i = 0; i < 4; i++) g.fillRect(280, 196 + i * 22, 190 - i * 20, 7);
  }
  const t = new CanvasTexture(cv);
  t.colorSpace = SRGBColorSpace;
  return t;
}

// ---------- Piezas ----------
function buildDesk(desk) {
  const g = new Group();
  const top = at(box(desk.w, 3, desk.d, M.madera, 0.6), 0, DESK_TOP - 1.5, desk.d / 2);
  g.add(top);
  if (desk.kind === 'pared') {
    // Mesa plegable de pared: listón en la pared y dos escuadras
    g.add(at(box(desk.w, 6, 2, M.madera), 0, DESK_TOP - 6, 1));
    for (const sx of [-1, 1]) {
      const brace = box(2, 2, Math.hypot(desk.d * 0.75, 30), M.metal);
      brace.rotation.x = Math.atan2(30, desk.d * 0.75);
      at(brace, sx * (desk.w / 2 - 6), DESK_TOP - 18, desk.d * 0.38);
      g.add(brace);
    }
  } else if (desk.kind === 'elevable') {
    for (const sx of [-1, 1]) {
      const x = sx * (desk.w / 2 - 10);
      g.add(at(box(7, DESK_TOP - 6, 5, M.metal, 0.8), x, (DESK_TOP - 6) / 2 + 3, desk.d / 2));
      g.add(at(box(6, 3, desk.d - 6, M.metal, 0.8), x, 1.5, desk.d / 2));
      g.add(at(box(5, 3, desk.d - 10, M.metal), x, DESK_TOP - 4.5, desk.d / 2));
    }
    g.add(at(box(desk.w - 26, 4, 3, M.metal), 0, DESK_TOP - 5, desk.d / 2));
    // Mando de altura
    g.add(at(box(6, 1.5, 3, M.oscuro, 0.5), desk.w / 2 - 12, DESK_TOP - 3.6, desk.d - 2));
  } else {
    for (const sx of [-1, 1]) for (const z of [3, desk.d - 3]) {
      g.add(at(box(3.5, DESK_TOP - 3, 3.5, M.metal, 0.6), sx * (desk.w / 2 - 3), (DESK_TOP - 3) / 2, z));
    }
    g.add(at(box(desk.w - 8, 5, 2, M.metal), 0, DESK_TOP - 5.5, 4));
  }
  return g;
}

function buildMonitor(size, coding) {
  const g = new Group();
  const h = size * 0.58;
  const lift = 12;
  g.add(at(box(size, h, 2.2, M.oscuro, 0.6), 0, DESK_TOP + lift + h / 2, 0));
  const face = new Mesh(new PlaneGeometry(size - 2.4, h - 2.8), screenMaterial(coding));
  g.add(at(face, 0, DESK_TOP + lift + h / 2 + 0.4, 1.15));
  g.add(at(box(4, lift + 4, 2.5, M.oscuro, 0.5), 0, DESK_TOP + (lift + 4) / 2, -2.2));
  g.add(at(box(22, 1.2, 16, M.oscuro, 0.5), 0, DESK_TOP + 0.6, -1));
  return g;
}

function buildLaptopOnStand(coding) {
  const g = new Group();
  // Soporte de aluminio: dos patas en ángulo
  for (const sx of [-1, 1]) {
    const leg = box(2.5, 1, 26, M.aluminio, 0.4);
    leg.rotation.x = -0.42;
    g.add(at(leg, sx * 11, DESK_TOP + 6, 0));
  }
  const tilt = new Group();
  tilt.position.set(0, DESK_TOP + 6.5, 0);
  tilt.rotation.x = -0.42;
  tilt.add(at(box(32, 1.6, 22, M.aluminio, 0.5), 0, 1.6, 0));
  // Pantalla: bisagra al fondo, abierta unos 100º
  const lid = new Group();
  lid.position.set(0, 2.4, -11);
  lid.rotation.x = 0.42 + 0.12;
  lid.add(at(box(32, 21, 0.8, M.aluminio, 0.3), 0, 10.5, 0));
  const face = new Mesh(new PlaneGeometry(29.5, 18.5), screenMaterial(coding));
  lid.add(at(face, 0, 10.7, 0.45));
  tilt.add(lid);
  g.add(tilt);
  return g;
}

function buildKeyboard(w, dark) {
  const g = new Group();
  g.add(at(box(w, 1.6, 13, dark ? M.oscuro : M.claro, 0.5), 0, DESK_TOP + 0.8, 0));
  const cols = Math.round(w / 2.4), rows = 5;
  const kw = (w - 2) / cols, kd = 11 / rows;
  const keys = new InstancedMesh(new BoxGeometry(kw - 0.4, 0.8, kd - 0.4), dark ? M.metal : mat('#FFFFFF', { roughness: 0.5 }), cols * rows);
  const o = new Object3D();
  let i = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    o.position.set(-w / 2 + 1 + kw * (c + 0.5), DESK_TOP + 1.9, -5.5 + kd * (r + 0.5));
    o.updateMatrix();
    keys.setMatrixAt(i++, o.matrix);
  }
  keys.castShadow = true;
  g.add(keys);
  return g;
}

function buildMouse(dark) {
  const m = new Mesh(new SphereGeometry(3, 20, 14), dark ? M.oscuro : M.claro);
  m.scale.set(0.95, 0.55, 1.6);
  m.castShadow = true;
  return at(m, 0, DESK_TOP + 0.9, 0);
}

function buildChair(tier) {
  const g = new Group();
  // Base de 5 radios con ruedas
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spoke = box(3, 2.5, 30, M.metal, 0.6);
    spoke.rotation.y = a;
    g.add(at(spoke, Math.sin(a) * 15, 6, Math.cos(a) * 15));
    g.add(at(new Mesh(new SphereGeometry(2.6, 12, 10), M.oscuro), Math.sin(a) * 29, 2.6, Math.cos(a) * 29));
  }
  g.add(at(cyl(2.2, 2.6, 36, M.metal), 0, 24, 0));
  g.add(at(box(50, 8, 48, M.asiento, 3.5), 0, 46, 0));
  // Respaldo (algo inclinado hacia atrás)
  const back = new Group();
  back.position.set(0, 50, 22);
  back.rotation.x = 0.12;
  back.add(at(box(4, 12, 4, M.metal, 1), 0, 4, 2));
  back.add(at(box(46, 54, 5, M.respaldo, 2.5), 0, 36, 3));
  if (tier >= 500) back.add(at(box(30, 14, 5, M.respaldo, 2.5), 0, 72, 4));
  g.add(back);
  if (tier >= 800) {
    for (const sx of [-1, 1]) {
      g.add(at(box(3, 18, 3, M.metal, 1), sx * 26, 56, 4));
      g.add(at(box(6, 3, 24, M.asiento, 1.2), sx * 26, 66, 2));
    }
  }
  return g;
}

function buildClampLamp(desk) {
  const g = new Group();
  const x = -desk.w / 2 + 8;
  g.add(at(box(6, 8, 6, M.metal, 0.8), x, DESK_TOP - 2, 3));
  g.add(at(cyl(0.8, 0.8, 42, M.metal), x, DESK_TOP + 21, 3));
  const arm = cyl(0.7, 0.7, 30, M.metal);
  arm.rotation.z = -1.15;
  g.add(at(arm, x + 13.5, DESK_TOP + 48, 3 + 4));
  arm.rotation.x = 0.35;
  const head = new Group();
  head.position.set(x + 27, DESK_TOP + 52, 13);
  head.add(at(cyl(4, 7, 8, M.metal, 24), 0, 0, 0));
  const glow = new Mesh(new CircleGeometry(6.4, 24), M.luz);
  glow.rotation.x = Math.PI / 2;
  head.add(at(glow, 0, -4.05, 0));
  head.rotation.z = 0.35;
  g.add(head);
  return { group: g, light: new Vector3(x + 27, DESK_TOP + 48, 13), target: new Vector3(x + 22, DESK_TOP, desk.d * 0.55) };
}

function buildBarLamp(desk) {
  const g = new Group();
  const x = -desk.w / 2 + 10;
  g.add(at(box(6, 8, 6, M.metal, 0.8), x, DESK_TOP - 2, 3));
  g.add(at(cyl(0.9, 0.9, 50, M.metal), x, DESK_TOP + 25, 3));
  g.add(at(box(Math.abs(x) + 2, 2, 2, M.metal), x / 2, DESK_TOP + 50, 3));
  // Barra de luz de 50 cm sobre el fondo de la mesa
  g.add(at(box(50, 2.4, 5, M.oscuro, 0.8), 0, DESK_TOP + 50, 10));
  const glow = new Mesh(new PlaneGeometry(47, 3.2), M.luz);
  glow.rotation.x = Math.PI / 2;
  g.add(at(glow, 0, DESK_TOP + 48.75, 10));
  g.add(at(box(2, 2, 8, M.metal), 0, DESK_TOP + 50, 6));
  return { group: g, light: new Vector3(0, DESK_TOP + 46, 12), target: new Vector3(0, DESK_TOP, desk.d * 0.55), wide: true };
}

function buildRoom(gap, desk) {
  const g = new Group();
  const floor = new Mesh(new PlaneGeometry(600, 400), M.suelo);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 150);
  floor.receiveShadow = true;
  g.add(floor);
  const wall = new Mesh(new PlaneGeometry(600, 300), M.pared);
  wall.position.set(0, 150, 0);
  wall.receiveShadow = true;
  g.add(wall);
  // Hueco: zona marcada en el suelo y cinta en los bordes (suelo y pared)
  const depth = desk.d + 70;
  const zone = new Mesh(new PlaneGeometry(gap, depth), M.hueco);
  zone.rotation.x = -Math.PI / 2;
  zone.position.set(0, 0.1, depth / 2);
  zone.receiveShadow = true;
  g.add(zone);
  for (const sx of [-1, 1]) {
    const tape = new Mesh(new PlaneGeometry(1.6, depth), M.cinta);
    tape.rotation.x = -Math.PI / 2;
    g.add(at(tape, sx * gap / 2, 0.2, depth / 2));
    g.add(at(new Mesh(new PlaneGeometry(1.6, 160), M.cinta), sx * gap / 2, 80, 0.2));
  }
  return g;
}

function buildExtras(desk, hasMonitor) {
  const g = new Group();
  const right = desk.w / 2;
  if (desk.w >= 80) {
    g.add(at(box(15, 2.2, 21, M.libroA, 0.3), -right + 14, DESK_TOP + 1.1, desk.d - 14));
    g.add(at(box(14, 2, 20, M.libroB, 0.3), -right + 14.5, DESK_TOP + 3.2, desk.d - 14.5));
  }
  const mug = new Group();
  mug.add(at(cyl(3.6, 3.2, 9, M.taza), 0, 4.5, 0));
  const handle = new Mesh(new SphereGeometry(2, 10, 8), M.taza);
  handle.scale.set(0.5, 1, 0.5);
  mug.add(at(handle, 3.9, 5, 0));
  g.add(at(mug, right - (hasMonitor ? 10 : 9), DESK_TOP, desk.d * 0.55));
  return g;
}


// Junta todas las piezas que comparten material en una sola malla.
// Pasa de ~200 objetos a ~20: girar la escena cuesta mucho menos.
const NO_SHADOW = new Set([M.suelo, M.pared, M.hueco, M.cinta, M.luz]);
function mergeByMaterial(root) {
  root.updateMatrixWorld(true);
  const groups = new Map();
  const keep = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.isInstancedMesh) { keep.push(o); return; }
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(o.matrixWorld);
    if (!groups.has(o.material)) groups.set(o.material, []);
    groups.get(o.material).push(g);
  });
  const out = new Group();
  for (const [m, list] of groups) {
    const mesh = new Mesh(mergeGeometries(list, false), m);
    mesh.receiveShadow = true;
    mesh.castShadow = !NO_SHADOW.has(m);
    out.add(mesh);
    list.forEach((g) => g.dispose());
  }
  keep.forEach((k) => { k.updateMatrixWorld(true); k.matrix.copy(k.matrixWorld); k.matrixAutoUpdate = false; out.add(k); });
  root.traverse((o) => { if (o.geometry && !o.isInstancedMesh) o.geometry.dispose(); });
  return out;
}

// ---------- Escena ----------
export function createScene(container, { interactive = true, reducedMotion = false } = {}) {
  const dpr = devicePixelRatio || 1;
  const light = !interactive;   // móvil y tablet: menos calidad, más fluidez
  const renderer = new WebGLRenderer({ antialias: dpr < 1.5, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(dpr, light ? 1.5 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  container.append(renderer.domElement);

  const scene = new Scene();
  scene.background = new Color(C.pared);

  scene.add(new HemisphereLight('#FFFFFF', '#D9CBB5', 1.35));
  const sun = new DirectionalLight('#FFF6EA', 1.6);
  sun.position.set(-120, 260, 220);
  sun.castShadow = true;
  sun.shadow.mapSize.set(light ? 512 : 1024, light ? 512 : 1024);
  Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 150, bottom: -60, near: 50, far: 600 });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 4;
  scene.add(sun);

  const lamp = new SpotLight(C.luz, 0, 160, 0.75, 0.6, 1.2);
  lamp.castShadow = false;
  scene.add(lamp, lamp.target);

  const camera = new PerspectiveCamera(32, 1, 10, 2000);
  let controls = null;
  if (interactive) {
    controls = new OrbitControls(camera, renderer.domElement);
    Object.assign(controls, {
      enableZoom: false, enablePan: false, enableDamping: !reducedMotion, dampingFactor: 0.08,
      minPolarAngle: 0.55, maxPolarAngle: 1.45, minAzimuthAngle: -1.1, maxAzimuthAngle: 1.1, rotateSpeed: 0.6
    });
  }

  const tags = [];
  const size = { w: 1, h: 1 };
  let content = null;
  let frame = 0, animating = false;
  const camGoal = { pos: new Vector3(), target: new Vector3() };

  function project(p) {
    const v = p.clone().project(camera);
    return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h };
  }
  function placeTags() {
    tags.forEach((t) => {
      const { x, y } = project(t.at);
      t.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    });
  }
  function draw() {
    renderer.render(scene, camera);
    placeTags();
  }
  function tick() {
    frame = 0;
    let moving = false;
    if (animating) {
      camera.position.lerp(camGoal.pos, 0.14);
      const tgt = controls ? controls.target : camGoal.target;
      tgt.lerp(camGoal.target, 0.14);
      if (camera.position.distanceTo(camGoal.pos) < 0.3) { camera.position.copy(camGoal.pos); tgt.copy(camGoal.target); animating = false; }
      if (!controls) camera.lookAt(tgt);
      moving = animating;
    }
    if (controls && controls.update()) moving = true;
    draw();
    if (moving) frame = requestAnimationFrame(tick);
  }
  const request = () => { if (!frame && visible) frame = requestAnimationFrame(tick); };
  if (controls) controls.addEventListener('change', request);
  const fullRatio = renderer.getPixelRatio();
  let idleTimer = 0;
  if (controls) {
    controls.addEventListener('start', () => {
      clearTimeout(idleTimer);
      if (renderer.getPixelRatio() !== 1) { renderer.setPixelRatio(1); renderer.setSize(size.w, size.h, false); }
    });
    controls.addEventListener('end', () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { renderer.setPixelRatio(fullRatio); renderer.setSize(size.w, size.h, false); request(); }, 450);
    });
  }

  function frameCamera(gap, desk, instant) {
    const aspect = container.clientWidth / Math.max(container.clientHeight, 1);
    const width = Math.max(gap, desk.w) + 80;
    const height = 175;
    const vfov = MathUtils.degToRad(camera.fov);
    const distH = (height / 2) / Math.tan(vfov / 2);
    const distW = (width / 2) / (Math.tan(vfov / 2) * aspect);
    const dist = Math.max(distH, distW) * 1.02;
    const target = new Vector3(0, 62, desk.d / 2 + 22);
    // De frente, un poco desde la derecha y desde arriba
    const az = 0.62, el = 0.52;
    let az2 = az, el2 = el;
    if (controls && !instant) {
      // Mantiene el ángulo que haya elegido la persona
      const off = camera.position.clone().sub(controls.target);
      az2 = Math.atan2(off.x, off.z);
      el2 = Math.asin(MathUtils.clamp(off.y / off.length(), -1, 1));
    }
    const pos = new Vector3(
      target.x + dist * Math.cos(el2) * Math.sin(az2),
      target.y + dist * Math.sin(el2),
      target.z + dist * Math.cos(el2) * Math.cos(az2)
    );
    camGoal.pos.copy(pos);
    camGoal.target.copy(target);
    if (instant || reducedMotion) {
      camera.position.copy(pos);
      if (controls) controls.target.copy(target); else camera.lookAt(target);
      camera.lookAt(target);
      animating = false;
    } else {
      animating = true;
    }
  }

  function setTag(text, p) {
    const el = document.createElement('span');
    el.className = 'scene-tag';
    el.textContent = text;
    el.setAttribute('aria-hidden', 'true');
    container.append(el);
    tags.push({ el, at: p });
  }

  let last = null, pending = null, queued = 0;
  function update(s) {
    pending = s;
    if (!last) { build(); return; }
    if (!queued) queued = requestAnimationFrame(() => { queued = 0; build(); });
  }
  function build() {
    const s = pending;
    const first = !last;
    last = s;
    if (content) {
      scene.remove(content);
      content.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    }
    tags.forEach((t) => t.el.remove());
    tags.length = 0;

    const { gap, desk } = s;
    content = new Group();
    content.add(buildRoom(gap, desk));
    content.add(buildDesk(desk));

    const monitor = s.screen.type === 'monitor';
    const scr = monitor ? buildMonitor(s.screen.size, s.coding) : buildLaptopOnStand(s.coding);
    scr.position.z = monitor ? Math.min(12, desk.d * 0.28) : Math.min(16, desk.d * 0.36);
    content.add(scr);

    const kw = s.mech ? 32 : 40;
    const kb = buildKeyboard(kw, s.mech);
    kb.position.set(-4, 0, desk.d - 12);
    content.add(kb);
    const mouse = buildMouse(s.mech);
    mouse.position.x = kw / 2 + 4;
    mouse.position.z = desk.d - 12;
    content.add(mouse);

    const L = s.lampBar ? buildBarLamp(desk) : buildClampLamp(desk);
    content.add(L.group);
    lamp.position.copy(L.light);
    lamp.target.position.copy(L.target);
    lamp.angle = L.wide ? 1.05 : 0.75;
    lamp.intensity = 900;

    content.add(buildExtras(desk, monitor));

    const chair = buildChair(s.tier);
    chair.position.set(0, 0, desk.d + 12);
    content.add(chair);

    content = mergeByMaterial(content);
    scene.add(content);
    renderer.shadowMap.needsUpdate = true;

    setTag(`${gap} cm de hueco`, new Vector3(-gap / 2, DESK_TOP + 38, 0.5));
    setTag(`${desk.w} × ${desk.d} cm`, new Vector3(desk.w / 2 - 2, DESK_TOP + 2, desk.d));
    renderer.domElement.setAttribute('aria-label', s.label || 'Escritorio en 3D');

    frameCamera(gap, desk, first);
    request();
  }

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    size.w = w; size.h = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (last) frameCamera(last.gap, last.desk, true);
    request();
  }
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) request(); }).observe(container);
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  renderer.domElement.setAttribute('role', 'img');
  resize();

  return { update, render: request };
}
