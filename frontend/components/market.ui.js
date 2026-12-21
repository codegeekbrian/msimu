import { getChange, renderPill } from './plant-list.ui.js';
import { getCropName } from '../utils/format.util.js';

const PATHS = {
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4-4',
  star: 'M12 3l3 6 6 1-4.5 4 1 6-5.500-3-5.500 3 1-6L3 10l6-1z',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
};
export const renderIcon = (name, fill = 'none') =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;

export const renderSearch = (t, q) => `<label class="wide flex items-center gap-2 rounded-full border border-ink/25 px-4 text-soft">
  ${renderIcon('search')}<input type="search" data-q value="${q.replace(/["<>&]/g, '')}" placeholder="${t.search}" aria-label="${t.search}" class="min-h-11 w-full bg-transparent text-ink outline-none"></label>`;

const spark = prices => {
  const min = Math.min(...prices), span = Math.max(...prices) - min || 1;
  const points = prices.map((p, i) => `${(i * 80) / (prices.length - 1 || 1)},${26 - ((p - min) / span) * 24}`).join(' ');
  return `<svg class="h-7 w-20 fill-none stroke-gold stroke-2" viewBox="0 0 80 28" aria-hidden="true"><polyline points="${points}"/></svg>`;
};

// One row per crop. idle = only shown while searching (Home).
export function renderRow(item, { t, state, sets }, idle = false) {
  const name = getCropName(t, item.crop);
  const past = sets.history.data?.items.find(i => i.crop === item.crop)?.prices || [];
  const mine = state.mine.includes(item.crop);
  return `<div data-name="${name.toLowerCase()}" data-idle="${idle ? 1 : 0}" ${idle && !state.q ? 'hidden' : ''} class="flex items-center gap-2 rounded-2xl border border-line bg-card pr-1">
    <button type="button" data-act="open" data-id="${item.crop}" class="flex min-h-14 flex-1 items-center gap-2 pl-4 text-left">
      <span class="flex-1"><b class="font-head font-medium">${name}</b><br><span class="text-xs text-soft">${item.now} KSh/kg</span></span>
      ${spark([...past.slice(-6), ...item.forecast.map(f => f.price)])}${renderPill(getChange(item).pct, t)}</button>
    <button type="button" data-act="star" data-id="${item.crop}" aria-pressed="${mine}" aria-label="${mine ? t.unwatch : t.watch} ${name}" class="grid size-11 place-items-center ${mine ? 'text-gold' : 'text-soft'}">${renderIcon('star', mine ? 'currentColor' : 'none')}</button>
  </div>`;
}
