import { THREE, mat, glow, mesh, group, ball, box, tube, pill, ring, lathe, sign, weld, person, partyHat } from './kit.js';
import { palm } from './land.js';

const TAU = Math.PI * 2;

export function present(paper, ribbon, size = 1) {
  const g = group(), lid = group(), body = group();
  body.add(mesh(box(1.3, 0.95, 1.3, 0.08), paper, [0, 0.48, 0]));
  body.add(mesh(box(1.33, 0.96, 0.24, 0.02), ribbon, [0, 0.48, 0]), mesh(box(0.24, 0.96, 1.33, 0.02), ribbon, [0, 0.48, 0]));
  lid.position.y = 1.03;
  lid.add(mesh(box(1.46, 0.28, 1.46, 0.08), paper), mesh(box(1.49, 0.29, 0.25, 0.02), ribbon), mesh(box(0.25, 0.29, 1.49, 0.02), ribbon));
  for (const s of [-1, 1]) lid.add(mesh(ring(0.2, 0.065), ribbon, [s * 0.21, 0.29, 0], { rot: [0.3, 0, s * 0.5], scale: [1.15, 0.8, 1] }));
  lid.add(mesh(ball(0.1), ribbon, [0, 0.2, 0]));
  weld(body); weld(lid); g.add(body, lid); g.scale.setScalar(size); g.userData = { lid, body, size };
  return g;
}

function doll() {
  const g = person({ skin: '#f3c9a2', hair: '#c4572f', dress: '#ff5d73', trim: '#fff4e0', style: 'braids', legs: true });
  g.add(mesh(box(0.34, 0.3, 0.05, 0.04), '#fff4e0', [0, 0.72, 0.27], { rot: [-0.33, 0, 0] }));
  g.userData.head.add(mesh(ring(0.29, 0.03, Math.PI), '#ffc02e', [0, 0.05, 0.02], { rot: [-0.25, 0, 0] }));
  g.scale.setScalar(1.55);
  const root = group(g);
  root.userData.tick = (t) => {
    g.rotation.z = Math.sin(t * 2) * 0.07; g.position.y = Math.abs(Math.sin(t * 2)) * 0.1;
    g.userData.arms[1].rotation.z = 2.5 + Math.sin(t * 7) * 0.3;
  };
  return root;
}

function kite() {
  const root = group(), k = group();
  const half = (sx, c, lit) => { const s = new THREE.Shape(); s.moveTo(0, 1.25); s.lineTo(sx * 0.95, 0.15); s.lineTo(0, -1.15); s.closePath(); return mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), mat(c, { side: THREE.DoubleSide, emissive: lit, emissiveIntensity: 0.45 })); };
  k.add(half(1, '#87ceeb', '#4fa9d6'), half(-1, '#ffffff', '#9fc4d8'));
  k.add(mesh(ball(0.2), '#ff5d73', [0, 0.2, 0.06], { scale: [1, 1, 0.3] }));
  const tail = Array.from({ length: 7 }, (_, i) => { const b = mesh(new THREE.ConeGeometry(0.12, 0.24, 4), ['#ff5d73', '#ffc02e', '#ffffff'][i % 3]); k.add(b); return b; });
  root.add(k);
  root.add(mesh(tube(0.13, 0.13, 0.9), '#c98a4e', [0, 0.25, 0], { rot: [0, 0, Math.PI / 2] }), mesh(tube(0.24, 0.24, 0.45), '#ffffff', [0, 0.25, 0], { rot: [0, 0, Math.PI / 2] }));
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(20 * 3), 3));
  const string = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 })); string.frustumCulled = false; root.add(string);
  root.userData.tick = (t) => {
    k.position.set(Math.sin(t * 0.7) * 0.7, 3.5 + Math.sin(t * 1.1) * 0.25, 0.4 + Math.cos(t * 0.5) * 0.3);
    k.rotation.set(-0.15, 0.6 + Math.sin(t * 0.8) * 0.25, Math.sin(t * 0.9) * 0.22);
    tail.forEach((b, i) => { b.position.set(Math.sin(t * 3 - i * 0.7) * 0.07 * (i + 1), -1.3 - i * 0.24, 0); b.rotation.z = Math.sin(t * 3 - i) * 0.6; });
    const p = geo.attributes.position;
    for (let i = 0; i < 20; i++) { const a = i / 19; p.setXYZ(i, k.position.x * a, 0.4 + (k.position.y - 0.3) * a - Math.sin(a * Math.PI) * 0.35, k.position.z * a); }
    p.needsUpdate = true;
  };
  return root;
}

function pasta() {
  const root = group();
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) root.add(mesh(new THREE.BoxGeometry(0.46, 0.05, 0.46), (i + j) % 2 ? '#ffffff' : '#ff5d73', [(i - 2.5) * 0.46, 0.05, (j - 2.5) * 0.46], { cast: false }));
  root.add(mesh(lathe([[0, 0.1], [0.5, 0.1], [0.6, 0.18], [1.05, 0.62], [1.2, 0.78], [1.13, 0.8], [0.95, 0.62], [0.5, 0.3], [0, 0.28]], 48), '#2f9fd6'));
  const noodles = group(); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 34; i++) noodles.add(mesh(ring(0.3 + r() * 0.5, 0.045, TAU * (0.5 + r() * 0.5), 26), i % 3 ? '#ffd772' : '#ffe39a', [(r() - 0.5) * 0.35, 0.62 + r() * 0.42 - 0.1, (r() - 0.5) * 0.35], { rot: [Math.PI / 2 + (r() - 0.5) * 0.8, (r() - 0.5) * 0.8, r() * 6] }));
  noodles.add(mesh(ball(0.42), '#e2412f', [0, 0.92, 0], { scale: [1, 0.35, 1] }));
  for (const a of [0, 2, 4]) noodles.add(mesh(ball(0.15), '#3f9e4c', [Math.sin(a) * 0.12, 1.09, Math.cos(a) * 0.12], { scale: [0.7, 0.2, 1.3], rot: [0, a, 0.2] }));
  weld(noodles); weld(root); root.add(noodles);
  const fork = group(), steel = mat('#dfe7ee', { metalness: 0.5, roughness: 0.3 });
  fork.add(mesh(pill(0.05, 1.5), steel, [0, 1.35, 0]), mesh(box(0.34, 0.12, 0.08, 0.04), steel, [0, 0.55, 0]));
  for (let i = 0; i < 4; i++) fork.add(mesh(pill(0.025, 0.4), steel, [-0.13 + i * 0.087, 0.3, 0]));
  for (let i = 0; i < 6; i++) fork.add(mesh(ring(0.2 - Math.abs(i - 2.5) * 0.02, 0.045), '#ffd772', [0, 0.12 + i * 0.075, 0], { rot: [Math.PI / 2 + 0.2, i * 0.4, 0] }));
  weld(fork); fork.position.set(0.25, 1.0, 0.1); root.add(fork);
  root.userData.tick = (t) => { fork.rotation.y = t * 1.6; fork.position.y = 1.25 + Math.sin(t * 1.3) * 0.2; fork.rotation.z = -0.22; };
  return root;
}

function friends() {
  const root = group();
  root.add(mesh(box(2.9, 0.16, 0.8), '#ffffff', [0, 0.62, 0]), mesh(box(2.9, 0.6, 0.12), '#ffffff', [0, 1.15, -0.42], { rot: [-0.15, 0, 0] }));
  for (const x of [-1.2, 1.2]) root.add(mesh(box(0.14, 0.6, 0.66), '#2f9fd6', [x, 0.3, 0]));
  weld(root);
  const a = person({ dress: '#ffc02e', trim: '#ff5d73', style: 'long', skin: '#c98d62' }), b = person({ dress: '#8b6fd8', trim: '#ffc02e', style: 'bun', skin: '#d9a072', hair: '#3a221b' });
  a.position.set(-0.68, 0.68, 0.05); b.position.set(0.68, 0.68, 0.05);
  a.rotation.y = 0.22; b.rotation.y = -0.22; a.scale.setScalar(1.15); b.scale.setScalar(1.15);
  for (const p of [a, b]) { const h = partyHat(p === a ? '#ff5d73' : '#2f9fd6'); h.position.set(0.05, 0.24, 0.05); h.rotation.z = -0.15; p.userData.head.add(h); }
  const na = sign('Pooja Aunty', '#ffd86b', 0.7), nb = sign('Netra Aunty', '#d9ccff', 0.7);
  na.position.set(-1.2, 2.6, 0.2); nb.position.set(1.2, 2.75, 0.2);
  root.add(a, b, na, nb);
  root.userData.tick = (t) => {
    a.userData.head.rotation.set(0, 0.35 + Math.sin(t * 1.4) * 0.25, Math.sin(t * 3) * 0.06); b.userData.head.rotation.set(0, -0.35 + Math.sin(t * 1.2 + 2) * 0.25, Math.sin(t * 2.6) * 0.06);
    a.userData.arms[0].rotation.z = -2.5 + Math.sin(t * 6) * 0.3 * (Math.sin(t * 0.8) > 0 ? 1 : 0.1); b.userData.arms[1].rotation.z = 2.5 + Math.sin(t * 6) * 0.3 * (Math.sin(t * 0.8) < 0 ? 1 : 0.1);
  };
  return root;
}

function hobbies() {
  const root = group(), floor = group(), tiles = [];
  const colors = ['#ff5d73', '#ffc02e', '#4cc9f0', '#8b6fd8', '#58d68d'].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.5, roughness: 0.4 }));
  floor.add(mesh(box(2.2, 0.16, 2.2), '#24365c', [0, 0.1, 0]));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q = mesh(box(0.47, 0.06, 0.47, 0.03), colors[0], [(i - 1.5) * 0.51, 0.2, (j - 1.5) * 0.51], { cast: false }); tiles.push(q); floor.add(q); }
  const dancer = person({ dress: '#ff5d73', trim: '#ffc02e', style: 'long' }); dancer.position.y = 0.23; dancer.scale.setScalar(1.15);
  const hat = partyHat(); hat.position.y = 0.26; dancer.userData.head.add(hat); floor.add(dancer);
  const disco = group(mesh(tube(0.05, 0.05, 3.2), '#dfe7ee', [0, 1.6, 0])), orb = mesh(new THREE.IcosahedronGeometry(0.36, 2), new THREE.MeshStandardMaterial({ color: '#e9f6ff', metalness: 0.4, roughness: 0.15, flatShading: true, emissive: '#7fb8dd', emissiveIntensity: 0.3 }), [0, 3.4, 0]);
  disco.add(orb); disco.position.set(-1.0, 0, -1.0); floor.add(disco); floor.position.x = -1.25;
  const pool = group(mesh(ring(1.15, 0.26), '#ffffff', [0, 0.26, 0], { rot: [Math.PI / 2, 0, 0] }), mesh(ring(1.15, 0.24), '#ff8a5c', [0, 0.52, 0], { rot: [Math.PI / 2, 0, 0] }), mesh(tube(1.12, 1.12, 0.1, 40), mat('#4cc9f0', { roughness: 0.15 }), [0, 0.45, 0]));
  const swimmer = group(), sw = person({ dress: '#2f9fd6', trim: '#ffffff', style: 'bun' });
  sw.scale.setScalar(0.85); sw.position.y = -0.36; swimmer.add(sw);
  for (let i = 0; i < 8; i++) swimmer.add(mesh(ring(0.36, 0.13, TAU / 8 + 0.01, 8), i % 2 ? '#ffffff' : '#ffc02e', [0, 0.06, 0], { rot: [Math.PI / 2, 0, (i * TAU) / 8] }));
  pool.add(swimmer); pool.position.set(1.35, 0, 0.1); root.add(floor, pool);
  let beat = -1;
  root.userData.tick = (t) => {
    const b = Math.floor(t * 2.6);
    if (b !== beat) { beat = b; tiles.forEach((q, i) => { q.material = colors[(i * 7 + b * 3 + ((i * b) % 5)) % 5]; }); }
    dancer.rotation.y = Math.sin(t * 1.3) * 2.6; dancer.position.y = 0.23 + Math.abs(Math.sin(t * 4.1)) * 0.16; dancer.rotation.z = Math.sin(t * 4.1) * 0.12;
    dancer.userData.arms[0].rotation.z = -1.9 - Math.sin(t * 4.1) * 0.8; dancer.userData.arms[1].rotation.z = 1.9 - Math.sin(t * 4.1) * 0.8;
    orb.rotation.y = t;
    swimmer.position.set(Math.sin(t * 0.8) * 0.5, 0.5 + Math.sin(t * 2.4) * 0.05, Math.cos(t * 0.8) * 0.5); swimmer.rotation.y = t * 0.8 + 1.6;
    sw.userData.arms[0].rotation.x = -t * 4; sw.userData.arms[1].rotation.x = -t * 4 + Math.PI;
  };
  return root;
}

function graphicsCard() {
  const root = group(), card = group(), fans = [], dark = mat('#2b3038', { roughness: 0.45, metalness: 0.2 }), green = glow('#76d60f', 1.1);
  root.add(mesh(new THREE.DodecahedronGeometry(0.95, 1), '#a9b1ba', [0, 0.05, 0], { scale: [1.9, 0.55, 1.1] }));
  card.add(mesh(box(3.7, 1.6, 0.42, 0.1), dark), mesh(box(3.78, 1.68, 0.08, 0.04), '#1f7a3a', [0, 0, -0.24]));
  for (let i = 0; i < 3; i++) {
    const f = group(); f.position.set(-1.18 + i * 1.18, 0, 0.23);
    f.add(mesh(ring(0.52, 0.035), green, [0, 0, 0.02], { cast: false }));
    const blades = group();
    for (let j = 0; j < 9; j++) blades.add(mesh(box(0.15, 0.4, 0.03, 0.015), '#5a636e', [Math.sin((j / 9) * TAU) * 0.27, Math.cos((j / 9) * TAU) * 0.27, 0.02], { rot: [0.35, 0, -(j / 9) * TAU + 0.35], cast: false }));
    blades.add(mesh(ball(0.13), '#e8edf2', [0, 0, 0.04], { scale: [1, 1, 0.5] })); weld(blades); f.add(blades); fans.push(blades); card.add(f);
  }
  card.add(mesh(box(3.5, 0.08, 0.3, 0.03), green, [0, 0.83, 0]));
  for (let i = 0; i < 14; i++) card.add(mesh(new THREE.BoxGeometry(0.09, 0.22, 0.05), mat('#ffc94d', { metalness: 0.5, roughness: 0.3 }), [-1.4 + i * 0.13, -0.92, -0.24]));
  for (const f of [...card.children].filter((c) => fans.includes(c.children[1]))) { const b = f.clone(true); b.rotation.y = Math.PI; b.position.z = -0.27; fans.push(b.children[1]); card.add(b); }
  card.position.y = 1.55; card.rotation.set(-0.12, 0, 0.06); root.add(card);
  root.userData.tick = (t) => { fans.forEach((f, i) => { f.rotation.z = -t * (7 + i); }); card.position.y = 1.6 + Math.sin(t * 1.4) * 0.07; };
  return root;
}

export function beachKit() {
  const root = group(), shade = group();
  for (let i = 0; i < 10; i++) shade.add(mesh(new THREE.ConeGeometry(1.5, 0.62, 4, 1, true, (i / 10) * TAU, TAU / 10 + 0.01), mat(i % 2 ? '#ffffff' : '#ff5d73', { side: THREE.DoubleSide })));
  weld(shade); shade.position.y = 2.4; const um = group(mesh(tube(0.05, 0.05, 2.7), '#ffffff', [0, 1.3, 0]), shade, mesh(ball(0.09), '#ffc02e', [0, 2.75, 0]));
  um.position.set(-1.25, 0, -0.35); um.rotation.z = 0.14;
  for (let i = 0; i < 6; i++) root.add(mesh(box(0.95, 0.05, 0.31, 0.02), i % 2 ? '#ffffff' : '#2f9fd6', [-0.55, 0.06, -0.7 + i * 0.3], { cast: false }));
  const bb = group(); for (let i = 0; i < 6; i++) bb.add(mesh(new THREE.SphereGeometry(0.36, 8, 18, (i / 6) * TAU, TAU / 6), ['#ff5d73', '#ffffff', '#2f9fd6', '#ffffff', '#ffc02e', '#ffffff'][i]));
  weld(root); root.add(weld(bb)); root.add(um);
  const sand = '#eec27c', castle = group(mesh(box(1.0, 0.45, 0.8, 0.04), sand, [0, 0.22, 0]));
  for (const [x, z] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) castle.add(mesh(tube(0.18, 0.22, 0.72, 16), sand, [x, 0.36, z]), mesh(new THREE.ConeGeometry(0.22, 0.28, 16), '#ff8a5c', [x, 0.86, z]));
  castle.add(mesh(tube(0.22, 0.26, 0.6, 18), sand, [0, 0.7, 0]), mesh(tube(0.015, 0.015, 0.5), '#ffffff', [0, 1.2, 0]), mesh(box(0.28, 0.17, 0.02, 0.01), '#ff5d73', [0.15, 1.36, 0]));
  weld(castle); castle.position.set(1.35, 0, 0.35); root.add(castle);
  const p1 = palm(3.1, 0.7), p2 = palm(2.4, -0.6); p1.position.set(2.1, 0.1, -1.4); p2.position.set(-2.6, 0.1, -1.2); root.add(p1, p2);
  root.userData.tick = (t) => { bb.position.set(0.35, 0.36 + Math.abs(Math.sin(t * 2.2)) * 0.55, 0.95); bb.rotation.set(t, 0, t * 0.6); shade.rotation.y = t * 0.12; p1.userData.tick(t); p2.userData.tick(t); };
  return root;
}

export function mountain() {
  const g = new THREE.ConeGeometry(3.9, 7.4, 26, 14), p = g.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + 0.16 * Math.sin(a * 5 + y) + 0.09 * Math.sin(a * 9 - y * 2);
    p.setX(i, x * k); p.setZ(i, z * k);
    c.set(y > 1.35 + 0.55 * Math.sin(a * 6) ? '#ffffff' : y > -1.9 ? '#8d93ad' : '#6f9a68'); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const root = group(mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }), [0, 3.4, 0]));
  for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.32, tr = group(mesh(new THREE.ConeGeometry(0.4, 0.8, 9), '#2f7d4f', [0, 0.6, 0]), mesh(new THREE.ConeGeometry(0.3, 0.7, 9), '#3a925c', [0, 1.0, 0])); tr.position.set(Math.sin(a) * 4.1, 0, Math.cos(a) * 4.1); root.add(tr); }
  return weld(root);
}

function heart() {
  const root = group(), s = new THREE.Shape();
  s.moveTo(0, -0.95); s.bezierCurveTo(-0.35, -0.6, -1.15, -0.15, -1.15, 0.45); s.bezierCurveTo(-1.15, 1.1, -0.35, 1.25, 0, 0.62); s.bezierCurveTo(0.35, 1.25, 1.15, 1.1, 1.15, 0.45); s.bezierCurveTo(1.15, -0.15, 0.35, -0.6, 0, -0.95);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 8, curveSegments: 28 }); geo.center();
  const h = mesh(geo, new THREE.MeshStandardMaterial({ color: '#ff4d6d', emissive: '#ff2f55', emissiveIntensity: 0.35, roughness: 0.3 })); h.position.y = 1.9; root.add(h);
  const moons = ['#ffc02e', '#87ceeb', '#ffffff'].map((c, i) => { const o = group(mesh(ball(0.14 + i * 0.03), glow(c, 0.5), [1.75 + i * 0.32, 0, 0])); o.position.y = 1.9; o.rotation.z = 0.25 - i * 0.28; const spin = group(o.children[0]); o.add(spin); spin.userData.v = 1.2 - i * 0.28; root.add(o); return spin; });
  const n = sign('Veda', '#ffffff', 1.5); n.position.y = 3.75; root.add(n);
  root.userData.tick = (t) => { h.rotation.y = Math.sin(t * 0.9) * 0.55; h.scale.setScalar(1 + Math.max(0, Math.sin(t * 4.4)) ** 6 * 0.1); moons.forEach((m, i) => { m.rotation.y = t * m.userData.v + i * 2; }); n.position.y = 3.75 + Math.sin(t * 1.5) * 0.08; };
  return root;
}

export const PROPS = { doll, sky: kite, pasta, friends, hobbies, work: graphicsCard, nature: beachKit, veda: heart };

export function makeCake(count) {
  const root = group(), sky = mat('#87ceeb', { emissive: '#3b93c9', emissiveIntensity: 0.4 }), white = '#ffffff';
  for (let i = 0; i < 12; i++) root.add(mesh(ring(2.9, 0.62, TAU / 12 + 0.01, 8), i % 2 ? white : '#ff5d73', [0, 0.25, 0], { rot: [Math.PI / 2, 0, (i * TAU) / 12] }));
  const tier = (r, h, y, body, icing) => {
    root.add(mesh(tube(r, r, h, 56), body, [0, y + h / 2, 0]), mesh(ring(r - 0.04, 0.13, TAU, 56), icing, [0, y + h, 0], { rot: [Math.PI / 2, 0, 0] }), mesh(tube(r, r, 0.12, 56), icing, [0, y + h + 0.05, 0]));
    const n = Math.round(r * 11);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, l = 0.18 + 0.2 * Math.abs(Math.sin(i * 2.7)); root.add(mesh(pill(0.105, l), icing, [Math.sin(a) * r, y + h - l / 2 - 0.02, Math.cos(a) * r], { cast: false })); }
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; root.add(mesh(ball(0.13, 12), i % 2 ? icing : '#ffc02e', [Math.sin(a) * (r + 0.03), y + 0.1, Math.cos(a) * (r + 0.03)], { cast: false })); }
  };
  tier(2.35, 1.15, 0.45, sky, white); tier(1.7, 1.05, 1.6, white, '#ff5d73'); tier(1.15, 0.85, 2.65, sky, white);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; root.add(mesh(new THREE.ConeGeometry(0.17, 0.32, 3), ['#ff5d73', '#ffc02e', '#2f9fd6'][i % 3], [Math.sin(a) * 1.73, 2.12, Math.cos(a) * 1.73], { rot: [Math.PI, a, 0], scale: [1, 1, 0.3], cast: false })); }
  weld(root);
  const candles = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + 0.2, c = group(); c.position.set(Math.sin(a) * 0.84, 3.6, Math.cos(a) * 0.84);
    c.add(mesh(tube(0.07, 0.07, 0.62, 14), ['#ff5d73', '#ffc02e', '#ffffff', '#8b6fd8'][i % 4], [0, 0.27, 0]), mesh(tube(0.012, 0.012, 0.12, 6), '#333333', [0, 0.63, 0], { cast: false }));
    const flame = group(mesh(ball(0.11, 14), new THREE.MeshBasicMaterial({ color: '#ffb42e' }), [0, 0.1, 0], { scale: [0.8, 1.7, 0.8], cast: false }), mesh(ball(0.06, 12), new THREE.MeshBasicMaterial({ color: '#fff6c8' }), [0, 0.06, 0.02], { scale: [0.8, 1.5, 0.8], cast: false }));
    flame.position.y = 0.72; c.add(flame);
    const smoke = [0, 1, 2].map(() => { const m = new THREE.Mesh(ball(0.09, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); c.add(m); return m; });
    candles.push({ flame, smoke, lit: true, outAt: 0, i }); root.add(c);
  }
  const light = new THREE.PointLight('#ffb347', 0, 14, 1.4); light.position.y = 5; root.add(light);
  let blow = 0;
  root.userData = {
    candles, light,
    setBlow: (v) => { blow = v; },
    out: (i, t) => { candles[i].lit = false; candles[i].outAt = t; },
    tick: (t) => {
      let lit = 0;
      for (const c of candles) {
        if (c.lit) { lit++; c.flame.visible = true; c.flame.scale.set(1, 1 + Math.sin(t * 13 + c.i * 2) * 0.12 - blow * 0.35, 1); c.flame.rotation.x = -blow * (0.9 + Math.sin(t * 30 + c.i) * 0.2); c.flame.rotation.z = Math.sin(t * 9 + c.i) * 0.09; } else {
          c.flame.visible = false; const e = t - c.outAt;
          c.smoke.forEach((m, k) => { const q = (e - k * 0.25) / 1.8; m.material.opacity = q > 0 && q < 1 ? (1 - q) * 0.5 : 0; m.position.set(Math.sin(q * 5 + k) * 0.1, 0.75 + q * 1.3, -q * 0.3); m.scale.setScalar(0.6 + Math.max(0, q) * 1.6); });
        }
      }
      light.intensity = lit * 5 * (1 + Math.sin(t * 17) * 0.06);
      root.position.y = root.userData.baseY + Math.sin(t * 1.2) * 0.08; root.rotation.z = Math.sin(t * 0.9) * 0.012;
    },
    baseY: -7,
  };
  return root;
}
