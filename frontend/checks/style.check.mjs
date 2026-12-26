// Guard: sizes stay in rem and no web fonts are downloaded.
import { readFileSync, readdirSync } from 'node:fs';
const files = ['index.html', 'main.js', ...['styles', 'components', 'views'].flatMap(d => readdirSync(d).map(f => `${d}/${f}`))];
const bad = files.filter(f => /\d+px\b|fonts\.googleapis/.test(readFileSync(f, 'utf8')));
if (bad.length) {
  console.error('px or web font in:', bad.join(', '));
  process.exit(1);
}
console.log('style check passed');

// Guard: the desktop tabs must sit above the header (z-30), or clicks never reach them.
if (!/#tabs \{[^}]*z-index: 40/.test(readFileSync('styles/input.css', 'utf8'))) {
  console.error('desktop tabs are covered by the header');
  process.exit(1);
}
