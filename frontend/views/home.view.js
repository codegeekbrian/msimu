import { renderSearch, renderRow, renderIcon } from '../components/market.ui.js';
import { renderNote } from '../components/note.ui.js';
import { EXTRA_CROPS, HOME_WIDGETS } from '../config/app.config.js';
import { getWeekday, getCropName } from '../utils/format.util.js';

const CARD = 'rounded-3xl border border-line bg-card';

function renderCrops(ctx) {
  const { t, state, sets } = ctx;
  const { data } = sets.forecasts;
  if (!data) return renderNote(t.bad);
  const rows = data.items.map(i => renderRow(i, ctx, !state.mine.includes(i.crop))).join('');
  return `<div class="grid content-start gap-2"><h2 class="font-head text-2xl">${t.myCrops}</h2>${rows}
    ${state.mine.length ? '' : `<p class="text-sm text-soft">${t.pick}</p>`}</div>`;
}

function renderSky({ t, lang, sets }) {
  const { data } = sets.weather;
  if (!data) return renderNote(t.bad);
  return `<div class="grid content-start gap-2 ${CARD} p-4"><p class="text-xs text-soft">${t.rainNext} &middot; ${data.live ? t.live : t.sampleShort}</p>
    <div class="scroll-row">${data.items.map(d => `<a href="#/feed/weather" class="grid w-16 justify-items-center text-xs">
      <span class="text-soft">${getWeekday(d.day, lang)}</span><b class="font-head text-2xl">${Math.round(d.hi)}&deg;</b><span class="text-gold">${Math.round(d.rain)} ${t.mm}</span></a>`).join('')}</div></div>`;
}

const renderIdeas = ({ t, state }) => `<div class="wide grid gap-2"><h3 class="font-head text-xl">${t.ideas}</h3><p class="text-xs text-soft">${t.research}</p>
  <div class="scroll-row">${EXTRA_CROPS.map(c => `<button type="button" data-act="add" data-id="${c}" class="${CARD} grid w-40 gap-2 p-4 text-left">
    <b class="font-head text-lg">${getCropName(t, c)}</b><span class="text-sm text-gold">${c in state.acres ? t.added : t.addIt}</span></button>`).join('')}</div></div>`;

const WIDGETS = { crops: renderCrops, weather: renderSky, ideas: renderIdeas };

export function renderHome(ctx) {
  const { t, state } = ctx;
  const options = HOME_WIDGETS.map(id => `<label class="flex min-h-11 items-center gap-3 text-sm">
    <input type="checkbox" data-widget="${id}" ${state.widgets.includes(id) ? 'checked' : ''}>${t.widgets[id]}</label>`).join('');
  return `${renderSearch(t, state.q)}
    ${state.widgets.map(id => WIDGETS[id]?.(ctx) || '').join('')}
    <details class="wide" data-custom ${state.custom ? 'open' : ''}><summary class="flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 text-sm text-soft">${renderIcon('sliders')}${t.custom}</summary>${options}</details>`;
}
