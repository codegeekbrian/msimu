import { EXTRA_WORDS } from '../data/extra.data.js';

// Live conditions laid over the farm map. The place is chosen in Settings.
export function renderMapWeather({ t, lang, state, sets }) {
  const data = sets.weather?.data;
  if (!data || state.hidden.includes('mapweather')) return '';
  const today = data.items[0],
    hour = data.hours?.[0],
    temp = data.now?.temp ?? hour?.temp;
  const parts = [
    data.market,
    data.live && `${EXTRA_WORDS[lang].now} ${temp}&deg; &middot; ${hour?.chance ?? 0}%`,
    `${today.rain} ${t.mm}`,
    !data.live && t.sampleShort,
  ];
  return `<a href="#/settings" class="glass absolute top-2 left-2 z-10 rounded-full px-3 py-1 text-xs">${parts.filter(Boolean).join(' &middot; ')}</a>`;
}

// Rain is drawn only when it is raining now, never from the day's forecast or sample figures.
export const getMapRain = data => (data?.live && data.now?.rain > 0 ? Math.max(5, data.now.rain * 10) : 0);
