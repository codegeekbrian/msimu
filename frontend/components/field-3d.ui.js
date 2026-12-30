import { FIELD } from '../config/app.config.js';
import { CROP_LOOK, DEFAULT_LOOK, SOIL } from '../data/crops3d.data.js';
import { getFieldLayout } from '../utils/field.util.js';
import { createExtras, updateExtras, getRipeness, LAPSE_MS } from './field-extras.ui.js';

// 3D planting field. three.js loads only when the planner opens; if it can't, the flat view stays and says so.
const GROW_MS = 1100;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const ease = p => 1 - (1 - p) ** 3;
const hash = n => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

let loading = null,
  ctx = null,
  token = 0;
const loadThree = () =>
  (loading ||= import('../vendor/three/three.module.min.js').catch(err => {
    loading = null;
    throw err;
  }));

const clear = group => {
  group.traverse(o => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  group.clear();
};

function createScene(THREE) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const canvas = renderer.domElement;
  canvas.className = 'block size-full cursor-grab touch-pan-y';
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 4 / 3, 0.1, 100);
  const sun = new THREE.DirectionalLight('#ffe2a8', 2.4);
  sun.position.set(5, 9, 4);
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(FIELD.width + 0.5, 0.3, FIELD.depth + 0.5),
    new THREE.MeshLambertMaterial({ color: SOIL }),
  );
  base.position.y = -0.22;
  const field = new THREE.Group(),
    rain = new THREE.Group();
  const fill = new THREE.HemisphereLight('#e4f1e8', '#3a2a1a', 1.5);
  scene.add(fill, sun, base, field, rain);
  const c = {
    THREE,
    renderer,
    canvas,
    scene,
    camera,
    field,
    rain,
    sun,
    fill,
    extras: createExtras(THREE, scene),
    show: { stage: null, cloud: 0, night: false, sacks: 0 },
    playFrom: null,
    key: '',
    az: -0.55,
    tilt: 0.62,
    sig: '',
    seen: new Set(),
    drops: null,
    dropN: -1,
    host: null,
    ro: null,
    running: false,
    last: 0,
    drag: null,
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
  bindDrag(c);
  return c;
}

function bindDrag(c) {
  const { canvas } = c;
  canvas.addEventListener('pointerdown', e => {
    c.drag = { x: e.clientX, y: e.clientY, az: c.az, tilt: c.tilt };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!c.drag) return;
    c.az = c.drag.az - (e.clientX - c.drag.x) * 0.008;
    if (e.pointerType === 'mouse') c.tilt = clamp(c.drag.tilt + (e.clientY - c.drag.y) * 0.006, 0.25, 1.2);
    draw(c);
  });
  ['pointerup', 'pointercancel'].forEach(n =>
    canvas.addEventListener(n, () => {
      c.drag = null;
    }),
  );
}

// stage null means the planner: plants stay full grown and keep their own colour.
function applyStage(c) {
  const { stage } = c.show;
  c.field.children.forEach(({ userData: { plants } }) => {
    plants.userData.base ||= plants.material.color.clone();
    plants.material.color.copy(plants.userData.base);
    if (stage === null) return;
    plants.scale.y = 0.04 + 0.96 * ease(clamp(stage / 0.8, 0, 1));
    plants.material.color.lerp(new c.THREE.Color('#e0a526'), getRipeness(stage));
    if (c.show.sacks < 0) plants.scale.y *= 1 - 0.95 * getRipeness(stage);
  });
}

function draw(c) {
  applyStage(c);
  updateExtras(c.extras, c, c.show, performance.now());
  const r = 14,
    { az, tilt } = c;
  c.camera.position.set(r * Math.cos(tilt) * Math.sin(az), r * Math.sin(tilt), r * Math.cos(tilt) * Math.cos(az));
  c.camera.lookAt(0, 0.6, 0);
  c.renderer.render(c.scene, c.camera);
}

// vigour: 1 is a usual season. Less makes plants shorter and yellower.
function buildSections(c, strips, vigour) {
  const { THREE } = c,
    now = performance.now(),
    dummy = new THREE.Object3D(),
    soil = new THREE.Color(SOIL);
  clear(c.field);
  strips.forEach(s => {
    const look = CROP_LOOK[s.crop] || DEFAULT_LOOK,
      cone = look.shape === 'cone';
    const cols = Math.max(1, Math.floor(s.w / FIELD.spacing)),
      rows = Math.floor(FIELD.depth / FIELD.spacing);
    const rad = Math.min(0.11 * look.width, (s.w / cols) * 0.4) * (cone ? 1 : 1.3);
    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(s.w, 0.14, FIELD.depth),
      new THREE.MeshLambertMaterial({ color: new THREE.Color(look.color).lerp(soil, 0.65) }),
    );
    const plants = new THREE.InstancedMesh(
      cone ? new THREE.ConeGeometry(1, 1, 6) : new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(look.leaf).lerp(new THREE.Color('#c9a227'), clamp((1 - vigour) * 3, 0, 1)), flatShading: true, roughness: 0.85 }),
      cols * rows,
    );
    for (let i = 0; i < cols * rows; i++) {
      const k = hash(i + s.x * 31),
        h = look.height * (0.85 + k * 0.3) * clamp(1 + (vigour - 1) * 3, 0.35, 1.5);
      dummy.position.set(
        -s.w / 2 + ((i % cols) + 0.5) * (s.w / cols) + (k - 0.5) * 0.06,
        0.07 + h / 2,
        -FIELD.depth / 2 + (Math.floor(i / cols) + 0.5) * (FIELD.depth / rows) + (hash(i + 7) - 0.5) * 0.06,
      );
      dummy.scale.set(rad, cone ? h : h / 2, rad);
      dummy.updateMatrix();
      plants.setMatrixAt(i, dummy.matrix);
    }
    const g = new THREE.Group();
    g.position.x = s.x;
    g.add(ground, plants);
    g.userData = { plants, phase: s.x, born: c.seen.has(s.crop) || c.reduced ? -Infinity : now };
    c.seen.add(s.crop);
    c.field.add(g);
  });
}

function setRain(c, mm) {
  const n = clamp(Math.round(mm * FIELD.dropsPerMm), 0, FIELD.maxDrops);
  if (n === c.dropN) return;
  c.dropN = n;
  clear(c.rain);
  c.drops = null;
  if (!n) return;
  const { THREE } = c,
    top = 6,
    list = new Float32Array(n * 4),
    pos = new Float32Array(n * 6),
    geo = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) {
    list.set([(hash(i) - 0.5) * (FIELD.width + 1), hash(i + 3) * top, (hash(i + 9) - 0.5) * (FIELD.depth + 1), 4 + hash(i + 5) * 3], i * 4);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#bfe3ff', transparent: true, opacity: 0.55 }));
  lines.frustumCulled = false;
  c.rain.add(lines);
  c.drops = { list, pos, geo, top, n };
  writeRain(c);
}

function writeRain({ drops: { list, pos, geo, n } }) {
  for (let i = 0; i < n; i++) {
    const [x, y, z] = [list[i * 4], list[i * 4 + 1], list[i * 4 + 2]];
    pos.set([x, y, z, x, y + 0.3, z], i * 6);
  }
  geo.attributes.position.needsUpdate = true;
}

function step(c, now) {
  const dt = Math.min(now - c.last, 50);
  c.last = now;
  if (c.playFrom !== null) {
    c.show.stage = clamp((now - c.playFrom) / LAPSE_MS, 0, 1);
    if (c.show.stage === 1) c.playFrom = null;
    const slider = document.querySelector('[data-lapse]');
    if (slider) slider.value = c.show.stage * 100;
  }
  // a season sways so the harvest pile stays in front; the planner turns all the way round
  if (!c.drag) c.az = c.show.stage === null ? c.az + dt * 0.00012 : -0.4 + Math.sin(now / 4000) * 0.3;
  c.field.children.forEach(({ userData: { plants, born, phase } }) => {
    if (c.show.stage === null) plants.scale.y = 0.02 + 0.98 * ease(clamp((now - born) / GROW_MS, 0, 1));
    plants.rotation.z = Math.sin(now / 900 + phase) * 0.012;
  });
  if (!c.drops) return;
  const { list, top, n } = c.drops;
  for (let i = 0; i < n; i++) {
    list[i * 4 + 1] -= (list[i * 4 + 3] * dt) / 1000;
    if (list[i * 4 + 1] < 0.07) list[i * 4 + 1] += top;
  }
  writeRain(c);
}

function resize(c) {
  const w = c.host.clientWidth,
    h = c.host.clientHeight;
  if (!w || !h) return;
  c.renderer.setSize(w, h, false);
  c.camera.aspect = w / h;
  c.camera.updateProjectionMatrix();
  draw(c);
}

function attach(c, el) {
  c.host = el;
  el.replaceChildren(c.canvas);
  c.ro?.disconnect();
  c.ro = new ResizeObserver(() => resize(c));
  c.ro.observe(el);
  resize(c);
}

// The loop stops by itself once the planner is left (its element leaves the page).
function run(c) {
  if (c.reduced || c.running) return;
  c.running = true;
  c.last = performance.now();
  const frame = now => {
    if (!c.host.isConnected) {
      c.running = false;
      return;
    }
    step(c, now);
    draw(c);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// A new season plays from planting; a redraw of the same one carries on where it was.
function setLapse(c, lapse) {
  if (!lapse) {
    Object.assign(c, { playFrom: null, key: '' });
    c.show.stage = null;
    return;
  }
  if (lapse.hold !== null) {
    c.playFrom = null;
    c.show.stage = lapse.hold;
  } else if (lapse.key !== c.key) {
    c.playFrom = c.reduced ? null : performance.now();
    c.show.stage = c.reduced ? 1 : 0;
  }
  c.key = lapse.key;
  const slider = document.querySelector('[data-lapse]');
  if (!slider) return;
  slider.value = c.show.stage * 100;
  slider.oninput = () => {
    c.playFrom = null;
    c.show.stage = slider.value / 100;
    draw(c);
  };
}

export async function showField(el, { acres, rain, vigour = 1, lapse = null, cloud = 0, night = false, sacks = 0, failText, waitText }) {
  const id = ++token;
  if (!ctx) el.insertAdjacentHTML('beforeend', `<p data-wait class="absolute inset-x-0 bottom-1 text-center text-xs">${waitText}</p>`);
  try {
    const THREE = await loadThree();
    if (id !== token || !el.isConnected) return;
    ctx ||= createScene(THREE);
    const strips = getFieldLayout(acres, FIELD.width, FIELD.gap),
      sig = JSON.stringify([strips, vigour]);
    if (sig !== ctx.sig) {
      ctx.sig = sig;
      ctx.seen.clear(); // grow again for every new layout or season
      buildSections(ctx, strips, vigour);
    }
    setRain(ctx, rain);
    Object.assign(ctx.show, { cloud, night, sacks });
    setLapse(ctx, lapse);
    attach(ctx, el);
    run(ctx);
    draw(ctx);
  } catch (err) {
    console.error(err);
    el.querySelector('[data-wait]')?.remove();
    if (el.isConnected)
      el.insertAdjacentHTML('beforeend', `<p class="absolute inset-x-0 bottom-1 text-center text-xs text-down">${failText}</p>`);
  }
}
