import { getCropName } from '../utils/format.util.js';

export const getChange = item => {
  const last = item.forecast[item.forecast.length - 1];
  return { last, pct: Math.round(((last.price - item.now) / item.now) * 100) };
};

export const rankItems = items =>
  [...items].sort((a, b) => getChange(b).pct - getChange(a).pct);

export const getCropOptions = (items, t) =>
  items.map(i => ({ id: i.crop, label: getCropName(t, i.crop) }));

export const renderPill = (pct, t) => {
  const up = pct >= 0;
  const tone = up ? 'bg-up/15 text-up' : 'bg-down/15 text-down';
  return `<span class="rounded-full px-3 py-1.5 text-sm font-semibold ${tone}">${up ? '+' : ''}${pct}%<span class="sr-only"> ${up ? t.up : t.down}</span></span>`;
};
