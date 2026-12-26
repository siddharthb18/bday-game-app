// Forgiving answer matching: typos, spelling variants, extra words, missing halves.

const FILLER = new Set(('a an the my is it its i am im at in to of for love like work working works job office inc ' +
  'definitely obviously probably maybe both going playing favourite favorite color colour very').split(' '));

export const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export const strip = (s) => {
  const words = norm(s).split(' ');
  const kept = words.filter((w) => !FILLER.has(w));
  return (kept.length ? kept : words).join(' ');
};

// Sound-alike key, tuned for Indian names in English letters (Puja/Pooja, Nethra/Netra).
export const sound = (s) => s.replace(/ /g, '').replace(/oo|ou/g, 'u').replace(/ee|ie|y/g, 'i')
  .replace(/ph/g, 'f').replace(/([tdbgkc])h/g, '$1').replace(/w/g, 'v').replace(/ck|c|q/g, 'k').replace(/z/g, 's')
  .replace(/(.)\1+/g, '$1').replace(/h$/, '');

// Edit distance where swapping two neighbouring letters counts as one slip.
export function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const allowed = (len) => (len <= 3 ? 0 : len <= 5 ? 1 : 2);

/** How well one guess fits one slot: { ok, exact, near } */
export function matchSlot(input, slot) {
  const guess = strip(input);
  if (!guess) return { ok: false, exact: false, near: 0 };
  if (slot.not?.includes(guess)) return { ok: false, exact: false, near: 0.6 };
  let near = 0;
  for (const raw of slot.accept) {
    const want = strip(raw);
    if (guess === want || guess === norm(slot.answer)) return { ok: true, exact: true, near: 1 };
    const d = distance(guess.replace(/ /g, ''), want.replace(/ /g, ''));
    const len = want.replace(/ /g, '').length;
    if (d <= allowed(len)) return { ok: true, exact: false, near: 1 };
    if (len >= 4 && sound(guess) === sound(want)) return { ok: true, exact: false, near: 1 };
    near = Math.max(near, 1 - d / Math.max(len, guess.replace(/ /g, '').length));
  }
  // The answer may be sitting inside a longer sentence: "i work at nvidea".
  const words = guess.split(' ');
  if (words.length > 1) {
    for (const raw of slot.accept) {
      const n = strip(raw).split(' ').length;
      if (strip(raw).length < 4) continue;
      for (let i = 0; i + n <= words.length; i++) {
        const part = words.slice(i, i + n).join('');
        const want = strip(raw).replace(/ /g, '');
        if (distance(part, want) <= Math.min(allowed(want.length), 2)) return { ok: true, exact: part === want, near: 1 };
      }
    }
  }
  return { ok: false, exact: false, near };
}

export const splitGuess = (input) => input.split(/\s*(?:,|&|\+|\/|\band\b|\bane\b|\baur\b)\s*/i).filter((s) => s.trim());

/** Checks a guess against every unfilled slot. Returns { filled: [slotIndex], fixed: bool, near } */
export function check(input, slots, done = []) {
  const parts = slots.length > 1 ? [...splitGuess(input), ...norm(input).split(' ')] : [input];
  const filled = [];
  let fixed = false;
  let near = 0;
  for (const part of parts) {
    slots.forEach((slot, i) => {
      if (done.includes(i) || filled.includes(i)) return;
      const m = matchSlot(part, slot);
      near = Math.max(near, m.near);
      if (m.ok) { filled.push(i); if (!m.exact) fixed = true; }
    });
  }
  return { filled, fixed, near };
}

/**
 * Autocomplete. Once three letters point at the answer, returns
 * { answer, tail }: tail is the greyed-out ending, or '' when the start has a typo.
 */
export function suggest(input, slots, done = []) {
  const parts = slots.length > 1 ? input.split(/(?:,|&|\+|\band\b|\bane\b)\s*/i) : [input];
  const last = norm(parts[parts.length - 1]);
  if (last.length < 3) return null;
  for (let i = 0; i < slots.length; i++) {
    if (done.includes(i)) continue;
    const { answer, accept } = slots[i];
    if (slots.length > 1 && parts.length > 1 && check(parts.slice(0, -1).join(' and '), slots, done).filled.includes(i)) continue;
    const full = norm(answer);
    if (last === full) return null;
    if (full.startsWith(last)) return { answer, tail: answer.slice(last.length) };
    if (accept.some((a) => last.length >= 4 && a === last)) return { answer, tail: '' };
    for (const a of [full, ...accept]) {
      const head = a.slice(0, last.length);
      if (last.length >= 4 && a.length >= 4 && distance(last, head) <= 1) return { answer, tail: '' };
    }
  }
  return null;
}
