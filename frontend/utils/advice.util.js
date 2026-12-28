// Crop water need against usual rain. An area with no figures falls back to the national average.
const TEXTURE = { sandy: 'light', loam: 'medium', clay: 'heavy' };
const LITRES_PER_MM_ACRE = 4047;

export function getAdvice({ need, monthly, days, start, acres, soil }) {
  const months = Math.min(12, Math.ceil((days || 365) / 30));
  const rain = Array.from({ length: months }, (_, i) => monthly[(start - 1 + i) % 12]).reduce((a, b) => a + b, 0);
  const short = need?.ROPMN ? Math.max(0, Math.round(need.ROPMN - rain)) : null;
  const textures = `${need?.TEXT || ''} ${need?.TEXTR || ''}`;
  const fits = TEXTURE[soil] && textures.trim() ? textures.includes(TEXTURE[soil]) || textures.includes('wide') : null;
  return { rain, short, litres: short && Math.round(short * LITRES_PER_MM_ACRE * acres), fits };
}

export const getNextPlanting = (months, now) => months.find(m => m >= now) || months[0];
