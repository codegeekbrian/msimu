import { LIVE_WEATHER_URL, DATA_URLS, MAX_AGE_DAYS } from '../config/app.config.js';

const SHAPES = {
  forecasts: {
    top: ['as_of', 'market', 'unit', 'items'],
    item: ['crop', 'now', 'baseline', 'forecast'],
    ok: i => i.forecast.length > 0 && i.baseline.length === i.forecast.length,
  },
  history: {
    top: ['as_of', 'market', 'unit', 'items'],
    item: ['crop', 'months', 'prices'],
    ok: i => i.prices.length > 0 && i.months.length === i.prices.length,
  },
  weather: { top: ['as_of', 'market', 'items'], item: ['day', 'hi', 'lo', 'rain'] },
  news: { top: ['as_of', 'items'], item: ['tag', 'title', 'hours_ago'] },
};

const hasKeys = (obj, keys) => !!obj && typeof obj === 'object' && keys.every(k => k in obj);
const isGood = (item, shape) => {
  try { return hasKeys(item, shape.item) && (!shape.ok || shape.ok(item)); }
  catch { return false; }
};

export async function loadSet(name) {
  const shape = SHAPES[name];
  let data;
  try {
    const res = await fetch(DATA_URLS[name]);
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch {
    return { data: null, flags: ['load'] };
  }
  if (!hasKeys(data, shape.top) || !Array.isArray(data.items)) return { data: null, flags: ['schema'] };
  const flags = [];
  const good = data.items.filter(i => isGood(i, shape));
  if (!good.length) return { data: null, flags: ['schema'] };
  if (good.length < data.items.length) flags.push('schema');
  const age = (Date.now() - new Date(data.as_of)) / 864e5;
  if (!(age <= MAX_AGE_DAYS)) flags.push('stale');
  if (data.sample) flags.push('sample');
  return { data: { ...data, items: good }, flags };
}

export async function loadAll() {
  const names = Object.keys(SHAPES);
  const sets = await Promise.all(names.map(loadSet));
  return Object.fromEntries(names.map((n, i) => [n, sets[i]]));
}

// Real Meru weather from Open-Meteo. Null on any failure, so the labelled sample stays.
export async function loadLiveWeather() {
  try {
    const res = await fetch(LIVE_WEATHER_URL, { signal: AbortSignal.timeout(6000) });
    const d = (await res.json()).daily;
    const items = d.time.map((day, i) => ({ day, hi: Math.round(d.temperature_2m_max[i]), lo: Math.round(d.temperature_2m_min[i]), rain: Math.round(d.precipitation_sum[i]) }));
    return items.length ? { data: { market: 'Meru', live: true, items }, flags: [] } : null;
  } catch {
    return null;
  }
}
