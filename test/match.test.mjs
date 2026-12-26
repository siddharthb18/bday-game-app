import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, BANNER, LOST } from '../src/config.js';
import { check, suggest } from '../src/match.js';

const q = (id) => QUESTIONS.find((x) => x.id === id).slots;
const solves = (id, text) => check(text, q(id)).filled.length === q(id).length;

test('hidden letters are exactly the ones missing from the banner', () => {
  const found = QUESTIONS.flatMap((x) => x.loose.map((i) => x.word[i])).sort().join('');
  assert.equal(found, [...BANNER.join('')].filter((_, i) => LOST[i]).sort().join(''));
});

test('right answers, typos and sentences are accepted', () => {
  const good = {
    doll: ['doll', 'A doll', 'dol', 'dool', 'Dolls!', 'my doll'],
    sky: ['sky blue', 'Skyblue', 'sky bleu', 'skyy blue', 'light blue'],
    pasta: ['pasta', 'psata', 'paasta', 'i love pasta', 'spagetti', 'passta'],
    friends: ['Pooja and Netra', 'netra masi, puja masi', 'pooja netra', 'Poja & Nethra', 'pooja masi ane netra masi', 'Pooja Aunty and Netra Aunty', 'poja aunty, netraa auntie'],
    hobbies: ['dancing and swimming', 'dance ane swim', 'swiming, danceing', 'swim dance', 'garba and swimming'],
    work: ['nvidia', 'NVIDIA', 'nvidea', 'invidia', 'i work at nvida', 'nividia'],
    nature: ['beach', 'beaches', 'the beach', 'beeches', 'baeches'],
    veda: ['veda', 'Vedha', 'my veda', 'vedaa', 'evda'],
  };
  for (const [id, list] of Object.entries(good)) for (const t of list) assert.ok(solves(id, t), `${id}: "${t}" should pass`);
});

test('wrong answers are not waved through', () => {
  const bad = {
    doll: ['ball', 'teddy', 'dog', 'lego', 'd'],
    sky: ['blue', 'pink', 'navy blue', 'teal', 'dark blue'],
    pasta: ['pizza', 'pesto', 'rice', 'cake', 'paneer'],
    friends: ['veda', 'pooja', 'masi', 'aunty'],
    hobbies: ['dancing', 'swimming', 'singing and reading'],
    work: ['india', 'intel', 'amd', 'google', 'office'],
    nature: ['mountains', 'hills', 'both', 'forest'],
    veda: ['me', 'masi', 'pooja', 'data'],
  };
  for (const [id, list] of Object.entries(bad)) for (const t of list) assert.ok(!solves(id, t), `${id}: "${t}" should fail`);
});

test('one of two answers fills one slot', () => {
  assert.deepEqual(check('netra', q('friends')).filled, [1]);
  assert.deepEqual(check('puja', q('friends'), [1]).filled, [0]);
});

test('autocomplete appears after three letters and survives a typo', () => {
  assert.equal(suggest('pa', q('pasta')), null);
  assert.deepEqual(suggest('pas', q('pasta')), { answer: 'Pasta', tail: 'ta' });
  assert.deepEqual(suggest('psat', q('pasta')), { answer: 'Pasta', tail: '' });
  assert.equal(suggest('piz', q('pasta')), null);
  assert.equal(suggest('pooja and net', q('friends')).answer, 'Netra Aunty');
  assert.equal(suggest('nvi', q('work')).tail, 'dia');
});
