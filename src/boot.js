// The painted name signs need the font first, so wait for it (but never longer than two seconds).
const fonts = Promise.all([document.fonts.load('96px Shrikhand', 'Veda'), document.fonts.load('600 16px "Baloo Bhai 2"')]);
Promise.race([fonts, new Promise((r) => setTimeout(r, 2000))]).catch(() => {}).then(() => import('./main.js'));
