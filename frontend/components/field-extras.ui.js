// Time-lapse, sky and harvest pile for the 3D field. Plain helpers, so the field still works if one is left out.
import { FIELD } from '../config/app.config.js';

export const LAPSE_MS = 7000;
export const SACK_KSH = 5000;
export const MAX_SACKS = 30;
const GOLD = '#e0a526';
const clamp = n => Math.min(1, Math.max(0, n));
// -1 marks a loss: the field ends bare.
export const getSacks = profit => (profit < 0 ? -1 : Math.min(MAX_SACKS, Math.ceil(profit / SACK_KSH)));
export const getRipeness = stage => clamp((stage - 0.75) / 0.25);

export function createExtras(THREE, scene) {
  const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), new THREE.MeshBasicMaterial({ color: '#ffd166' }));
  const clouds = new THREE.Group();
  const puff = new THREE.IcosahedronGeometry(0.42, 0);
  const white = flat('#eef2ff');
  for (let i = 0; i < 6; i++) {
    const cloud = new THREE.Group();
    [-0.45, 0, 0.45].forEach((x, j) => {
      const part = new THREE.Mesh(puff, white);
      part.position.set(x, j === 1 ? 0.18 : 0, 0);
      part.scale.y = 0.65;
      cloud.add(part);
    });
    cloud.position.set(((i * 2.3) % 9) - 4.5, 3 + (i % 3) * 0.35, -1.5 + (i % 2) * 1.4);
    clouds.add(cloud);
  }
  const pile = new THREE.Group();
  const sack = new THREE.DodecahedronGeometry(0.2, 0);
  const brown = flat('#fff4d6');
  for (let i = 0; i < MAX_SACKS; i++) {
    const mesh = new THREE.Mesh(sack, brown);
    // rows of ten along the front edge, stacked three high
    mesh.position.set(-1.9 + (i % 10) * 0.42, 0.05 + Math.floor(i / 10) * 0.3, FIELD.depth / 2 + 0.65);
    mesh.scale.y = 0.85;
    pile.add(mesh);
  }
  scene.add(orb, clouds, pile);
  return { orb, clouds, pile };
}

// stage 0 is planting, 1 is harvest. night dims the lamps; cloud is 0 to 1.
export function updateExtras({ orb, clouds, pile }, lights, { stage, cloud, night, sacks }, time) {
  const day = stage ?? 0.5;
  const angle = Math.PI * (0.15 + day * 0.7);
  const dusk = night ? 1 : clamp((day - 0.8) / 0.2);
  orb.position.set(-Math.cos(angle) * 3, 0.8 + Math.sin(angle) * 1.4, -3);
  orb.material.color.set(night ? '#dfe7ff' : '#ffd166').lerp(orb.material.color.clone().set('#ff6b35'), night ? 0 : dusk);
  lights.sun.color.set('#ffe2a8').lerp(orb.material.color, dusk);
  lights.sun.position.set(orb.position.x, orb.position.y + 3, 4);
  lights.sun.intensity = (night ? 0.7 : 2.4) * (1 - cloud * 0.45);
  lights.fill.intensity = night ? 0.7 : 1.5;
  const shown = Math.round(cloud * clouds.children.length);
  clouds.children.forEach((c, i) => {
    c.visible = i < shown;
    c.position.x = ((((i * 2.3 + time * 0.00015) % 6) + 6) % 6) - 3;
  });
  const grown = Math.round(sacks * getRipeness(day));
  pile.children.forEach((s, i) => (s.visible = i < grown));
}
