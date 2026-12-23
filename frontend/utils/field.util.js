import { sum } from './format.util.js';

// Total rain over the days in the weather set, in mm. 0 when there is no weather data.
export const getRainTotal = set => Math.round(sum((set?.data?.items || []).map(d => Number(d.rain) || 0)));

// Side-by-side strips across the field, each as wide as its share of the acres.
export function getFieldLayout(acres, width, gap) {
  const list = Object.entries(acres).filter(([, a]) => a > 0);
  if (!list.length) return [];
  const total = sum(list.map(([, a]) => a));
  const usable = width - gap * (list.length - 1);
  let left = -width / 2;
  return list.map(([crop, a]) => {
    const w = (usable * a) / total;
    const strip = { crop, x: +(left + w / 2).toFixed(4), w: +w.toFixed(4) };
    left += w + gap;
    return strip;
  });
}
