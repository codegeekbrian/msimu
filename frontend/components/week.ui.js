import { EXTRA_WORDS } from '../data/extra.data.js';
import { getWeekday } from '../utils/format.util.js';

export function renderWeek(items, t, lang) {
  const w = EXTRA_WORDS[lang];
  const wettest = items.reduce((a, b) => (b.rain > a.rain ? b : a));
  const facts = [
    [w.total, `${Math.round(items.reduce((s, d) => s + d.rain, 0))} ${t.mm}`],
    [w.wettest, wettest.rain > 0 ? getWeekday(wettest.day, lang) : '-'],
    [w.dry, items.filter(d => d.rain < 1).length],
  ];
  return `<div class="wide grid grid-cols-3 gap-2">${facts.map(([k, v]) => `<div class="pane grid content-center justify-items-center rounded-2xl px-2 py-3 text-center"><span class="text-xs text-soft">${k}</span><b class="font-head text-lg">${v}</b></div>`).join('')}</div>`;
}
