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
const { renderAlmanac } = await import('../components/almanac.ui.js');
{
  const past = [{ year: 2025, season: 'short rains', harvest_change_pct: null }];
  for (const lang of ['en', 'sw']) {
    const shown = renderAlmanac({ lang, state: { seasons: past } }, new Date(2026, 11, 29));
    if (!shown.includes('<svg') || !shown.includes('2025') || /NaN|undefined|null/.test(shown)) throw new Error('almanac ' + lang);
    if (/NaN|undefined/.test(renderAlmanac({ lang, state: {} }))) throw new Error('almanac without data ' + lang);
  }
}
{
  const { renderCompass, rankMarkets } = await import('../components/compass.ui.js');
  const { renderShamba, getTotals, playSeason } = await import('../components/shamba.ui.js');
  const { renderScore } = await import('../components/score.ui.js');
  const json = n => JSON.parse(readFileSync(new URL(`data/${n}.json`, ROOT), 'utf8'));
  const [markets, scores, seasons] = ['markets', 'scores', 'maize-seasons'].map(json);
  const t = (await import('../data/words.data.js')).WORDS;
  const state = { markets, scores, seasons, place: 'meru', records: [{ kind: 'cost', amount: '50', date: '2026-12-01', note: '<x>' }], yields: { maize: 900 }, costs: { maize: 20000 }, prices: { items: [{ crop: 'maize', price: 45 }] }, game: { at: 40, played: true } };
  for (const lang of ['en', 'sw'])
    for (const [name, view] of [['compass', renderCompass], ['shamba', renderShamba], ['scores', renderScore]]) {
      for (const s of [state, { records: [], yields: {}, costs: {}, place: 'meru' }]) {
        const html = view({ t: t[lang], lang, state: s });
        if (/NaN|undefined|null|<x>/.test(html)) throw new Error(`${lang}/${name}: bad output`);
      }
    }
  const two = { diesel: 200, markets: { near: { km: { meru: 1 }, prices: { maize: { price: 40 } } }, far: { km: { meru: 300 }, prices: { maize: { price: 45 } } } } };
  if (rankMarkets(two, 'maize', 'meru', 1000)[0].name !== 'near') throw new Error('compass: transport not subtracted');
  if (getTotals([{ kind: 'sold', amount: '10' }, { kind: 'planted', amount: '4' }]).left !== 6) throw new Error('diary totals');
  if (playSeason(-50, 40, 100, 3000, 2) !== -2000) throw new Error('game profit');
}
{
  // one diary only: Farm > Records must be the same form, with an amount
  const { renderPlanner: plan } = await import('../views/planner.view.js');
  const { WORDS: t } = await import('../data/words.data.js');
  const state = { lang: 'en', tab: 'records', order: ['records'], hidden: [], records: [{ kind: 'cost', amount: '5', date: '2026-12-01' }], acres: {}, land: 10, mine: [], place: 'meru' };
  const html = plan({ t: t.en, lang: 'en', sets: {}, state });
  if (!html.includes('name="amount"') || html.includes('Costs per acre')) throw new Error('two diaries again');
}
const { getFieldLayout, getRainTotal } = await import('../utils/field.util.js');
const { CROP_LOOK } = await import('../data/crops3d.data.js');
const { EXTRA_CROPS, DEFAULT_ACRES, FIELD } = await import('../config/app.config.js');
await import('../components/field-3d.ui.js');

const { renderFarm, isPlantingRain } = await import('../views/farm.view.js');
const { getNextPlanting } = await import('../utils/earnings.util.js');
const css = readFileSync(fileURLToPath(new URL('dist/styles.css', ROOT)), 'utf8');
const problems = [];
const check = (ok, msg) => {
  if (!ok) problems.push(msg);
};

const sets = await loadAll();
for (const [name, s] of Object.entries(sets))
  check(s.data && s.flags.join() === (name === 'news' ? '' : 'sample'), `${name}: expected data with only the sample flag, got ${s.flags}`);

const used = new Set();
const base = {
  land: 10,
  place: 'meru',
  open: null,
  sort: 'change',
  filter: 'all',
  q: '',
  mine: ['maize'],
  widgets: ['crops', 'weather', 'ideas'],
  month: 0,
  range: 12,
  hidden: [],
  order: ['calendar', 'earnings', 'records'],
  yields: {},
  costs: {},
  records: [{ kind: 'sold', date: '2026-12-01', note: '<x>' }],
  acres: { maize: 4, beans: 3, potatoes: 3 },
  sub: 'prices',
};
const cases = [];
for (const lang of ['sw', 'en']) {
  const t = WORDS[lang];
  const make = (label, fn, over = {}) => cases.push([`${lang}/${label}`, () => fn({ t, lang, sets, state: { lang, ...base, ...over } })]);
  make('home', renderHome);
  make('forecast', renderForecast, { month: 2 });
  make('planner', renderPlanner);
  make('settings', renderSettings);
  make('settings/confirm', renderSettings, { confirmReset: true });
  make('about', renderAbout);
  make('farm', renderFarm);
  for (const crop of ['maize', 'beans', 'potatoes'])
    for (const range of [3, 6, 12]) make(`forecast/${crop}/${range}`, renderForecast, { open: crop, range });
  for (const sub of ['weather', 'news']) make(`feed/${sub}`, renderFeed, { sub });
  cases.push([`${lang}/tabs`, () => renderTabBar(t, 'feed')]);
}
for (const [label, run] of cases) {
  let html = '';
  try {
    html = run();
  } catch (e) {
    problems.push(`${label}: threw ${e.message}`);
    continue;
  }
  for (const bad of ['undefined', 'NaN', 'Invalid Date', 'Infinity', '[object', '\uFFFD'])
    check(!html.includes(bad), `${label}: output contains "${bad}"`);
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
for (const [crop, look] of Object.entries(CROP_LOOK))
  check(
    /^#[0-9a-f]{6}$/i.test(look.color) && /^#[0-9a-f]{6}$/i.test(look.leaf) && look.height > 0 && look.width > 0,
    '3D look incomplete: ' + crop,
  );
const lay = getFieldLayout({ maize: 4, beans: 3, potatoes: 0, onions: 1 }, FIELD.width, FIELD.gap);
check(lay.length === 3, 'layout: zero acres should get no strip, got ' + lay.length);
const lastStrip = lay[lay.length - 1];
check(Math.abs(lastStrip.x + lastStrip.w / 2 - FIELD.width / 2) < 0.01, 'layout: strips should fill the field width');
check(Math.abs(lay[0].w / lay[1].w - 4 / 3) < 0.01, 'layout: strip width should follow acres');
check(getFieldLayout({}, FIELD.width, FIELD.gap).length === 0, 'layout: empty land should give no strips');
check(getRainTotal(sets.weather) >= 0 && getRainTotal(null) === 0, 'rain total: bad number');
const s43 = getSpread([4, 3, 3]);
check(s43 > 90 && s43 < 100, `spread: 4/3/3 gave ${s43}`);

const { getFree, fitLand } = await import('../utils/land.util.js');
check(getFree({ a: 4, b: 3 }, 10) === 3 && getFree({ a: 12 }, 10) === 0, 'land: wrong free acres');
check(fitLand('2', { a: 4 }, 500) === 4 && fitLand('9999', {}, 500) === 500, 'land: size not clamped');
const { getTheme } = await import('../utils/theme.util.js');
const { parseWeather } = await import('../services/load.svc.js');
const noon = new Date('2026-12-23T12:00'),
  dry = new Date('2026-07-01T22:00');
check(
  getTheme(noon, null).sky === 'none' && getTheme(noon, null).season === 'rains',
  'theme: no live weather should give season colours only',
);
check(getTheme(noon, { live: true, now: { rain: 1, day: true } }).sky === 'rain', 'theme: rain now should give rain sky');
check(getTheme(dry, null).sky === 'night' && getTheme(dry, null).season === 'dry', 'theme: July night');
const bare = parseWeather({ daily: { time: ['2026-12-23'], temperature_2m_max: [24], temperature_2m_min: [13], precipitation_sum: [2] } });
check(
  bare.items.length === 1 && bare.hours.length === 0 && bare.soil === undefined,
  'weather: missing extras should be left out, not break',
);
const open = renderForecast({ t: WORDS.en, lang: 'en', sets, state: { lang: 'en', ...base, open: 'beans' } });
const after = open.slice(open.indexOf('data-item="beans"'));
check(
  after.indexOf('class="scrub ') > 0 &&
    (after.indexOf('data-item="', 10) < 0 || after.indexOf('class="scrub ') < after.indexOf('data-item="', 10)),
  'forecast: chart must open inside its own crop card',
);

const priced = renderHome({
  t: WORDS.en,
  lang: 'en',
  sets,
  state: { lang: 'en', ...base, prices: { items: [{ crop: 'beans', price: 999 }] } },
});
check(
  priced.split('999 KSh/kg').length + priced.split('KSh 999/kg').length === 4,
  'prices: Home must show the KAMIS price everywhere for a crop',
);
// An estimated price must say so on every screen that shows it, and the shop price must keep its month.
const { renderRealPrices } = await import('../components/real-prices.ui.js');
const guessed = { items: [{ crop: 'beans', price: 999, date: '2026-11-30', place: 'Meru', estimated: true, shop: { price: 1111, date: '2026-11-30' } }] };
const shown = renderHome({ t: WORDS.en, lang: 'en', sets, state: { lang: 'en', ...base, prices: guessed } });
check(!shown.includes('KAMIS') && shown.split('estimated').length === 3, 'prices: an estimate must be labelled on Home');
const stall = renderRealPrices(guessed, WORDS.en, 'en');
check(/estimated/.test(stall) && /Shop KSh 1111\/kg &middot; Nov 2026/.test(stall) && /FEWS NET/.test(stall), 'prices: shop price, month and source');
check(/bg-down[^>]*>-\d/.test(priced), 'pick: a falling price must not be green');
for (const tab of ['plan', 'calendar', 'earnings', 'records'])
  check(
    renderPlanner({ t: WORDS.en, lang: 'en', sets, state: { lang: 'en', ...base, tab } }).includes('#/planner/' + tab),
    'planner: missing tab ' + tab,
  );
check(
  getTheme(noon, { live: true, now: { rain: 0, day: true }, items: [{ rain: 30 }] }).sky === 'sun',
  'theme: a wet forecast is not rain now',
);
check(getTheme(noon, { live: true, now: { rain: 0, day: false } }).sky === 'night', 'theme: night comes from the feed');
check(getNextPlanting(new Date(2026, 11, 24), 90).plant.getFullYear() === 2027, 'calendar: December should roll to next March');
check(!isPlantingRain({ items: [{ rain: 99 }] }), 'rain alert: sample weather must not alert');
const { moveUp } = await import('../utils/list.util.js');
check(
  moveUp(['a', 'b', 'c'], 'c').join() === 'a,c,b' && moveUp(['a'], 'a').join() === 'a' && moveUp(['a'], 'z').join() === 'a',
  'reorder: wrong order',
);
console.log(`${cases.length} renders, ${used.size} distinct classes checked, spread 4/3/3 = ${s43}`);
console.log(problems.length ? 'PROBLEMS:\n- ' + problems.join('\n- ') : 'No problems found.');
process.exit(problems.length ? 1 : 0);
