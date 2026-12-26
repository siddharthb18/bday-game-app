import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export { THREE };

const cache = new Map();
/** Matte toy-like material, shared by colour. */
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0, ...opts }));
  return cache.get(key);
}
export const glow = (color, k = 0.9) => mat(color, { emissive: color, emissiveIntensity: k });

export function mesh(geo, material, pos = [0, 0, 0], opts = {}) {
  const m = new THREE.Mesh(geo, typeof material === 'object' ? material : mat(material));
  m.position.set(...pos);
  if (opts.rot) m.rotation.set(...opts.rot);
  if (opts.scale) m.scale.set(...(Array.isArray(opts.scale) ? opts.scale : [opts.scale, opts.scale, opts.scale]));
  m.castShadow = opts.cast !== false;
  m.receiveShadow = opts.receive !== false;
  return m;
}
export const group = (...kids) => { const g = new THREE.Group(); if (kids.length) g.add(...kids); return g; };

/** Welds everything inside a group into one mesh per colour. Only for parts that never move separately. */
export function weld(root) {
  root.updateMatrixWorld(true); const home = root.matrixWorld.clone().invert(), sets = new Map();
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(home.clone().multiply(o.matrixWorld));
    const key = o.material.uuid + o.castShadow + o.receiveShadow;
    if (!sets.has(key)) sets.set(key, { m: o, list: [] }); sets.get(key).list.push(g);
  });
  root.clear();
  for (const { m, list } of sets.values()) { const w = new THREE.Mesh(mergeGeometries(list), m.material); w.castShadow = m.castShadow; w.receiveShadow = m.receiveShadow; root.add(w); }
  return root;
}
export const ball = (r, seg = 24) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7));
export const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
export const tube = (r1, r2, h, seg = 28) => new THREE.CylinderGeometry(r1, r2, h, seg);
export const pill = (r, len) => new THREE.CapsuleGeometry(r, len, 6, 14);
export const ring = (r, t, arc = Math.PI * 2, seg = 40) => new THREE.TorusGeometry(r, t, 12, seg, arc);
export const lathe = (pts, seg = 36) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg);

/** Floating painted name, always facing the camera. */
export function sign(text, color = '#ffffff', size = 1) {
  const c = document.createElement('canvas');
  const x = c.getContext('2d');
  const font = '96px Shrikhand, "Baloo Bhai 2", sans-serif';
  x.font = font;
  c.width = Math.ceil(x.measureText(text).width) + 60; c.height = 150;
  x.font = font; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = 22; x.strokeStyle = '#143a5c'; x.strokeText(text, 30, 78);
  x.fillStyle = color; x.fillText(text, 30, 78);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false }));
  s.scale.set((c.width / c.height) * 0.62 * size, 0.62 * size, 1);
  return s;
}

/** A little peg person. Arms are pivots in userData.arms. */
export function person({ skin = '#c98d62', hair = '#2b1a17', dress = '#ff5d73', trim = '#ffffff', style = 'bun', legs = false } = {}) {
  const g = group();
  const base = legs ? 0.32 : 0;
  g.add(mesh(lathe([[0, 0], [0.44, 0], [0.45, 0.05], [0.33, 0.34], [0.19, 0.64], [0.13, 0.78], [0, 0.8]]), dress, [0, base, 0]));
  g.add(mesh(ring(0.435, 0.035), trim, [0, base + 0.05, 0], { rot: [Math.PI / 2, 0, 0] }));
  if (legs) for (const s of [-1, 1]) {
    g.add(mesh(pill(0.075, 0.26), skin, [s * 0.15, 0.2, 0]));
    g.add(mesh(ball(0.11), dress, [s * 0.15, 0.07, 0.05], { scale: [1, 0.7, 1.4] }));
  }
  const head = group(); head.position.y = base + 1.02;
  head.add(mesh(ball(0.28, 32), skin));
  head.add(mesh(new THREE.SphereGeometry(0.305, 32, 20, 0, Math.PI * 2, 0, 1.55), hair, [0, 0.015, -0.03], { rot: [-0.5, 0, 0] }));
  for (const s of [-1, 1]) {
    head.add(mesh(ball(0.034, 12), '#1c1416', [s * 0.1, 0.01, 0.262], { cast: false }));
    head.add(mesh(ball(0.05, 12), '#f08a80', [s * 0.17, -0.075, 0.212], { scale: [1, 0.7, 0.4], cast: false }));
  }
  head.add(mesh(ring(0.07, 0.013, Math.PI, 16), '#8c2f36', [0, -0.07, 0.262], { rot: [-0.2, 0, Math.PI], cast: false }));
  if (style === 'bun') head.add(mesh(ball(0.15), hair, [0, 0.25, -0.2]));
  if (style === 'long') head.add(mesh(pill(0.2, 0.34), hair, [0, -0.2, -0.17], { scale: [1.15, 1, 0.6] }));
  if (style === 'braids') for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) head.add(mesh(ball(0.095 - i * 0.012, 14), hair, [s * (0.29 + i * 0.02), -0.06 - i * 0.12, -0.02]));
    head.add(mesh(ball(0.055, 12), trim, [s * 0.36, -0.5, -0.02]));
  }
  weld(head); weld(g); g.add(head);
  const arms = [-1, 1].map((s) => {
    const a = group(); a.position.set(s * 0.15, base + 0.7, 0);
    a.add(mesh(pill(0.055, 0.32), skin, [0, -0.2, 0]));
    a.rotation.z = s * 0.6; g.add(a); return a;
  });
  g.userData = { arms, head };
  return g;
}
export function partyHat(color = '#ffc02e') {
  return group(mesh(new THREE.ConeGeometry(0.15, 0.34, 24), color, [0, 0.17, 0]), mesh(ball(0.055), '#ffffff', [0, 0.36, 0]));
}
