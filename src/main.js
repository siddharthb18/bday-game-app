import { QUESTIONS, BANNER, LOST, NOTE, CREDITS, NAME } from './config.js';
import { check, suggest, norm, distance } from './match.js';
import { createWorld } from './world/index.js';
import { makeFx } from './fx.js';
import * as sound from './audio.js';

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k != null)); return n; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hash = location.hash.slice(1).split(',');
const TOTAL = LOST.filter(Boolean).length;

/* Progress survives a refresh */
const KEY = 'merry-masi-banner-2';
const blank = () => ({ solved: [], flags: [], hung: false, done: false });
let state = blank();
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private window: play without saving */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* same */ } };

/* World, with a plain fallback if the device cannot do 3D */
let world;
try { world = createWorld($('#world'), { calm }); } catch (e) {
  console.warn('3D is unavailable, using the simple background.', e); document.body.classList.add('flat');
  const place = {}; QUESTIONS.forEach((q, i) => { place[q.id] = [0.2 + 0.2 * (i % 4), 0.45 + 0.22 * Math.floor(i / 4)]; });
  world = new Proxy({ where: (id) => ({ x: place[id][0] * innerWidth, y: place[id][1] * innerHeight, cy: place[id][1] * innerHeight + 50 }), paint: (c) => $('#world').style.setProperty('--flat', c) }, { get: (o, k) => o[k] || (() => {}) });
}
const fx = makeFx($('#fx'), { calm, onBoom: () => sound.boom() });
const stage = (name) => { document.body.dataset.stage = name; drawBunting(); };

/* Bunting along the top */
const flag = (letter, i, tag = 'div') => el(tag, { className: `flag c${i % 5}` }, el('span', { textContent: letter }));
function drawBunting() {
  const b = $('#bunting'), hung = state.hung; b.classList.toggle('hung', hung); b.replaceChildren();
  const w = b.clientWidth || 300, spread = (words) => { let x = 0; const row = []; words.forEach((word) => { for (const c of word) row.push([c, x++]); x += 0.8; }); return row; };
  const rows = !hung ? [Array.from({ length: TOTAL }, (_, i) => [state.flags[i] || '', i])] : w < 500 ? [spread(BANNER.slice(0, 2)), spread(BANNER.slice(2))] : [spread(BANNER)];
  const wide = Math.max(...rows.map((r) => r[r.length - 1][1])) + 1, f = Math.min(40, (w / wide) * 0.94), sag = Math.min(26, w * 0.05);
  rows.forEach((row, n) => {
    const y = n * f * 1.75, span = row[row.length - 1][1] + 1, shift = (wide - span) / 2;
    b.insertAdjacentHTML('beforeend', `<svg aria-hidden="true"><path transform="translate(0 ${y})" d="M-400 -${sag * 4} Q0 0 0 0 Q${w / 2} ${sag * 2} ${w} 0 Q${w} 0 ${w + 400} -${sag * 4}" fill="none" stroke="#143a5c" stroke-width="2.5"/></svg>`);
    row.forEach(([c, x], i) => {
      const k = (x + shift + 0.5) / wide, e = flag(c, i); if (!c) e.classList.add('empty');
      e.style.cssText = `--f:${f}px;--i:${i};left:${k * 100}%;top:${y + 4 * sag * k * (1 - k)}px`; b.append(e);
    });
  });
  b.setAttribute('aria-label', hung ? `Banner: ${BANNER.join(' ')}` : `${state.flags.length} of ${TOTAL} letters found${state.flags.length ? ': ' + state.flags.join(', ') : ''}`);
}

/* Presents: real buttons that float over the 3D ones */
const NAMES = { doll: 'the doll', sky: 'the kite', pasta: 'the pasta', friends: 'Pooja Aunty and Netra Aunty', hobbies: 'the dancer and the swimmer', work: 'the graphics card', nature: 'the beach', veda: 'the heart' };
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0110 0v2" fill="none" stroke="#143a5c" stroke-width="2.6"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="#143a5c"/></svg>';
const rest = () => QUESTIONS.filter((q) => !q.last && !state.solved.includes(q.id)).length;
const buttons = QUESTIONS.map((q) => {
  const b = el('button', { type: 'button', className: 'spot' }); b.dataset.id = q.id; $('#spots').append(b);
  b.onclick = () => {
    if (dragged) return;
    if (state.solved.includes(q.id)) { world.bounce(q.id); sound.flagNote(QUESTIONS.indexOf(q)); return; }
    if (q.last && rest()) { sound.nope(); world.bounce(q.id); nudge(`Save this one for last! ${rest()} more to go.`); return; }
    openCard(q);
  };
  return b;
});
function drawSpots() {
  QUESTIONS.forEach((q, i) => {
    const b = buttons[i], done = state.solved.includes(q.id), locked = q.last && rest() > 0;
    b.className = `spot${done ? ' done' : ''}${locked ? ' locked' : ''}${q.last && !locked && !done ? ' ready' : ''}`;
    b.innerHTML = `<span class="tag">${locked ? LOCK : '<b>?</b>'}</span>`;
    b.setAttribute('aria-label', done ? `Say hello to ${NAMES[q.id]}` : locked ? 'Last present, locked until the others are open' : `Open the ${q.present}`);
  });
}
let nudgeTimer;
const homeText = () => (!state.solved.length ? 'Tap a present to open it. You can spin the island too.' : rest() ? `${rest()} more, then you can open the big one.` : 'Now open the big one in the middle!');
function nudge(text) { const n = $('#nudge'); n.textContent = text; clearTimeout(nudgeTimer); nudgeTimer = setTimeout(() => { n.textContent = homeText(); }, 3600); }
function roam() { stage('roam'); world.shot('overview'); world.mood('auto'); world.nature(0); drawSpots(); $('#nudge').textContent = homeText(); }

/* Colours she can type or drag onto the sky */
const PAINTS = { red: '#e2483d', orange: '#ff9a3c', yellow: '#ffd84d', green: '#6cc551', pink: '#ff9ec4', 'rani pink': '#e0217d', purple: '#9b6fd8', violet: '#8a5fd0', lavender: '#c7b5f0', maroon: '#8a2036', brown: '#94613d', black: '#22252b', white: '#ffffff', grey: '#a5abb3', gray: '#a5abb3', gold: '#e7b43a', silver: '#c5ccd3', teal: '#1f9c98', turquoise: '#40d0c4', aqua: '#4fe0e0', cyan: '#35d5ea', blue: '#2f6be0', 'navy blue': '#1c2f66', navy: '#1c2f66', 'dark blue': '#1f3a8a', 'royal blue': '#3556d4', indigo: '#4338a8', magenta: '#d6349b', peach: '#ffc3a0', coral: '#ff7a66', mint: '#a5ebc8', beige: '#eadfc4', cream: '#fbf0d0', 'sky blue': '#87ceeb' };
const paintFor = (t) => { const k = norm(t); if (PAINTS[k]) return PAINTS[k]; if (k.length < 4) return null; const near = Object.keys(PAINTS).find((p) => distance(p, k) <= 1); return near ? PAINTS[near] : null; };
const hueName = (h) => [[12, 'coral'], [35, 'peach'], [62, 'custard'], [95, 'lime'], [150, 'mint'], [178, 'sea green'], [187, 'aqua'], [207, 'sky blue'], [228, 'cornflower'], [255, 'lavender'], [290, 'orchid'], [335, 'pink'], [361, 'coral']].find(([x]) => h < x)[1];

/* The question card */
function openCard(q) {
  sound.whoosh(); world.shot('spot', q.id); stage('card');
  const card = $('#card'); card.replaceChildren(); card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
  const done = []; let misses = 0, hints = 0, busy = false;
  const input = el('input', { type: 'text', autocomplete: 'off', spellcheck: false, maxLength: 80, placeholder: q.kind === 'paint' ? 'or type it' : q.slots.length > 1 ? 'One or both' : 'Your answer' });
  input.setAttribute('aria-label', 'Your answer'); input.setAttribute('autocapitalize', 'off'); input.setAttribute('autocorrect', 'off'); input.setAttribute('enterkeyhint', 'go');
  const ghost = el('div', { className: 'ghost' }), did = el('div', { className: 'did' }), say = el('p', { className: 'say' }); say.setAttribute('role', 'status'); ghost.setAttribute('aria-hidden', 'true');
  const seats = q.slots.length > 1 ? el('div', { className: 'seats' }, ...q.slots.map(() => el('div', { className: 'seat', textContent: '?' }))) : null;
  const form = el('form', { className: 'answer' }, el('div', { className: 'field' }, ghost, input), el('button', { className: 'go', type: 'submit', textContent: 'Answer' }));
  const hintBtn = el('button', { type: 'button', className: 'link', textContent: 'Give me a hint' }), hintBox = el('div');
  const foot = el('div', { className: 'foot' }, hintBtn, el('button', { type: 'button', className: 'link', textContent: 'Back to the island', onclick: roam }));
  card.append(el('p', { className: 'ask', textContent: q.ask }));

  const speak = (text, bad) => { say.textContent = text; say.classList.toggle('no', !!bad); };
  const win = async (fixed) => {
    if (busy) return; busy = true; speak('');
    if (fixed) { input.value = fixed; ghost.replaceChildren(); did.textContent = 'We fixed the spelling for you.'; await wait(calm ? 200 : 750); }
    input.blur(); state.solved.push(q.id); save(); sound.tada(); world.solve(q.id);
    const wide = innerWidth > innerHeight && innerWidth > 700; fx.confetti(innerWidth * (wide ? 0.68 : 0.5), innerHeight * (wide ? 0.55 : 0.3), 80); showWord(q);
  };
  const miss = (text) => {
    misses++; const v = norm(text), line = q.quips.find(([re]) => re.test(v)), near = check(text, q.slots, done).near;
    sound.nope(); form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    speak(line ? line[1] : near > 0.55 ? 'So close! Check your spelling.' : ['Hmm, no. Want a hint?', 'Nope, try again.', 'Not that one.'][misses % 3], true);
    if (misses >= 3) offer();
  };
  const offer = () => { if (!hintBox.querySelector('button')) hintBox.append(el('button', { type: 'button', className: 'link', textContent: 'Just tell me the answer', onclick: () => win(q.slots.map((s) => s.answer).join(' and ')) })); };

  if (q.kind === 'paint') {
    const s = el('input', { type: 'range', id: 'paint', className: 'strip', min: 0, max: 360, value: 330 }); s.setAttribute('aria-label', 'Sky colour');
    const css = () => `hsl(${s.value}, 71%, 73%)`, show = () => { s.style.setProperty('--thumb', css()); s.setAttribute('aria-valuetext', hueName(+s.value)); };
    s.oninput = () => { show(); world.paint(css()); speak(`That's ${hueName(+s.value)}.`); };
    s.onchange = () => { const d = Math.abs(+s.value - 197); if (d <= 11) { world.paint('#87ceeb'); win(); } else if (d <= 32) speak(+s.value < 197 ? 'Almost! A bit less green.' : 'Almost! A bit less purple.'); };
    show(); card.append(s);
  }
  if (q.kind === 'terrain') {
    const s = el('input', { type: 'range', id: 'land', className: 'strip', min: 0, max: 100, value: 50 }); s.setAttribute('aria-label', 'Mountains on the left, beaches on the right');
    s.oninput = () => world.nature((s.value - 50) / 50);
    s.onchange = () => { if (+s.value >= 88) win(); else if (+s.value <= 12) { sound.nope(); speak(q.quips[0][1], true); } else speak('You have to pick one! Drag it all the way.'); };
    card.append(s, el('div', { className: 'ends' }, el('span', { textContent: 'Mountains' }), el('span', { textContent: 'Beaches' })));
  }
  if (seats) card.append(seats);
  card.append(form, did, say, hintBox, foot);

  let tip = null;
  const complete = () => {
    if (!tip) return false;
    const cut = q.slots.length > 1 ? input.value.search(/[^,&+]*$/) : 0; let head = input.value.slice(0, cut);
    const m = q.slots.length > 1 && input.value.match(/^(.*\b(?:and|ane)\s+)/i); if (m) head = m[1];
    input.value = (head && !/\s$/.test(head) ? head + ' ' : head) + tip.answer; refresh(); return true;
  };
  const refresh = () => {
    tip = suggest(input.value, q.slots, done); ghost.replaceChildren(); did.replaceChildren();
    if (tip?.tail) ghost.append(document.createTextNode(input.value), el('i', { textContent: tip.tail }));
    if (tip) did.append(tip.tail ? 'Finish it as ' : 'Did you mean ', el('button', { type: 'button', textContent: tip.answer, onclick: () => { complete(); submit(); } }), '?');
    if (q.kind === 'paint') { const c = paintFor(input.value); if (c) { world.paint(c); $('#paint').style.setProperty('--thumb', c); } }
  };
  input.oninput = () => { speak(''); refresh(); sound.tick(); };
  input.onkeydown = (e) => { if ((e.key === 'Tab' && !e.shiftKey && tip) || (e.key === 'ArrowRight' && tip?.tail && input.selectionStart === input.value.length)) { e.preventDefault(); complete(); } };
  form.onsubmit = (e) => { e.preventDefault(); submit(); };
  const submit = () => {
    const text = input.value; if (!text.trim() || busy) return;
    const r = check(text, q.slots, done);
    if (!r.filled.length) { miss(text); return; }
    r.filled.forEach((i) => { done.push(i); if (seats) { seats.children[i].textContent = q.slots[i].answer; seats.children[i].classList.add('full'); } });
    if (done.length === q.slots.length) { win(r.fixed ? r.filled.map((i) => q.slots[i].answer).join(' and ') : null); return; }
    sound.tada(); input.value = ''; refresh(); speak(q.partial); input.focus();
  };
  hintBtn.onclick = () => {
    sound.tick(); hintBox.insertBefore(el('p', { className: 'hint', textContent: q.hints[hints++] }), hintBox.querySelector('button'));
    if (hints >= q.hints.length) { hintBtn.disabled = true; hintBtn.style.visibility = 'hidden'; offer(); }
  };
  if (matchMedia('(hover: hover)').matches) setTimeout(() => input.focus({ preventScroll: true }), 350);
}

/* After a right answer: pull the loose flags off the word */
function showWord(q) {
  const card = $('#card'), left = new Set(q.loose), n = q.loose.length; let k = 0;
  const word = el('div', { className: `word${q.word.length > 12 ? ' long' : ''}` });
  for (const part of q.word.split(' ')) {
    if (part === '&') { k += 2; continue; }
    const row = el('div');
    for (const c of part) {
      const i = k++, loose = left.has(i), f = flag(c, i, 'button'); f.type = 'button'; f.className = `flag${loose ? ' loose' : ''}`;
      f.setAttribute('aria-label', loose ? `Pull down the loose flag ${c}` : `${c}, pinned on tight`); if (!loose) f.tabIndex = -1;
      f.onclick = () => {
        if (!loose) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); return; }
        if (!left.delete(i)) return;
        take(f, c); f.classList.add('gone'); f.disabled = true;
        task.textContent = left.size ? 'One more!' : q.last ? "That's all of them!" : `${state.flags.length} of ${TOTAL} letters found.`;
        if (!left.size) { task.after(next); next.focus({ preventScroll: true }); }
      };
      row.append(f);
    }
    k++; word.append(row);
  }
  const task = el('p', { className: 'task', textContent: n > 1 ? 'Two letters are loose. Tap them!' : 'One letter is loose. Tap it!' }); task.setAttribute('role', 'status');
  const next = el('div', { className: 'row mid' }, el('button', { type: 'button', className: 'go', textContent: q.last ? 'Fix the banner' : 'Back to the island', onclick: q.last ? hang : roam }));
  card.replaceChildren(el('p', { className: 'cheer', textContent: q.right }), word, task);
}
function take(node, letter) {
  const i = state.flags.length, from = node.getBoundingClientRect(); state.flags.push(letter); save(); sound.flagNote(i);
  drawBunting(); const to = $('#bunting').querySelectorAll('.flag')[i], r = to.getBoundingClientRect(); if (calm) return;
  const f = flag(letter, i); f.classList.add('fly'); f.style.cssText = `--f:${node.offsetWidth}px;left:${from.left}px;top:${from.top}px`; document.body.append(f); to.style.visibility = 'hidden';
  const dx = r.left - from.left, dy = r.top - from.top, s = r.width / from.width || 1;
  f.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.35}px, ${Math.min(dy, 0) - 30}px) rotate(200deg) scale(1.35)`, offset: 0.6 }, { transform: `translate(${dx}px, ${dy}px) rotate(360deg) scale(${s})` }], { duration: 820, easing: 'cubic-bezier(.4,0,.3,1)' })
    .finished.catch(() => {}).then(() => { f.remove(); to.style.visibility = ''; to.classList.add('landed'); });
}

/* Hang the banner */
function hang() {
  stage('hang'); world.shot('title'); world.mood('sunset'); $('#hang').classList.remove('won');
  $('#hangtip').textContent = 'Put the missing letters back. Tap one, or drag it into place.';
  const slots = $('#slots'), tray = $('#tray'); slots.replaceChildren(); tray.replaceChildren();
  const flat = BANNER.join(''), cells = []; let n = 0, won = false, carry = null, moved = false;
  BANNER.forEach((w) => { const line = el('div', { className: 'line' }); [...w].forEach(() => { const i = n++, s = el('div', { className: 'slot' }); s.dataset.i = i; if (!LOST[i]) { const f = flag(flat[i], i); f.dataset.c = flat[i]; f.classList.add('stayed'); s.dataset.stayed = 1; s.append(f); } line.append(s); cells.push(s); }); slots.append(line); });
  const pieces = [...state.flags].map((c, i) => { const f = flag(c, i, 'button'); f.type = 'button'; f.dataset.c = c; f.setAttribute('aria-label', `Flag ${c}`); return f; });
  const shuffle = () => { const loose = [...tray.children]; loose.sort(() => Math.random() - 0.5).forEach((f) => tray.append(f)); };
  tray.append(...pieces); shuffle();
  const filled = (s) => s.firstElementChild, locked = (s) => s.dataset.stayed || s.parentElement.classList.contains('good');
  const judge = () => {
    let at = 0;
    BANNER.forEach((w, li) => {
      const line = slots.children[li], mine = cells.slice(at, at + w.length); at += w.length;
      if (line.classList.contains('good') || mine.map((s) => filled(s)?.dataset.c || '.').join('') !== w) return;
      line.classList.add('good'); mine.forEach((s, i) => { filled(s).style.setProperty('--n', i); filled(s).tabIndex = -1; }); sound.tada();
    });
    if (cells.every(filled)) {
      if (cells.every((s, i) => filled(s).dataset.c === flat[i])) { win(); return; }
      sound.nope(); $('#hangtip').textContent = 'Not quite. We put the wrong ones back in the pile.';
      setTimeout(() => cells.forEach((s, i) => { const f = filled(s); if (f && !locked(s) && f.dataset.c !== flat[i]) tray.append(f); }), 450);
    }
  };
  const put = (f, s) => { if (won || locked(s)) return; const old = filled(s); if (old && old !== f) tray.append(old); s.append(f); sound.tick(); judge(); };
  const tap = (f) => { if (won) return; const s = f.closest('.slot'); if (s) { if (!locked(s)) { tray.append(f); sound.tick(); } return; } const free = cells.find((c) => !filled(c)); if (free) put(f, free); };
  const under = (e) => { const p = document.elementsFromPoint(e.clientX, e.clientY); return p.find((x) => x.classList?.contains('slot')); };
  pieces.forEach((f) => {
    f.onpointerdown = (e) => { if (won || (f.closest('.slot') && locked(f.closest('.slot')))) return; f.setPointerCapture(e.pointerId); const r = f.getBoundingClientRect(); carry = { f, x: e.clientX, y: e.clientY, r, g: null }; moved = false; };
    f.onpointermove = (e) => {
      if (carry?.f !== f) return; const dx = e.clientX - carry.x, dy = e.clientY - carry.y;
      if (!moved && Math.hypot(dx, dy) > 8) { moved = true; carry.g = f.cloneNode(true); carry.g.classList.add('fly'); carry.g.style.cssText = `--f:${carry.r.width}px;left:${carry.r.left}px;top:${carry.r.top}px`; document.body.append(carry.g); f.classList.add('lifted'); }
      if (moved) { carry.g.style.transform = `translate(${dx}px,${dy}px) scale(1.12)`; cells.forEach((s) => s.classList.toggle('over', s === under(e))); }
    };
    const drop = (e) => { if (carry?.f !== f) return; const { g } = carry; carry = null; if (!moved) return; g.remove(); f.classList.remove('lifted'); cells.forEach((s) => s.classList.remove('over')); const s = e.type === 'pointerup' && under(e); if (s) put(f, s); else if (f.closest('.slot')) tray.append(f); setTimeout(() => { moved = false; }, 0); };
    f.onpointerup = drop; f.onpointercancel = drop; f.onclick = () => { if (!moved) tap(f); };
  });
  document.onkeydown = (e) => {
    if (document.body.dataset.stage !== 'hang' || won || e.metaKey || e.ctrlKey) return;
    if (/^[a-z]$/i.test(e.key)) { const f = [...tray.children].find((x) => x.dataset.c === e.key.toUpperCase()); if (f) tap(f); }
    if (e.key === 'Backspace') { const s = [...cells].reverse().find((c) => filled(c) && !locked(c)); if (s) tray.append(filled(s)); }
  };
  $('#mix').onclick = shuffle;
  $('#give').onclick = () => {
    if (won) return; const i = cells.findIndex((s, k) => filled(s)?.dataset.c !== flat[k]); if (i < 0) return;
    const f = pieces.find((p) => p.dataset.c === flat[i] && !(p.closest('.slot') && filled(cells[+p.closest('.slot').dataset.i])?.dataset.c === flat[+p.closest('.slot').dataset.i])); if (f) put(f, cells[i]);
  };
  const win = async () => {
    won = true; state.hung = true; save(); $('#hang').classList.add('won'); $('#hangtip').textContent = 'You fixed it!'; sound.tada(); fx.rain();
    await wait(calm ? 1500 : 3600); drawBunting(); bringCake();
  };
}

/* Cake */
function bringCake(instant) {
  stage('blow'); $('#blow').classList.remove('done'); world.shot('cake'); world.mood('sunset'); world.cakeIn(instant); sound.whoosh();
  $('#blowtip').textContent = 'Make a wish, then blow out the candles!';
  const order = [0, 7, 1, 6, 2, 5, 3, 4]; let lit = 8, power = 0, holding = false, listen = null, stream = null, over = false;
  const hold = $('#hold'), mic = $('#mic'); mic.hidden = !navigator.mediaDevices?.getUserMedia; mic.disabled = false; hold.className = mic.hidden ? 'go' : 'soft';
  const press = (v) => (e) => { if (e.type !== 'pointerleave') e.preventDefault(); if (v && !holding) sound.wake(); holding = v; hold.classList.toggle('on', v); };
  hold.onpointerdown = press(true); hold.onpointerup = hold.onpointerleave = hold.onpointercancel = press(false); hold.oncontextmenu = (e) => e.preventDefault();
  hold.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') press(true)(e); }; hold.onkeyup = press(false); hold.onblur = () => { holding = false; hold.classList.remove('on'); };
  mic.onclick = async () => {
    sound.wake();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ctx = sound.context(), an = ctx.createAnalyser(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; an.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(lp).connect(an); const buf = new Float32Array(1024); let floor = 0.01, n = 0;
      listen = () => { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const rms = Math.sqrt(s / buf.length); if (n++ < 25) { floor = Math.max(floor * 0.9, rms); return 0; } return Math.min(1, Math.max(0, (rms - Math.max(0.035, floor * 1.8)) * 12)); };
      mic.hidden = true; $('#blowtip').textContent = 'Okay, blow at your screen!';
    } catch { mic.hidden = true; hold.className = 'go'; $('#blowtip').textContent = "We can't use the mic here, so press and hold the button instead."; }
  };
  let air = 0;
  blowing = async (dt) => {
    const target = holding ? 1 : listen ? listen() : 0; power += (target - power) * Math.min(1, dt * 10); world.blow(power); if (power > 0.12) air += power * dt;
    if (air > 0.42 && lit) {
      air = 0; world.candleOut(order[8 - lit]); lit--; sound.puff(); if (navigator.vibrate) navigator.vibrate(20);
      $('#blowtip').textContent = lit ? `Keep going, ${lit} left!` : 'You got them all!';
    }
    if (!lit && !over) { over = true; blowing = null; world.blow(0); stream?.getTracks().forEach((t) => t.stop()); $('#blow').classList.add('done'); world.mood('night'); await wait(2200); finale(); }
  };
}
let blowing = null;

/* Fireworks, then the note */
async function finale() {
  stage('sky'); world.shot('fireworks'); world.mood('night'); await document.fonts.ready; await wait(calm ? 300 : 1500);
  sound.playTune(); const tall = innerHeight > innerWidth, name = NAME;
  fx.write(tall ? ['Happy', 'birthday', ...name.split(' ')] : ['Happy birthday', name], innerHeight * (tall ? 0.36 : 0.4), 6.2); fx.fireworks(true); await wait(7600);
  state.done = true; save(); showNote();
}
function showNote() {
  stage('note'); fx.rain(); fx.fireworks(true);
  $('#note').replaceChildren(el('div', { className: 'scroll' }, el('h2', { textContent: NOTE.heading }), el('p', { className: 'guj', lang: 'gu', textContent: NOTE.gujarati }), ...NOTE.body.map((t) => el('p', { textContent: t })), el('p', { className: 'signed', textContent: NOTE.signed }),
    el('button', { type: 'button', className: 'go', textContent: 'Roll the credits', onclick: showCredits })));
  $('#note').focus({ preventScroll: true });
}

/* End credits roll up like a film and stop where they can be read */
function showCredits() {
  stage('credits'); world.shot('credits'); sound.playTune(0.55);
  const free = () => { fx.fireworks(false); world.cakeOut(); world.shot('overview'); world.mood('day'); drawSpots(); stage('free'); };
  const ends = el('div', { className: 'row mid ends-row' }, el('button', { type: 'button', className: 'go', textContent: 'Walk around your island', onclick: free }), el('button', { type: 'button', className: 'soft', textContent: 'Play again', onclick: restart }));
  $('#credits').replaceChildren(el('div', { className: 'roll' }, ...CREDITS.map(([job, people]) => el('div', { className: 'credit' }, el('p', { textContent: job }), ...people.map(([who, aside]) => el('h2', {}, who, aside ? el('small', { textContent: aside }) : null)))), ends));
  $('#credits').focus({ preventScroll: true });
}
$('#again').onclick = () => { world.shot('fireworks'); world.mood('night'); showNote(); };
function restart() { state = blank(); save(); if (location.hash) location.hash = ''; location.reload(); }

/* Start */
$('#start').onclick = () => { sound.wake(); sound.tada(); if (state.done) { world.shot('fireworks'); world.mood('night'); showNote(); } else if (state.hung) bringCake(); else if (state.solved.length === QUESTIONS.length) hang(); else roam(); };
$('#fresh').onclick = restart;
$('#sound').onclick = (e) => { const b = e.currentTarget, v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); sound.setSound(v); };

/* Turn the island by dragging */
let dragX = null, dragged = false;
addEventListener('pointerdown', (e) => { dragged = false; dragX = /roam|free/.test(document.body.dataset.stage) && e.target.closest('#world, #spots') ? e.clientX : null; });
addEventListener('pointermove', (e) => { if (dragX === null) return; const d = e.clientX - dragX; if (Math.abs(d) > 5 || dragged) { dragged = true; world.turn(d); dragX = e.clientX; } });
addEventListener('pointerup', () => { dragX = null; setTimeout(() => { dragged = false; }, 0); });
addEventListener('pointercancel', () => { dragX = null; dragged = false; });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.dataset.stage === 'card' && !$('.word')) roam(); });

const frame3d = () => { if (document.body.dataset.stage === 'title') world.under($('#start').getBoundingClientRect().bottom); if (document.body.dataset.stage === 'card') world.frame($('#card').offsetTop - 14); };
if (window.ResizeObserver) new ResizeObserver(frame3d).observe($('#card'));
const resize = () => { world.resize(); frame3d(); fx.resize(); drawBunting(); };
addEventListener('resize', resize);
// iPhones slide the keyboard over the page, so lift the card above it and trim the extras
const keyboard = () => {
  const v = visualViewport, lift = Math.max(0, innerHeight - v.height - v.offsetTop);
  document.documentElement.style.setProperty('--lift', `${lift}px`); document.body.classList.toggle('typing', lift > 120 || (innerWidth < 701 && innerHeight < 431)); frame3d();
};
if (window.visualViewport) { visualViewport.addEventListener('resize', keyboard); visualViewport.addEventListener('scroll', keyboard); }

/* Loop */
const test = hash.includes('test'); let last = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; step(dt, !test); requestAnimationFrame(frame);
}
function step(dt, draw) {
  world.step(dt, draw); blowing?.(dt); fx.step(dt);
  if (/roam|free/.test(document.body.dataset.stage)) buttons.forEach((b) => { const p = world.where(b.dataset.id); b.style.transform = `translate(${p.x - 32}px, ${p.y - 38}px)`; b.style.height = `${Math.max(54, p.cy - p.y + 58)}px`; b.style.zIndex = Math.round(p.cy); });
}
if (test) window.game = { step, world, state: () => state };

/* Someone who closed the page after answering but before pulling the flags still gets them */
function repair() { const want = state.solved.flatMap((id) => { const q = QUESTIONS.find((x) => x.id === id); return q.loose.map((i) => q.word[i]); }); if (want.length !== state.flags.length) { state.flags = want; save(); } }

const jump = ['roam', 'banner', 'cake', 'note', 'credits'].find((j) => hash.includes(j)); // e.g. index.html#cake, for previewing
if (jump) { state = blank(); if (jump !== 'roam') { state.solved = QUESTIONS.map((q) => q.id); state.hung = jump !== 'banner'; } }
repair(); state.solved.forEach((id) => world.solve(id, true)); world.mood('auto'); drawBunting(); drawSpots();
if (state.solved.length) { $('#start').textContent = state.done ? 'Open your note' : 'Carry on'; $('#fresh').hidden = false; }
document.fonts.ready.then(() => { drawBunting(); frame3d(); world.jump(); });
if (jump) { stage('x'); ({ roam, banner: hang, cake: () => bringCake(true), note: () => { world.shot('fireworks'); world.mood('night'); showNote(); }, credits: () => { world.shot('fireworks'); world.mood('night'); fx.fireworks(true); showCredits(); } })[jump](); world.jump?.(); }
requestAnimationFrame(frame);
