import { PLACES } from '../data/places.data.js';
import { PLANT_MONTHS, DAYS_TO_HARVEST } from '../data/farm.data.js';
import { getAdvice, getNextPlanting } from '../utils/advice.util.js';
import { getCropName } from '../utils/format.util.js';
import { renderArea } from './area.ui.js';

const WORDS = {
  en: { title: 'Water and soil', from: 'Planting', irrigate: 'Irrigate about', enough: 'Usual rain is enough', acre: 'litres per acre', acres: 'litres for your acres', rainfed: 'Rain-fed: usually short by', soil: 'Not ideal for your soil', none: 'No data', guide: 'A guide from usual rainfall. Confirm with your extension officer.' },
  sw: { title: 'Maji na udongo', from: 'Kupanda', irrigate: 'Mwagilia takriban', enough: 'Mvua ya kawaida inatosha', acre: 'lita kwa ekari', acres: 'lita kwa ekari zako', rainfed: 'Kwa mvua pekee: hupungua', soil: 'Udongo wako haufai sana', none: 'Hakuna data', guide: 'Makadirio kutoka mvua ya kawaida. Thibitisha na afisa kilimo.' },
};

export const renderAdvice = view => renderWater(view) + renderArea(view);

function renderWater({ t, lang, state }) {
  const { crops, rain } = state.tables || {};
  if (!crops || !rain) return '';
  const w = WORDS[lang];
  const monthly = rain.areas[PLACES[state.place].area] || rain.national;
  const start = getNextPlanting(PLANT_MONTHS, new Date().getMonth() + 1);
  const mine = Object.keys(state.acres).length ? Object.keys(state.acres) : state.mine;
  const rows = mine.map(crop => {
    const acres = state.acres[crop] || 0;
    const a = getAdvice({ need: crops.crops[crop], monthly, days: DAYS_TO_HARVEST[crop], start, acres: acres || 1, soil: state.soil === 'unsure' ? state.soilMap?.texture : state.soil });
    let text = w.none;
    if (a.short === 0) text = w.enough;
    else if (a.short) text = state.water === 'irrigate'
      ? `${w.irrigate} ${a.short} mm: ${a.litres.toLocaleString('en-KE')} ${acres ? w.acres : w.acre}`
      : `${w.rainfed} ${a.short} mm`;
    return `<li class="rounded-2xl border border-line p-3"><b>${getCropName(t, crop)}</b><small class="block text-soft">${text}</small>${a.fits === false ? `<small class="block text-down">${w.soil}</small>` : ''}</li>`;
  });
  const month = new Date(2027, start - 1).toLocaleString(lang === 'sw' ? 'sw-KE' : 'en-KE', { month: 'long' });
  return `<section class="pane grid content-start gap-3 rounded-3xl p-5"><h3 class="font-head text-xl">${w.title}</h3><p class="text-xs text-soft">${w.from}: ${month}</p><ul class="grid gap-2">${rows.join('')}</ul><p class="text-xs text-soft">${w.guide}</p></section>`;
}
