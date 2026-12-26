import { RAIN_MONTHS } from '../data/theme.data.js';
import { PLANT_MONTHS, DAYS_TO_HARVEST, FARM_WORDS } from '../data/farm.data.js';
import { WORDS } from '../data/words.data.js';
import { getCropName } from '../utils/format.util.js';
import { EXTRA_WORDS } from '../data/extra.data.js';

const SKY_WORDS = { en: ['Rainy', 'Dry'], sw: ['Mvua', 'Kavu'] };
const getHarvestMonth = (plant, days) => new Date(new Date(2026, plant - 1, 1).getTime() + days * 864e5).getMonth() + 1;

function renderMonth(m, lang, acres) {
  const f = FARM_WORDS[lang],
    t = WORDS[lang];
  const mine = Object.keys(acres).filter(c => acres[c] && DAYS_TO_HARVEST[c]);
  const harvest = mine.filter(c => PLANT_MONTHS.some(p => getHarvestMonth(p, DAYS_TO_HARVEST[c]) === m));
  const line = (word, list) => (list.length ? `<span class="text-xs">${word}: ${list.map(c => getCropName(t, c)).join(', ')}</span>` : '');
  return `<b class="font-head text-xl">${name(m, lang, 'long')}</b><span class="text-xs text-soft">${SKY_WORDS[lang][RAIN_MONTHS.includes(m) ? 0 : 1]}</span>${line(f.plant, PLANT_MONTHS.includes(m) ? mine : [])}${line(f.harvest, harvest)}`;
}

const name = (m, lang, month = 'short') => new Date(2026, m - 1, 1).toLocaleString(lang === 'sw' ? 'sw-KE' : 'en-KE', { month });

export function renderSeasonRing({ lang, state }, today = new Date()) {
  const w = EXTRA_WORDS[lang],
    now = today.getMonth() + 1;
  const next = PLANT_MONTHS.find(m => m >= now) || PLANT_MONTHS[0];
  const months = Array.from({ length: 12 }, (_, i) => {
    const m = i + 1,
      a = (i / 12) * 2 * Math.PI,
      x = 100 + 80 * Math.sin(a),
      y = 100 - 80 * Math.cos(a);
    return `<g data-act="month" data-id="${m}" role="button" tabindex="0" aria-label="${name(m, lang, 'long')}" aria-pressed="${state.month === m}" class="cursor-pointer" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="15" stroke-width="2" stroke="${state.month === m ? 'currentColor' : 'none'}" class="${m === now ? 'ring-now' : RAIN_MONTHS.includes(m) ? 'ring-rain' : 'ring-dry'}"/>
      <text class="ring-text ${m === now ? 'ring-on' : ''}" y="3">${name(m, lang)}</text>${PLANT_MONTHS.includes(m) ? '<circle cy="-15" r="4" class="ring-plant"/>' : ''}</g>`;
  }).join('');
  return `<section class="pane grid content-center justify-items-center gap-2 rounded-3xl p-4"><div class="relative w-full max-w-xs">
    <svg viewBox="0 0 200 200" class="w-full">${months}</svg>
    <div class="pointer-events-none absolute inset-0 grid content-center justify-items-center text-center px-16" aria-live="polite">${state.month ? renderMonth(state.month, lang, state.acres) : `<span class="text-xs text-soft">${w.nextPlant}</span><b class="font-head text-2xl">${next === now ? w.plantNow : name(next, lang, 'long')}</b>`}</div></div>
    <p class="text-xs text-soft">${w.ringKey}</p></section>`;
}
