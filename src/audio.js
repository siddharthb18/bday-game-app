// All sound is made in the browser, so there are no audio files to load.
let ctx, out, on = true;
const N = { F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, C4: 261.63, E4: 329.63, G3: 196, F3: 174.61, C3: 130.81, D4: 293.66 };
const TUNE = [['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2], ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
  ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2], ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3]];
const BASS = [[1, 'C3'], [4, 'G3'], [7, 'G3'], [10, 'C3'], [13, 'C3'], [16, 'F3'], [19, 'C3'], [21, 'G3'], [22, 'C3']];

export function wake() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); out = ctx.createGain(); out.gain.value = on ? 0.8 : 0; out.connect(ctx.destination); waves();
  }
  if (ctx.state === 'suspended') ctx.resume();
}
export const context = () => ctx;
export function setSound(v) { on = v; if (ctx) out.gain.linearRampToValueAtTime(v ? 0.8 : 0, ctx.currentTime + 0.15); }

let noiseBuf;
function noise(len) {
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(ctx.currentTime, Math.random() * 2); if (len) s.stop(ctx.currentTime + len); return s;
}
function waves() {
  const f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
  f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = 0.045; l.frequency.value = 0.11; lg.gain.value = 0.03; l.connect(lg).connect(g.gain); l.start();
  noise().connect(f).connect(g).connect(out);
}
/** Music-box note. */
export function pluck(freq, when = 0, vol = 0.22, len = 1.3) {
  if (!ctx) return; const t = ctx.currentTime + when;
  for (const [m, v] of [[1, 1], [3.01, 0.22], [5.4, 0.07]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = freq * m;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len / Math.sqrt(m));
    o.connect(g).connect(out); o.start(t); o.stop(t + len);
  }
}
/** Each collected flag plays the next note of Happy Birthday. */
export const flagNote = (i) => pluck(N[TUNE[i % TUNE.length][0]], 0, 0.3, 1.6);
export function playTune(beat = 0.46) {
  if (!ctx) return; let t = 0.1;
  for (const [n, d] of TUNE) { pluck(N[n], t, 0.24, 1.5); pluck(N[n] * 2, t, 0.06, 1); t += d * beat; }
  for (const [b, n] of BASS) { pluck(N[n], 0.1 + b * beat, 0.2, 1.6); pluck(N[n] * 2.52, 0.1 + (b + 1) * beat, 0.05, 0.9); pluck(N[n] * 3, 0.1 + (b + 2) * beat, 0.05, 0.9); }
}
function sweep(a, b, len, vol, type = 'bandpass', q = 1) {
  if (!ctx) return; const f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); noise(len).connect(f).connect(g).connect(out);
}
export const whoosh = () => sweep(300, 1800, 0.55, 0.12);
export const puff = () => sweep(900, 180, 0.3, 0.3);
export const boom = () => { sweep(700, 60, 1.1, 0.32, 'lowpass'); sweep(5000, 2500, 0.8, 0.03, 'highpass'); };
export const tick = () => pluck(1046, 0, 0.07, 0.18);
export const nope = () => { pluck(220, 0, 0.2, 0.3); pluck(196, 0.12, 0.2, 0.4); };
export const tada = () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => pluck(f, i * 0.075, 0.2, 1.4));
