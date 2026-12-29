import { EXTRA_WORDS } from '../data/extra.data.js';
import { renderPill } from './change.ui.js';
import { getPriceSource } from '../utils/format.util.js';
import { PHOTOS } from '../data/photos.data.js';

// The app's main question. Ranking comes from the forecast file, which is where the models will plug in.
export function renderPlantPick({ lang, t, sets, state }) {
  const w = EXTRA_WORDS[lang],
    data = sets.forecasts?.data;
  const top = (data?.items || [])
    .map(i => ({ crop: i.crop, pct: Math.round((i.forecast.at(-1).price / i.now - 1) * 100) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3);
  const rows = top
    .map((r, n) => {
      const real = state.prices?.items.find(p => p.crop === r.crop);
      return `<li><button type="button" data-act="open" data-id="${r.crop}" class="flex w-full text-left items-center gap-3 rounded-2xl border border-line p-3">
      <b class="font-head text-2xl text-gold">${n + 1}</b>${PHOTOS[r.crop] ? `<img src="${PHOTOS[r.crop]}" alt="" class="size-12 rounded-xl object-cover">` : ''}
      <span class="flex-1">${t.crops[r.crop] || r.crop}<small class="block text-xs text-soft">${real ? `KSh ${Number(real.price)}/kg &middot; ${getPriceSource(real, w)}` : w.noPrices}</small></span>
      ${renderPill(r.pct, t)}</button></li>`;
    })
    .join('');
  return `<section class="pane grid content-start gap-3 rounded-3xl p-5"><h2 class="font-head text-2xl">${w.pick}</h2>
    <ol class="grid gap-2">${rows || w.noPrices}</ol>${data?.sample ? `<p class="text-xs text-down">${w.pickNote}</p>` : ''}</section>`;
}
