// Smoke check: runs the real loader + every view on the sample data, no browser needed.
// Run from frontend/:  node checks/render.check.mjs   (after: npm run build)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
globalThis.fetch = async url => ({ ok: true, json: async () => JSON.parse(readFileSync(new URL(url, ROOT), 'utf8')) });

const { loadAll } = await import('../services/load.svc.js');
const { WORDS } = await import('../data/words.data.js');
const { renderHome } = await import('../views/home.view.js');
const { renderForecast } = await import('../views/forecast.view.js');
const { renderFeed } = await import('../views/feed.view.js');
const { renderPlanner, getSpread } = await import('../views/planner.view.js');
const { renderTabBar } = await import('../components/tab-bar.ui.js');
const { renderSettings } = await import('../views/settings.view.js');
const { renderAbout } = await import('../views/about.view.js');
const { getFieldLayout, getRainTotal } = await import('../utils/field.util.js');
const { CROP_LOOK } = await import('../data/crops3d.data.js');
const { EXTRA_CROPS, DEFAULT_ACRES, FIELD } = await import('../config/app.config.js');
await import('../components/field-3d.ui.js');

const css = readFileSync(fileURLToPath(new URL('dist/styles.css', ROOT)), 'utf8');
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };

const sets = await loadAll();
for (const [name, s] of Object.entries(sets)) check(s.data && s.flags.join() === 'sample', `${name}: expected data with only the sample flag, got ${s.flags}`);

const used = new Set();
const base = { open: null, sort: 'change', filter: 'all', q: '', mine: ['maize'], widgets: ['crops', 'weather', 'ideas'], month: 0, range: 12, acres: { maize: 4, beans: 3, potatoes: 3 }, sub: 'prices' };
const cases = [];
for (const lang of ['sw', 'en']) {
  const t = WORDS[lang];
  const make = (label, fn, over = {}) => cases.push([`${lang}/${label}`, () => fn({ t, lang, sets, state: { lang, ...base, ...over } })]);
  make('home', renderHome); make('forecast', renderForecast, { month: 2 }); make('planner', renderPlanner); make('settings', renderSettings); make('settings/confirm', renderSettings, { confirmReset: true }); make('about', renderAbout);
  for (const crop of ['maize', 'beans', 'potatoes']) for (const range of [3, 6, 12]) make(`forecast/${crop}/${range}`, renderForecast, { open: crop, range });
  for (const sub of ['weather', 'news']) make(`feed/${sub}`, renderFeed, { sub });
  cases.push([`${lang}/tabs`, () => renderTabBar(t, 'feed')]);
}
for (const [label, run] of cases) {
  let html = '';
  try { html = run(); } catch (e) { problems.push(`${label}: threw ${e.message}`); continue; }
  for (const bad of ['undefined', 'NaN', 'Invalid Date', 'Infinity', '[object', '\uFFFD']) check(!html.includes(bad), `${label}: output contains "${bad}"`);
  check(html.length > 200, `${label}: output suspiciously short`);
  for (const m of html.matchAll(/class="([^"]+)"/g)) m[1].split(/\s+/).forEach(c => used.add(c));
}

const esc = c => c.replace(/[^a-zA-Z0-9_-]/g, ch => '\\' + ch);
const missing = [...used].filter(c => c && !css.includes('.' + esc(c)));
check(!missing.length, `classes missing from dist/styles.css: ${missing.join(' ')}`);

check(getSpread([10, 0, 0]) === 0, 'spread: one crop should be 0');
check(getSpread([5, 5, 5]) === 100, 'spread: even split should be 100');
check(getSpread([0, 0, 0]) === 0, 'spread: empty should be 0');
const lookCrops = new Set([...EXTRA_CROPS, ...Object.keys(DEFAULT_ACRES), ...sets.forecasts.data.items.map(i => i.crop)]);
for (const crop of lookCrops) check(crop in CROP_LOOK, '3D look missing for crop: ' + crop);
for (const [crop, look] of Object.entries(CROP_LOOK)) check(/^#[0-9a-f]{6}$/i.test(look.color) && /^#[0-9a-f]{6}$/i.test(look.leaf) && look.height > 0 && look.width > 0, '3D look incomplete: ' + crop);
const lay = getFieldLayout({ maize: 4, beans: 3, potatoes: 0, onions: 1 }, FIELD.width, FIELD.gap);
check(lay.length === 3, 'layout: zero acres should get no strip, got ' + lay.length);
const lastStrip = lay[lay.length - 1];
check(Math.abs(lastStrip.x + lastStrip.w / 2 - FIELD.width / 2) < 0.01, 'layout: strips should fill the field width');
check(Math.abs(lay[0].w / lay[1].w - 4 / 3) < 0.01, 'layout: strip width should follow acres');
check(getFieldLayout({}, FIELD.width, FIELD.gap).length === 0, 'layout: empty land should give no strips');
check(getRainTotal(sets.weather) >= 0 && getRainTotal(null) === 0, 'rain total: bad number');
const s43 = getSpread([4, 3, 3]);
check(s43 > 90 && s43 < 100, `spread: 4/3/3 gave ${s43}`);

console.log(`${cases.length} renders, ${used.size} distinct classes checked, spread 4/3/3 = ${s43}`);
console.log(problems.length ? 'PROBLEMS:\n- ' + problems.join('\n- ') : 'No problems found.');
process.exit(problems.length ? 1 : 0);
