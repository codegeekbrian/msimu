import { PLACES } from '../data/places.data.js';
import { getCropName } from '../utils/format.util.js';

const WORDS = {
  en: { title: 'Around', soil: 'Soil', ph: 'pH', low: 'low', okay: 'okay', high: 'high', sandy: 'sandy', loam: 'loam', clay: 'clay',
    shop: 'Shop prices in', none: 'No data here', offline: 'Not available right now', note: 'Soil is a map estimate, not a test of your shamba.' },
  sw: { title: 'Karibu na', soil: 'Udongo', ph: 'pH', low: 'chini', okay: 'sawa', high: 'juu', sandy: 'mchanga', loam: 'tifutifu', clay: 'mfinyanzi',
    shop: 'Bei za dukani', none: 'Hakuna data hapa', offline: 'Haipatikani kwa sasa', note: 'Udongo ni makadirio ya ramani, si kipimo cha shamba lako.' },
};
const plain = name => name.toLowerCase().replace(/[^a-z]/g, '');

export function getShopPrices(table, county) {
  const found = Object.entries(table?.counties || {}).find(([name]) => plain(name) === plain(county));
  return found ? Object.entries(found[1]) : [];
}

export function renderArea({ t, lang, state }) {
  const w = WORDS[lang];
  const { name, county } = PLACES[state.place];
  const map = state.soilMap;
  const soil = !map
    ? w.offline
    : [map.texture && w[map.texture], map.ph && `${w.ph} ${map.ph.toFixed(1)} (${w[map.acidity]})`].filter(Boolean).join(', ') || w.none;
  const shop = state.tables?.shop;
  const prices = getShopPrices(shop, county)
    .map(([crop, [price, date]]) => `<li><b>${getCropName(t, crop)}</b> KSh ${price}/kg <small class="text-soft">${date.slice(0, 7)}</small></li>`)
    .join('');
  return `<section class="pane grid content-start gap-3 rounded-3xl p-5"><h3 class="font-head text-xl">${w.title} ${name}</h3>
    <p><b>${w.soil}:</b> ${soil}</p><p class="text-xs text-soft">${w.note}</p>
    <p><b>${w.shop} ${county}</b></p><ul class="grid gap-1">${prices || `<li class="text-soft">${shop ? w.none : w.offline}</li>`}</ul></section>`;
}
