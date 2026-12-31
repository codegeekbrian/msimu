// Run from frontend/:  node checks/area.check.mjs   (add --live to read the real soil map)
import { PLACES } from '../data/places.data.js';
import { getNearest } from '../utils/place.util.js';
import { readTile, describeSoil } from '../utils/soil.util.js';
import { getHeadlines } from '../utils/price.util.js';
import { renderArea } from '../components/area.ui.js';
import { WORDS } from '../data/words.data.js';

const check = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
const all = Object.values(PLACES);
check(new Set(all.map(p => p.county)).size === 47, 'all 47 counties');
for (const [id, p] of Object.entries(PLACES)) check(getNearest(p.lat, p.lon) === id, `nearest town to ${p.name}`);
check(getNearest(51.5, 0) === null, 'a position outside Kenya is refused');

// 2 x 2 cells: the north east cell is the second byte of each layer
const index = { cells: 2, noData: 255, layers: [{ id: 'ph', decode: 'x/10' }, { id: 'sand', decode: 'x' }, { id: 'clay', decode: 'x' }] };
const tile = new Uint8Array([1, 52, 1, 1, 1, 70, 1, 1, 1, 10, 1, 1]);
const soil = describeSoil(readTile(tile, index, 0.75, 37.75));
check(soil.ph === 5.2 && soil.acidity === 'low' && soil.texture === 'sandy', 'soil cell read wrongly');

const markets = { markets: { Near: { km: { meru: 2 }, prices: { beans: { price: 100, date: '2026-12-20' } } } } };
const kept = getHeadlines({ items: [{ crop: 'beans', price: 1 }] }, markets, 'c42').items[0];
check(kept.price === 1 && !kept.place, 'a Meru market was offered to another county');

for (const lang of ['en', 'sw']) {
  const html = renderArea({ t: WORDS[lang], lang, state: { place: 'c28', tables: { shop: { counties: { 'Elgeyo-Marakwet': { maize: [60, '2026-11-30'] } } } } } });
  check(html.includes('KSh 60/kg') && !/NaN|undefined|null/.test(html), 'area card ' + lang);
}

if (process.argv.includes('--live')) {
  const { loadSoil } = await import('../services/soil.svc.js');
  for (const id of ['meru', 'c42', 'c23', 'c1']) {
    const found = await loadSoil(PLACES[id]);
    check(found, 'soil map could not be read');
    console.log(PLACES[id].name, JSON.stringify(found));
  }
}
console.log('area check passed');
