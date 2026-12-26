// Bundles everything (code, styles, fonts, 3D engine) into one index.html that opens with a double click.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const font = (family, pkg, file, weight, range) => {
  const data = readFileSync(`node_modules/@fontsource/${pkg}/files/${file}.woff2`).toString('base64');
  return `@font-face{font-family:"${family}";font-weight:${weight};font-display:block;src:url(data:font/woff2;base64,${data}) format("woff2");unicode-range:${range}}`;
};
const LATIN = 'U+0000-00FF,U+2013-2014,U+2018-201A,U+201C-201E,U+2026', GUJ = 'U+0A80-0AFF,U+200C-200D,U+25CC';
const fonts = [
  font('Shrikhand', 'shrikhand', 'shrikhand-latin-400-normal', 400, LATIN),
  font('Shrikhand', 'shrikhand', 'shrikhand-gujarati-400-normal', 400, GUJ),
  ...[500, 600, 700].map((w) => font('Baloo Bhai 2', 'baloo-bhai-2', `baloo-bhai-2-latin-${w}-normal`, w, LATIN)),
].join('\n');

const js = await build({ entryPoints: ['src/boot.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'none' });
const css = await build({ entryPoints: ['src/style.css'], minify: true, write: false });
const page = readFileSync('src/index.html', 'utf8')
  .replace('/*CSS*/', () => fonts + css.outputFiles[0].text)
  .replace('/*JS*/', () => js.outputFiles[0].text.replace(/<\/script/g, '<\\/script'));
writeFileSync('index.html', page);
mkdirSync('site', { recursive: true });
writeFileSync('site/index.html', page); // this folder holds only the game, ready to upload to a host
console.log(`index.html written, ${(page.length / 1024).toFixed(0)} KB`);
