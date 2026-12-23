import { renderIcon } from '../components/market.ui.js';
import { EXTRA_CROPS, DEFAULT_ACRES } from '../config/app.config.js';
import { sum, getCropName } from '../utils/format.util.js';
import { CROP_LOOK, DEFAULT_LOOK } from '../data/crops3d.data.js';
import { getRainTotal } from '../utils/field.util.js';

const CARD = 'rounded-3xl border border-line bg-card';
const getColor = crop => (CROP_LOOK[crop] || DEFAULT_LOOK).color;
const BTN = 'size-11 rounded-full text-xl font-semibold';

export const getSpread = list => {
  const total = sum(list);
  if (total <= 0 || list.length < 2) return 0;
  const h = list.filter(a => a > 0).reduce((s, a) => s - (a / total) * Math.log(a / total), 0);
  return Math.round((100 * h) / Math.log(list.length));
};

export function renderPlanner({ t, state, sets }) {
  const crops = Object.keys(state.acres);
  const total = sum(Object.values(state.acres));
  const rows = crops.map(crop => {
    const name = getCropName(t, crop), acres = state.acres[crop];
    return `<div class="${CARD} flex items-center gap-3 px-4 py-3.5">
      <span class="size-3 rounded-full" style="background:${getColor(crop)}"></span>
      <span class="flex-1 font-head text-xl">${name}</span>
      <button type="button" data-act="acres" data-id="${crop}" data-step="-1" aria-label="${t.less} ${name}" class="${BTN} border border-ink/25">−</button>
      <span class="w-9 text-center font-semibold">${acres}</span>
      <button type="button" data-act="acres" data-id="${crop}" data-step="1" aria-label="${t.more} ${name}" class="${BTN} bg-gold text-ground">+</button>
      <button type="button" data-act="remove" data-id="${crop}" aria-label="${t.remove} ${name}" class="grid size-11 place-items-center text-soft">${renderIcon('trash')}</button>
    </div>`;
  });
  const segs = crops.map(crop => !state.acres[crop] ? '' :
    `<div class="grid min-h-16 min-w-20 content-center justify-items-center rounded-lg p-1 text-center text-xs font-semibold text-ground" style="background:${getColor(crop)};flex:${state.acres[crop]} 1 ${(state.acres[crop] / total) * 100}%"><span>${getCropName(t, crop)}</span><span>${state.acres[crop]}</span></div>`);
  const adds = [...Object.keys(DEFAULT_ACRES), ...EXTRA_CROPS].filter(c => !(c in state.acres)).map(c =>
    `<option value="${c}">${getCropName(t, c)}</option>`);
  const info = [sets.weather?.data ? `${t.rain}: ${getRainTotal(sets.weather)} ${t.mm}` : '', t.turn].filter(Boolean).join(' &middot; ');
  return `
    <h2 class="font-head text-4xl leading-tight">${t.land}</h2>
    <section class="rise ${CARD} grid gap-3.5 p-5">
      <div class="flex items-baseline justify-between">
        <span class="font-head text-4xl">${total} <span class="text-base text-soft">${t.acres}</span></span>
        <span class="text-sm text-soft">${t.spread} <b class="text-xl text-gold">${getSpread(Object.values(state.acres))}</b>/100</span>
      </div>
      <div data-field class="relative aspect-[4/3] w-full touch-pan-y overflow-hidden rounded-2xl lg:aspect-[16/9]"><div class="flex h-full flex-wrap gap-1.5 rounded-2xl border-4 border-warn bg-ink/10 p-1.5">${segs.join('')}</div></div>
      <p class="text-center text-xs text-soft">${info}</p>
    </section>
    <div class="grid content-start gap-3"><div class="no-bar grid max-h-72 gap-2 overflow-y-auto">${rows.join('')}</div><select data-add aria-label="${t.addCrop}" class="min-h-11 rounded-full border border-ink/25 bg-card px-4 text-sm"><option value="">+ ${t.addCrop}</option>${adds.join('')}</select></div>
    <p class="text-sm leading-relaxed text-soft">${t.spreadNote}</p>`;
}
