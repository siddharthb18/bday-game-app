// Confetti and fireworks, drawn on a see-through canvas above the island.
const COLORS = ['#ff5d73', '#ffc02e', '#87ceeb', '#ffffff', '#58d68d', '#a98bf0'];
const pick = (a) => a[(Math.random() * a.length) | 0];

export function makeFx(canvas, { calm = false, onBoom = () => {} } = {}) {
  const x = canvas.getContext('2d'); let W = 0, H = 0, dirty = false, show = false, next = 0;
  let bits = [];
  const resize = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  resize();
  const api = {
    resize,
    confetti(cx, cy, n = 70) {
      if (calm) n = Math.min(n, 14);
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 260 + Math.random() * 420; bits.push({ k: 'c', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, s: 5 + Math.random() * 6, c: pick(COLORS), t: 0, life: 2.6 + Math.random() }); }
    },
    rain() { if (calm) return; for (let i = 0; i < 130; i++) bits.push({ k: 'c', x: Math.random() * W, y: -20 - Math.random() * H * 0.6, vx: 0, vy: 60 + Math.random() * 60, r: Math.random() * 6, vr: (Math.random() - 0.5) * 9, s: 5 + Math.random() * 6, c: pick(COLORS), t: 0, life: 7 }); },
    burst(cx, cy, c = pick(COLORS), n = 70, power = 1) {
      onBoom(); if (calm) n = 24;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.random() * 0.1, v = (150 + Math.random() * 60) * power * (i % 3 ? 1 : 0.55); bits.push({ k: 's', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 1.7, c: i % 5 ? c : '#fff', t: 0, life: 1.3 + Math.random() * 0.6 }); }
    },
    fireworks(v) { show = v; next = 0.5; },
    /** Fireworks that settle into words. */
    write(lines, cy, hold = 6) {
      const o = document.createElement('canvas'), q = o.getContext('2d', { willReadFrequently: true }); o.width = W; o.height = H;
      let size = 200; q.font = `${size}px Shrikhand`; const w = Math.max(...lines.map((l) => q.measureText(l).width));
      size = Math.min((size * W * 0.86) / w, (H * 0.4) / lines.length, 190); q.font = `${size}px Shrikhand`; q.textAlign = 'center'; q.textBaseline = 'middle';
      lines.forEach((l, i) => q.fillText(l, W / 2, cy + (i - (lines.length - 1) / 2) * size * 1.05));
      const px = q.getImageData(0, 0, W, H).data, gap = Math.max(3, Math.round(size / 24));
      onBoom();
      for (let j = 0; j < H; j += gap) for (let i = 0; i < W; i += gap) if (px[(j * W + i) * 4 + 3] > 128) {
        bits.push({ k: 'w', x: W / 2 + (Math.random() - 0.5) * 30, y: cy + (Math.random() - 0.5) * 30, tx: i, ty: j, vx: (Math.random() - 0.5) * 900, vy: (Math.random() - 0.5) * 700, s: gap * 0.52, c: Math.random() < 0.25 ? '#ffffff' : j < cy ? '#ffd45e' : '#ff8fa0', t: 0, life: hold + Math.random() * 0.8, hold, p: Math.random() * 6 });
      }
    },
    step(dt) {
      if (show) { next -= dt; if (next < 0) { next = (calm ? 2.4 : 0.7) + Math.random() * 0.9; api.burst(W * (0.08 + Math.random() * 0.84), H * (0.1 + Math.random() * 0.38), pick(COLORS), 64, Math.min(1.2, W / 700 + 0.35)); } }
      if (!bits.length) { if (dirty) { x.clearRect(0, 0, W, H); dirty = false; } return; }
      dirty = true; x.clearRect(0, 0, W, H);
      for (const b of bits) {
        b.t += dt; const left = b.life - b.t;
        if (b.k === 'c') {
          b.vx *= 1 - 1.6 * dt; b.vy += (b.vy < 120 ? 620 : 0) * dt; if (b.vy > 130) b.vy = 130; b.x += (b.vx + Math.sin(b.t * 5 + b.s) * 30) * dt; b.y += b.vy * dt; b.r += b.vr * dt;
          x.globalAlpha = Math.min(1, Math.max(0, left)); x.fillStyle = b.c; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.scale(1, Math.cos(b.t * 6 + b.s)); x.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66); x.restore();
        } else if (b.k === 's') {
          b.vx *= 1 - 1.5 * dt; b.vy = b.vy * (1 - 1.5 * dt) + 70 * dt; const ox = b.x, oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
          x.globalAlpha = Math.max(0, Math.min(1, left)); x.strokeStyle = b.c; x.lineWidth = b.s; x.lineCap = 'round'; x.beginPath(); x.moveTo(ox - b.vx * 0.045, oy - b.vy * 0.045); x.lineTo(b.x, b.y); x.stroke();
        } else {
          if (b.t < b.hold) { const s = 34, d = 7.5; b.vx += ((b.tx - b.x) * s - b.vx * d) * dt; b.vy += ((b.ty - b.y) * s - b.vy * d) * dt; } else b.vy += 160 * dt;
          b.x += b.vx * dt; b.y += b.vy * dt; x.globalAlpha = Math.max(0, Math.min(1, left)) * (0.86 + 0.14 * Math.sin(b.t * 7 + b.p)); x.fillStyle = b.c; x.beginPath(); x.arc(b.x, b.y, b.s, 0, 7); x.fill();
        }
      }
      x.globalAlpha = 1; bits = bits.filter((b) => b.t < b.life && b.y < H + 60);
    },
  };
  return api;
}
