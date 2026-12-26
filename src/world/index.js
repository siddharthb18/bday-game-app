import { THREE, group } from './kit.js';
import { makeIsland, makeClouds, makeSky, makeSea, heightAt, palm } from './land.js';
import { present, PROPS, mountain, makeCake } from './props.js';

const C = (h) => new THREE.Color(h);
const mood = (top, low, sun, sunK, hemi, hemiK, shallow, deep, stars, cloud) => ({ top: C(top), low: C(low), sun: C(sun), sunK, hemi: C(hemi), hemiK, shallow: C(shallow), deep: C(deep), stars, cloud: C(cloud) });
const MOODS = {
  mist: mood('#a7b1c8', '#dcdfe9', '#e6e9f5', 1.5, '#dfe5f3', 1.7, '#b4ccd3', '#9db0c2', 0, '#c7cedd'),
  dawn: mood('#b9c4e6', '#ffe0cf', '#ffe2c4', 2.2, '#f1e8f5', 1.8, '#8fd0cc', '#5a93b5', 0, '#ffd9c8'),
  day: mood('#87ceeb', '#c4e9f9', '#fff1d0', 3.0, '#d8f0ff', 1.9, '#5fdccf', '#1c8fc4', 0, '#bfe4f7'),
  sunset: mood('#5f78c2', '#ffb98a', '#ffd0a4', 2.8, '#ffe2dc', 1.8, '#ff9f8c', '#3a5aa0', 0, '#ff9c86'),
  night: mood('#0a1846', '#33458f', '#8fa6ff', 0.75, '#8f9fe8', 1.25, '#2f67ad', '#0c1f55', 1, '#26357c'),
};
const GIFTS = [ // id, angle in degrees from the front beach, paper, ribbon
  ['nature', 0, '#8b6fd8', '#ffc02e'], ['pasta', 51, '#ffc02e', '#ffffff'], ['friends', 103, '#2f9fd6', '#ffffff'], ['hobbies', 154, '#ff8a3c', '#ffffff'],
  ['work', -154, '#4fb95f', '#ffffff'], ['sky', -103, '#ffffff', '#87ceeb'], ['doll', -51, '#ff5d73', '#ffffff'], ['veda', 0, '#e8364f', '#ffd23f'],
];
const ease = {
  out: (k) => 1 - (1 - k) ** 3,
  back: (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2,
  spring: (k) => 1 - Math.exp(-6 * k) * Math.cos(11 * k) * (1 - k),
};

export function createWorld(canvas, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, 0.5, 900);
  const sky = makeSky(), sea = makeSea(), clouds = makeClouds();
  const hemi = new THREE.HemisphereLight('#fff', '#e9cf9f', 1), sun = new THREE.DirectionalLight('#fff', 2);
  sun.position.set(11, 17, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 });
  scene.add(sky, sea, clouds, makeIsland(), hemi, sun, sun.target);

  const tickers = [clouds.userData.tick];
  for (const [a, r, h, l] of [[-128, 7.0, 2.8, 0.6], [128, 7.1, 2.4, -0.5], [180, 6.6, 3.0, 0.5], [78, 7.7, 2.2, 0.5], [-78, 7.6, 2.6, -0.5]]) {
    const p = palm(h, l), t = (a * Math.PI) / 180; p.position.set(Math.sin(t) * r, 0, Math.cos(t) * r); p.position.y = heightAt(p.position.x, p.position.z) - 0.05; p.rotation.y = a; scene.add(p); tickers.push(p.userData.tick);
  }

  const now = { ...Object.fromEntries(Object.entries(MOODS.mist).map(([k, v]) => [k, v.isColor ? v.clone() : v])) };
  let goal = MOODS.mist, tint = null, T = 0, W = 1, H = 1, quality = 2, slow = 0, cardTop = 400, below = 0;

  /* Presents and what is inside them */
  const spots = {};
  for (const [id, deg, paper, ribbon] of GIFTS) {
    const ang = (deg * Math.PI) / 180, r = id === 'veda' ? 0 : id === 'nature' ? 7.0 : 6.3, x = Math.sin(ang) * r, z = Math.cos(ang) * r;
    const g = group(); g.position.set(x, heightAt(x, z) - 0.02, z); g.rotation.y = ang;
    const gift = present(paper, ribbon, id === 'veda' ? 1.35 : 1.05); g.add(gift);
    const prop = PROPS[id](); prop.scale.setScalar(0.001); prop.visible = false; g.add(prop);
    scene.add(g); spots[id] = { id, ang, r, g, gift, prop, solved: false, hop: Math.random() * 6 };
  }
  const peak = mountain(); peak.position.set(0, 0.2, -1.2); peak.scale.setScalar(0.001); peak.visible = false; scene.add(peak);
  const cake = makeCake(8); cake.position.set(0, -7, 15.5); cake.visible = false; cake.userData.baseY = -7; scene.add(cake);

  /* Small tween list */
  const tweens = [];
  const tween = (dur, fn, e = ease.out, delay = 0, done) => tweens.push({ t: -delay, dur: calm ? Math.min(dur, 0.25) : dur, fn, e, done });

  /* Camera lives in cylinder coordinates so it swings round the hill, not through it */
  const cam = { a: 0.5, r: 60, y: 30, tx: 0, ty: 1, tz: 0, ox: 0, oy: 0 }, want = { ...cam };
  let shot = { kind: 'title' }, yaw = 0, speed = 2.2;
  const aim = () => {
    const wide = W / H > 1.05 && W > 700, fit = (w, min) => Math.max(min, w / (2 * Math.tan(THREE.MathUtils.degToRad(17.5)) * (W / H)));
    if (shot.kind === 'title') { const d = fit(19, 37); Object.assign(want, { a: yaw, r: d * 0.95, y: d * 0.34, tx: 0, ty: 1.2, tz: 0, ox: 0, oy: Math.max(-0.36, Math.min(-0.2, 0.47 - (below + (H - below) * 0.5) / H)) }); }
    if (shot.kind === 'overview') { const d = fit(20.5, 31); Object.assign(want, { a: yaw, r: d * 0.84, y: d * (wide ? 0.54 : 0.62), tx: 0, ty: 0.6, tz: 0, ox: 0, oy: wide ? -0.03 : -0.02 }); }
    if (shot.kind === 'spot') {
      const open = Math.max(120, cardTop - 64), squeeze = wide ? 1 : Math.min(1.7, Math.max(1, 270 / open));
      const s = spots[shot.id], top = shot.id === 'sky' ? 2.6 : shot.id === 'veda' ? 1.9 : 1.2, d = fit(shot.id === 'nature' ? 8 : 6, shot.id === 'sky' ? 13.5 : shot.id === 'nature' ? 14 : 11) * squeeze;
      Object.assign(want, { a: s.ang + (shot.id === 'nature' ? 0 : 0.18), r: s.r + d, y: s.g.position.y + 1.4 + d * (shot.id === 'sky' ? 0.12 : 0.24), tx: s.g.position.x * 0.94, ty: s.g.position.y + top, tz: s.g.position.z * 0.94, ox: wide ? 0.2 : 0, oy: wide ? 0 : 0.5 - (64 + open * 0.56) / H });
    }
    if (shot.kind === 'cake') { const d = fit(8, 20); Object.assign(want, { a: 0, r: 15.5 + d, y: 4.4 + d * 0.2, tx: 0, ty: 3, tz: 15.5, ox: 0, oy: wide ? 0.03 : 0.08 }); }
    if (shot.kind === 'fireworks' || shot.kind === 'credits') { const d = fit(17, 34); Object.assign(want, { a: 0, r: d + 6, y: 5.5, tx: 0, ty: 5, tz: 0, ox: 0, oy: (wide ? -0.2 : -0.24) - (shot.kind === 'credits' ? 0.62 : 0) }); }
  };

  const baseMood = () => {
    if (spots.sky.solved) return MOODS.day;
    const k = Object.values(spots).filter((s) => s.solved).length / 7, m = {};
    for (const key of Object.keys(MOODS.mist)) { const a = MOODS.mist[key], b = MOODS.dawn[key]; m[key] = a.isColor ? a.clone().lerp(b, k) : a + (b - a) * k; }
    return m;
  };

  const api = {
    renderer, camera, scene,
    shot(kind, id) { shot = { kind, id }; if (kind !== 'overview' && kind !== 'title') yaw = 0; speed = kind === 'fireworks' ? 1.1 : kind === 'credits' ? 0.7 : 2.4; aim(); },
    /** On phones the card covers the bottom of the screen: keep the present in what is left. */
    frame(y) { cardTop = y; aim(); },
    /** On the title screen the island sits under the button. */
    under(y) { below = y; aim(); },
    turn(dx) { yaw -= dx * 0.006; aim(); },
    mood(name) { tint = null; goal = name === 'auto' ? baseMood() : MOODS[name]; },
    /** Try a colour on the sky. */
    paint(css) { const c = C(css), low = c.clone().lerp(C('#ffffff'), 0.68); tint = { ...baseMood(), top: c, low, shallow: C('#5fdccf').lerp(c, 0.35), deep: C('#1c8fc4').lerp(c, 0.4) }; goal = tint; },
    /** -1 is all mountain, +1 is all beach. */
    nature(v) {
      const m = Math.max(0, -v), b = Math.max(0, v), s = spots.nature;
      peak.visible = m > 0.02; spots.veda.gift.visible = m < 0.2 && !spots.veda.solved; peak.scale.set(0.6 + 0.7 * m, Math.max(0.001, m * 1.45), 0.6 + 0.7 * m);
      if (!s.solved) { s.prop.visible = b > 0.02; s.prop.scale.setScalar(Math.max(0.001, b)); s.gift.position.x = -b * 0.0; s.gift.scale.setScalar(s.gift.userData.size * (1 - 0.75 * b)); }
    },
    solve(id, instant = false) {
      const s = spots[id]; if (!s || s.solved) return; s.solved = true;
      const { lid, body, size } = s.gift.userData, from = s.prop.scale.x > 0.01 ? s.prop.scale.x : 0;
      s.prop.visible = true;
      if (id === 'nature' && peak.visible) { const k = peak.scale.y; tween(1.4, (e) => { peak.scale.y = Math.max(0.001, k * (1 - e)); peak.visible = e < 1; spots.veda.gift.visible = e > 0.7 && !spots.veda.solved; }); }
      if (id === 'sky') clouds.children.forEach((c, i) => tween(instant ? 0.01 : 1.4, (e) => c.scale.setScalar(Math.max(0.001, e * c.userData.size)), ease.back, instant ? 0 : 0.3 + i * 0.12));
      if (instant) { s.gift.visible = false; s.prop.scale.setScalar(1); goal = baseMood(); return; }
      tween(0.7, (e) => { lid.position.set(e * 1.6, 1.03 + Math.sin(e * Math.PI * 0.8) * 3.2, -e * 0.8); lid.rotation.set(e * 3, e * 2, -e * 5); lid.scale.setScalar(1 - e * 0.95); });
      tween(0.45, (e) => { body.scale.set(1 + 0.25 * Math.sin(e * 3.1) - e * 0.98, 1 - e * 0.98, 1 - e * 0.98); }, ease.out, 0.2, () => { s.gift.visible = false; s.gift.scale.setScalar(size); });
      tween(1.3, (e) => s.prop.scale.setScalar(Math.max(0.001, from + (1 - from) * e)), ease.spring, 0.28);
      goal = baseMood();
    },
    bounce(id) { const s = spots[id], o = s.solved ? s.prop : s.gift, k = s.solved ? 1 : s.gift.userData.size; tween(0.7, (e) => { const q = Math.sin(e * Math.PI * 3) * (1 - e) * 0.14; o.scale.set(k * (1 - q), k * (1 + q), k * (1 - q)); if (e >= 1) o.scale.setScalar(k); }, (x) => x); },
    /** Screen position of a present, for its button. */
    where(id) {
      const s = spots[id], v = new THREE.Vector3(s.g.position.x, s.g.position.y + (id === 'veda' ? 2.5 : 2.0), s.g.position.z).project(camera);
      const px = new THREE.Vector3(s.g.position.x, s.g.position.y + 0.6, s.g.position.z).project(camera);
      return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, cy: (-px.y * 0.5 + 0.5) * H };
    },
    cakeIn(instant) { cake.visible = true; const from = cake.userData.baseY; tween(instant ? 0.01 : 2.6, (e) => { cake.userData.baseY = from * (1 - e); }, ease.out, instant ? 0 : 0.7); },
    cakeOut() { cake.visible = false; },
    blow(v) { cake.userData.setBlow(v); },
    candleOut(i) { cake.userData.out(i, T); },
    resize() {
      W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, [1, 1.4, 2][quality])); renderer.setSize(W, H, false); camera.aspect = W / H; aim();
    },
    jump() { Object.assign(cam, want); },
    step(dt, draw = true) {
      T += dt; const k = 1 - Math.exp(-dt * speed), kc = 1 - Math.exp(-dt * 2.6);
      for (const key of Object.keys(cam)) {
        let d = want[key] - cam[key];
        if (key === 'a') d = Math.atan2(Math.sin(d), Math.cos(d));
        cam[key] += d * k;
      }
      const sway = shot.kind === 'overview' || shot.kind === 'title' ? Math.sin(T * 0.22) * 0.12 : Math.sin(T * 0.4) * 0.025;
      camera.position.set(Math.sin(cam.a + sway) * cam.r, cam.y, Math.cos(cam.a + sway) * cam.r);
      camera.lookAt(cam.tx, cam.ty, cam.tz);
      camera.setViewOffset(W, H, -cam.ox * W, cam.oy * H, W, H);
      for (const key of Object.keys(now)) { if (now[key].isColor) now[key].lerp(goal[key], kc); else now[key] += (goal[key] - now[key]) * kc; }
      const su = sky.userData.u, wu = sea.userData.u;
      su.top.value.copy(now.top); su.low.value.copy(now.low); su.stars.value = now.stars; su.sunCol.value.copy(now.sun); su.t.value = T;
      wu.shallow.value.copy(now.shallow); wu.deep.value.copy(now.deep); wu.far.value.copy(now.low); wu.t.value = T; wu.foam.value.set('#ffffff').lerp(now.top, 0.25 * now.stars + 0.08);
      sun.color.copy(now.sun); sun.intensity = now.sunK; hemi.color.copy(now.hemi); hemi.intensity = now.hemiK; clouds.userData.white.emissive.copy(now.cloud);
      for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; if (w.t < 0) continue; const q = Math.min(1, w.t / w.dur); w.fn(q >= 1 ? 1 : w.e(q)); if (q >= 1) { tweens.splice(i, 1); w.done?.(); } }
      const pt = calm ? T * 0.25 : T;
      for (const f of tickers) f(pt);
      for (const s of Object.values(spots)) {
        if (s.prop.visible) s.prop.userData.tick?.(pt);
        if (!s.solved && !calm) { const h = Math.max(0, Math.sin(T * 1.6 + s.hop)) ** 10; s.gift.position.y = h * 0.28; s.gift.userData.lid.rotation.z = h * 0.08; }
      }
      if (cake.visible) cake.userData.tick(T);
      if (draw) {
        renderer.render(scene, camera);
        // Slow phone? Draw fewer pixels, then drop the soft shadows' detail.
        slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 45 && quality > 0) { quality--; slow = 0; api.resize(); if (!quality) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } }
      }
    },
  };
  api.resize(); api.jump();
  return api;
}
