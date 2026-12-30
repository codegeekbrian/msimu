import { renderWhatIf } from '../components/what-if.ui.js';
import { renderIcon } from '../components/market.ui.js';
import { EXTRA_CROPS, DEFAULT_ACRES } from '../config/app.config.js';
import { sum, getCropName } from '../utils/format.util.js';
import { CROP_LOOK, DEFAULT_LOOK } from '../data/crops3d.data.js';
import { getFree } from '../utils/land.util.js';
import { renderMapWeather } from '../components/map-weather.ui.js';
import { renderFarm } from './farm.view.js';
import { getRainTotal } from '../utils/field.util.js';
import { renderAdvice } from '../components/advice.ui.js';
import { renderArt } from '../components/crop-art.ui.js';
import { renderSvg } from '../data/icons.data.js';

const CARD = 'pane rounded-3xl';
const getColor = crop => (CROP_LOOK[crop] || DEFAULT_LOOK).color;
const BTN = 'size-11 shrink-0 rounded-full text-xl font-semibold';

export const getSpread = list => {
  const total = sum(list);
  if (total <= 0 || list.length < 2) return 0;
  const h = list.filter(a => a > 0).reduce((s, a) => s - (a / total) * Math.log(a / total), 0);
  return Math.round((100 * h) / Math.log(list.length));
};

const TAB_WORDS = {
  en: { plan: 'Plan', calendar: 'Calendar', earnings: 'Earnings', records: 'Diary', game: 'Season simulator', ideas: 'Crop ideas' },
  sw: { plan: 'Mpango', calendar: 'Kalenda', earnings: 'Mapato', records: 'Shajara', game: 'Kiigaji cha misimu', ideas: 'Mawazo ya mazao' },
};

export function renderPlanner(ctx) {
  const tabs = ['plan', 'calendar', 'earnings', 'records'];
  const tab = tabs.includes(ctx.state.tab) ? ctx.state.tab : 'plan';
  const nav = `<nav class="wide segmented">${tabs.map(id => `<a href="#/planner/${id}" aria-current="${id === tab ? 'page' : 'false'}" class="grid min-h-11 flex-1 place-items-center rounded-full text-sm ${id === tab ? 'bg-gold font-semibold text-ground' : ''}">${TAB_WORDS[ctx.lang][id]}</a>`).join('')}</nav>`;
  if (tab === 'plan') return nav + renderPlan(ctx) + renderIdeas(ctx);
  return nav + `<div class="wide grid gap-3">${renderFarm(ctx, tab)}${tab === 'earnings' ? renderWhatIf(ctx) : ''}${tab === 'calendar' ? renderAdvice(ctx) : ''}</div>`;
}

const renderIdeas = ({ t, lang, state }) => `<div class="wide grid gap-2"><h3 class="font-head text-xl">${TAB_WORDS[lang].ideas}</h3><p class="text-xs text-soft">${t.research}</p>
  <div class="scroll-row">${EXTRA_CROPS.map(
    c => `<button type="button" data-act="add" data-id="${c}" class="door grid w-36 gap-2 bg-card p-3 text-left">${renderArt(c, 'h-20 w-full')}<b class="font-head text-lg">${getCropName(t, c)}</b><span class="text-sm text-gold">${c in state.acres ? t.added : t.addIt}</span></button>`,
  ).join('')}</div></div>
  <a href="#/shamba" class="door wide flex min-h-14 items-center justify-center gap-2 bg-card font-semibold">${renderSvg('play')}${TAB_WORDS[lang].game}</a>`;

function renderPlan(ctx) {
  const { t, state, sets } = ctx;
  const crops = Object.keys(state.acres);
  const total = sum(Object.values(state.acres));
  const rows = crops.map(crop => {
    const name = getCropName(t, crop),
      acres = state.acres[crop];
    return `<div class="${CARD} flex items-center gap-3 px-4 py-3.5">
      <span class="size-3 rounded-full" style="background:${getColor(crop)}"></span>
      <span class="flex-1 font-head text-xl">${name}</span>
      <button type="button" data-act="acres" data-id="${crop}" data-step="-1" aria-label="${t.less} ${name}" class="${BTN} border border-ink/25">−</button>
      <span class="w-9 text-center font-semibold">${acres}</span>
      <button type="button" data-act="acres" data-id="${crop}" data-step="1" aria-label="${t.more} ${name}" class="${BTN} bg-gold text-ground">+</button>
      <button type="button" data-act="remove" data-id="${crop}" aria-label="${t.remove} ${name}" class="shrink-0 grid size-11 place-items-center text-soft">${renderIcon('trash')}</button>
    </div>`;
  });
  const segs = crops.map(crop =>
    !state.acres[crop]
      ? ''
      : `<div class="grid min-h-16 min-w-20 content-center justify-items-center rounded-lg p-1 text-center text-xs font-semibold text-ground" style="background:${getColor(crop)};flex:${state.acres[crop]} 1 ${(state.acres[crop] / total) * 100}%"><span>${getCropName(t, crop)}</span><span>${state.acres[crop]}</span></div>`,
  );
  const adds = [...Object.keys(DEFAULT_ACRES), ...EXTRA_CROPS]
    .filter(c => !(c in state.acres))
    .map(c => `<option value="${c}">${getCropName(t, c)}</option>`);
  const info = [
    `${getFree(state.acres, state.land)} ${t.free}`,
    sets.weather?.data ? `${t.rain}: ${getRainTotal(sets.weather)} ${t.mm}` : '',
    t.turn,
  ]
    .filter(Boolean)
    .join(' &middot; ');
  return `<div class="wide">
    <h2 class="font-head text-3xl">${t.land}</h2>
    <div class="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
      <section class="pane sticky top-[4.5rem] z-10 grid gap-2 rounded-3xl p-3">
        <div class="flex items-baseline justify-between px-1">
          <label class="font-head text-2xl">${total}<span class="text-soft"> / </span><input type="number" inputmode="numeric" data-set="land" value="${state.land}" min="${total}" aria-label="${t.landSize}" class="w-16 rounded-lg border border-ink/25 bg-transparent px-2 text-center"> <span class="text-sm text-soft">${t.acres}</span></label>
          <span class="text-sm text-soft">${t.spread} <b class="text-lg text-gold">${getSpread(Object.values(state.acres))}</b>/100</span>
        </div>
        <div class="relative">${renderMapWeather(ctx)}<div data-field class="relative h-[25svh] lg:h-[46svh] min-h-40 w-full touch-pan-y overflow-hidden rounded-2xl"><div class="flex h-full flex-wrap gap-1.5 rounded-2xl border-4 border-warn bg-ink/10 p-1.5">${segs.join('')}</div></div></div>
        <p class="text-center text-xs text-soft">${info}</p>
      </section>
      <div class="grid min-w-0 grid-cols-1 content-start gap-2">${rows.join('')}<select data-add aria-label="${t.addCrop}" class="min-h-11 rounded-full border border-ink/25 bg-card px-4 text-sm"><option value="">+ ${t.addCrop}</option>${adds.join('')}</select>
        <p class="text-sm leading-relaxed text-soft">${t.spreadNote}</p></div>
    </div></div>`;
}
