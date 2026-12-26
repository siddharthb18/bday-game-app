// Everything personal lives in this file. Change words here, then run `npm run build`.
//
// Each question has:
//   word    the answer as it appears on the flags
//   accept  spellings that count (typos of these count too); `not` lists look-alikes that must not
//   loose   positions in `word` (counting from 0) of the hidden letters

export const NAME = 'Merry Masi';

// Capitals blew off the banner and are hidden in the presents. Small letters never came loose.
// All the capitals together must match all the loose letters below. `npm test` checks that for you.
const TORN = ['HAPPy', 'BirThDaY', 'MERry', 'MASI'];
export const BANNER = TORN.map((w) => w.toUpperCase());
export const LOST = [...TORN.join('')].map((c) => c !== c.toLowerCase());

export const QUESTIONS = [
  {
    id: 'doll',
    present: 'coral present',
    ask: "There's a toy in here that you can dress up, and you get to do her hair too. What is it?",
    slots: [{ answer: 'Doll', accept: ['doll', 'dolls', 'dolly', 'baby doll', 'barbie', 'barbie doll', 'gudiya', 'dhingli'] }],
    word: 'DOLL', loose: [0],
    hints: ['It\'s your favourite toy, Masi!', 'Four letters, and it ends in a double L.'],
    quips: [
      [/teddy|bear|soft/, 'Not a teddy, but good guess.'],
      [/car|train|truck|lego|block/, 'Nope, you can\'t braid that.'],
      [/phone|ipad|laptop/, 'Ha, no. A proper toy.'],
    ],
    right: 'Look how happy she is to see you!',
  },
  {
    id: 'sky',
    kind: 'paint',
    present: 'white present',
    ask: "It's way too grey out here for a birthday. Can you change the sky to your favourite colour?",
    slots: [{ answer: 'Sky blue', accept: ['sky blue', 'skyblue', 'sky', 'light blue', 'baby blue', 'aasmani', 'asmani', 'blue sky'], not: ['navy blue', 'dark blue', 'royal blue', 'bright blue', 'blue', 'grey blue'] }],
    word: 'SKY BLUE', loose: [2, 4],
    hints: ['Go outside and look up.', "It's a kind of blue."],
    quips: [
      [/^(dark |navy |royal )?blue$/, 'Yes, but which blue? Look up.'],
      [/navy|indigo|royal/, 'Too dark. Go lighter.'],
      [/teal|turquoise|aqua|cyan/, "That's more like the sea."],
      [/pink|rani/, 'Pretty! Not your favourite though.'],
      [/black|gr[ea]y/, 'On your birthday? No way.'],
    ],
    right: 'Much better!',
  },
  {
    id: 'pasta',
    present: 'yellow present',
    ask: "You're picking dinner tonight. What are we all eating? (You'll want extra cheese on it.)",
    slots: [{ answer: 'Pasta', accept: ['pasta', 'spaghetti', 'penne', 'macaroni', 'fusilli', 'lasagna', 'lasagne', 'ravioli', 'fettuccine', 'farfalle', 'noodles', 'mac and cheese'] }],
    word: 'PASTA', loose: [0, 3],
    hints: ["It's Italian.", "Starts with P, and it isn't pizza."],
    quips: [
      [/pizza/, 'Close! Also Italian.'],
      [/rice|biryani|dal|roti|khichdi/, 'You can have that tomorrow.'],
      [/cake|chocolate|ice ?cream/, 'Cake comes later, we promise.'],
    ],
    right: "There's plenty, so take seconds.",
  },
  {
    id: 'friends',
    present: 'blue present',
    ask: 'We saved two seats for your best friends. Who are they?',
    slots: [
      { answer: 'Pooja Aunty', accept: ['pooja', 'puja', 'pooja aunty', 'pooja masi'] },
      { answer: 'Netra Aunty', accept: ['netra', 'nethra', 'netra aunty', 'netra masi'] },
    ],
    word: 'POOJA & NETRA', loose: [0, 11],
    hints: ["We call them both Aunty.", 'One starts with P and the other with N.'],
    quips: [
      [/veda/, 'Veda has her own present. Keep going.'],
      [/(masi|aunty|auntie)$/, 'Yes, but which aunty?'],
    ],
    partial: "Got one! Who's the other?",
    right: 'They even wore party hats.',
  },
  {
    id: 'hobbies',
    present: 'orange present',
    ask: 'What are your two favourite things to do on a day off? You need music for one and a towel for the other.',
    slots: [
      { answer: 'Dancing', accept: ['dancing', 'dance', 'garba', 'bollywood dancing', 'nach', 'bharatanatyam', 'zumba'] },
      { answer: 'Swimming', accept: ['swimming', 'swim', 'swims', 'pool'] },
    ],
    word: 'DANCING & SWIMMING', loose: [13, 14],
    hints: ['People do one at weddings and the other in a pool.', 'One starts with D and the other with S.'],
    quips: [
      [/sing/, "There's music, but you're not singing."],
      [/read|book|cook|shop|sleep|tv|movie/, 'Nope, you\'d be moving around more than that.'],
    ],
    partial: "Got one! What's the other?",
    right: "That's you dancing, and that's you in the pool too.",
  },
  {
    id: 'work',
    present: 'green present',
    ask: 'Every gamer we know wants something your company makes. Where do you work?',
    slots: [{ answer: 'Nvidia', accept: ['nvidia', 'n vidia', 'envidia', 'nvidia corporation'] }],
    word: 'NVIDIA', loose: [2, 5],
    hints: ['They make graphics cards.', 'Starts with N.'],
    quips: [
      [/amd|intel|apple|google|microsoft|meta|amazon|qualcomm/, "Don't let anyone at work see you typed that."],
      [/home|office/, 'Ha. Which company though?'],
    ],
    right: "We got you a graphics card. It's a bit big.",
  },
  {
    id: 'nature',
    kind: 'terrain',
    present: 'purple present',
    ask: "We know you love nature. So if we're booking the tickets, is it mountains or beaches?",
    slots: [{ answer: 'Beaches', accept: ['beaches', 'beach', 'the sea', 'sea', 'seaside', 'ocean', 'shore', 'dariya'] }],
    word: 'BEACHES', loose: [4, 6],
    hints: ['Pack sunscreen.', "There's a lot of sand."],
    quips: [[/mountain|hill|himalaya|snow|peak/, 'Nice view, but too cold. Try the other side.']],
    right: 'Beach it is! Bye, mountain.',
  },
  {
    id: 'veda',
    present: 'last present, in the middle of the island',
    last: true,
    ask: "Last one, and you won't even have to think. Who's the centre of your life right now?",
    slots: [{ answer: 'Veda', accept: ['veda', 'vedha', 'my veda', 'vedu'] }],
    word: 'VEDA', loose: [1, 3],
    hints: ['Masi, come on. You need a hint for this?', 'Four letters, starts with V.'],
    quips: [
      [/me|myself|masi|merry/, 'Well, today yes. But normally?'],
      [/pasta/, "We know, but no. It's a person."],
      [/pooja|netra/, "They'll be flattered, but no."],
    ],
    right: "We knew you'd get that one.",
  },
];

export const NOTE = {
  heading: `Happy birthday, ${NAME}!`,
  gujarati: 'જન્મદિવસ મુબારક, માસી',
  body: [
    'You did it!',
    'The missing letters were all hiding in your favourite things: your doll, sky blue, pasta, Pooja and Netra Aunty, dancing and swimming, work, the beach, and Veda.',
    'Did you notice the E in Merry came from Veda?',
    'Hope you have the best day. Now go eat some cake.',
  ],
  signed: 'Love, all of us',
};

// Each entry: what they did, then a list of [name, optional small line under it].
export const CREDITS = [
  ['Questions by', [['Avani Trivedi', '(your beautiful sister)'], ['Falgun Trivedi']]],
  ['Starring', [['Merry Masi']]],
  ['Also starring', [['Veda'], ['Pooja Aunty'], ['Netra Aunty']]],
];
