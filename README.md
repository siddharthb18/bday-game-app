# Merry Masi and the runaway banner

A birthday treasure hunt. Double-click `index.html` to play: everything is inside that one file, and it works offline.

## How it plays

1. The wind blew fifteen letters off a birthday banner and into eight presents. Each present opens with an answer only Masi knows.
2. Right answers bring the island to life, and loose letters hang from the answer itself.
3. The last present (Veda) unlocks when the other seven are open.
4. She puts the letters back and the banner reads HAPPY BIRTHDAY MERRY MASI.
5. Then a cake floats in. Blow out the candles with the microphone, or press and hold. Fireworks, a note and the end credits follow.

Progress is saved in the browser, so a refresh is safe. **Before you hand over a device you tested on, press "Start over" on the title screen.**

## Jump ahead while testing

Add one of these to the end of the address, then reload: `#banner`, `#cake`, `#note`, `#credits`.

## Change the words

Questions, accepted spellings, hints, replies, the final note and the credits are all in `src/config.js`. After editing:

    npm install
    npm test        # also checks that the hidden letters still fit the banner
    npm run build   # rewrites index.html

## Put it online for free

Upload the `site` folder, which holds only the game.

1. Go to https://www.cloudflare.com/drop/ and drag the `site` folder in.
2. Open the link it gives you and try the game.
3. Press Claim within the hour and sign in (a free account is enough). Unclaimed sites are deleted.

https://app.netlify.com/drop works the same way.

Anyone with the link can open the game, and it has family names and Masi's workplace in it. The page asks search engines not to list it.

The microphone needs an `https://` address, which both hosts give you. Where it isn't allowed, press and hold blows the candles out instead.
