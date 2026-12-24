import { RAIN_MONTHS, NIGHT } from '../data/theme.data.js';

export function getTheme(now, weather) {
  const season = RAIN_MONTHS.includes(now.getMonth() + 1) ? 'rains' : 'dry';
  const live = weather?.live ? weather.now : null;
  if (live) return { season, sky: !live.day ? 'night' : live.rain > 0 ? 'rain' : 'sun' };
  const hour = now.getHours();
  if (hour >= NIGHT.from || hour < NIGHT.to) return { season, sky: 'night' };
  return { season, sky: 'none' };
}
