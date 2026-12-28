import { LIVE_WEATHER_URL, DATA_URLS, MAX_AGE_DAYS, PRICE_AGE_DAYS } from '../config/app.config.js';

const SHAPES = {
  forecasts: {
    maxAge: PRICE_AGE_DAYS,
    top: ['as_of', 'market', 'unit', 'items'],
    item: ['crop', 'now', 'baseline', 'forecast'],
    ok: i => i.forecast.length > 0 && i.baseline.length === i.forecast.length,
  },
  history: {
    maxAge: PRICE_AGE_DAYS,
    top: ['as_of', 'market', 'unit', 'items'],
    item: ['crop', 'months', 'prices'],
    ok: i => i.prices.length > 0 && i.months.length === i.prices.length,
  },
  weather: { top: ['as_of', 'market', 'items'], item: ['day', 'hi', 'lo', 'rain'] },
  news: { top: ['as_of', 'items'], item: ['tag', 'title', 'link', 'date'] },
};

const hasKeys = (obj, keys) => !!obj && typeof obj === 'object' && keys.every(k => k in obj);
const isGood = (item, shape) => {
  try {
    return hasKeys(item, shape.item) && (!shape.ok || shape.ok(item));
  } catch {
    return false;
  }
};

export async function fetchFirst(urls) {
  for (const url of [urls].flat()) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (res.ok) return await res.json();
    } catch (err) {
      console.warn('Could not read', url, err);
    }
  }
  throw new Error('no data');
}

export async function loadSet(name) {
  const shape = SHAPES[name];
  let data;
  try {
    data = await fetchFirst(DATA_URLS[name]);
  } catch {
    return { data: null, flags: ['load'] };
  }
  if (!hasKeys(data, shape.top) || !Array.isArray(data.items)) return { data: null, flags: ['schema'] };
  const flags = [];
  const good = data.items.filter(i => isGood(i, shape));
  if (!good.length) return { data: null, flags: ['schema'] };
  if (good.length < data.items.length) flags.push('schema');
  const age = (Date.now() - new Date(data.as_of)) / 864e5;
  if (!(age <= (shape.maxAge || MAX_AGE_DAYS))) flags.push('stale');
  if (data.sample) flags.push('sample');
  return { data: { ...data, items: good }, flags };
}

export async function loadAll() {
  const names = Object.keys(SHAPES);
  const sets = await Promise.all(names.map(loadSet));
  return Object.fromEntries(names.map((n, i) => [n, sets[i]]));
}

// Real Meru weather from Open-Meteo. Null on any failure, so the labelled sample stays. Missing extras are left out.
const round = v => (Number.isFinite(v) ? Math.round(v) : undefined);
const clock = v => v?.slice(11, 16);

export function parseWeather({ daily: d, hourly: h, current: c }) {
  const items = d.time.map((day, i) => ({
    day,
    hi: Math.round(d.temperature_2m_max[i]),
    lo: Math.round(d.temperature_2m_min[i]),
    rain: Math.round(d.precipitation_sum[i]),
    chance: round(d.precipitation_probability_max?.[i]),
    wind: round(d.wind_speed_10m_max?.[i]),
    uv: round(d.uv_index_max?.[i]),
    sunrise: clock(d.sunrise?.[i]),
    sunset: clock(d.sunset?.[i]),
  }));
  const hours = (h?.time || [])
    .map((time, i) => ({ time: clock(time), temp: round(h.temperature_2m?.[i]), chance: round(h.precipitation_probability?.[i]) }))
    .filter(x => x.temp !== undefined);
  const water = h?.soil_moisture_3_to_9cm?.[0];
  const now = c && { temp: round(c.temperature_2m), rain: c.precipitation, cloud: c.cloud_cover, day: c.is_day !== 0, at: clock(c.time) };
  return { market: 'Meru', live: true, now, items, hours, soil: round(water * 100) };
}

export async function loadLiveWeather({ name, lat, lon }) {
  try {
    const res = await fetch(`${LIVE_WEATHER_URL}&latitude=${lat}&longitude=${lon}`, { signal: AbortSignal.timeout(25000) });
    const data = { ...parseWeather(await res.json()), market: name };
    return data.items.length ? { data, flags: [] } : null;
  } catch (err) {
    console.warn('Live weather failed, keeping the sample.', err);
    return null;
  }
}
