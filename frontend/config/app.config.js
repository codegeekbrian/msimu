import { CROPS } from '../data/crops.data.js';

// Written by notebook 2. The second address is used when the first cannot be read.
const LIVE = 'https://huggingface.co/CodeGeekBrian/msimu-models/resolve/main/app/';
export const DATA_URLS = {
  forecasts: [LIVE + 'forecasts.json', './sample-data/forecasts.sample.json'],
  history: [LIVE + 'history.json', './sample-data/history.sample.json'],
  weather: './sample-data/weather.sample.json',
  news: './news.json',
  // built by notebook 3; the bundled copy is used until the server has one
  ...Object.fromEntries(
    [['seasons', 'maize-seasons'], ['markets', 'markets'], ['scores', 'scores']].map(([key, name]) => [
      key,
      [LIVE.replace('/app/', '/tables/') + name + '.json', `./data/${name}.json`],
    ]),
  ),
  crops: [LIVE.replace('/app/', '/tables/') + 'crops.json', './tables/crops.json'],
  rain: [LIVE.replace('/app/', '/tables/') + 'rain.json', './tables/rain.json'],
  prices: [LIVE + 'prices.json', './prices.json'],
  shop: LIVE.replace('/app/', '/tables/') + 'shop.json',
};
export const SOIL_URL = LIVE.replace('/app/', '/tables/soil/');
export const MAX_AGE_DAYS = 10;
// Market prices arrive monthly, so they count as old much later.
export const PRICE_AGE_DAYS = 35;
export const DEFAULT_LANG = 'sw';
export const HISTORY_RANGES = [3, 6, 12];
export const DEFAULT_ACRES = { maize: 4, beans: 3, potatoes: 3 };
export const EXTRA_CROPS = Object.keys(CROPS).filter(id => !(id in DEFAULT_ACRES));
export const HOME_WIDGETS = ['crops', 'weather', 'ideas'];
export const DEFAULT_WIDGETS = ['crops', 'weather'];
export const DEFAULT_MINE = ['maize', 'beans'];
export const LIVE_WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?timezone=Africa%2FNairobi&forecast_days=5&forecast_hours=12&current=temperature_2m,precipitation,cloud_cover,is_day' +
  '&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,uv_index_max,sunrise,sunset' +
  '&hourly=temperature_2m,precipitation_probability,soil_moisture_3_to_9cm';
export const DEFAULT_LAND = 10;
export const MAX_LAND = 500;
export const DEFAULT_PLACE = 'meru';
export const APP_VERSION = '0.1.0';
export const FIELD = { width: 8, depth: 5, gap: 0.08, spacing: 0.36, dropsPerMm: 12, maxDrops: 700 };
export const LANGS = [
  { id: 'sw', label: 'Kiswahili' },
  { id: 'en', label: 'English' },
];
