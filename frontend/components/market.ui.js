import { getChange, renderPill } from './change.ui.js';
import { renderArt } from './crop-art.ui.js';
import { getCropName, getPriceSource } from '../utils/format.util.js';
import { EXTRA_WORDS } from '../data/extra.data.js';

const PATHS = {
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4-4',
  star: 'M12 3l3 6 6 1-4.5 4 1 6-5.500-3-5.500 3 1-6L3 10l6-1z',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
};
export const renderIcon = (name, fill = 'none') =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;

export const renderSearch = (t, q) => `<label class="flex w-36 items-center gap-2 rounded-full border border-ink/25 px-3 text-soft">
  ${renderIcon('search')}<input type="search" data-q value="${q.replace(/["<>&]/g, '')}" placeholder="${t.find}" aria-label="${t.search}" class="min-h-11 w-full min-w-0 bg-transparent text-sm text-ink outline-none"></label>`;

export const renderTitle = (title, t, q) =>
  `<div class="flex items-center justify-between gap-3"><h2 class="font-head text-2xl">${title}</h2>${renderSearch(t, q)}</div>`;

const spark = prices => {
  const min = Math.min(...prices),
    span = Math.max(...prices) - min || 1;
  const points = prices.map((p, i) => `${(i * 80) / (prices.length - 1 || 1)},${26 - ((p - min) / span) * 24}`).join(' ');
  return `<svg class="h-7 w-14 max-[22rem]:hidden fill-none stroke-gold stroke-2" viewBox="0 0 80 28" aria-hidden="true"><polyline points="${points}"/></svg>`;
};

// One card per crop. idle = only shown while searching (Home). detail = shown inside the card when open.
export function renderRow(item, { t, state, sets }, { idle = false, detail = '' } = {}) {
  const name = getCropName(t, item.crop);
  const past = sets.history.data?.items.find(i => i.crop === item.crop)?.prices || [];
  const mine = state.mine.includes(item.crop);
  const real = state.prices?.items.find(p => p.crop === item.crop);
  return `<div data-name="${name.toLowerCase()}" data-item="${item.crop}" data-idle="${idle ? 1 : 0}" ${idle && !state.q ? 'hidden' : ''} class="scroll-mt-56 self-start rounded-2xl border bg-card/70 ${detail ? 'border-gold/50' : 'border-line'}">
    <div class="flex items-center pr-1">
      <button type="button" data-act="open" data-id="${item.crop}" ${state.route === 'forecast' ? `aria-expanded="${!!detail}"` : ''} class="flex min-h-16 min-w-0 flex-1 items-center gap-2 pl-2 text-left">
        ${renderArt(item.crop)}<span class="min-w-0 flex-1"><b class="font-head font-medium">${name}</b><br><span class="text-xs text-soft">${real ? `${Number(real.price)} KSh/kg &middot; ${getPriceSource(real, EXTRA_WORDS[state.lang])}` : `${item.now} KSh/kg &middot; ${t.sampleShort}`}</span></span>
        ${spark([...past.slice(-6), ...item.forecast.map(f => f.price)])}${renderPill(getChange(item).pct, t)}</button>
      <button type="button" data-act="star" data-id="${item.crop}" aria-pressed="${mine}" aria-label="${mine ? t.unwatch : t.watch} ${name}" class="grid size-11 place-items-center ${mine ? 'text-gold' : 'text-soft'}">${renderIcon('star', mine ? 'currentColor' : 'none')}</button>
    </div>${detail}
  </div>`;
}
