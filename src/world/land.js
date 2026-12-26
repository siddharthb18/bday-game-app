import { THREE, mat, mesh, group, ball, pill, tube, weld } from './kit.js';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const coast = (a) => 9.4 + 0.55 * Math.sin(3 * a + 1) + 0.35 * Math.sin(5 * a + 2);
export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  const t = r / coast(Math.atan2(x, z));
  const shore = t < 1 ? 0.9 * (1 - smooth(0.6, 1.02, t)) : -1.2 * smooth(1, 1.35, t);
  return shore + 1.9 * (1 - smooth(1.0, 4.4, r)) + 0.05 * Math.sin(x * 2.1) * Math.sin(z * 1.7) * smooth(1.2, 3, r);
}

export function makeIsland() {
  const rings = 70, seg = 160, pos = [], col = [], idx = [];
  const sand = new THREE.Color('#f8dc9c'), wet = new THREE.Color('#dfb879'), grass = new THREE.Color('#86cf5b'), deep = new THREE.Color('#5fb452');
  const c = new THREE.Color();
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) {
    const a = (j / seg) * Math.PI * 2, r = (i / rings) * coast(a) * 1.35;
    const x = Math.sin(a) * r, z = Math.cos(a) * r, h = heightAt(x, z), t = r / coast(a);
    pos.push(x, h, z);
    const edge = 0.63 + 0.035 * Math.sin(a * 9) + 0.02 * Math.sin(a * 17 + 1) - 0.16 * Math.exp(-5 * (a > Math.PI ? a - Math.PI * 2 : a) ** 2);
    c.copy(sand).lerp(wet, smooth(0.9, 1.02, t));
    if (t < edge + 0.03) c.lerp(grass.clone().lerp(deep, 0.5 + 0.5 * Math.sin(x * 1.3 + z * 0.9)), 1 - smooth(edge - 0.02, edge + 0.03, t));
    col.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
    const a = i * (seg + 1) + j, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const land = mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  const root = group(land);

  // Flowers and pebbles, scattered but always the same.
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const dummy = new THREE.Object3D();
  const scatter = (geo, colors, n, r0, r1, size, lift) => {
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), n);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, r = r0 + rnd() * (r1 - r0), x = Math.sin(a) * r, z = Math.cos(a) * r;
      const k = size * (0.7 + rnd() * 0.6);
      dummy.position.set(x, heightAt(x, z) + lift, z); dummy.scale.set(k, k * 0.75, k); dummy.rotation.y = rnd() * 6; dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, c.set(colors[i % colors.length]));
    }
    m.castShadow = m.receiveShadow = true; root.add(m);
  };
  scatter(ball(1, 8), ['#ff7d8f', '#ffffff', '#ffd23f', '#ff9f5a'], 90, 1.6, 5.2, 0.075, 0.05);
  scatter(ball(1, 7), ['#4fa348', '#6fc04f'], 70, 1.7, 5.4, 0.2, 0.0);
  scatter(ball(1, 7), ['#fff3dc', '#e9c7a0', '#ffb7a8'], 40, 7.4, 8.6, 0.08, 0.02);
  return root;
}

export function palm(h = 2.6, lean = 0.5) {
  const g = group();
  const n = 7;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    g.add(mesh(tube(0.13 - k * 0.04, 0.17 - k * 0.04, h / n + 0.08, 12), i % 2 ? '#b98253' : '#a87246', [lean * k * k, (i + 0.5) * (h / n), 0], { rot: [0, 0, -lean * k * 0.5] }));
  }
  const top = group(); top.position.set(lean * 1.05, h, 0);
  for (let i = 0; i < 7; i++) {
    const leaf = group(); leaf.rotation.y = (i / 7) * Math.PI * 2;
    for (let j = 0; j < 4; j++) leaf.add(mesh(pill(0.17 - j * 0.025, 0.3), j % 2 ? '#4db05a' : '#3c9c50', [0.25 + j * 0.34, 0.12 - j * j * 0.095, 0], { rot: [0, 0, Math.PI / 2 - 0.15 - j * 0.28], scale: [0.4, 1, 1] }));
    top.add(leaf);
  }
  for (let i = 0; i < 3; i++) top.add(mesh(ball(0.13), '#7a4a2a', [Math.sin(i * 2.1) * 0.15, -0.1, Math.cos(i * 2.1) * 0.15]));
  weld(g); weld(top); g.add(top);
  g.userData.tick = (t) => { top.rotation.z = Math.sin(t * 1.1 + h) * 0.05; top.rotation.x = Math.cos(t * 0.9 + h) * 0.04; };
  return g;
}

export function makeClouds() {
  const g = group();
  const spots = [[-16, 9, -14, 1.5], [14, 11, -18, 1.8], [1, 13, -26, 2.2], [-24, 12, 4, 1.4], [22, 9, 6, 1.3], [-8, 10, 20, 1.2], [12, 12, 20, 1.3]];
  const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#bfe4f7', emissiveIntensity: 0.28 });
  for (const [x, y, z, s] of spots) {
    const c = group();
    [[0, 0, 0, 1], [1, -0.15, 0.1, 0.75], [-1, -0.12, 0, 0.8], [0.45, 0.4, -0.1, 0.72], [-0.5, 0.32, 0.1, 0.66], [1.75, -0.3, 0, 0.45], [-1.7, -0.3, 0, 0.5]]
      .forEach(([a, b, d, r]) => c.add(mesh(ball(r, 18), white, [a, b, d], { cast: false, receive: false, scale: [1, 0.8, 0.9] })));
    weld(c); c.position.set(x, y, z); c.scale.setScalar(0.001); c.userData = { size: s, x, white }; g.add(c);
  }
  g.userData = { white, tick: (t) => g.children.forEach((c, i) => { c.position.x = c.userData.x + Math.sin(t * 0.05 + i) * 2; }) };
  return g;
}

export function makeSky() {
  const uniforms = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0.5, 0.6, 0.4).normalize() }, sunCol: { value: new THREE.Color('#fff4d6') }, stars: { value: 0 }, t: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(380, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top, low, sun, sunCol; uniform float stars, t;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
      void main(){ vec3 n = normalize(d);
        vec3 c = mix(low, top, smoothstep(-.02,.3,n.y));
        float s = max(dot(n,sun),0.); c += sunCol*(pow(s,220.)*.6 + pow(s,14.)*.12)*(1.-stars);
        vec3 q = floor(n*95.); float r = h(q); vec3 f = fract(n*95.)-.5;
        c += stars*step(.985,r)*smoothstep(.32,.0,length(f))*(.6+.4*sin(t*2.+r*600.))*smoothstep(.0,.2,n.y);
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }));
  m.renderOrder = -1; m.userData.u = uniforms; return m;
}

export function makeSea() {
  const uniforms = { shallow: { value: new THREE.Color() }, deep: { value: new THREE.Color() }, far: { value: new THREE.Color() }, foam: { value: new THREE.Color('#ffffff') }, t: { value: 0 } };
  const geo = new THREE.RingGeometry(5, 370, 120, 60);
  const p = geo.attributes.position; // pack the rings closer together near the island
  for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); const k = (5 + 365 * (Math.max(0, r - 5) / 365) ** 2.4) / r; p.setXY(i, p.getX(i) * k, p.getY(i) * k); }
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `uniform float t; varying vec3 w; void main(){ vec3 p = position; float r = length(p.xz);
      p.y += (sin(p.x*.7+t)*.05 + sin(p.z*.9-t*1.2)*.05) * smoothstep(9.,14.,r) * (1.-smoothstep(40.,90.,r));
      w = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.); }`,
    fragmentShader: `uniform float t; uniform vec3 shallow, deep, far, foam; varying vec3 w;
      float line(float x, float c, float k){ return 1. - smoothstep(0., k, abs(x-c)); }
      void main(){ float a = atan(w.x, w.z), r = length(w.xz);
        float d = r - (9.4 + .55*sin(3.*a+1.) + .35*sin(5.*a+2.));
        vec3 c = mix(shallow, deep, smoothstep(.2, 13., d));
        float wob = .13*sin(a*13.+t*.7) + .1*sin(a*23.-t);
        float f = 1. - smoothstep(.0, .55 + .25*sin(t*.9), d + wob);
        for (int i=0;i<2;i++){ float k = fract(t*.075 + float(i)*.5); f += line(d + wob*1.6, 3.6*(1.-k)+.3, .13*(.4+k)) * smoothstep(0.,.35,k) * (1.-smoothstep(.85,1.,k)) * .75; }
        vec2 q = w.xz*.8; float g = sin(q.x*2.1+t*.9+sin(q.y*1.7))*sin(q.y*2.4-t*.7+sin(q.x*1.3));
        c += foam*.17*smoothstep(.88,.98,g)*(1.-smoothstep(18.,60.,r));
        c = mix(c, foam, clamp(f,0.,1.)*.85);
        c = mix(c, far, smoothstep(22., 130., r));
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }));
  m.userData.u = uniforms; return m;
}
